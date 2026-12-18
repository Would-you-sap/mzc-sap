"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TOOL_DEFINITION = void 0;
exports.parseAtcWorklist = parseAtcWorklist;
exports.handleRunAtcCheck = handleRunAtcCheck;
const resolveAdtUri_1 = require("../../../lib/resolveAdtUri");
const utils_1 = require("../../../lib/utils");
const writeResultToFile_1 = require("../../../lib/writeResultToFile");
exports.TOOL_DEFINITION = {
    name: 'RunAtcCheck',
    available_in: ['onprem', 'cloud'],
    description: '[read-only analysis] Run an ATC (ABAP Test Cockpit) check on a single ABAP object and return the findings (priority, check, message, location). Orchestrates the full ADT flow in one call: check-variant worklist -> run -> findings. Does not modify any object.',
    inputSchema: {
        type: 'object',
        properties: {
            object_name: {
                type: 'string',
                description: 'ABAP object name (e.g. ZFI_REPORT, ZCL_MY_CLASS)',
            },
            object_type: {
                type: 'string',
                description: "Object type for URI resolution (e.g. 'PROG', 'CLAS', 'INTF', 'FUGR', 'DDLS'). Same codes as resolveAdtUri.",
            },
            object_uri: {
                type: 'string',
                description: 'Explicit ADT object URI. Overrides object_name/object_type when given.',
            },
            parent_name: {
                type: 'string',
                description: 'Parent name for FUGR/FF or FUGR/I objects (function group).',
            },
            variant: {
                type: 'string',
                description: 'ATC check variant. Defaults to the system check variant from ATC customizing.',
            },
            max_results: {
                type: 'number',
                description: 'Maximum number of verdicts (default 100)',
            },
            include_exempted: {
                type: 'boolean',
                description: 'Include exempted findings (default false)',
            },
            filePath: {
                type: 'string',
                description: 'Optional file path to write the result to',
            },
        },
        required: ['object_name'],
    },
};
function attr(tag, name) {
    const m = tag.match(new RegExp(`(?:^|\\s)(?:[\\w:]*:)?${name}="([^"]*)"`));
    return m?.[1] ?? '';
}
function decodeXmlEntities(s) {
    return s
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/&amp;/g, '&');
}
/** Parse <atcfinding:finding .../> elements out of an ATC worklist document. */
function parseAtcWorklist(xml) {
    const findings = [];
    const objects = [];
    // Object containers carry the name/type context for their nested findings.
    const objectBlocks = xml.split(/<(?:[\w]+:)?object\s/).slice(1);
    if (objectBlocks.length === 0) {
        // Fallback: scan findings globally with empty object context
        objectBlocks.push(xml);
    }
    for (const block of objectBlocks) {
        const header = block.slice(0, block.indexOf('>') + 1);
        const objName = attr(header, 'name');
        const objType = attr(header, 'type');
        if (objName)
            objects.push(objName);
        for (const fm of block.matchAll(/<(?:[\w]+:)?finding\s([^>]*?)\/?>(?:<\/(?:[\w]+:)?finding>)?/g)) {
            const f = fm[1];
            findings.push({
                priority: Number(attr(f, 'priority')) || 0,
                check_id: attr(f, 'checkId'),
                check_title: decodeXmlEntities(attr(f, 'checkTitle')),
                message_id: attr(f, 'messageId'),
                message_title: decodeXmlEntities(attr(f, 'messageTitle')),
                object_name: objName,
                object_type: objType,
                location: decodeXmlEntities(attr(f, 'location') || attr(f, 'uri')),
                exempted: attr(f, 'exemptionApproval') !== '',
            });
        }
    }
    findings.sort((a, b) => a.priority - b.priority);
    return { findings, objects };
}
/**
 * Handler: full ATC run for one object.
 *   1. (optional) GET  /sap/bc/adt/atc/customizing        — default variant
 *   2. POST /sap/bc/adt/atc/worklists?checkVariant=<v>    — worklist id (text/plain)
 *   3. POST /sap/bc/adt/atc/runs?worklistId=<id>          — execute run (objectSet XML)
 *   4. GET  /sap/bc/adt/atc/worklists/<id>                — findings (atc.worklist.v1+xml)
 */
async function handleRunAtcCheck(context, args) {
    const { connection, logger } = context;
    try {
        if (!args?.object_name && !args?.object_uri) {
            throw new utils_1.McpError(utils_1.ErrorCode.InvalidParams, 'object_name is required');
        }
        // 1. Resolve variant
        let variant = args.variant;
        if (!variant) {
            const cust = await (0, utils_1.makeAdtRequestWithTimeout)(connection, '/sap/bc/adt/atc/customizing', 'GET', 'default', undefined, undefined, {
                Accept: 'application/xml, application/vnd.sap.atc.customizing-v1+xml',
            });
            variant =
                String(cust.data ?? '').match(/<property\s+name="systemCheckVariant"\s+value="([^"]*)"/)?.[1] ?? 'DEFAULT';
            logger?.info(`RunAtcCheck: using system check variant ${variant}`);
        }
        // 2. Worklist for the variant
        const wlResp = await (0, utils_1.makeAdtRequestWithTimeout)(connection, `/sap/bc/adt/atc/worklists?checkVariant=${encodeURIComponent(variant)}`, 'POST', 'default', undefined, undefined, { Accept: 'text/plain' });
        const worklistId = String(wlResp.data ?? '').trim();
        if (!worklistId || worklistId.includes('<')) {
            throw new utils_1.McpError(utils_1.ErrorCode.InternalError, `ATC worklist creation for variant ${variant} returned unexpected payload: ${String(wlResp.data).slice(0, 200)}`);
        }
        // 3. Execute the run against the object
        const objectUri = (0, resolveAdtUri_1.resolveAdtUri)({
            name: args.object_name,
            type: args.object_type,
            uri: args.object_uri,
            parentName: args.parent_name,
        });
        const maxResults = Number(args.max_results) || 100;
        const runBody = `<?xml version="1.0" encoding="UTF-8"?>` +
            `<atc:run maximumVerdicts="${maxResults}" xmlns:atc="http://www.sap.com/adt/atc">` +
            `<objectSets xmlns:adtcore="http://www.sap.com/adt/core">` +
            `<objectSet kind="inclusive">` +
            `<adtcore:objectReferences>` +
            `<adtcore:objectReference adtcore:uri="${objectUri}"/>` +
            `</adtcore:objectReferences>` +
            `</objectSet>` +
            `</objectSets>` +
            `</atc:run>`;
        const runResp = await (0, utils_1.makeAdtRequestWithTimeout)(connection, `/sap/bc/adt/atc/runs?worklistId=${encodeURIComponent(worklistId)}`, 'POST', 'long', runBody, undefined, { Accept: 'application/xml', 'Content-Type': 'application/xml' });
        const runXml = String(runResp.data ?? '');
        const worklistTimestamp = runXml.match(/worklistTimestamp>([^<]*)</)?.[1];
        // 4. Fetch findings
        const params = {};
        if (args.include_exempted)
            params['includeExemptedFindings'] = 'true';
        if (worklistTimestamp)
            params['timestamp'] = worklistTimestamp;
        const findingsResp = await (0, utils_1.makeAdtRequestWithTimeout)(connection, `/sap/bc/adt/atc/worklists/${encodeURIComponent(worklistId)}`, 'GET', 'long', undefined, params, { Accept: 'application/atc.worklist.v1+xml' });
        const { findings, objects } = parseAtcWorklist(String(findingsResp.data ?? ''));
        const summary = {
            priority_1_errors: findings.filter((f) => f.priority === 1).length,
            priority_2_warnings: findings.filter((f) => f.priority === 2).length,
            priority_3_infos: findings.filter((f) => f.priority === 3).length,
        };
        const result = {
            isError: false,
            content: [
                {
                    type: 'json',
                    json: {
                        object_uri: objectUri,
                        variant,
                        worklist_id: worklistId,
                        atc_clean: findings.length === 0,
                        total_findings: findings.length,
                        summary,
                        checked_objects: objects,
                        findings,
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
        logger?.error('handleRunAtcCheck failed:', error);
        return {
            isError: true,
            content: [{ type: 'text', text: `ADT error: ${String(error)}` }],
        };
    }
}
//# sourceMappingURL=handleRunAtcCheck.js.map