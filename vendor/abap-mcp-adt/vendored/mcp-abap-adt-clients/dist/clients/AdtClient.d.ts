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
import type { IAbapConnection, IAdtObject, ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
import { type IAccessControlConfig, type IAccessControlState } from '../core/accessControl';
import { type IBehaviorDefinitionConfig, type IBehaviorDefinitionState } from '../core/behaviorDefinition';
import { type IBehaviorImplementationConfig, type IBehaviorImplementationState } from '../core/behaviorImplementation';
import { type IClassConfig, type IClassState, type ILocalDefinitionsConfig, type ILocalMacrosConfig, type ILocalTestClassConfig, type ILocalTypesConfig } from '../core/class';
import { type IDataElementConfig, type IDataElementState } from '../core/dataElement';
import { type IDomainConfig, type IDomainState } from '../core/domain';
import { type IEnhancementConfig, type IEnhancementState } from '../core/enhancement';
import { type IFunctionGroupConfig, type IFunctionGroupState } from '../core/functionGroup';
import { type IFunctionModuleConfig, type IFunctionModuleState } from '../core/functionModule';
import { type IInterfaceConfig, type IInterfaceState } from '../core/interface';
import { type IMetadataExtensionConfig, type IMetadataExtensionState } from '../core/metadataExtension';
import { type IPackageConfig, type IPackageState } from '../core/package';
import { type IProgramConfig, type IProgramState } from '../core/program';
import { type IAdtServiceBinding } from '../core/service';
import { type IServiceDefinitionConfig, type IServiceDefinitionState } from '../core/serviceDefinition';
import { AdtUtils } from '../core/shared/AdtUtils';
import { type IStructureConfig, type IStructureState } from '../core/structure';
import { type ITableConfig, type ITableState } from '../core/table';
import { type ITableTypeConfig, type ITableTypeState } from '../core/tabletype';
import { AdtRequest } from '../core/transport';
import { type ICdsUnitTestConfig, type ICdsUnitTestState, type IUnitTestConfig, type IUnitTestState } from '../core/unitTest';
import { type IViewConfig, type IViewState } from '../core/view';
export interface IAdtSystemContext {
    masterSystem?: string;
    responsible?: string;
}
export interface IAdtClientOptions {
    enableAcceptCorrection?: boolean;
    masterSystem?: string;
    responsible?: string;
    contentTypes?: import('../core/shared/contentTypes').IAdtContentTypes;
    /** Whether the SAP system uses Unicode encoding. Affects Content-Type headers for source code operations. */
    unicode?: boolean;
}
export declare class AdtClient {
    protected connection: IAbapConnection;
    protected logger: ILogger;
    protected systemContext: IAdtSystemContext;
    protected contentTypes?: import('../core/shared/contentTypes').IAdtContentTypes;
    constructor(connection: IAbapConnection, logger?: ILogger, options?: IAdtClientOptions);
    /**
     * Get high-level operations for Class objects
     * @returns IAdtObject instance for Class operations
     */
    getClass(): IAdtObject<IClassConfig, IClassState>;
    /**
     * Get high-level operations for Program objects
     * @returns IAdtObject instance for Program operations
     */
    getProgram(): IAdtObject<IProgramConfig, IProgramState>;
    /**
     * Get high-level operations for Interface objects
     * @returns IAdtObject instance for Interface operations
     */
    getInterface(): IAdtObject<IInterfaceConfig, IInterfaceState>;
    /**
     * Get high-level operations for Domain objects
     * @returns IAdtObject instance for Domain operations
     */
    getDomain(): IAdtObject<IDomainConfig, IDomainState>;
    /**
     * Get high-level operations for DataElement objects
     * @returns IAdtObject instance for DataElement operations
     */
    getDataElement(): IAdtObject<IDataElementConfig, IDataElementState>;
    /**
     * Get high-level operations for Structure objects
     * @returns IAdtObject instance for Structure operations
     */
    getStructure(): IAdtObject<IStructureConfig, IStructureState>;
    /**
     * Get high-level operations for Table objects
     * @returns IAdtObject instance for Table operations
     */
    getTable(): IAdtObject<ITableConfig, ITableState>;
    /**
     * Get high-level operations for TableType (DDIC Table Type) objects
     * @returns IAdtObject instance for TableType operations
     */
    getTableType(): IAdtObject<ITableTypeConfig, ITableTypeState>;
    /**
     * Get high-level operations for View objects
     * @returns IAdtObject instance for View operations
     */
    getView(): IAdtObject<IViewConfig, IViewState>;
    /**
     * Get high-level operations for FunctionGroup objects
     * @returns IAdtObject instance for FunctionGroup operations
     */
    getFunctionGroup(): IAdtObject<IFunctionGroupConfig, IFunctionGroupState>;
    /**
     * Get high-level operations for FunctionModule objects
     * @returns IAdtObject instance for FunctionModule operations
     */
    getFunctionModule(): IAdtObject<IFunctionModuleConfig, IFunctionModuleState>;
    /**
     * Get high-level operations for Package objects
     * @returns IAdtObject instance for Package operations
     */
    getPackage(): IAdtObject<IPackageConfig, IPackageState>;
    /**
     * Get high-level operations for AccessControl objects
     * @returns IAdtObject instance for AccessControl operations
     */
    getAccessControl(): IAdtObject<IAccessControlConfig, IAccessControlState>;
    /**
     * Get high-level operations for ServiceDefinition objects
     * @returns IAdtObject instance for ServiceDefinition operations
     */
    getServiceDefinition(): IAdtObject<IServiceDefinitionConfig, IServiceDefinitionState>;
    /**
     * Get high-level operations for ServiceBinding objects
     * @returns IAdtServiceBinding instance for ServiceBinding CRUD and lifecycle operations
     */
    getServiceBinding(): IAdtServiceBinding;
    /**
     * @deprecated Use getServiceBinding() instead.
     */
    getService(): IAdtServiceBinding;
    /**
     * Get high-level operations for BehaviorDefinition objects
     * @returns IAdtObject instance for BehaviorDefinition operations
     */
    getBehaviorDefinition(): IAdtObject<IBehaviorDefinitionConfig, IBehaviorDefinitionState>;
    /**
     * Get high-level operations for BehaviorImplementation objects
     * @returns IAdtObject instance for BehaviorImplementation operations
     */
    getBehaviorImplementation(): IAdtObject<IBehaviorImplementationConfig, IBehaviorImplementationState>;
    /**
     * Get high-level operations for MetadataExtension objects
     * @returns IAdtObject instance for MetadataExtension operations
     */
    getMetadataExtension(): IAdtObject<IMetadataExtensionConfig, IMetadataExtensionState>;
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
    getEnhancement(): IAdtObject<IEnhancementConfig, IEnhancementState>;
    /**
     * Get high-level operations for UnitTest objects
     * @returns IAdtObject instance for UnitTest operations
     */
    getUnitTest(): IAdtObject<IUnitTestConfig, IUnitTestState>;
    /**
     * Get high-level operations for CDS UnitTest objects
     * @returns IAdtObject instance for CDS UnitTest operations (extends AdtUnitTest with CDS-specific methods)
     */
    getCdsUnitTest(): IAdtObject<ICdsUnitTestConfig, ICdsUnitTestState>;
    /**
     * Get high-level operations for Request (Transport Request) objects
     * @returns IAdtObject instance for Request operations
     */
    getRequest(): AdtRequest;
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
    getUtils(): AdtUtils;
    /**
     * Get high-level operations for LocalTestClass objects
     * @returns IAdtObject instance for LocalTestClass operations
     */
    getLocalTestClass(): IAdtObject<ILocalTestClassConfig, IClassState>;
    /**
     * Get high-level operations for LocalTypes objects
     * @returns IAdtObject instance for LocalTypes operations
     */
    getLocalTypes(): IAdtObject<ILocalTypesConfig, IClassState>;
    /**
     * Get high-level operations for LocalDefinitions objects
     * @returns IAdtObject instance for LocalDefinitions operations
     */
    getLocalDefinitions(): IAdtObject<ILocalDefinitionsConfig, IClassState>;
    /**
     * Get high-level operations for LocalMacros objects
     * @returns IAdtObject instance for LocalMacros operations
     */
    getLocalMacros(): IAdtObject<ILocalMacrosConfig, IClassState>;
}
//# sourceMappingURL=AdtClient.d.ts.map