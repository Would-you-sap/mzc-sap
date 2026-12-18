"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkAccessControl = checkAccessControl;
const checkRun_1 = require("../../utils/checkRun");
/**
 * Check access control syntax
 */
async function checkAccessControl(connection, accessControlName, version = 'inactive', sourceCode) {
    const response = await (0, checkRun_1.runCheckRun)(connection, 'access_control', accessControlName, version, 'abapCheckRun', sourceCode);
    const checkResult = (0, checkRun_1.parseCheckRunResponse)(response);
    if (checkResult.has_errors) {
        const errorMessages = checkResult.errors.map((err) => err.text).join('; ');
        throw new Error(`Access control check failed: ${errorMessages}`);
    }
    return response;
}
