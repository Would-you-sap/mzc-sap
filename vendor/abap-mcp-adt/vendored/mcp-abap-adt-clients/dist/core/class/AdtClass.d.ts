/**
 * AdtClass - High-level CRUD operations for Class objects
 *
 * Implements IAdtObject interface with automatic operation chains,
 * error handling, and resource cleanup.
 *
 * Uses low-level functions directly (not Builder classes).
 *
 * Session management:
 * - stateful: only when doing lock operations
 * - stateless: obligatory after unlock
 * - If no lock/unlock, no stateful needed
 *
 * Operation chains:
 * - Create: validate → create → check → lock → check(inactive) → update → unlock → check → activate
 * - Update: lock → check(inactive) → update → unlock → check → activate
 * - Delete: check(deletion) → delete
 */
import { type IAdtResponse as AxiosResponse, type IAbapConnection, type IAdtObject, type IAdtOperationOptions, type ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { IAdtSystemContext } from '../../clients/AdtClient';
import type { IAdtContentTypes } from '../shared/contentTypes';
import type { IReadOptions } from '../shared/types';
import type { IClassConfig, IClassState } from './types';
export declare class AdtClass implements IAdtObject<IClassConfig, IClassState> {
    protected readonly connection: IAbapConnection;
    protected readonly logger?: ILogger;
    protected readonly systemContext: IAdtSystemContext;
    protected readonly contentTypes?: IAdtContentTypes;
    readonly objectType: string;
    constructor(connection: IAbapConnection, logger?: ILogger, systemContext?: IAdtSystemContext, contentTypes?: IAdtContentTypes);
    /**
     * Validate class configuration before creation
     */
    validate(config: Partial<IClassConfig>): Promise<IClassState>;
    /**
     * Create class with full operation chain
     */
    create(config: IClassConfig, options?: IAdtOperationOptions): Promise<IClassState>;
    /**
     * Read class
     */
    read(config: Partial<IClassConfig>, version?: 'active' | 'inactive', options?: IReadOptions): Promise<IClassState | undefined>;
    /**
     * Read class metadata (object characteristics: package, responsible, description, etc.)
     */
    readMetadata(config: Partial<IClassConfig>, options?: IReadOptions): Promise<IClassState>;
    /**
     * Update class with full operation chain
     * Always starts with lock
     * If options.lockHandle is provided, performs only low-level update without lock/check/unlock chain
     */
    update(config: Partial<IClassConfig>, options?: IAdtOperationOptions): Promise<IClassState>;
    /**
     * Delete class
     */
    delete(config: Partial<IClassConfig>): Promise<IClassState>;
    /**
     * Activate class
     * No stateful needed - uses same session/cookies
     */
    activate(config: Partial<IClassConfig>): Promise<IClassState>;
    /**
     * Check class
     */
    check(config: Partial<IClassConfig>, status?: string): Promise<IClassState>;
    /**
     * Lock class
     */
    lock(config: Partial<IClassConfig>): Promise<string>;
    /**
     * Unlock class
     */
    unlock(config: Partial<IClassConfig>, lockHandle: string): Promise<IClassState>;
    /**
     * Lock test classes (local classes) for modification
     * Uses parent class lock - sufficient for updating testclasses include
     */
    lockTestClasses(config: Partial<IClassConfig>): Promise<string>;
    /**
     * Unlock test classes (local classes)
     * Uses parent class unlock
     */
    unlockTestClasses(config: Partial<IClassConfig>, lockHandle: string): Promise<AxiosResponse>;
    /**
     * Check test class code (local class)
     */
    checkTestClass(config: Partial<IClassConfig> & {
        testClassCode: string;
    }, version?: 'active' | 'inactive'): Promise<AxiosResponse>;
    /**
     * Update test classes (local classes) with full operation chain
     * Always starts with lock of parent class
     */
    updateTestClasses(config: Partial<IClassConfig> & {
        testClassCode: string;
    }): Promise<AxiosResponse>;
    /**
     * Activate test classes (local classes)
     */
    activateTestClasses(config: Partial<IClassConfig> & {
        testClassName: string;
    }): Promise<AxiosResponse>;
    /**
     * Read transport request information for the class
     */
    readTransport(config: Partial<IClassConfig>, options?: {
        withLongPolling?: boolean;
    }): Promise<IClassState>;
}
//# sourceMappingURL=AdtClass.d.ts.map