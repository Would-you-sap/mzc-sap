"use strict";
/**
 * ADT Clients Package - Main exports
 *
 * Client APIs (Public API):
 * - AdtClient: High-level CRUD operations (validate/create/read/update/delete/activate/check)
 * - AdtRuntimeClient: Runtime operations (stable APIs)
 * - AdtRuntimeClientExperimental: Runtime APIs in progress (may change)
 *
 * @example
 * ```typescript
 * import { AdtClient } from '@mzc-sap/mcp-abap-adt-clients';
 *
 * const client = new AdtClient(connection);
 * await client.getProgram().create({
 *   programName: 'ZTEST',
 *   packageName: 'ZPACKAGE',
 *   description: 'Test program',
 * });
 * await client.getProgram().read({ programName: 'ZTEST' });
 * ```
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveContentTypes = exports.isModernAdtSystem = exports.getSystemInformation = exports.isEndpointInDiscovery = exports.fetchDiscoveryEndpoints = exports.AdtContentTypesModern = exports.AdtContentTypesBase = exports.AdtServiceBinding = exports.AdtService = exports.DebuggerSessionClient = exports.createAdtClient = exports.AdtRuntimeClientExperimental = exports.AdtRuntimeClient = exports.AdtExecutor = exports.AdtClientsWS = exports.AdtClientLegacy = exports.AdtClient = exports.BatchRecordingConnection = exports.AdtRuntimeClientBatch = exports.AdtClientBatch = void 0;
var AdtClientBatch_1 = require("./batch/AdtClientBatch");
Object.defineProperty(exports, "AdtClientBatch", { enumerable: true, get: function () { return AdtClientBatch_1.AdtClientBatch; } });
var AdtRuntimeClientBatch_1 = require("./batch/AdtRuntimeClientBatch");
Object.defineProperty(exports, "AdtRuntimeClientBatch", { enumerable: true, get: function () { return AdtRuntimeClientBatch_1.AdtRuntimeClientBatch; } });
var BatchRecordingConnection_1 = require("./batch/BatchRecordingConnection");
Object.defineProperty(exports, "BatchRecordingConnection", { enumerable: true, get: function () { return BatchRecordingConnection_1.BatchRecordingConnection; } });
var AdtClient_1 = require("./clients/AdtClient");
Object.defineProperty(exports, "AdtClient", { enumerable: true, get: function () { return AdtClient_1.AdtClient; } });
var AdtClientLegacy_1 = require("./clients/AdtClientLegacy");
Object.defineProperty(exports, "AdtClientLegacy", { enumerable: true, get: function () { return AdtClientLegacy_1.AdtClientLegacy; } });
var AdtClientsWS_1 = require("./clients/AdtClientsWS");
Object.defineProperty(exports, "AdtClientsWS", { enumerable: true, get: function () { return AdtClientsWS_1.AdtClientsWS; } });
var AdtExecutor_1 = require("./clients/AdtExecutor");
Object.defineProperty(exports, "AdtExecutor", { enumerable: true, get: function () { return AdtExecutor_1.AdtExecutor; } });
var AdtRuntimeClient_1 = require("./clients/AdtRuntimeClient");
Object.defineProperty(exports, "AdtRuntimeClient", { enumerable: true, get: function () { return AdtRuntimeClient_1.AdtRuntimeClient; } });
var AdtRuntimeClientExperimental_1 = require("./clients/AdtRuntimeClientExperimental");
Object.defineProperty(exports, "AdtRuntimeClientExperimental", { enumerable: true, get: function () { return AdtRuntimeClientExperimental_1.AdtRuntimeClientExperimental; } });
var createAdtClient_1 = require("./clients/createAdtClient");
Object.defineProperty(exports, "createAdtClient", { enumerable: true, get: function () { return createAdtClient_1.createAdtClient; } });
var DebuggerSessionClient_1 = require("./clients/DebuggerSessionClient");
Object.defineProperty(exports, "DebuggerSessionClient", { enumerable: true, get: function () { return DebuggerSessionClient_1.DebuggerSessionClient; } });
var service_1 = require("./core/service");
Object.defineProperty(exports, "AdtService", { enumerable: true, get: function () { return service_1.AdtService; } });
Object.defineProperty(exports, "AdtServiceBinding", { enumerable: true, get: function () { return service_1.AdtServiceBinding; } });
var contentTypes_1 = require("./core/shared/contentTypes");
Object.defineProperty(exports, "AdtContentTypesBase", { enumerable: true, get: function () { return contentTypes_1.AdtContentTypesBase; } });
Object.defineProperty(exports, "AdtContentTypesModern", { enumerable: true, get: function () { return contentTypes_1.AdtContentTypesModern; } });
var discoveryEndpoints_1 = require("./utils/discoveryEndpoints");
Object.defineProperty(exports, "fetchDiscoveryEndpoints", { enumerable: true, get: function () { return discoveryEndpoints_1.fetchDiscoveryEndpoints; } });
Object.defineProperty(exports, "isEndpointInDiscovery", { enumerable: true, get: function () { return discoveryEndpoints_1.isEndpointInDiscovery; } });
var systemInfo_1 = require("./utils/systemInfo");
Object.defineProperty(exports, "getSystemInformation", { enumerable: true, get: function () { return systemInfo_1.getSystemInformation; } });
Object.defineProperty(exports, "isModernAdtSystem", { enumerable: true, get: function () { return systemInfo_1.isModernAdtSystem; } });
Object.defineProperty(exports, "resolveContentTypes", { enumerable: true, get: function () { return systemInfo_1.resolveContentTypes; } });
