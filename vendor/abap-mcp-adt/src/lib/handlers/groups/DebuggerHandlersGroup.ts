import {
  TOOL_DEFINITION_DELETE_BREAKPOINTS as DebuggerDeleteBreakpoints_Tool,
  TOOL_DEFINITION_SET_BREAKPOINTS as DebuggerSetBreakpoints_Tool,
  handleDebuggerDeleteBreakpoints,
  handleDebuggerSetBreakpoints,
} from '../../../handlers/debugger/high/handleDebuggerBreakpoints';
import {
  TOOL_DEFINITION_DELETE_LISTENER as DebuggerDeleteListener_Tool,
  TOOL_DEFINITION_LISTEN as DebuggerListen_Tool,
  TOOL_DEFINITION_LISTENERS as DebuggerListeners_Tool,
  handleDebuggerDeleteListener,
  handleDebuggerListen,
  handleDebuggerListeners,
} from '../../../handlers/debugger/high/handleDebuggerListeners';
import {
  TOOL_DEFINITION_ATTACH as DebuggerAttach_Tool,
  TOOL_DEFINITION_CHILD_VARIABLES as DebuggerChildVariables_Tool,
  TOOL_DEFINITION_SET_VARIABLE as DebuggerSetVariableValue_Tool,
  TOOL_DEFINITION_STACK as DebuggerStack_Tool,
  TOOL_DEFINITION_STEP as DebuggerStep_Tool,
  TOOL_DEFINITION_VARIABLES as DebuggerVariables_Tool,
  handleDebuggerAttach,
  handleDebuggerChildVariables,
  handleDebuggerSetVariableValue,
  handleDebuggerStack,
  handleDebuggerStep,
  handleDebuggerVariables,
} from '../../../handlers/debugger/high/handleDebuggerSession';
import { BaseHandlerGroup } from '../base/BaseHandlerGroup.js';
import type { HandlerEntry } from '../interfaces.js';

/**
 * Handler group for the ADT interactive debugger tool family.
 *
 * Workflow: DebuggerSetBreakpoints -> DebuggerListen (long-poll) -> user runs
 * the program -> DebuggerAttach -> DebuggerStack / DebuggerVariables /
 * DebuggerChildVariables / DebuggerStep loop -> cleanup with
 * DebuggerDeleteBreakpoints + DebuggerDeleteListener.
 *
 * Exposed with the high-level exposition (development activity). DEV-tier
 * only in practice: these tools manipulate live debug sessions.
 */
export class DebuggerHandlersGroup extends BaseHandlerGroup {
  protected groupName = 'DebuggerHandlers';

  getHandlers(): HandlerEntry[] {
    return [
      {
        toolDefinition: DebuggerSetBreakpoints_Tool,
        handler: (args: any) =>
          handleDebuggerSetBreakpoints(this.context, args),
      },
      {
        toolDefinition: DebuggerDeleteBreakpoints_Tool,
        handler: (args: any) =>
          handleDebuggerDeleteBreakpoints(this.context, args),
      },
      {
        toolDefinition: DebuggerListen_Tool,
        handler: (args: any) => handleDebuggerListen(this.context, args),
      },
      {
        toolDefinition: DebuggerListeners_Tool,
        handler: (args: any) => handleDebuggerListeners(this.context, args),
      },
      {
        toolDefinition: DebuggerDeleteListener_Tool,
        handler: (args: any) =>
          handleDebuggerDeleteListener(this.context, args),
      },
      {
        toolDefinition: DebuggerAttach_Tool,
        handler: (args: any) => handleDebuggerAttach(this.context, args),
      },
      {
        toolDefinition: DebuggerStack_Tool,
        handler: (args: any) => handleDebuggerStack(this.context, args),
      },
      {
        toolDefinition: DebuggerVariables_Tool,
        handler: (args: any) => handleDebuggerVariables(this.context, args),
      },
      {
        toolDefinition: DebuggerChildVariables_Tool,
        handler: (args: any) =>
          handleDebuggerChildVariables(this.context, args),
      },
      {
        toolDefinition: DebuggerStep_Tool,
        handler: (args: any) => handleDebuggerStep(this.context, args),
      },
      {
        toolDefinition: DebuggerSetVariableValue_Tool,
        handler: (args: any) =>
          handleDebuggerSetVariableValue(this.context, args),
      },
    ];
  }
}
