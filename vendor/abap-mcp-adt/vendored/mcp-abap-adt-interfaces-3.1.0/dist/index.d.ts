/**
 * @mcp-abap-adt/interfaces
 *
 * Shared interfaces for MCP ABAP ADT packages
 * All interfaces follow the convention of starting with 'I' prefix
 */
export type { HttpError, XmlNode } from './adt/AdtTypes';
export { AdtOperationError } from './adt/AdtTypes';
export type { IAdtObject, IAdtOperationOptions } from './adt/IAdtObject';
export { AdtObjectErrorCodes } from './adt/IAdtObject';
export type { IAdtObjectConfig, IAdtObjectState } from './adt/IAdtObjectState';
export type { AuthType as AuthTypeEnum } from './auth/AuthType';
export type { IAuthorizationConfig } from './auth/IAuthorizationConfig';
export type { IConfig } from './auth/IConfig';
export type { IConnectionConfig } from './auth/IConnectionConfig';
export type { IAbapConnection, IAdtResponse, } from './connection/IAbapConnection';
export type { IAbapRequestOptions } from './connection/IAbapRequestOptions';
export type { IWebSocketCloseInfo, IWebSocketConnectOptions, IWebSocketMessageEnvelope, IWebSocketMessageHandler, IWebSocketTransport, } from './connection/IWebSocketTransport';
export type { NetworkErrorCode } from './connection/NetworkErrors';
export { isNetworkError, NETWORK_ERROR_CODES, } from './connection/NetworkErrors';
export type { IExecutor } from './execution/IExecutor';
export * from './Headers';
export type { ILogger } from './logging/ILogger';
export { LogLevel } from './logging/LogLevel';
export type { ISapConfig } from './sap/ISapConfig';
export type { SapAuthType, SapConnectionType } from './sap/SapAuthType';
export type { DesiredPublicationState, GeneratedServiceType, IActivateServiceBindingParams, IAdtService, ICheckServiceBindingParams, IClassifyServiceBindingParams, ICreateAndGenerateServiceBindingParams, ICreateServiceBindingParams, IGenerateServiceBindingParams, IGetServiceBindingODataParams, IPublishODataV2Params, IReadServiceBindingParams, ITransportCheckServiceBindingParams, IUnpublishODataV2Params, IUpdateServiceBindingParams, IValidateServiceBindingParams, ServiceBindingType, ServiceBindingVersion, } from './service/IAdtService';
export type { IServiceKeyStore } from './serviceKey/IServiceKeyStore';
export type { ISessionStore } from './session/ISessionStore';
export type { ISessionState } from './storage/ISessionState';
export type { ISessionStorage } from './storage/ISessionStorage';
export type { StoreErrorCode } from './store/StoreErrorCodes';
export { STORE_ERROR_CODES } from './store/StoreErrorCodes';
export type { OAuth2GrantType } from './token/AuthType';
export { AUTH_TYPE_AUTHORIZATION_CODE, AUTH_TYPE_AUTHORIZATION_CODE_PKCE, AUTH_TYPE_CLIENT_CREDENTIALS, AUTH_TYPE_CLIENT_X509, AUTH_TYPE_PASSWORD, AUTH_TYPE_SAML2_BEARER, AUTH_TYPE_USER_TOKEN, } from './token/AuthType';
export type { ITokenProvider } from './token/ITokenProvider';
export type { ITokenProviderOptions } from './token/ITokenProviderOptions';
export type { ITokenRefresher } from './token/ITokenRefresher';
export type { ITokenResult } from './token/ITokenResult';
export type { TokenProviderErrorCode } from './token/TokenProviderErrorCodes';
export { TOKEN_PROVIDER_ERROR_CODES } from './token/TokenProviderErrorCodes';
export type { ITimeoutConfig } from './utils/ITimeoutConfig';
export type { ITokenRefreshResult } from './utils/ITokenRefreshResult';
export type { IHeaderValidationResult } from './validation/IHeaderValidationResult';
export type { IValidatedAuthConfig } from './validation/IValidatedAuthConfig';
export { AuthMethodPriority } from './validation/IValidatedAuthConfig';
//# sourceMappingURL=index.d.ts.map