"use strict";
/**
 * Feed Reader
 *
 * Provides functions for accessing feed repository:
 * - Get feeds
 * - Get feed variants
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFeeds = getFeeds;
exports.getFeedVariants = getFeedVariants;
const timeouts_1 = require("../../utils/timeouts");
/**
 * Get feeds
 *
 * @param connection - ABAP connection
 * @returns Axios response with feeds
 */
async function getFeeds(connection) {
    const url = `/sap/bc/adt/feeds`;
    return connection.makeAdtRequest({
        url,
        method: 'GET',
        timeout: (0, timeouts_1.getTimeout)('default'),
        headers: {
            Accept: 'application/xml',
        },
    });
}
/**
 * Get feed variants
 *
 * @param connection - ABAP connection
 * @returns Axios response with feed variants
 */
async function getFeedVariants(connection) {
    const url = `/sap/bc/adt/feeds/variants`;
    return connection.makeAdtRequest({
        url,
        method: 'GET',
        timeout: (0, timeouts_1.getTimeout)('default'),
        headers: {
            Accept: 'application/xml',
        },
    });
}
