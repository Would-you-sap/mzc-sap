"""매뉴얼 원고(.md)를 작성 규칙(references/writing-rules.md)에 비추어 점검한다. 고치지는 않고 지적만 한다.

사용: python lint_md.py <원고.md>
"""
import sys, os, re
sys.stdout.reconfigure(encoding="utf-8")

MD = sys.argv[1]
base = os.path.dirname(os.path.abspath(MD))
lines = open(MD, encoding="utf-8").read().split("\n")
issues = []

def add(n, kind, msg):
    issues.append((n, kind, msg))

in_code = False
in_front = lines[0].strip() == "---"
heads, shots = [], []
for n, raw in enumerate(lines, 1):
    l = raw.rstrip()
    if in_front:
        if n > 1 and l.strip() == "---":
            in_front = False
        continue
    if l.startswith("```"):
        in_code = not in_code
        continue
    if in_code or not l.strip():
        continue
    body = not re.match(r"^(#|\||<!--)", l)

    # 제목
    m = re.match(r"^(#{2,4}) (.+)$", l)
    if m:
        lvl, t = len(m.group(1)), m.group(2)
        heads.append((n, lvl, t))
        if lvl == 2 and t not in ("목차", "문서 개요") and not re.match(r"^(\d+\.|부록 [A-Z]\.) ", t):
            add(n, "제목", f"장 제목에 번호가 없다: '{t}' (예: '3. 탭1 연결 현황', '부록 A. 판정 결과 요약')")
        if lvl == 3 and not re.match(r"^(\d+\.\d+|[A-Z]\.\d+) ", t):
            add(n, "제목", f"절 제목에 번호가 없다: '{t}' (예: '3.1 점검 흐름')")
        if re.search(r"(한다|된다|이다|흐른다|하기)$", t) or re.search(r"[가-힣]고 [가-힣]+기$", t):
            add(n, "제목", f"제목이 문장·구어체다: '{t}' (명사형 공식 제목으로: '업무 흐름', '리포트 실행')")
        if re.search(r"(FAQ|자주 묻는 질문|문서 정보|화면 캡처 목록|변경 이력)", t):
            add(n, "구성", f"매뉴얼에 빼기로 한 장이다: '{t}'")

    # 본문 문체
    if body:
        if re.search(r"(습니다|십시오|하세요|해요|에요|예요)[.!?]?(\s|$)", l):
            add(n, "문체", "경어체다. 본문은 '~다/~한다' 문어체로 쓴다")
        if re.search(r"\d+절", l):
            add(n, "용어", "'n절' 대신 '3장', '4.6' 처럼 쓴다")
        for w in ("실측", "손 매핑", "SEQ에서 확인", "SED에서 확인", "검증 결과", "확인 완료", "테스트 결과"):
            if w in l:
                add(n, "작업 문구", f"작업 방식·검증 경위 문구 '{w}'는 산출물에 쓰지 않는다")
        if re.search(r"[—–]{1}", l) and not l.startswith(">"):
            add(n, "문장부호", "대시(—)를 쓰지 않는다")
        # humanize-ko 기본 규칙 일부 (전체 점검은 humanize-ko 스킬)
        prose = re.sub(r"`[^`]*`|<!--.*?-->", "", l)
        if re.search(r"(하고|되고|이고|하며|되며|이며|으며|지만|면서|해서|아서|어서|는데|은데|인데),\s", prose):
            add(n, "humanize-ko", "연결어미 바로 뒤에 쉼표가 있다. 쉼표를 빼거나 문장을 나눈다")
        for w in ("결론적으로", "요약하면", "정리하자면", "종합하면", "핵심은 ", "중요한 것은", "시사하는 바", "주목할 만하", "매우 중요"):
            if w in prose:
                add(n, "humanize-ko", f"'{w.strip()}' 같은 결산·강조 표현을 쓰지 않는다")
        # 한 줄에 세 문장 이상이면 문장마다 줄을 나눈다 (Word 에서 줄바꿈으로 바뀌어 읽기 쉽다)
        if not re.match(r"^(- |\d+\. |> )", l) and len(re.findall(r"[다요음임]\.(\s|$)", l)) >= 3:
            add(n, "문단", "한 줄에 세 문장 이상이다. 문장마다 줄을 나눈다")
        if re.match(r"^- ", l) and len(l) > 220:
            add(n, "목록", "목록 항목이 너무 길다(220자 초과). 두 항목으로 나누거나 문단으로 옮긴다")

    # 화면 조작어: 번역투로 읽히는 말 (표와 캡션 포함)
    if not l.startswith(("#", "<!--")):
        for w, to in (("단추", "버튼"), ("내려받", "다운로드"), ("기능 키", "단축키"), ("처음 값", "기본값")):
            if w in l:
                add(n, "용어", f"'{w}' 대신 '{to}'처럼 흔히 쓰는 말을 쓴다")

    # 스크린샷
    m = re.match(r"^> 스크린샷 (S\d+) \((.+?)\): (.*)$", l)
    if m:
        sid, inside, desc = m.groups()
        f = inside.split(",")[0].strip()
        shots.append(sid)
        if not os.path.exists(os.path.join(base, f)):
            add(n, "스크린샷", f"{sid} 파일이 아직 없다: {f} (Word 에는 자리 상자로 나온다)")
        if not re.match(r"^.+?\.\s+.+", desc):
            add(n, "캡션", f"{sid} 설명이 한 문장이다. '제목. 설명' 두 부분으로 쓰면 캡션이 두 줄(굵은 제목 + 설명)이 된다")
    elif l.startswith("> 스크린샷"):
        add(n, "스크린샷", "형식이 틀렸다. '> 스크린샷 S03 (screens/파일.png): 제목. 설명'")
    m = re.match(r"^!\[(.*?)\]\((.*?)\)", l)
    if m and not os.path.exists(os.path.join(base, m.group(2).split(",")[0].strip())):
        add(n, "그림", f"그림 파일이 없다: {m.group(2)}")

if len(set(shots)) != len(shots):
    add(0, "스크린샷", "스크린샷 번호가 겹친다")
if not any(t == "목차" for _, _, t in heads):
    add(0, "구성", "'## 목차' 와 '<!-- toc -->' 가 없다")

todo = sum(len(re.findall(r"<!--\s*확인 필요", x)) for x in lines)
if todo:
    add(0, "확인 필요", f"<!-- 확인 필요 --> 메모 {todo}건이 남아 있다. 넘기기 전에 사용자에게 묻는다")

for n, kind, msg in issues:
    print(f"{n:4d}행 [{kind}] {msg}")
print(f"\n지적 {len(issues)}건" if issues else "지적 없음")
