"use strict";
/**
 * @mzc-sap/mcp-abap-adt-auth-broker
 * JWT authentication broker for MCP ABAP ADT server
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthBroker = void 0;
var AuthBroker_1 = require("./AuthBroker");
Object.defineProperty(exports, "AuthBroker", { enumerable: true, get: function () { return AuthBroker_1.AuthBroker; } });
// Store and provider implementations are in separate packages:
// - @mzc-sap/mcp-abap-adt-auth-stores-btp - BTP and ABAP stores
// - @mzc-sap/mcp-abap-adt-auth-stores-xsuaa - XSUAA stores
// - @mzc-sap/mcp-abap-adt-auth-providers - XSUAA and BTP token providers
