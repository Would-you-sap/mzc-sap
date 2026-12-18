"use strict";
/**
 * View read operations
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.getViewMetadata = getViewMetadata;
exports.getViewSource = getViewSource;
exports.getView = getView;
exports.getViewTransport = getViewTransport;
const contentTypes_1 = require("../../constants/contentTypes");
const internalUtils_1 = require("../../utils/internalUtils");
const noopLogger_1 = require("../../utils/noopLogger");
const timeouts_1 = require("../../utils/timeouts");
const AdtUtils_1 = require("../shared/AdtUtils");
function getUtils(connection) {
    return new AdtUtils_1.AdtUtils(connection, noopLogger_1.noopLogger);
}
/**
 * Get ABAP view metadata (without source code)
 */
async function getViewMetadata(connection, viewName, options) {
    return getUtils(connection).readObjectMetadata('view', viewName, undefined, options);
}
/**
 * Get ABAP view source code
 */
async function getViewSource(connection, viewName, version, options) {
    return getUtils(connection).readObjectSource('view', viewName, undefined, version, options);
}
/**
 * Get ABAP view (source code by default for backward compatibility)
 * @deprecated Use getViewSource() or getViewMetadata() instead
 */
async function getView(connection, viewName) {
    return getViewSource(connection, viewName);
}
/**
 * Get transport request for ABAP view
 * @param connection - SAP connection
 * @param viewName - View name
 * @returns Transport request information
 */
async function getViewTransport(connection, viewName, options) {
    const encodedName = (0, internalUtils_1.encodeSapObjectName)(viewName);
    const query = options?.withLongPolling ? '?withLongPolling=true' : '';
    const url = `/sap/bc/adt/ddic/ddl/sources/${encodedName}/transport${query}`;
    return connection.makeAdtRequest({
        url,
        method: 'GET',
        timeout: (0, timeouts_1.getTimeout)('default'),
        headers: {
            Accept: options?.accept ?? contentTypes_1.ACCEPT_TRANSPORT,
        },
    });
}
