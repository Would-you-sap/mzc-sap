import type { HandlerContext } from '../../../lib/handlers/interfaces';
import { makeAdtRequestWithTimeout } from '../../../lib/utils';
import { writeResultToFile } from '../../../lib/writeResultToFile';

export const TOOL_DEFINITION = {
  name: 'GetAtcCustomizing',
  available_in: ['onprem', 'cloud'] as const,
  description:
    '[read-only] Retrieve ATC (ABAP Test Cockpit) customizing: the system check variant, CI check flavour, and exemption reasons. Use this to discover the default check variant before RunAtcCheck.',
  inputSchema: {
    type: 'object',
    properties: {
      filePath: {
        type: 'string',
        description: 'Optional file path to write the result to',
      },
    },
    required: [],
  },
} as const;

export interface AtcCustomizingResult {
  system_check_variant?: string;
  ci_check_flavour?: string;
  properties: Record<string, string>;
  exemption_reasons: Array<{ id: string; title: string }>;
}

/**
 * Handler: GET /sap/bc/adt/atc/customizing
 * Returns ATC configuration — most importantly the systemCheckVariant that
 * RunAtcCheck uses when the caller does not name a variant explicitly.
 */
export async function handleGetAtcCustomizing(
  context: HandlerContext,
  args: any,
): Promise<any> {
  const { connection, logger } = context;
  try {
    const response = await makeAdtRequestWithTimeout(
      connection,
      '/sap/bc/adt/atc/customizing',
      'GET',
      'default',
      undefined,
      undefined,
      {
        Accept: 'application/xml, application/vnd.sap.atc.customizing-v1+xml',
      },
    );

    const xml: string = String(response.data ?? '');
    const properties: Record<string, string> = {};
    for (const m of xml.matchAll(
      /<property\s+name="([^"]+)"\s+value="([^"]*)"\s*\/>/g,
    )) {
      properties[m[1]] = m[2];
    }
    const exemptionReasons: Array<{ id: string; title: string }> = [];
    for (const m of xml.matchAll(
      /<reason\s+id="([^"]+)"(?:\s+title="([^"]*)")?/g,
    )) {
      exemptionReasons.push({ id: m[1], title: m[2] ?? '' });
    }

    const result = {
      isError: false,
      content: [
        {
          type: 'json',
          json: {
            system_check_variant: properties['systemCheckVariant'],
            ci_check_flavour: properties['ciCheckFlavour'],
            properties,
            exemption_reasons: exemptionReasons,
          } satisfies AtcCustomizingResult,
        },
      ],
    };
    if (args?.filePath) {
      writeResultToFile(JSON.stringify(result, null, 2), args.filePath);
    }
    return result;
  } catch (error) {
    logger?.error('handleGetAtcCustomizing failed:', error);
    return {
      isError: true,
      content: [{ type: 'text', text: `ADT error: ${String(error)}` }],
    };
  }
}
