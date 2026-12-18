# mzc-sap

SAP ABAP 개발을 돕는 Claude Code 플러그인이다. 스킬 24개와 에이전트 25개, SAP 시스템에 ADT 로 접속하는 MCP 서버(`vendor/abap-mcp-adt`, 도구 188개)가 이 저장소 하나에 들어 있다. 서버를 따로 받지 않는다.

| 문서 | 내용 |
|---|---|
| [docs/FEATURES.ko.md](docs/FEATURES.ko.md) | 스킬, 에이전트, 도구 목록과 쓰는 법 |
| [docs/INSTALLATION.ko.md](docs/INSTALLATION.ko.md) | 설치와 설정 상세 |
| [CHANGELOG.md](CHANGELOG.md) | 변경 이력 |

자주 쓰는 스킬은 다음과 같다.

| 스킬 | 하는 일 |
|---|---|
| `/mzc-sap:setup` | 처음 설정. SAP 접속 프로파일, MCP 서버, 훅 |
| `/mzc-sap:check` | 플러그인, MCP 서버, SAP 접속 점검 |
| `/mzc-sap:create-program` | ABAP 프로그램 작성 (Main + Include, ALV, 화면). ALV 조회 리포트는 시스템에서 검증한 템플릿에서 시작 |
| `/mzc-sap:analyze-code` | ABAP 코드 분석 (Clean ABAP, 성능, 보안) |
| `/mzc-sap:analyze-symptom` | 운영 오류와 덤프의 원인 분석 |
| `/mzc-sap:program-to-spec` | 프로그램을 설계서(Excel)로 정리 |
| `/mzc-sap:plan-to-spec` | 회의록과 요구 문서로 개발 요청서(Excel) 작성 |
| `/mzc-sap:sapgui-mockup` | SAP GUI 모양의 화면 시안(HTML) |

## 필요한 것

| 항목 | 조건 | 확인 명령 |
|---|---|---|
| Node.js | 20 이상 | `node --version` |
| Git | | `git --version` |
| Claude Code | 로그인된 상태 | `claude --version` |
| SAP 시스템 | ECC 6.0 또는 S/4HANA, ADT 사용 가능 | |
| Python 3 | 문서와 시안 스킬(plan-to-spec, sapgui-mockup, sap-guide-docx)을 쓸 때만 | `python --version` |

설치하면서 npm 패키지를 받으므로 npm 레지스트리에 접속할 수 있어야 한다. 설치가 끝나면 디스크를 약 360 MB 쓴다.

## 설치 순서

5분쯤 걸린다. Claude 에게 맡기려면 [Claude 에게 설치 맡기기](#claude-에게-설치-맡기기)를 본다.

### 1. 저장소에 접근되는지 확인한다

```
git ls-remote https://github.com/Would-you-sap/mzc-sap.git HEAD
```

커밋 번호 한 줄이 나오면 된다. 로그인 창이 뜨거나 `Repository not found` 가 나오면 GitHub 에 로그인한 뒤 다시 한다.

```
gh auth login
```

### 2. 플러그인을 설치한다

터미널에서 실행한다.

```
claude plugin marketplace add https://github.com/Would-you-sap/mzc-sap.git
claude plugin install mzc-sap@mzc-sap
```

Claude Code 안에서 하려면 같은 내용을 `/plugin marketplace add https://github.com/Would-you-sap/mzc-sap.git` 와 `/plugin install mzc-sap@mzc-sap` 으로 입력한다.

주소는 HTTPS 전체를 적는다. `Would-you-sap/mzc-sap` 으로 줄여 쓰면 SSH 로 받으려 하므로 GitHub SSH 키가 없는 PC 에서 실패한다.

### 3. Claude Code 를 다시 시작한다

플러그인의 스킬과 훅은 새 세션부터 쓸 수 있다. SAP 작업을 할 폴더에서 Claude Code 를 연다. 접속할 시스템은 폴더마다 하나씩 정해지므로(`.mzc-sap/active-profile.txt`) 시스템이 여럿이면 폴더를 나눠 쓴다.

### 4. 설정 마법사를 실행한다

```
/mzc-sap:setup
```

마법사가 질문을 하나씩 하며 다음을 처리한다.

- MCP 서버의 npm 의존 패키지 설치. 처음 한 번이고 10초에서 1분쯤 걸린다.
- SAP 접속 프로파일 생성. 호스트, 클라이언트, 사용자, 비밀번호를 묻는다. 프로파일은 `~/.mzc-sap/profiles/<별칭>/` 에 저장되고 비밀번호는 OS 키체인에 들어간다.
- 접속 시험, ADT 권한 확인, 개발 서버용 ABAP 유틸리티 객체 설치(선택), 훅과 상태 표시줄 등록.

비밀번호를 대화창에 입력하고 싶지 않으면 마법사보다 먼저 `/mzc-sap:add-system` 을 실행한다. 이 PC 안에서만 열리는 웹 폼(127.0.0.1)에 접속 정보를 넣으면 프로파일과 작업 폴더가 만들어진다. 그 작업 폴더에서 Claude Code 를 다시 열고 `/mzc-sap:setup` 을 실행하면 만들어 둔 프로파일로 나머지 단계를 진행한다.

### 5. 점검한다

```
/mzc-sap:check
```

플러그인, MCP 서버, SAP 접속을 차례로 확인하고 문제가 있으면 조치를 알려 준다. `/mcp` 목록에서 mzc-sap 의 `sap` 서버가 연결된 것으로 보이면 SAP 도구를 쓸 수 있다.

## Claude 에게 설치 맡기기

Claude Code 에 아래 한 줄을 입력한다.

```
https://github.com/Would-you-sap/mzc-sap 의 README.md 에 있는 "Claude 용 설치 절차"대로 mzc-sap 을 설치해 주세요.
```

Claude 가 위 1~2단계와 MCP 서버 의존 패키지 설치, 설치 확인까지 하고 멈춘다. 3단계부터는 사람이 한다. Claude Code 재시작과 SAP 접속 정보 입력은 Claude 가 대신하지 않는다.

## Claude 용 설치 절차

이 절은 Claude Code 같은 코딩 에이전트가 읽고 그대로 실행하도록 적었다. 사람은 위의 [설치 순서](#설치-순서)를 보면 된다.

지킬 것:

- 사용자가 mzc-sap 설치를 요청했을 때만 실행한다. 이 절차는 사용자의 Claude Code 설정에 마켓플레이스 하나와 플러그인 하나를 추가한다.
- 명령은 셸에서 적힌 순서대로 실행한다. 단계마다 "통과"를 확인한다. 통과하지 못하면 "실패하면"에 적힌 조치만 하고 다시 확인한다. 그래도 통과하지 못하면 멈추고 명령과 출력을 그대로 사용자에게 보여 준다.
- SAP 호스트, 사용자, 비밀번호를 묻지 않는다. 이 절차에는 SAP 접속 단계가 없다.
- 여기 적히지 않은 일(전역 git 설정 변경, 프로그램 설치, 다른 플러그인 제거, 파일 삭제)은 하기 전에 사용자에게 묻는다.
- GitHub 로그인은 사용자가 직접 한다.

### A1. 준비물 확인

```
node --version
git --version
claude --version
```

- 통과: 세 명령이 모두 버전을 출력하고 Node.js 가 v20 이상이다.
- 실패하면: 빠진 프로그램이나 낮은 버전을 사용자에게 알리고 멈춘다.

### A2. 저장소 접근 확인

```
git ls-remote https://github.com/Would-you-sap/mzc-sap.git HEAD
```

- 통과: 40자 커밋 번호와 `HEAD` 가 한 줄로 나온다.
- 실패하면: 사용자에게 `gh auth login` 으로 GitHub 에 로그인해 달라고 하고 멈춘다.

### A3. 이미 설치돼 있는지 확인

```
claude plugin list --json
```

- 출력에 `mzc-sap@mzc-sap` 이 없으면 A4 로 간다.
- 있으면 A4 대신 아래 두 명령으로 최신 버전을 받고 A5 로 간다.

```
claude plugin marketplace update mzc-sap
claude plugin update mzc-sap@mzc-sap
```

### A4. 마켓플레이스 추가와 플러그인 설치

```
claude plugin marketplace add https://github.com/Would-you-sap/mzc-sap.git
claude plugin install mzc-sap@mzc-sap
```

- 통과: 두 명령이 모두 종료 코드 0 으로 끝나고 `Successfully` 가 출력된다. 설치 중 npm 패키지를 받으므로 1~3분 걸릴 수 있다.
- 실패하면:
  - `Filename too long`: Windows 의 경로 길이 제한이다. 사용자에게 물은 뒤 `git config --global core.longpaths true` 를 실행하고 A4 를 다시 한다.
  - `Host key verification failed` 나 `Permission denied (publickey)`: 주소를 줄여 써서 SSH 로 받으려 한 것이다. 위의 HTTPS 주소 전체로 다시 한다.
  - 마켓플레이스가 이미 있다는 메시지: `claude plugin marketplace update mzc-sap` 을 실행하고 설치 명령으로 넘어간다.

### A5. 설치 위치 찾기

```
node -e "const os=require('os'),p=require('path');const d=process.env.CLAUDE_CONFIG_DIR||p.join(os.homedir(),'.claude');const j=require(p.join(d,'plugins','installed_plugins.json'));console.log(j.plugins['mzc-sap@mzc-sap'][0].installPath)"
```

- 통과: 폴더 경로 한 줄이 나오고 그 폴더에 `scripts/build-mcp-server.mjs` 가 있다. 아래에서는 이 경로를 `<ROOT>` 로 적는다.

### A6. MCP 서버 의존 패키지 설치

```
node "<ROOT>/scripts/build-mcp-server.mjs"
```

- 통과: 종료 코드 0 이고 마지막 줄에 `abap-mcp-adt dependencies installed.` 또는 `abap-mcp-adt already installed.` 가 있다.
- 실패하면: npm 레지스트리에 접속되는지 확인한다(`npm ping`). 프록시가 필요한 환경이면 사용자에게 알리고 멈춘다.

### A7. 설치 확인

```
node "<ROOT>/scripts/build-mcp-server.mjs" --check
```

- 통과: 종료 코드 0 이고 `abap-mcp-adt is installed (bundled with the plugin)` 가 출력된다.

### A8. 보고하고 멈춘다

사용자에게 설치된 버전과 `<ROOT>` 를 알리고 남은 일 세 가지를 순서대로 안내한다.

1. Claude Code 를 다시 시작하고 SAP 작업을 할 폴더에서 연다.
2. `/mzc-sap:setup` 을 실행한다. 비밀번호를 대화창에 입력하고 싶지 않으면 `/mzc-sap:add-system` 을 먼저 실행한다.
3. `/mzc-sap:check` 로 점검한다.

MCP 서버 `sap` 은 SAP 접속 프로파일이 생기기 전에는 시작하지 않는다. 이 절차에서는 서버 연결을 시험하지 않는다.

## 업데이트

```
claude plugin marketplace update mzc-sap
claude plugin update mzc-sap@mzc-sap
```

Claude Code 를 다시 시작하면 적용된다. 버전이 바뀌면 MCP 서버 의존 패키지를 새 폴더에 다시 받으므로 첫 연결이 1분쯤 걸릴 수 있다.

## 문제 해결

| 증상 | 조치 |
|---|---|
| 받는 도중 `Filename too long` | `git config --global core.longpaths true` 를 실행하고 마켓플레이스를 다시 추가한다 |
| `Host key verification failed`, `Permission denied (publickey)` | 주소를 HTTPS 전체(`https://github.com/Would-you-sap/mzc-sap.git`)로 적는다 |
| `Repository not found` | `gh auth login` 으로 로그인하고 저장소 접근 권한이 있는지 확인한다 |
| 설정 전에 `/mcp` 의 `sap` 서버가 failed | 정상이다. SAP 접속 프로파일이 아직 없어서 그렇다. `/mzc-sap:setup` 을 실행한다 |
| `npm dependencies are not installed` | `/mzc-sap:setup` 을 다시 실행하거나 `node "<ROOT>/scripts/build-mcp-server.mjs"` 를 실행한다 |
| 그 밖의 문제 | `/mzc-sap:check` 의 결과를 본다 |
