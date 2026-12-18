"use strict";
/**
 * GetBadiImplementations — read-only BAdI implementation discovery.
 *
 * Use case: symptom analysis on standard SAP BAdIs. When an error
 * occurs in a standard transaction or BAPI that runs through a BAdI
 * (e.g. PO BAPI error → ME_PROCESS_PO_CUST), this handler returns the
 * customer (Z* and Y*) implementations registered against that BAdI def
 * — including the implementing class name — so the user can read the
 * impl source via GetClass and find the bug.
 *
 * Backend (two paths):
 *   ECC (SAP_VERSION=ECC) — routes through the ZMCP_ADT_DDIC_BADI function
 *     module via the OData FunctionImport `DdicBadi` (legacy kernels lack
 *     the ADT datapreview endpoint).
 *   S/4HANA / modern on-prem (default) — reads the classic BAdI tables
 *     (SXS_ATTR / SXS_INTER / SXC_EXIT / SXC_ATTR / SXC_CLASS / SXC_IMPSWH)
 *     directly via the ADT Data Preview API. Same schema/logic as the ECC
 *     bridge FM, expressed as single-table SELECTs (Data Preview has no
 *     JOIN; results are joined in code via IN() lists).
 *
 * Coverage:
 *   classic BAdI (SE18/SE19): full
 *   kernel/new BAdI (SE20 enhancement spot) not in SXS_ATTR: kind='unknown'
 *
 * Companion ABAP source (ECC path): abap/zmcp_adt_ddic_badi_ecc.abap
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.TOOL_DEFINITION = void 0;
exports.handleGetBadiImplementations = handleGetBadiImplementations;
const clients_1 = require("../../../lib/clients");
const rfcBackend_1 = require("../../../lib/rfcBackend");
const utils_1 = require("../../../lib/utils");
const handleGetSqlQuery_1 = require("../../system/readonly/handleGetSqlQuery");
exports.TOOL_DEFINITION = {
    name: 'GetBadiImplementations',
    available_in: ['onprem', 'legacy'],
    description: "[read-only] Find implementations of a (classic) BAdI definition. Use during symptom analysis when a standard SAP BAdI is implicated — answers 'which Z class extends this standard BAdI?'. Example flow: PO BAPI error → ME_PROCESS_PO_CUST → list Z impls → read the impl class source via GetClass to find the bug. Works on S/4HANA / modern on-prem via the ADT Data Preview API (classic BAdI tables); ECC routes through the ZMCP_ADT_DDIC_BADI bridge FM. Classic BAdI only; kernel/new BAdI returns kind='unknown'.",
    inputSchema: {
        type: 'object',
        properties: {
            badi_definition: {
                type: 'string',
                description: 'BAdI definition name (e.g., ME_PROCESS_PO_CUST). Will be uppercased.',
            },
            customer_only: {
                type: 'boolean',
                description: 'Restrict to Z*/Y* implementations. Default: true. Set false to include SAP-shipped implementations.',
                default: true,
            },
            active_only: {
                type: 'boolean',
                description: 'Restrict to active implementations only. Default: true.',
                default: true,
            },
            include_methods: {
                type: 'boolean',
                description: 'Include the list of redefined method names per implementation (from SXC_IMPSWH). Default: true.',
                default: true,
            },
        },
        required: ['badi_definition'],
    },
};
/** Run one ADT Data Preview SQL query, return parsed rows (reuses GetSqlQuery path). */
async function runSql(client, sql, rowNumber, logger) {
    const response = await client
        .getUtils()
        .getSqlQuery({ sql_query: sql, row_number: rowNumber });
    if (response.status === 200 && response.data) {
        return (0, handleGetSqlQuery_1.parseSqlQueryXml)(response.data, sql, rowNumber, logger);
    }
    throw new Error(`Data Preview query failed (status ${response.status})`);
}
const sqlList = (names) => names.map((n) => `'${String(n).replace(/'/g, '')}'`).join(',');
/**
 * S/4HANA / modern on-prem path: read classic BAdI tables via Data Preview.
 * Mirrors the ECC bridge FM logic (SXS_ATTR/SXS_INTER/SXC_EXIT/SXC_ATTR/
 * SXC_CLASS/TADIR/SXC_IMPSWH) using single-table SELECTs + IN() joins in code.
 */
async function getBadiImplsViaSql(context, def, customerOnly, activeOnly, includeMethods) {
    const { connection, logger } = context;
    const client = (0, clients_1.createAdtClient)(connection, logger);
    // 1) classic def header — existence check in SXS_ATTR
    const attr = await runSql(client, `SELECT exit_name FROM sxs_attr WHERE exit_name = '${def}'`, 1, logger);
    if (!attr.rows || attr.rows.length === 0) {
        return {
            success: true,
            path: 's4-datapreview',
            badi_definition: def,
            kind: 'unknown',
            interface: '',
            multi_use: null,
            filter_dependent: null,
            total_implementations: 0,
            implementations: [],
            message: `BAdI def ${def} not found in SXS_ATTR (classic). Kernel/new BAdI lookup not implemented.`,
        };
    }
    // 2) def -> interface
    const interRows = await runSql(client, `SELECT inter_name FROM sxs_inter WHERE exit_name = '${def}'`, 5, logger);
    const iface = String(interRows.rows?.[0]?.INTER_NAME ?? '').trim();
    // 3) implementation names for this def (SXC_EXIT, dedup filter rows in code)
    const exitRows = await runSql(client, `SELECT imp_name FROM sxc_exit WHERE exit_name = '${def}'`, 500, logger);
    let implNames = [
        ...new Set((exitRows.rows ?? [])
            .map((r) => String(r.IMP_NAME ?? '').trim())
            .filter((v) => v.length > 0)),
    ];
    // 4) customer_only filter (Z*/Y*)
    if (customerOnly) {
        implNames = implNames.filter((n) => n.startsWith('Z') || n.startsWith('Y'));
    }
    if (implNames.length === 0) {
        return {
            success: true,
            path: 's4-datapreview',
            badi_definition: def,
            kind: 'classic',
            interface: iface,
            multi_use: null,
            filter_dependent: null,
            total_implementations: 0,
            implementations: [],
            message: `BAdI ${def}: 0 ${customerOnly ? 'customer ' : ''}implementation(s).`,
        };
    }
    const inImpls = sqlList(implNames);
    // 5) active flag per impl (SXC_ATTR) — active if any row has ACTIVE='X'
    const activeSet = new Set();
    try {
        const actRows = await runSql(client, `SELECT imp_name, active FROM sxc_attr WHERE imp_name IN (${inImpls})`, 500, logger);
        for (const r of actRows.rows ?? []) {
            if (String(r.ACTIVE ?? '').trim() === 'X') {
                activeSet.add(String(r.IMP_NAME ?? '').trim());
            }
        }
    }
    catch (e) {
        logger?.warn(`GetBadiImplementations: SXC_ATTR lookup failed: ${String(e)}`);
    }
    // 6) active_only filter
    let kept = implNames;
    if (activeOnly)
        kept = implNames.filter((n) => activeSet.has(n));
    // 7) impl -> class (SXC_CLASS, filtered by interface)
    const classMap = new Map();
    if (iface && kept.length > 0) {
        try {
            const clsRows = await runSql(client, `SELECT imp_name, imp_class FROM sxc_class WHERE inter_name = '${iface}' AND imp_name IN (${sqlList(kept)})`, 500, logger);
            for (const r of clsRows.rows ?? []) {
                const cls = String(r.IMP_CLASS ?? '').trim();
                if (cls)
                    classMap.set(String(r.IMP_NAME ?? '').trim(), cls);
            }
        }
        catch (e) {
            logger?.warn(`GetBadiImplementations: SXC_CLASS lookup failed: ${String(e)}`);
        }
    }
    // 8) class -> package (TADIR)
    const pkgMap = new Map();
    const classes = [...new Set([...classMap.values()])];
    if (classes.length > 0) {
        try {
            const tadirRows = await runSql(client, `SELECT obj_name, devclass FROM tadir WHERE pgmid = 'R3TR' AND object = 'CLAS' AND obj_name IN (${sqlList(classes)})`, 500, logger);
            for (const r of tadirRows.rows ?? []) {
                pkgMap.set(String(r.OBJ_NAME ?? '').trim(), String(r.DEVCLASS ?? '').trim());
            }
        }
        catch (e) {
            logger?.warn(`GetBadiImplementations: TADIR lookup failed: ${String(e)}`);
        }
    }
    // 9) impl -> redefined methods (SXC_IMPSWH, filtered by interface)
    const methodsMap = new Map();
    if (includeMethods && iface && kept.length > 0) {
        try {
            const mRows = await runSql(client, `SELECT imp_name, metho_name FROM sxc_impswh WHERE inter_name = '${iface}' AND imp_name IN (${sqlList(kept)})`, 2000, logger);
            for (const r of mRows.rows ?? []) {
                const imp = String(r.IMP_NAME ?? '').trim();
                const m = String(r.METHO_NAME ?? '').trim();
                if (!imp || !m)
                    continue;
                const arr = methodsMap.get(imp) ?? [];
                arr.push(m);
                methodsMap.set(imp, arr);
            }
        }
        catch (e) {
            logger?.warn(`GetBadiImplementations: SXC_IMPSWH lookup failed: ${String(e)}`);
        }
    }
    const implementations = kept.map((imp) => {
        const cls = classMap.get(imp) ?? '';
        return {
            impl_name: imp,
            impl_class: cls,
            active: activeSet.has(imp),
            package: (cls && pkgMap.get(cls)) || '',
            methods_redefined: methodsMap.get(imp) ?? [],
        };
    });
    return {
        success: true,
        path: 's4-datapreview',
        badi_definition: def,
        kind: 'classic',
        interface: iface,
        multi_use: null,
        filter_dependent: null,
        total_implementations: implementations.length,
        implementations,
        message: `BAdI ${def}: ${implementations.length} impl(s) via Data Preview, kind=classic.`,
    };
}
async function handleGetBadiImplementations(context, args) {
    const { connection, logger } = context;
    try {
        if (!args?.badi_definition) {
            return (0, utils_1.return_error)(new Error('badi_definition is required'));
        }
        const badi_definition = String(args.badi_definition).toUpperCase();
        const customer_only = args.customer_only !== false;
        const active_only = args.active_only !== false;
        const include_methods = args.include_methods !== false;
        logger?.info(`GetBadiImplementations: badi=${badi_definition}, customer_only=${customer_only}, active_only=${active_only}, include_methods=${include_methods}`);
        // Guard: classic BAdI definition names are CHAR(20) (SXS_ATTR-EXIT_NAME).
        // An over-length value can never match; on the S/4 Data Preview path it also
        // makes ADT reject the over-length WHERE literal with a raw HTTP 400. Return
        // the documented kind='unknown' shape instead of leaking that 400.
        if (badi_definition.length > 20) {
            return (0, utils_1.return_response)({
                data: JSON.stringify({
                    success: true,
                    path: 'validation',
                    badi_definition,
                    kind: 'unknown',
                    interface: '',
                    multi_use: null,
                    filter_dependent: null,
                    total_implementations: 0,
                    implementations: [],
                    message: `BAdI definition name '${badi_definition}' exceeds 20 chars (SXS_ATTR-EXIT_NAME is CHAR(20)); not a valid classic BAdI definition.`,
                }, null, 2),
            });
        }
        // S/4HANA / modern on-prem: native Data Preview path
        if (process.env.SAP_VERSION?.toUpperCase() !== 'ECC') {
            const result = await getBadiImplsViaSql(context, badi_definition, customer_only, active_only, include_methods);
            return (0, utils_1.return_response)({
                data: JSON.stringify(result, null, 2),
            });
        }
        // ECC: RFC bridge path (ZMCP_ADT_DDIC_BADI)
        const fmResult = await (0, rfcBackend_1.callDdicBadi)(connection, {
            badi_definition,
            customer_only,
            active_only,
            include_methods,
        });
        if (fmResult.subrc !== 0) {
            return (0, utils_1.return_error)(new Error(`ZMCP_ADT_DDIC_BADI returned subrc=${fmResult.subrc}: ${fmResult.message}`));
        }
        const parsed = (fmResult.result ?? {});
        return (0, utils_1.return_response)({
            data: JSON.stringify({
                success: true,
                path: 'ecc-odata-rfc',
                message: fmResult.message,
                badi_definition: parsed.badi_definition ?? badi_definition,
                kind: parsed.kind ?? 'unknown',
                interface: parsed.interface ?? '',
                multi_use: parsed.multi_use ?? false,
                filter_dependent: parsed.filter_dependent ?? false,
                total_implementations: parsed.implementations?.length ?? 0,
                implementations: parsed.implementations ?? [],
            }, null, 2),
        });
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        logger?.error(`GetBadiImplementations error: ${errorMessage}`);
        return (0, utils_1.return_error)(new Error(errorMessage));
    }
}
//# sourceMappingURL=handleGetBadiImplementations.js.map