"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TOOL_DEFINITION = void 0;
exports.handleGetTransaction = handleGetTransaction;
const clients_1 = require("../../../lib/clients");
const utils_1 = require("../../../lib/utils");
const handleGetSqlQuery_1 = require("./handleGetSqlQuery");
exports.TOOL_DEFINITION = {
    name: 'GetTransaction',
    available_in: ['onprem', 'cloud'],
    description: '[read-only] Retrieve ABAP transaction (t-code) details from TSTC/TSTCT/TSTCA via the ADT Data Preview API — executable program, initial screen (dynpro), description text, and authorization objects. Works on On-Premise S/4HANA.',
    inputSchema: {
        type: 'object',
        properties: {
            transaction_name: {
                type: 'string',
                description: 'Name of the ABAP transaction (e.g., SPRO, VA01). Case-insensitive; will be uppercased.',
            },
        },
        required: ['transaction_name'],
    },
};
/**
 * Run a single ADT Data Preview SQL query and return the parsed rows.
 * Reuses the proven GetSqlQuery path (client.getUtils().getSqlQuery + parseSqlQueryXml).
 */
async function runSql(client, sql, rowNumber, logger) {
    const response = await client
        .getUtils()
        .getSqlQuery({ sql_query: sql, row_number: rowNumber });
    if (response.status === 200 && response.data) {
        return (0, handleGetSqlQuery_1.parseSqlQueryXml)(response.data, sql, rowNumber, logger);
    }
    throw new utils_1.McpError(utils_1.ErrorCode.InternalError, `Data Preview query failed (status ${response.status}) for: ${sql}`);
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
async function handleGetTransaction(context, args) {
    const { connection, logger } = context;
    try {
        if (!args?.transaction_name) {
            throw new utils_1.McpError(utils_1.ErrorCode.InvalidParams, 'transaction_name is required');
        }
        // Uppercase + strip quotes to keep the inlined SQL literal safe.
        const tcode = String(args.transaction_name).toUpperCase().replace(/'/g, '');
        logger?.info(`GetTransaction: ${tcode}`);
        const client = (0, clients_1.createAdtClient)(connection, logger);
        // 1) Core definition (TSTC)
        const tstc = await runSql(client, `SELECT tcode, pgmna, dypno, cinfo FROM tstc WHERE tcode = '${tcode}'`, 1, logger);
        if (!tstc.rows || tstc.rows.length === 0) {
            return {
                isError: false,
                content: [
                    {
                        type: 'text',
                        text: JSON.stringify({
                            success: false,
                            transaction: tcode,
                            message: `Transaction ${tcode} not found in TSTC.`,
                        }, null, 2),
                    },
                ],
            };
        }
        const core = tstc.rows[0];
        // 2) Description (TSTCT) — prefer English, fall back to first available.
        const tstct = await runSql(client, `SELECT sprsl, ttext FROM tstct WHERE tcode = '${tcode}'`, 50, logger);
        const texts = tstct.rows ?? [];
        const english = texts.find((r) => r.SPRSL === 'E' || r.SPRSL === 'EN' || r.SPRSL === '3');
        const description = String((english ?? texts[0])?.TTEXT ?? '').trim();
        // 3) Authorization objects (TSTCA) — non-fatal if it fails.
        let authorizationObjects = [];
        try {
            const tstca = await runSql(client, `SELECT objct FROM tstca WHERE tcode = '${tcode}'`, 50, logger);
            authorizationObjects = [
                ...new Set((tstca.rows ?? [])
                    .map((r) => String(r.OBJCT ?? '').trim())
                    .filter((v) => v.length > 0)),
            ];
        }
        catch (e) {
            logger?.warn(`GetTransaction: TSTCA lookup failed for ${tcode} (non-fatal): ${String(e)}`);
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
    }
    catch (error) {
        logger?.error('GetTransaction failed', error);
        return {
            isError: true,
            content: [{ type: 'text', text: `ADT error: ${String(error)}` }],
        };
    }
}
//# sourceMappingURL=handleGetTransaction.js.map