# Output Format & MCP Tools

## Output Format

```
ABAP Code Analysis: ZCL_MY_CLASS
==================================
Lines analyzed: 247 | Methods: 12 | Callers: 8

CRITICAL (1)
  Line 45: SELECT * used on large table VBAP — specify explicit field list
  Fix: SELECT vbeln matnr kwmeng FROM vbap INTO TABLE @lt_items WHERE ...

MAJOR (3)
  Line 67: SELECT inside LOOP — moves DB call outside loop
  Line 112: sy-subrc not checked after MODIFY db_table
  Line 189: CONCATENATE used — replace with string template |...|

MINOR (2)
  Line 23: Variable lv_x has non-descriptive name
  Line 78: RAISE EXCEPTION TYPE cx_sy_... — prefer structured exception message

INFO (1)
  Line 1: Class uses obsolete FINAL addition pattern — consider ABAP 7.54+ syntax

Quality Score: 6.2/10
Top fix: Eliminate SELECT inside LOOP (line 67) — highest performance impact
```

## MCP Tools Used

**Only `SearchObject` is called by the main thread (Step 1 intake verification).** Every other MCP tool below is called **by the `sap-code-reviewer` agent** inside its dispatch (Step 2), keeping the orchestrator context light.

### Main thread (Haiku)
- `SearchObject` — verify object exists during Step 1 intake

### Reviewer agent (Opus 4.8, inside Step 2 dispatch)
- `GetClass` / `GetProgram` / `GetFunctionModule` / `GetInterface` / `GetView` — read source
- `GetProgFullCode` — full program source including includes
- `GetAbapAST` — parse tree and structural analysis
- `GetAbapSemanticAnalysis` — semantic and type analysis
- `GetWhereUsed` — usage scope and caller list
- `GetObjectInfo` — object metadata (package, transport, author)
- `RunAtcCheck` — **SAP ABAP Test Cockpit** static quality check. Run it on the object under review and cite priority-1/2 findings as **first-class evidence** (SAP-official verdict), not just the reviewer's opinion. Each finding carries priority, check title, message, and source location. Pair every cited finding with the reviewer's own root-cause explanation + fix proposal.
- `GetAtcCustomizing` — resolve the system check variant (`RunAtcCheck` uses it by default)
- `GetRevisions` — object version history (author/date/version) for change-context in the review narrative
