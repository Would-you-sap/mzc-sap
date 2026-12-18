/**
 * AdtView - High-level CRUD operations for View (DDLS) objects
 *
 * Implements IAdtObject interface with automatic operation chains,
 * error handling, and resource cleanup.
 *
 * Uses low-level functions directly (not Builder classes).
 *
 * Session management:
 * - stateful: only when doing lock/update/unlock operations
 * - stateless: obligatory after unlock
 * - If no lock/unlock, no stateful needed
 * - activate uses same session/cookies (no stateful needed)
 *
 * Operation chains:
 * - Create: validate → create → check → lock → check(inactive) → update → unlock → check → activate
 * - Update: lock → check(inactive) → update → unlock → check → activate
 * - Delete: check(deletion) → delete
 */
import type { IAbapConnection, IAdtObject, IAdtOperationOptions, ILogger } from '@mzc-sap/mcp-abap-adt-interfaces';
import type { IAdtSystemContext } from '../../clients/AdtClient';
import type { IReadOptions } from '../shared/types';
import type { IViewConfig, IViewState } from './types';
export declare class AdtView implements IAdtObject<IViewConfig, IViewState> {
    protected readonly connection: IAbapConnection;
    protected readonly logger?: ILogger;
    protected readonly systemContext: IAdtSystemContext;
    readonly objectType: string;
    constructor(connection: IAbapConnection, logger?: ILogger, systemContext?: IAdtSystemContext);
    /**
     * Validate view configuration before creation
     */
    validate(config: Partial<IViewConfig>): Promise<IViewState>;
    /**
     * Create view with full operation chain
     */
    create(config: IViewConfig, options?: IAdtOperationOptions): Promise<IViewState>;
    /**
     * Read view
     */
    read(config: Partial<IViewConfig>, version?: 'active' | 'inactive', options?: IReadOptions): Promise<IViewState | undefined>;
    /**
     * Read view metadata (object characteristics: package, responsible, description, etc.)
     */
    readMetadata(config: Partial<IViewConfig>, options?: IReadOptions): Promise<IViewState>;
    /**
     * Read transport request information for the view
     */
    readTransport(config: Partial<IViewConfig>, options?: {
        withLongPolling?: boolean;
    }): Promise<IViewState>;
    /**
     * Update view with full operation chain
     * Always starts with lock
     * If options.lockHandle is provided, performs only low-level update without lock/check/unlock chain
     */
    update(config: Partial<IViewConfig>, options?: IAdtOperationOptions): Promise<IViewState>;
    /**
     * Delete view
     */
    delete(config: Partial<IViewConfig>): Promise<IViewState>;
    /**
     * Activate view
     * No stateful needed - uses same session/cookies
     */
    activate(config: Partial<IViewConfig>): Promise<IViewState>;
    /**
     * Check view
     */
    check(config: Partial<IViewConfig>, status?: string): Promise<IViewState>;
    /**
     * Lock view for modification
     */
    lock(config: Partial<IViewConfig>): Promise<string>;
    /**
     * Unlock view
     */
    unlock(config: Partial<IViewConfig>, lockHandle: string): Promise<IViewState>;
}
//# sourceMappingURL=AdtView.d.ts.map