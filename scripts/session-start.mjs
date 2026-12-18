#!/usr/bin/env node

/**
 * mzc-sap Session Start Hook
 * Restores persistent mode states and injects SAP context on session start.
 * Adapted from OMC session-start.mjs.
 */

import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { readStdin } from './lib/stdin.mjs';

// Read JSON file safely
function readJsonFile(path) {
  try {
    if (!existsSync(path)) return null;
    return JSON.parse(readFileSync(path, 'utf-8'));
  } catch {
    return null;
  }
}

async function main() {
  try {
    const input = await readStdin();
    let data = {};
    try { data = JSON.parse(input); } catch {}

    const directory = data.cwd || data.directory || process.cwd();
    const sessionId = data.session_id || data.sessionId || '';
    const messages = [];

    // Inject SAP development context reminder
    messages.push(`<system-reminder>
[MZC-SAP] Plugin is active. SAP development standards enforced:
- Custom objects require Z/Y prefix
- All changes must be assigned to transport requests
- Objects must be activated after creation/modification
- Use MCP ABAP ADT tools for all SAP system interactions
- Follow ABAP Clean Code guidelines

[MZC-SAP humanize-ko] 한글 문서(스펙·가이드·보고서·메모·긴 설명 답변)는 사람이 쓴 글로 읽혀야 한다. 작성 시점 절대 규칙:
- 결산 라벨 금지: "결론적으로/요약하면/정리하자면/종합하면" — 마지막 문단이 곧 결론
- 의의 과장 금지: "시사하는 바가 크다/주목할 만하다/매우 중요하다/중요한 역할을 한다" — 근거를 쓴다
- 분열문 금지: "핵심은 ~이다/문제는 ~라는 점이다/중요한 것은 ~이다" — 주어와 서술을 바로 잇는다
- 도치 결산 "~하는 이유다", 결말 공식 "~할 때입니다", 빈 반론 슬롯 "과제도 남아 있다", 챗봇 프레임 "물론입니다/다음은 ~입니다:/도움이 되셨길" 금지
- "가지고 있다"(→있다), "~에 있어서"(→~에서), 이중 피동 "~되어진다", 이중 완곡 "~할 가능성이 있을 수 있다" 금지 — 단 유보("~일 수 있다")를 단정으로 올리지 않는다
- 연결어미(-고/-며/-지만/-면서/-아서/-는데) 바로 뒤 쉼표 금지. "A가 아니라 B" 대구는 문서에 한 번까지. 대시(—)·이모지 금지
- 빈도 규칙("~를 통해" 반복, 문두 접속사 반복)은 쓰면서 피하지 말 것 — 저장 후 PostToolUse hook 이 세어 보고하면 지목 문장만 고친다. 기술 문서의 헤딩·불릿·표는 정상 구조다
- 내용·수치·고유명사·SAP 용어는 불변. 전면 재작성 금지. 상세: /mzc-sap:humanize-ko
</system-reminder>

---
`);

    // Check for active autopilot state
    const stateDir = join(directory, '.mzc-sap', 'state');
    const autopilotState = readJsonFile(join(stateDir, 'autopilot-state.json'));
    if (autopilotState?.active) {
      messages.push(`<session-restore>

[SAP AUTOPILOT MODE RESTORED]

You have an active SAP autopilot session from ${autopilotState.started_at}.
Original task: ${autopilotState.original_prompt}

Treat this as prior-session context only. Prioritize the user's newest request.

</session-restore>

---
`);
    }

    // Check for active ralph state
    const ralphState = readJsonFile(join(stateDir, 'ralph-state.json'));
    if (ralphState?.active) {
      messages.push(`<session-restore>

[SAP RALPH LOOP RESTORED]

You have an active ralph-loop session.
Original task: ${ralphState.prompt || 'SAP task in progress'}
Iteration: ${ralphState.iteration || 1}/${ralphState.max_iterations || 100}

Treat this as prior-session context only. Prioritize the user's newest request.

</session-restore>

---
`);
    }

    // Check for notepad Priority Context
    const notepadPath = join(directory, '.mzc-sap', 'notepad.md');
    if (existsSync(notepadPath)) {
      try {
        const notepadContent = readFileSync(notepadPath, 'utf-8');
        const priorityMatch = notepadContent.match(/## Priority Context\n([\s\S]*?)(?=## |$)/);
        if (priorityMatch && priorityMatch[1].trim()) {
          const cleanContent = priorityMatch[1].trim().replace(/<!--[\s\S]*?-->/g, '').trim();
          if (cleanContent) {
            messages.push(`<notepad-context>
[NOTEPAD - Priority Context]
${cleanContent}
</notepad-context>`);
          }
        }
      } catch {}
    }

    if (messages.length > 0) {
      console.log(JSON.stringify({
        continue: true,
        hookSpecificOutput: {
          hookEventName: 'SessionStart',
          additionalContext: messages.join('\n')
        }
      }));
    } else {
      console.log(JSON.stringify({ continue: true, suppressOutput: true }));
    }
  } catch (error) {
    console.log(JSON.stringify({ continue: true, suppressOutput: true }));
  }
}

main();
