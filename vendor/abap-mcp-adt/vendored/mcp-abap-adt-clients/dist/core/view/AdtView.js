"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdtView = void 0;
const internalUtils_1 = require("../../utils/internalUtils");
const activation_1 = require("./activation");
const check_1 = require("./check");
const create_1 = require("./create");
const delete_1 = require("./delete");
const lock_1 = require("./lock");
const read_1 = require("./read");
const unlock_1 = require("./unlock");
const update_1 = require("./update");
const validation_1 = require("./validation");
class AdtView {
    connection;
    logger;
    systemContext;
    objectType = 'View';
    constructor(connection, logger, systemContext) {
        this.connection = connection;
        this.logger = logger;
        this.systemContext = systemContext ?? {};
    }
    /**
     * Validate view configuration before creation
     */
    async validate(config) {
        if (!config.viewName) {
            throw new Error('View name is required for validation');
        }
        const state = { errors: [] };
        try {
            const response = await (0, validation_1.validateViewName)(this.connection, config.viewName, config.packageName, config.description);
            state.validationResponse = response;
            return state;
        }
        catch (error) {
            const err = error instanceof Error ? error : new Error(String(error));
            state.errors.push({
                method: 'validate',
                error: err,
                timestamp: new Date(),
            });
            this.logger?.error('validate', (0, internalUtils_1.safeErrorMessage)(err));
            throw err;
        }
    }
    /**
     * Create view with full operation chain
     */
    async create(config, options) {
        if (!config.viewName) {
            throw new Error('View name is required');
        }
        if (!config.packageName) {
            throw new Error('Package name is required');
        }
        if (!config.description) {
            throw new Error('Description is required');
        }
        let objectCreated = false;
        const state = {
            errors: [],
        };
        try {
            // Create view
            this.logger?.info?.('Creating view');
            const createResponse = await (0, create_1.createView)(this.connection, {
                view_name: config.viewName,
                package_name: config.packageName,
                transport_request: config.transportRequest,
                description: config.description,
                ddl_source: options?.sourceCode || config.ddlSource,
                masterSystem: this.systemContext.masterSystem,
                responsible: this.systemContext.responsible,
            });
            objectCreated = true;
            state.createResult = createResponse;
            this.logger?.info?.('View created');
            return state;
        }
        catch (error) {
            // Cleanup on error - ensure stateless
            this.connection.setSessionType('stateless');
            if (objectCreated && options?.deleteOnFailure) {
                try {
                    this.logger?.warn?.('Deleting view after failure');
                    // No stateful needed - delete doesn't use lock/unlock
                    await (0, delete_1.deleteView)(this.connection, {
                        view_name: config.viewName,
                        transport_request: config.transportRequest,
                    });
                }
                catch (deleteError) {
                    this.logger?.warn?.('Failed to delete view after failure:', (0, internalUtils_1.safeErrorMessage)(deleteError));
                }
            }
            this.logger?.error('Create failed:', (0, internalUtils_1.safeErrorMessage)(error));
            throw error;
        }
    }
    /**
     * Read view
     */
    async read(config, version, options) {
        if (!config.viewName) {
            throw new Error('View name is required');
        }
        try {
            const response = await (0, read_1.getViewSource)(this.connection, config.viewName, version, options);
            return {
                readResult: response,
                errors: [],
            };
        }
        catch (error) {
            const e = error;
            if (e.response?.status === 404) {
                return undefined;
            }
            throw error;
        }
    }
    /**
     * Read view metadata (object characteristics: package, responsible, description, etc.)
     */
    async readMetadata(config, options) {
        const state = { errors: [] };
        if (!config.viewName) {
            const error = new Error('View name is required');
            state.errors.push({
                method: 'readMetadata',
                error,
                timestamp: new Date(),
            });
            throw error;
        }
        try {
            const response = await (0, read_1.getViewMetadata)(this.connection, config.viewName, options);
            state.metadataResult = response;
            this.logger?.info?.('View metadata read successfully');
            return state;
        }
        catch (error) {
            const err = error instanceof Error ? error : new Error(String(error));
            state.errors.push({
                method: 'readMetadata',
                error: err,
                timestamp: new Date(),
            });
            this.logger?.error('readMetadata', (0, internalUtils_1.safeErrorMessage)(err));
            throw err;
        }
    }
    /**
     * Read transport request information for the view
     */
    async readTransport(config, options) {
        const state = { errors: [] };
        if (!config.viewName) {
            const error = new Error('View name is required');
            state.errors.push({
                method: 'readTransport',
                error,
                timestamp: new Date(),
            });
            throw error;
        }
        try {
            const response = await (0, read_1.getViewTransport)(this.connection, config.viewName, options?.withLongPolling !== undefined
                ? { withLongPolling: options.withLongPolling }
                : undefined);
            state.transportResult = response;
            this.logger?.info?.('View transport request read successfully');
            return state;
        }
        catch (error) {
            const err = error instanceof Error ? error : new Error(String(error));
            state.errors.push({
                method: 'readTransport',
                error: err,
                timestamp: new Date(),
            });
            this.logger?.error('readTransport', (0, internalUtils_1.safeErrorMessage)(err));
            throw err;
        }
    }
    /**
     * Update view with full operation chain
     * Always starts with lock
     * If options.lockHandle is provided, performs only low-level update without lock/check/unlock chain
     */
    async update(config, options) {
        if (!config.viewName) {
            throw new Error('View name is required');
        }
        // Low-level mode: if lockHandle is provided, perform only update operation
        if (options?.lockHandle) {
            const codeToUpdate = options?.sourceCode || config.ddlSource;
            if (!codeToUpdate) {
                throw new Error('Source code (ddlSource) is required for update');
            }
            this.logger?.info?.('Low-level update: performing update only (lockHandle provided)');
            const updateResponse = await (0, update_1.updateView)(this.connection, config.viewName, codeToUpdate, options.lockHandle, config.transportRequest);
            this.logger?.info?.('View updated (low-level)');
            return {
                updateResult: updateResponse,
                errors: [],
            };
        }
        let lockHandle;
        try {
            // 1. Lock (update always starts with lock, stateful ONLY before lock)
            this.logger?.info?.('Step 1: Locking view');
            this.connection.setSessionType('stateful');
            lockHandle = await (0, lock_1.lockDDLS)(this.connection, config.viewName);
            this.connection.setSessionType('stateless');
            this.logger?.info?.('View locked, handle:', lockHandle);
            // 2. Check inactive with code for update (from options or config)
            const codeToCheck = options?.sourceCode || config.ddlSource;
            if (codeToCheck) {
                this.logger?.info?.('Step 2: Checking inactive version with update content');
                await (0, check_1.checkView)(this.connection, config.viewName, 'inactive', codeToCheck, this.logger);
                this.logger?.info?.('Check inactive with update content passed');
            }
            // 3. Update
            if (codeToCheck && lockHandle) {
                this.logger?.info?.('Step 3: Updating view');
                await (0, update_1.updateView)(this.connection, config.viewName, codeToCheck, lockHandle, config.transportRequest);
                this.logger?.info?.('View updated');
                // 3.5. Read with long polling to ensure object is ready after update
                this.logger?.info?.('read (wait for object ready after update)');
                try {
                    await this.read({ viewName: config.viewName }, 'active', {
                        withLongPolling: true,
                    });
                    this.logger?.info?.('object is ready after update');
                }
                catch (readError) {
                    this.logger?.warn?.('read with long polling failed after update:', (0, internalUtils_1.safeErrorMessage)(readError));
                    // Continue anyway - unlock might still work
                }
            }
            // 4. Unlock (obligatory stateless after unlock)
            if (lockHandle) {
                this.logger?.info?.('Step 4: Unlocking view');
                this.connection.setSessionType('stateful');
                await (0, unlock_1.unlockDDLS)(this.connection, config.viewName, lockHandle);
                this.connection.setSessionType('stateless');
                lockHandle = undefined;
                this.logger?.info?.('View unlocked');
            }
            // 5. Final check (no stateful needed)
            this.logger?.info?.('Step 5: Final check');
            await (0, check_1.checkView)(this.connection, config.viewName, 'inactive', undefined, this.logger);
            this.logger?.info?.('Final check passed');
            // 6. Activate (if requested, no stateful needed - uses same session/cookies)
            if (options?.activateOnUpdate) {
                this.logger?.info?.('Step 6: Activating view');
                const activateResponse = await (0, activation_1.activateDDLS)(this.connection, config.viewName);
                this.logger?.info?.('View activated, status:', activateResponse.status);
                // 6.5. Read with long polling to ensure object is ready after activation
                this.logger?.info?.('read (wait for object ready after activation)');
                try {
                    const readState = await this.read({ viewName: config.viewName }, 'active', { withLongPolling: true });
                    if (readState) {
                        return {
                            readResult: activateResponse,
                            errors: [],
                        };
                    }
                    this.logger?.info?.('object is ready after activation');
                }
                catch (readError) {
                    this.logger?.warn?.('read with long polling failed after activation:', (0, internalUtils_1.safeErrorMessage)(readError));
                    // Continue anyway - activation was successful
                }
                return {
                    readResult: activateResponse,
                    errors: [],
                };
            }
            // Read and return result (no stateful needed)
            const readResponse = await (0, read_1.getViewSource)(this.connection, config.viewName, 'inactive');
            const _ddlSource = typeof readResponse.data === 'string'
                ? readResponse.data
                : JSON.stringify(readResponse.data);
            return {
                readResult: readResponse,
                errors: [],
            };
        }
        catch (error) {
            // Cleanup on error - unlock if locked (lockHandle saved for force unlock)
            if (lockHandle) {
                try {
                    this.logger?.warn?.('Unlocking view during error cleanup');
                    this.connection.setSessionType('stateful');
                    await (0, unlock_1.unlockDDLS)(this.connection, config.viewName, lockHandle);
                    this.connection.setSessionType('stateless');
                }
                catch (unlockError) {
                    this.logger?.warn?.('Failed to unlock during cleanup:', (0, internalUtils_1.safeErrorMessage)(unlockError));
                }
            }
            else {
                // Ensure stateless if lock failed
                this.connection.setSessionType('stateless');
            }
            if (options?.deleteOnFailure) {
                try {
                    this.logger?.warn?.('Deleting view after failure');
                    // No stateful needed - delete doesn't use lock/unlock
                    await (0, delete_1.deleteView)(this.connection, {
                        view_name: config.viewName,
                        transport_request: config.transportRequest,
                    });
                }
                catch (deleteError) {
                    this.logger?.warn?.('Failed to delete view after failure:', (0, internalUtils_1.safeErrorMessage)(deleteError));
                }
            }
            this.logger?.error('Update failed:', (0, internalUtils_1.safeErrorMessage)(error));
            throw error;
        }
    }
    /**
     * Delete view
     */
    async delete(config) {
        if (!config.viewName) {
            throw new Error('View name is required');
        }
        try {
            // Check for deletion (no stateful needed)
            this.logger?.info?.('Checking view for deletion');
            await (0, delete_1.checkDeletion)(this.connection, {
                view_name: config.viewName,
                transport_request: config.transportRequest,
            });
            this.logger?.info?.('Deletion check passed');
            // Delete (no stateful needed - no lock/unlock)
            this.logger?.info?.('Deleting view');
            const result = await (0, delete_1.deleteView)(this.connection, {
                view_name: config.viewName,
                transport_request: config.transportRequest,
            });
            this.logger?.info?.('View deleted');
            return {
                deleteResult: result,
                errors: [],
            };
        }
        catch (error) {
            this.logger?.error('Delete failed:', (0, internalUtils_1.safeErrorMessage)(error));
            throw error;
        }
    }
    /**
     * Activate view
     * No stateful needed - uses same session/cookies
     */
    async activate(config) {
        if (!config.viewName) {
            throw new Error('View name is required');
        }
        try {
            const result = await (0, activation_1.activateDDLS)(this.connection, config.viewName);
            return {
                activateResult: result,
                errors: [],
            };
        }
        catch (error) {
            this.logger?.error('Activate failed:', (0, internalUtils_1.safeErrorMessage)(error));
            throw error;
        }
    }
    /**
     * Check view
     */
    async check(config, status) {
        if (!config.viewName) {
            throw new Error('View name is required');
        }
        // Map status to version
        const version = status === 'active' ? 'active' : 'inactive';
        // Support ddlSource for checking with source code (standard operation)
        const sourceCode = config.ddlSource;
        return {
            checkResult: await (0, check_1.checkView)(this.connection, config.viewName, version, sourceCode, this.logger),
            errors: [],
        };
    }
    /**
     * Lock view for modification
     */
    async lock(config) {
        if (!config.viewName) {
            throw new Error('View name is required');
        }
        this.connection.setSessionType('stateful');
        const lockHandle = await (0, lock_1.lockDDLS)(this.connection, config.viewName);
        this.connection.setSessionType('stateless');
        return lockHandle;
    }
    /**
     * Unlock view
     */
    async unlock(config, lockHandle) {
        if (!config.viewName) {
            throw new Error('View name is required');
        }
        this.connection.setSessionType('stateful');
        const result = await (0, unlock_1.unlockDDLS)(this.connection, config.viewName, lockHandle);
        this.connection.setSessionType('stateless');
        return {
            unlockResult: result,
            errors: [],
        };
    }
}
exports.AdtView = AdtView;
