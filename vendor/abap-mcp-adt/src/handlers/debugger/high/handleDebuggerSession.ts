import type { HandlerContext } from '../../../lib/handlers/interfaces';
import {
  ErrorCode,
  McpError,
  makeAdtRequestWithTimeout,
} from '../../../lib/utils';
import {
  debugError,
  debugJson,
  parseDebugXml,
  resolveDebugIdentity,
} from '../common';

const DEBUGGER_URL = '/sap/bc/adt/debugger';

// ─────────────────────────────────────────────────────────────────────────────
// DebuggerAttach
// ─────────────────────────────────────────────────────────────────────────────

export const TOOL_DEFINITION_ATTACH = {
  name: 'DebuggerAttach',
  available_in: ['onprem'] as const,
  description:
    '[debug] Attach to a trapped debuggee (id from DebuggerListen result). After attaching, use DebuggerStack / DebuggerVariables / DebuggerStep on the same MCP connection.',
  inputSchema: {
    type: 'object',
    properties: {
      debuggee_id: {
        type: 'string',
        description: 'Debuggee id returned by DebuggerListen',
      },
      dynpro_debugging: {
        type: 'boolean',
        description:
          'Enable dynpro (screen flow-logic) debugging (default false)',
      },
      user: { type: 'string', description: 'SAP user (default SAP_USERNAME)' },
      debugging_mode: {
        type: 'string',
        enum: ['user', 'terminal'],
        description: "Debugging mode (default 'user')",
      },
    },
    required: ['debuggee_id'],
  },
} as const;

export async function handleDebuggerAttach(
  context: HandlerContext,
  args: any,
): Promise<any> {
  const { connection, logger } = context;
  try {
    if (!args?.debuggee_id) {
      throw new McpError(ErrorCode.InvalidParams, 'debuggee_id is required');
    }
    const id = resolveDebugIdentity(args);
    const response = await makeAdtRequestWithTimeout(
      connection,
      DEBUGGER_URL,
      'POST',
      'long',
      undefined,
      {
        method: 'attach',
        debuggeeId: args.debuggee_id,
        dynproDebugging: args?.dynpro_debugging ? 'true' : 'false',
        debuggingMode: id.debuggingMode,
        requestUser: id.requestUser,
      },
      { Accept: 'application/xml' },
    );
    return debugJson({
      status: 'attached',
      data: parseDebugXml(String(response.data ?? '')),
      hint: 'Session is live: DebuggerStack for the call stack, DebuggerVariables for variable values, DebuggerStep to advance.',
    });
  } catch (error) {
    logger?.error('handleDebuggerAttach failed:', error);
    return debugError(error);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// DebuggerStack
// ─────────────────────────────────────────────────────────────────────────────

export const TOOL_DEFINITION_STACK = {
  name: 'DebuggerStack',
  available_in: ['onprem'] as const,
  description:
    '[debug] Get the current call stack of the attached debug session (program / include / line / event per frame).',
  inputSchema: {
    type: 'object',
    properties: {},
    required: [],
  },
} as const;

export async function handleDebuggerStack(
  context: HandlerContext,
  _args: any,
): Promise<any> {
  const { connection, logger } = context;
  try {
    const response = await makeAdtRequestWithTimeout(
      connection,
      `${DEBUGGER_URL}/stack`,
      'GET',
      'default',
      undefined,
      { method: 'getStack', emode: '_', semanticURIs: 'true' },
      { Accept: 'application/xml' },
    );
    return debugJson({ stack: parseDebugXml(String(response.data ?? '')) });
  } catch (error) {
    logger?.error('handleDebuggerStack failed:', error);
    return debugError(error);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// DebuggerVariables / DebuggerChildVariables
// ─────────────────────────────────────────────────────────────────────────────

export const TOOL_DEFINITION_VARIABLES = {
  name: 'DebuggerVariables',
  available_in: ['onprem'] as const,
  description:
    "[debug] Read variable values in the attached debug session. Pass variable ids (default ['@ROOT'] = all locals/globals roots). For structure/table children use DebuggerChildVariables.",
  inputSchema: {
    type: 'object',
    properties: {
      variables: {
        type: 'array',
        items: { type: 'string' },
        description: "Variable ids to read (default ['@ROOT'])",
      },
    },
    required: [],
  },
} as const;

export async function handleDebuggerVariables(
  context: HandlerContext,
  args: any,
): Promise<any> {
  const { connection, logger } = context;
  try {
    const vars: string[] =
      Array.isArray(args?.variables) && args.variables.length > 0
        ? args.variables
        : ['@ROOT'];
    const mainBody = vars
      .map((p) => `<STPDA_ADT_VARIABLE><ID>${p}</ID></STPDA_ADT_VARIABLE>`)
      .join('');
    const body =
      `<?xml version="1.0" encoding="UTF-8" ?>` +
      `<asx:abap xmlns:asx="http://www.sap.com/abapxml" version="1.0">` +
      `<asx:values><DATA>${mainBody}</DATA></asx:values></asx:abap>`;
    const response = await makeAdtRequestWithTimeout(
      connection,
      DEBUGGER_URL,
      'POST',
      'default',
      body,
      { method: 'getVariables' },
      { Accept: 'application/xml', 'Content-Type': 'application/xml' },
    );
    return debugJson({ variables: parseDebugXml(String(response.data ?? '')) });
  } catch (error) {
    logger?.error('handleDebuggerVariables failed:', error);
    return debugError(error);
  }
}

export const TOOL_DEFINITION_CHILD_VARIABLES = {
  name: 'DebuggerChildVariables',
  available_in: ['onprem'] as const,
  description:
    "[debug] List child variables of a parent (structure components, internal-table rows, object attributes) in the attached debug session. Default parents ['@DATAAGING','@ROOT'].",
  inputSchema: {
    type: 'object',
    properties: {
      parents: {
        type: 'array',
        items: { type: 'string' },
        description: "Parent variable ids (default ['@ROOT'])",
      },
    },
    required: [],
  },
} as const;

export async function handleDebuggerChildVariables(
  context: HandlerContext,
  args: any,
): Promise<any> {
  const { connection, logger } = context;
  try {
    const parents: string[] =
      Array.isArray(args?.parents) && args.parents.length > 0
        ? args.parents
        : ['@ROOT'];
    const hierarchies = parents
      .map(
        (p) =>
          `<STPDA_ADT_VARIABLE_HIERARCHY><PARENT_ID>${p}</PARENT_ID></STPDA_ADT_VARIABLE_HIERARCHY>`,
      )
      .join('');
    const body =
      `<?xml version="1.0" encoding="UTF-8" ?>` +
      `<asx:abap version="1.0" xmlns:asx="http://www.sap.com/abapxml">` +
      `<asx:values><DATA><HIERARCHIES>${hierarchies}</HIERARCHIES></DATA>` +
      `</asx:values></asx:abap>`;
    const response = await makeAdtRequestWithTimeout(
      connection,
      DEBUGGER_URL,
      'POST',
      'default',
      body,
      { method: 'getChildVariables' },
      { Accept: 'application/xml', 'Content-Type': 'application/xml' },
    );
    return debugJson({
      children: parseDebugXml(String(response.data ?? '')),
    });
  } catch (error) {
    logger?.error('handleDebuggerChildVariables failed:', error);
    return debugError(error);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// DebuggerStep
// ─────────────────────────────────────────────────────────────────────────────

const STEP_TYPES = [
  'stepInto',
  'stepOver',
  'stepReturn',
  'stepContinue',
  'stepRunToLine',
  'stepJumpToLine',
  'terminateDebuggee',
] as const;

export const TOOL_DEFINITION_STEP = {
  name: 'DebuggerStep',
  available_in: ['onprem'] as const,
  description:
    '[debug] Advance the attached debug session: stepInto / stepOver / stepReturn / stepContinue / stepRunToLine / stepJumpToLine / terminateDebuggee. For RunToLine/JumpToLine pass the target source uri (with #start=line).',
  inputSchema: {
    type: 'object',
    properties: {
      step_type: {
        type: 'string',
        enum: [...STEP_TYPES],
        description: 'Step method',
      },
      uri: {
        type: 'string',
        description:
          'Target source uri for stepRunToLine / stepJumpToLine (e.g. .../source/main#start=42)',
      },
    },
    required: ['step_type'],
  },
} as const;

export async function handleDebuggerStep(
  context: HandlerContext,
  args: any,
): Promise<any> {
  const { connection, logger } = context;
  try {
    const stepType = String(args?.step_type ?? '');
    if (!STEP_TYPES.includes(stepType as any)) {
      throw new McpError(
        ErrorCode.InvalidParams,
        `step_type must be one of: ${STEP_TYPES.join(', ')}`,
      );
    }
    const params: Record<string, string> = { method: stepType };
    if (args?.uri) params['uri'] = String(args.uri);
    const response = await makeAdtRequestWithTimeout(
      connection,
      DEBUGGER_URL,
      'POST',
      'long',
      undefined,
      params,
      { Accept: 'application/xml' },
    );
    return debugJson({
      step: stepType,
      data: parseDebugXml(String(response.data ?? '')),
    });
  } catch (error) {
    logger?.error('handleDebuggerStep failed:', error);
    return debugError(error);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// DebuggerSetVariableValue
// ─────────────────────────────────────────────────────────────────────────────

export const TOOL_DEFINITION_SET_VARIABLE = {
  name: 'DebuggerSetVariableValue',
  available_in: ['onprem'] as const,
  description:
    '[debug][write] Change the value of a variable in the attached debug session. Affects the running program — use only on DEV systems with the user aware.',
  inputSchema: {
    type: 'object',
    properties: {
      variable_name: { type: 'string', description: 'Variable name/id' },
      value: { type: 'string', description: 'New value (plain string)' },
    },
    required: ['variable_name', 'value'],
  },
} as const;

export async function handleDebuggerSetVariableValue(
  context: HandlerContext,
  args: any,
): Promise<any> {
  const { connection, logger } = context;
  try {
    if (!args?.variable_name) {
      throw new McpError(ErrorCode.InvalidParams, 'variable_name is required');
    }
    const response = await makeAdtRequestWithTimeout(
      connection,
      DEBUGGER_URL,
      'POST',
      'default',
      String(args?.value ?? ''),
      { method: 'setVariableValue', variableName: args.variable_name },
      { Accept: 'application/xml', 'Content-Type': 'text/plain' },
    );
    return debugJson({
      variable: args.variable_name,
      result: parseDebugXml(String(response.data ?? '')) || 'ok',
    });
  } catch (error) {
    logger?.error('handleDebuggerSetVariableValue failed:', error);
    return debugError(error);
  }
}
