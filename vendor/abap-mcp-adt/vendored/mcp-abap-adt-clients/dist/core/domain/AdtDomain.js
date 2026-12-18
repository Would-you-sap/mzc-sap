"use strict";
/**
 * AdtDomain - High-level CRUD operations for Domain objects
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
exports.AdtDomain = void 0;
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
class AdtDomain {
    connection;
    logger;
    systemContext;
    objectType = 'Domain';
    constructor(connection, logger, systemContext) {
        this.connection = connection;
        this.logger = logger;
        this.systemContext = systemContext ?? {};
    }
    /**
     * Validate domain configuration before creation
     */
    async validate(config) {
        if (!config.domainName) {
            throw new Error('Domain name is required for validation');
        }
        const validationResponse = await (0, validation_1.validateDomainName)(this.connection, config.domainName, config.packageName, config.description);
        return {
            validationResponse: validationResponse,
            errors: [],
        };
    }
    /**
     * Create domain with full operation chain
     */
    async create(config, options) {
        if (!config.domainName) {
            throw new Error('Domain name is required');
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
            // Create domain
            this.logger?.info?.('Creating domain');
            const createResponse = await (0, create_1.create)(this.connection, {
                domain_name: config.domainName,
                package_name: config.packageName,
                transport_request: config.transportRequest,
                description: config.description,
                datatype: config.datatype,
                length: config.length,
                decimals: config.decimals,
                conversion_exit: config.conversion_exit,
                lowercase: config.lowercase,
                sign_exists: config.sign_exists,
                value_table: config.value_table,
                fixed_values: config.fixed_values,
                masterSystem: this.systemContext.masterSystem,
                responsible: this.systemContext.responsible,
            });
            state.createResult = createResponse;
            objectCreated = true;
            this.logger?.info?.('Domain created');
            return state;
        }
        catch (error) {
            // Cleanup on error - ensure stateless
            this.connection.setSessionType('stateless');
            if (objectCreated && options?.deleteOnFailure) {
                try {
                    this.logger?.warn?.('Deleting domain after failure');
                    // No stateful needed - delete doesn't use lock/unlock
                    await (0, delete_1.deleteDomain)(this.connection, {
                        domain_name: config.domainName,
                        transport_request: config.transportRequest,
                    });
                }
                catch (deleteError) {
                    this.logger?.warn?.('Failed to delete domain after failure:', (0, internalUtils_1.safeErrorMessage)(deleteError));
                }
            }
            this.logger?.error('Create failed:', (0, internalUtils_1.safeErrorMessage)(error));
            throw error;
        }
    }
    /**
     * Read domain
     */
    async read(config, _version, options) {
        if (!config.domainName) {
            throw new Error('Domain name is required');
        }
        try {
            const response = await (0, read_1.getDomain)(this.connection, config.domainName, options);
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
            this.logger?.error('Read failed:', (0, internalUtils_1.safeErrorMessage)(error));
            throw error;
        }
    }
    /**
     * Read domain metadata (object characteristics: package, responsible, description, etc.)
     * For domains, read() already returns metadata since there's no source code.
     */
    async readMetadata(config, options) {
        const state = { errors: [] };
        if (!config.domainName) {
            const error = new Error('Domain name is required');
            state.errors.push({
                method: 'readMetadata',
                error,
                timestamp: new Date(),
            });
            throw error;
        }
        try {
            // For objects without source code, read() already returns metadata
            const readState = await this.read(config, options?.version ?? 'active', options);
            if (readState) {
                state.metadataResult = readState.readResult;
                state.readResult = readState.readResult;
            }
            else {
                const error = new Error(`Domain '${config.domainName}' not found`);
                state.errors.push({
                    method: 'readMetadata',
                    error,
                    timestamp: new Date(),
                });
                throw error;
            }
            this.logger?.info?.('Domain metadata read successfully');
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
     * Update domain with full operation chain
     * Always starts with lock
     */
    async update(config, options) {
        if (!config.domainName) {
            throw new Error('Domain name is required');
        }
        if (!config.packageName) {
            throw new Error('Package name is required for update');
        }
        // Low-level mode: if lockHandle is provided, perform only update operation
        if (options?.lockHandle) {
            this.logger?.info?.('Low-level update: performing update only (lockHandle provided)');
            const updateResponse = await (0, update_1.updateDomain)(this.connection, {
                domain_name: config.domainName,
                package_name: config.packageName,
                transport_request: config.transportRequest,
                description: config.description,
                datatype: config.datatype,
                length: config.length,
                decimals: config.decimals,
                conversion_exit: config.conversion_exit,
                lowercase: config.lowercase,
                sign_exists: config.sign_exists,
                value_table: config.value_table,
                fixed_values: config.fixed_values,
                masterSystem: this.systemContext.masterSystem,
                responsible: this.systemContext.responsible,
            }, options.lockHandle);
            this.logger?.info?.('Domain updated (low-level)');
            return {
                updateResult: updateResponse,
                errors: [],
            };
        }
        let lockHandle;
        const state = {
            errors: [],
        };
        try {
            // 1. Lock (update always starts with lock, stateful ONLY before lock)
            this.logger?.info?.('lock');
            this.connection.setSessionType('stateful');
            lockHandle = await (0, lock_1.lockDomain)(this.connection, config.domainName);
            this.connection.setSessionType('stateless');
            state.lockHandle = lockHandle;
            this.logger?.info?.('locked');
            // 2. Check inactive with XML for update (if provided)
            const xmlToCheck = options?.xmlContent;
            if (xmlToCheck) {
                this.logger?.info?.('check(inactive)');
                const checkResponse = await (0, check_1.checkDomainSyntax)(this.connection, config.domainName, 'inactive', xmlToCheck, this.logger);
                state.checkResult = checkResponse;
                this.logger?.info?.('checked(inactive)');
            }
            // 3. Update
            if (lockHandle) {
                this.logger?.info?.('update');
                await (0, update_1.updateDomain)(this.connection, {
                    domain_name: config.domainName,
                    package_name: config.packageName,
                    transport_request: config.transportRequest,
                    description: config.description,
                    datatype: config.datatype,
                    length: config.length,
                    decimals: config.decimals,
                    conversion_exit: config.conversion_exit,
                    lowercase: config.lowercase,
                    sign_exists: config.sign_exists,
                    value_table: config.value_table,
                    fixed_values: config.fixed_values,
                    masterSystem: this.systemContext.masterSystem,
                    responsible: this.systemContext.responsible,
                }, lockHandle);
                // updateDomain returns void, so we don't store it in state
                this.logger?.info?.('updated');
                // 3.5. Read with long polling to ensure object is ready after update
                this.logger?.info?.('read (wait for object ready after update)');
                try {
                    await this.read({ domainName: config.domainName }, 'active', {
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
                this.logger?.info?.('unlock');
                this.connection.setSessionType('stateful');
                const unlockResponse = await (0, unlock_1.unlockDomain)(this.connection, config.domainName, lockHandle);
                state.unlockResult = unlockResponse;
                this.connection.setSessionType('stateless');
                lockHandle = undefined;
                this.logger?.info?.('unlocked');
            }
            // 5. Final check (no stateful needed)
            this.logger?.info?.('check(inactive)');
            const checkResponse2 = await (0, check_1.checkDomainSyntax)(this.connection, config.domainName, 'inactive', undefined, this.logger);
            state.checkResult = checkResponse2;
            this.logger?.info?.('checked(inactive)');
            // 6. Activate (if requested, no stateful needed - uses same session/cookies)
            if (options?.activateOnUpdate) {
                this.logger?.info?.('activate');
                const activateResponse = await (0, activation_1.activateDomain)(this.connection, config.domainName);
                state.activateResult = activateResponse;
                this.logger?.info?.('activated');
                // 6.5. Read with long polling to ensure object is ready after activation
                this.logger?.info?.('read (wait for object ready after activation)');
                try {
                    const readState = await this.read({ domainName: config.domainName }, 'active', { withLongPolling: true });
                    if (readState) {
                        state.readResult = readState.readResult;
                    }
                    this.logger?.info?.('object is ready after activation');
                }
                catch (readError) {
                    this.logger?.warn?.('read with long polling failed after activation:', (0, internalUtils_1.safeErrorMessage)(readError));
                    // Continue anyway - activation was successful
                }
            }
            else {
                // Read inactive version if not activated (metadata endpoint may return inactive version if active doesn't exist)
                const readResponse = await (0, read_1.getDomain)(this.connection, config.domainName);
                state.readResult = readResponse;
            }
            return state;
        }
        catch (error) {
            // Cleanup on error - unlock if locked (lockHandle saved for force unlock)
            if (lockHandle) {
                try {
                    this.logger?.warn?.('Unlocking domain during error cleanup');
                    this.connection.setSessionType('stateful');
                    await (0, unlock_1.unlockDomain)(this.connection, config.domainName, lockHandle);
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
                    this.logger?.warn?.('Deleting domain after failure');
                    // No stateful needed - delete doesn't use lock/unlock
                    await (0, delete_1.deleteDomain)(this.connection, {
                        domain_name: config.domainName,
                        transport_request: config.transportRequest,
                    });
                }
                catch (deleteError) {
                    this.logger?.warn?.('Failed to delete domain after failure:', (0, internalUtils_1.safeErrorMessage)(deleteError));
                }
            }
            this.logger?.error('Update failed:', (0, internalUtils_1.safeErrorMessage)(error));
            throw error;
        }
    }
    /**
     * Delete domain
     */
    async delete(config) {
        if (!config.domainName) {
            throw new Error('Domain name is required');
        }
        const state = {
            errors: [],
        };
        try {
            // Check for deletion (no stateful needed)
            this.logger?.info?.('Checking domain for deletion');
            const checkResponse = await (0, delete_1.checkDeletion)(this.connection, {
                domain_name: config.domainName,
                transport_request: config.transportRequest,
            });
            state.checkResult = checkResponse;
            this.logger?.info?.('Deletion check passed');
            // Delete (no stateful needed - no lock/unlock)
            this.logger?.info?.('Deleting domain');
            const deleteResponse = await (0, delete_1.deleteDomain)(this.connection, {
                domain_name: config.domainName,
                transport_request: config.transportRequest,
            });
            state.deleteResult = deleteResponse;
            this.logger?.info?.('Domain deleted');
            return state;
        }
        catch (error) {
            this.logger?.error('Delete failed:', (0, internalUtils_1.safeErrorMessage)(error));
            throw error;
        }
    }
    /**
     * Activate domain
     * No stateful needed - uses same session/cookies
     */
    async activate(config) {
        if (!config.domainName) {
            throw new Error('Domain name is required');
        }
        const state = {
            errors: [],
        };
        try {
            const activateResponse = await (0, activation_1.activateDomain)(this.connection, config.domainName);
            state.activateResult = activateResponse;
            return state;
        }
        catch (error) {
            this.logger?.error('Activate failed:', (0, internalUtils_1.safeErrorMessage)(error));
            throw error;
        }
    }
    /**
     * Check domain
     */
    async check(config, status) {
        if (!config.domainName) {
            throw new Error('Domain name is required');
        }
        const state = {
            errors: [],
        };
        // Map status to version
        const version = status === 'active' ? 'active' : 'inactive';
        const checkResponse = await (0, check_1.checkDomainSyntax)(this.connection, config.domainName, version, undefined, this.logger);
        state.checkResult = checkResponse;
        return state;
    }
    /**
     * Read transport request information for the domain
     */
    async readTransport(config, options) {
        const state = {
            errors: [],
        };
        if (!config.domainName) {
            const error = new Error('Domain name is required');
            state.errors.push({
                method: 'readTransport',
                error,
                timestamp: new Date(),
            });
            throw error;
        }
        try {
            const response = await (0, read_1.getDomainTransport)(this.connection, config.domainName, options);
            state.transportResult = response;
            this.logger?.info?.('Transport request read successfully');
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
     * Lock domain for modification
     */
    async lock(config) {
        if (!config.domainName) {
            throw new Error('Domain name is required');
        }
        this.connection.setSessionType('stateful');
        const lockHandle = await (0, lock_1.lockDomain)(this.connection, config.domainName);
        this.connection.setSessionType('stateless');
        return lockHandle;
    }
    /**
     * Unlock domain
     */
    async unlock(config, lockHandle) {
        if (!config.domainName) {
            throw new Error('Domain name is required');
        }
        this.connection.setSessionType('stateful');
        const result = await (0, unlock_1.unlockDomain)(this.connection, config.domainName, lockHandle);
        this.connection.setSessionType('stateless');
        return {
            unlockResult: result,
            errors: [],
        };
    }
}
exports.AdtDomain = AdtDomain;
