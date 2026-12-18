"use strict";
/**
 * AdtClient - High-level ADT Object Operations Client
 *
 * Provides simplified CRUD operations with automatic operation chains,
 * error handling, and resource cleanup.
 *
 * AdtClient provides high-level methods that encapsulate complex operation chains:
 * - Create: validate → create → check → lock → check(inactive) → update → unlock → check → activate
 * - Update: lock → check(inactive) → update → unlock → check → activate
 * - Delete: check(deletion) → delete
 *
 * Each factory method returns an IAdtObject instance that can be used
 * to perform operations on a specific object type.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdtClient = void 0;
const accessControl_1 = require("../core/accessControl");
const behaviorDefinition_1 = require("../core/behaviorDefinition");
const behaviorImplementation_1 = require("../core/behaviorImplementation");
const class_1 = require("../core/class");
const dataElement_1 = require("../core/dataElement");
const domain_1 = require("../core/domain");
const enhancement_1 = require("../core/enhancement");
const functionGroup_1 = require("../core/functionGroup");
const functionModule_1 = require("../core/functionModule");
const interface_1 = require("../core/interface");
const metadataExtension_1 = require("../core/metadataExtension");
const package_1 = require("../core/package");
const program_1 = require("../core/program");
const service_1 = require("../core/service");
const serviceDefinition_1 = require("../core/serviceDefinition");
const AdtUtils_1 = require("../core/shared/AdtUtils");
const structure_1 = require("../core/structure");
const table_1 = require("../core/table");
const tabletype_1 = require("../core/tabletype");
const transport_1 = require("../core/transport");
const unitTest_1 = require("../core/unitTest");
const view_1 = require("../core/view");
class AdtClient {
    connection;
    logger;
    systemContext;
    contentTypes;
    constructor(connection, logger, options) {
        this.connection = connection;
        this.logger = logger ?? {
            debug: () => { },
            info: () => { },
            warn: () => { },
            error: () => { },
        };
        this.systemContext = {
            masterSystem: options?.masterSystem,
            responsible: options?.responsible,
        };
        this.contentTypes = options?.contentTypes;
        if (options?.enableAcceptCorrection !== undefined) {
            const { setAcceptCorrectionEnabled, wrapConnectionAcceptNegotiation, getAcceptCorrectionEnabled, } = require('../utils/acceptNegotiation');
            setAcceptCorrectionEnabled(options.enableAcceptCorrection);
            const shouldWrap = options.enableAcceptCorrection ?? getAcceptCorrectionEnabled();
            if (shouldWrap) {
                wrapConnectionAcceptNegotiation(this.connection, this.logger);
            }
        }
        else {
            const { getAcceptCorrectionEnabled, wrapConnectionAcceptNegotiation, } = require('../utils/acceptNegotiation');
            if (getAcceptCorrectionEnabled()) {
                wrapConnectionAcceptNegotiation(this.connection, this.logger);
            }
        }
    }
    /**
     * Get high-level operations for Class objects
     * @returns IAdtObject instance for Class operations
     */
    getClass() {
        return new class_1.AdtClass(this.connection, this.logger, this.systemContext, this.contentTypes);
    }
    /**
     * Get high-level operations for Program objects
     * @returns IAdtObject instance for Program operations
     */
    getProgram() {
        return new program_1.AdtProgram(this.connection, this.logger, this.systemContext, this.contentTypes);
    }
    /**
     * Get high-level operations for Interface objects
     * @returns IAdtObject instance for Interface operations
     */
    getInterface() {
        return new interface_1.AdtInterface(this.connection, this.logger, this.systemContext);
    }
    /**
     * Get high-level operations for Domain objects
     * @returns IAdtObject instance for Domain operations
     */
    getDomain() {
        return new domain_1.AdtDomain(this.connection, this.logger, this.systemContext);
    }
    /**
     * Get high-level operations for DataElement objects
     * @returns IAdtObject instance for DataElement operations
     */
    getDataElement() {
        return new dataElement_1.AdtDataElement(this.connection, this.logger, this.systemContext);
    }
    /**
     * Get high-level operations for Structure objects
     * @returns IAdtObject instance for Structure operations
     */
    getStructure() {
        return new structure_1.AdtStructure(this.connection, this.logger, this.systemContext);
    }
    /**
     * Get high-level operations for Table objects
     * @returns IAdtObject instance for Table operations
     */
    getTable() {
        return new table_1.AdtTable(this.connection, this.logger, this.systemContext);
    }
    /**
     * Get high-level operations for TableType (DDIC Table Type) objects
     * @returns IAdtObject instance for TableType operations
     */
    getTableType() {
        return new tabletype_1.AdtDdicTableType(this.connection, this.logger, this.systemContext);
    }
    /**
     * Get high-level operations for View objects
     * @returns IAdtObject instance for View operations
     */
    getView() {
        return new view_1.AdtView(this.connection, this.logger, this.systemContext);
    }
    /**
     * Get high-level operations for FunctionGroup objects
     * @returns IAdtObject instance for FunctionGroup operations
     */
    getFunctionGroup() {
        return new functionGroup_1.AdtFunctionGroup(this.connection, this.logger, this.systemContext, this.contentTypes);
    }
    /**
     * Get high-level operations for FunctionModule objects
     * @returns IAdtObject instance for FunctionModule operations
     */
    getFunctionModule() {
        return new functionModule_1.AdtFunctionModule(this.connection, this.logger, this.systemContext, this.contentTypes);
    }
    /**
     * Get high-level operations for Package objects
     * @returns IAdtObject instance for Package operations
     */
    getPackage() {
        return new package_1.AdtPackage(this.connection, this.logger, this.systemContext);
    }
    /**
     * Get high-level operations for AccessControl objects
     * @returns IAdtObject instance for AccessControl operations
     */
    getAccessControl() {
        return new accessControl_1.AdtAccessControl(this.connection, this.logger, this.systemContext);
    }
    /**
     * Get high-level operations for ServiceDefinition objects
     * @returns IAdtObject instance for ServiceDefinition operations
     */
    getServiceDefinition() {
        return new serviceDefinition_1.AdtServiceDefinition(this.connection, this.logger, this.systemContext);
    }
    /**
     * Get high-level operations for ServiceBinding objects
     * @returns IAdtServiceBinding instance for ServiceBinding CRUD and lifecycle operations
     */
    getServiceBinding() {
        return new service_1.AdtServiceBinding(this.connection, this.logger);
    }
    /**
     * @deprecated Use getServiceBinding() instead.
     */
    getService() {
        return this.getServiceBinding();
    }
    /**
     * Get high-level operations for BehaviorDefinition objects
     * @returns IAdtObject instance for BehaviorDefinition operations
     */
    getBehaviorDefinition() {
        return new behaviorDefinition_1.AdtBehaviorDefinition(this.connection, this.logger, this.systemContext);
    }
    /**
     * Get high-level operations for BehaviorImplementation objects
     * @returns IAdtObject instance for BehaviorImplementation operations
     */
    getBehaviorImplementation() {
        return new behaviorImplementation_1.AdtBehaviorImplementation(this.connection, this.logger);
    }
    /**
     * Get high-level operations for MetadataExtension objects
     * @returns IAdtObject instance for MetadataExtension operations
     */
    getMetadataExtension() {
        return new metadataExtension_1.AdtMetadataExtension(this.connection, this.logger, this.systemContext);
    }
    /**
     * Get high-level operations for Enhancement objects
     * Supports multiple enhancement types:
     * - Enhancement Implementation (ENHO)
     * - BAdI Implementation
     * - Source Code Plugin (with source code)
     * - Enhancement Spot (ENHS)
     * - BAdI Enhancement Spot
     * @returns IAdtObject instance for Enhancement operations
     */
    getEnhancement() {
        return new enhancement_1.AdtEnhancement(this.connection, this.logger, this.systemContext);
    }
    /**
     * Get high-level operations for UnitTest objects
     * @returns IAdtObject instance for UnitTest operations
     */
    getUnitTest() {
        return new unitTest_1.AdtUnitTest(this.connection, this.logger);
    }
    /**
     * Get high-level operations for CDS UnitTest objects
     * @returns IAdtObject instance for CDS UnitTest operations (extends AdtUnitTest with CDS-specific methods)
     */
    getCdsUnitTest() {
        return new unitTest_1.AdtCdsUnitTest(this.connection, this.logger);
    }
    /**
     * Get high-level operations for Request (Transport Request) objects
     * @returns IAdtObject instance for Request operations
     */
    getRequest() {
        return new transport_1.AdtRequest(this.connection, this.logger, this.systemContext);
    }
    /**
     * Get utility functions (NOT CRUD operations)
     * Provides access to cross-cutting ADT utility functions:
     * - Search operations
     * - Where-used analysis
     * - Inactive objects management
     * - Group activation/deletion
     * - Object metadata and source code reading
     * - SQL queries and table contents
     *
     * @returns AdtUtils instance for utility operations
     */
    getUtils() {
        return new AdtUtils_1.AdtUtils(this.connection, this.logger);
    }
    /**
     * Get high-level operations for LocalTestClass objects
     * @returns IAdtObject instance for LocalTestClass operations
     */
    getLocalTestClass() {
        return new class_1.AdtLocalTestClass(this.connection, this.logger, this.systemContext, this.contentTypes);
    }
    /**
     * Get high-level operations for LocalTypes objects
     * @returns IAdtObject instance for LocalTypes operations
     */
    getLocalTypes() {
        return new class_1.AdtLocalTypes(this.connection, this.logger, this.systemContext, this.contentTypes);
    }
    /**
     * Get high-level operations for LocalDefinitions objects
     * @returns IAdtObject instance for LocalDefinitions operations
     */
    getLocalDefinitions() {
        return new class_1.AdtLocalDefinitions(this.connection, this.logger, this.systemContext, this.contentTypes);
    }
    /**
     * Get high-level operations for LocalMacros objects
     * @returns IAdtObject instance for LocalMacros operations
     */
    getLocalMacros() {
        return new class_1.AdtLocalMacros(this.connection, this.logger, this.systemContext, this.contentTypes);
    }
}
exports.AdtClient = AdtClient;
