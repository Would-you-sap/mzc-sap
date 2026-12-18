"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TOOL_DEFINITION = void 0;
exports.handleGetAtcCustomizing = handleGetAtcCustomizing;
const utils_1 = require("../../../lib/utils");
const writeResultToFile_1 = require("../../../lib/writeResultToFile");
exports.TOOL_DEFINITION = {
    name: 'GetAtcCustomizing',
    available_in: ['onprem', 'cloud'],
    description: '[read-only] Retrieve ATC (ABAP Test Cockpit) customizing: the system check variant, CI check flavour, and exemption reasons. Use this to discover the default check variant before RunAtcCheck.',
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
};
/**
 * Handler: GET /sap/bc/adt/atc/customizing
 * Returns ATC configuration — most importantly the systemCheckVariant that
 * RunAtcCheck uses when the caller does not name a variant explicitly.
 */
async function handleGetAtcCustomizing(context, args) {
    const { connection, logger } = context;
    try {
        const response = await (0, utils_1.makeAdtRequestWithTimeout)(connection, '/sap/bc/adt/atc/customizing', 'GET', 'default', undefined, undefined, {
            Accept: 'application/xml, application/vnd.sap.atc.customizing-v1+xml',
        });
        const xml = String(response.data ?? '');
        const properties = {};
        for (const m of xml.matchAll(/<property\s+name="([^"]+)"\s+value="([^"]*)"\s*\/>/g)) {
            properties[m[1]] = m[2];
        }
        const exemptionReasons = [];
        for (const m of xml.matchAll(/<reason\s+id="([^"]+)"(?:\s+title="([^"]*)")?/g)) {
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
                    },
                },
            ],
        };
        if (args?.filePath) {
            (0, writeResultToFile_1.writeResultToFile)(JSON.stringify(result, null, 2), args.filePath);
        }
        return result;
    }
    catch (error) {
        logger?.error('handleGetAtcCustomizing failed:', error);
        return {
            isError: true,
            content: [{ type: 'text', text: `ADT error: ${String(error)}` }],
        };
    }
}
//# sourceMappingURL=handleGetAtcCustomizing.js.map