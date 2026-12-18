import { createAdtClient } from '../../../lib/clients';
import type { HandlerContext } from '../../../lib/handlers/interfaces';
import { ErrorCode, McpError } from '../../../lib/utils';
import { parseSqlQueryXml } from './handleGetSqlQuery';

export const TOOL_DEFINITION = {
  name: 'GetTransaction',
  available_in: ['onprem', 'cloud'] as const,
  description:
    '[read-only] Retrieve ABAP transaction (t-code) details from TSTC/TSTCT/TSTCA via the ADT Data Preview API — executable program, initial screen (dynpro), description text, and authorization objects. Works on On-Premise S/4HANA.',
  inputSchema: {
    type: 'object',
    properties: {
      transaction_name: {
        type: 'string',
        description:
          'Name of the ABAP transaction (e.g., SPRO, VA01). Case-insensitive; will be uppercased.',
      },
    },
    required: ['transaction_name'],
  },
} as const;

/**
 * Run a single ADT Data Preview SQL query and return the parsed rows.
 * Reuses the proven GetSqlQuery path (client.getUtils().getSqlQuery + parseSqlQueryXml).
 */
async function runSql(
  client: ReturnType<typeof createAdtClient>,
  sql: string,
  rowNumber: number,
  logger?: HandlerContext['logger'],
) {
  const response = await client
    .getUtils()
    .getSqlQuery({ sql_query: sql, row_number: rowNumber });
  if (response.status === 200 && response.data) {
    return parseSqlQueryXml(response.data, sql, rowNumber, logger);
  }
  throw new McpError(
    ErrorCode.InternalError,
    `Data Preview query failed (status ${response.status}) for: ${sql}`,
  );
}

/**
 * GetTransaction — resolve a t-code to its program / screen / description /
 * authorization objects by reading the standard transaction tables:
 *   TSTC  — tcode -> program (PGMNA), initial screen (DYPNO), flags (CINFO)
 *   TSTCT — tcode -> description text (TTEXT) per language (SPRSL)
 *   TSTCA — tcode -> authorization objects (OBJCT)
 *
 * The ADT GetTransaction endpoint is not implemented across kernels, so this
 * routes through the Data Preview API which works on On-Premise S/4HANA.
 */
export async function handleGetTransaction(
  context: HandlerContext,
  args: { transaction_name?: string },
) {
  const { connection, logger } = context;
  try {
    if (!args?.transaction_name) {
      throw new McpError(
        ErrorCode.InvalidParams,
        'transaction_name is required',
      );
    }

    // Uppercase + strip quotes to keep the inlined SQL literal safe.
    const tcode = String(args.transaction_name).toUpperCase().replace(/'/g, '');
    logger?.info(`GetTransaction: ${tcode}`);

    const client = createAdtClient(connection, logger);

    // 1) Core definition (TSTC)
    const tstc = await runSql(
      client,
      `SELECT tcode, pgmna, dypno, cinfo FROM tstc WHERE tcode = '${tcode}'`,
      1,
      logger,
    );
    if (!tstc.rows || tstc.rows.length === 0) {
      return {
        isError: false,
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                success: false,
                transaction: tcode,
                message: `Transaction ${tcode} not found in TSTC.`,
              },
              null,
              2,
            ),
          },
        ],
      };
    }
    const core = tstc.rows[0];

    // 2) Description (TSTCT) — prefer English, fall back to first available.
    const tstct = await runSql(
      client,
      `SELECT sprsl, ttext FROM tstct WHERE tcode = '${tcode}'`,
      50,
      logger,
    );
    const texts = tstct.rows ?? [];
    const english = texts.find(
      (r) => r.SPRSL === 'E' || r.SPRSL === 'EN' || r.SPRSL === '3',
    );
    const description = String((english ?? texts[0])?.TTEXT ?? '').trim();

    // 3) Authorization objects (TSTCA) — non-fatal if it fails.
    let authorizationObjects: string[] = [];
    try {
      const tstca = await runSql(
        client,
        `SELECT objct FROM tstca WHERE tcode = '${tcode}'`,
        50,
        logger,
      );
      authorizationObjects = [
        ...new Set(
          (tstca.rows ?? [])
            .map((r) => String(r.OBJCT ?? '').trim())
            .filter((v: string) => v.length > 0),
        ),
      ];
    } catch (e) {
      logger?.warn(
        `GetTransaction: TSTCA lookup failed for ${tcode} (non-fatal): ${String(e)}`,
      );
    }

    const program = String(core.PGMNA ?? '').trim() || null;
    const screen = String(core.DYPNO ?? '').trim() || null;

    const result = {
      success: true,
      transaction: tcode,
      program,
      screen,
      description,
      authorization_objects: authorizationObjects,
      cinfo_raw: String(core.CINFO ?? '').trim() || null,
    };

    return {
      isError: false,
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
    };
  } catch (error) {
    logger?.error('GetTransaction failed', error as any);
    return {
      isError: true,
      content: [{ type: 'text', text: `ADT error: ${String(error)}` }],
    };
  }
}
