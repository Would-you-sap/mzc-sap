/* SAP GUI 시안 엔진
   설정 객체(MOCK)를 받아 선택화면, ALV, 사용자 정의 화면을 Signature / Quartz / Horizon 세 테마로 그린다.
   의존: sapgui-icons.js, sapgui-kit.js, sapgui-base.css, quartz.css, horizon.css, signature.css, sapgui-mock.css
   설정 형식은 references/config.md 를 따른다. */
(function () {
  'use strict';

  const esc = v => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // 신호등(s_tl_*)처럼 가로로 넓은 글리프는 칸을 넓힌다
  const WIDE = /^s_tl_/;
  const ic = (n, cls) => `<span class="sgk-ic${WIDE.test(n) ? ' is-wide' : ''}${cls ? ' ' + cls : ''}" data-ic="${esc(n)}"></span>`;
  const spec = s => s ? `<span class="sgk-spec">${esc(s)}</span>` : '';
  const fill = (tpl, vars) => String(tpl || '').replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));

  // 로그온 언어별 SAP GUI 고정 문구. KO 는 실제 화면과 대조하지 않은 값이다.
  // expand/collapse 는 개발자가 만드는 버튼이라 두 언어 모두 한국어가 기본이다
  const TXT = {
    EN: { saveVar: 'Save as Variant...', getVar: 'Get Variant...', more: 'More', exit: 'Exit', exec: 'Execute', to: 'to',
          menu: ['Program', 'Edit', 'Goto', 'System', 'Help'], expand: '전체 펼치기', collapse: '전체 접기', next: '다음 화면' },
    KO: { saveVar: '변형으로 저장...', getVar: '변형 가져오기...', more: '추가', exit: '종료', exec: '실행', to: '까지',
          menu: ['프로그램(P)', '편집(E)', '이동(G)', '시스템(Y)', '도움말(H)'], expand: '전체 펼치기', collapse: '전체 접기', next: '다음 화면' }
  };

  let M = null;
  const ST = { view: null, theme: 'signature', spec: false, scr: {}, popup: null };
  const sst = id => ST.scr[id] || (ST.scr[id] = { sel: new Set(), open: new Set(), init: {}, variant: null, msg: null, form: {} });
  const T = () => TXT[M.lang === 'KO' ? 'KO' : 'EN'];
  const msgHTML = (icon, text) => `${ic(icon)}<span>${esc(text)}</span>`;

  // 설계 메모: 화면 안에는 번호만 붙이고, 내용은 창 위 메모 상자에 목록으로 모은다 (스펙 ID 표시 때만 보임)
  let NOTES = [];
  const noteMark = (target, text) => { if (!text) return ''; NOTES.push({ target, text }); return `<sup class="mk-note-mark">${NOTES.length}</sup>`; };

  /* ---------- 창 뼈대 ---------- */
  function menuItem(label, active) {
    const m = /^(.*)\((.)\)$/.exec(label);
    let html;
    if (m) html = `${esc(m[1])}(<u>${esc(m[2])}</u>)`;
    else { const k = label === 'System' ? 1 : 0; html = esc(label.slice(0, k)) + '<u>' + esc(label.charAt(k)) + '</u>' + esc(label.slice(k + 1)); }
    return `<span class="sgk-mb-item${active ? ' is-active' : ''}">${html}</span>`;
  }

  function chrome(scr, body, o) {
    const t = T(), S = M.sys || {};
    const sys = `${esc(S.sid || 'DEV')} (${esc(S.inst || '1')}) ${esc(S.client || '100')}`;
    const dis = scr.type === 'selection' ? 'is-dis' : '';
    const menu = (scr.menu || t.menu).map((m, i) => menuItem(m, i === 0 && scr.type === 'selection')).join('');
    return `
    <div class="sgk-menubar"><span class="sgk-mb-ham sgk-only-q"></span><span class="sgk-only-s">${ic('f_sapm')}</span>${menu}
      <span class="sgk-mb-right sgk-only-q"><span>&#x203A;</span><span>${sys}</span><span>INS</span><span class="sgk-mb-wc"><span>&#x2014;</span><span>&#x2750;</span><span>&#x2715;</span></span></span>
      <span class="sgk-winctl sgk-only-s"><span>_</span><span>&#x2750;</span><span>&#x2715;</span></span></div>
    <div class="sgk-systb sgk-only-s">${ic('f_okay')}<span class="sgk-okcode"></span><span class="sgk-chev">&laquo;</span>${ic('f_save', scr.saveEnabled ? '' : 'is-dis')}
      <span class="sgk-sep"></span>${ic('f_back')}${ic('f_endt')}${ic('f_canc')}
      <span class="sgk-sep"></span>${ic('f_prnt', dis)}${ic('f_sefi', dis)}${ic('f_seem', 'is-dis')}
      <span class="sgk-sep"></span>${ic('f_fstp', 'is-dis')}${ic('f_prvp', 'is-dis')}${ic('f_nxtp', 'is-dis')}${ic('f_lstp', 'is-dis')}
      <span class="sgk-sep"></span>${ic('f_mocr')}${ic('f_mosh')}<span class="sgk-sep"></span>${ic('f_help')}${ic('f_sett')}</div>
    <div class="sgk-tb-gap sgk-only-s"></div>
    <div class="sgk-title"><button class="sgk-back sgk-only-q">${ic('b_coll')}</button><span class="sgk-logo sgk-only-q">${ic('SAPLogo')}</span>
      <span class="sgk-title-text">${esc(o.title || scr.title || M.title)}</span></div>
    <div class="sgk-apptb"><span class="sgk-okcombo sgk-only-q"></span>${o.apptb || ''}<span class="sgk-spacer"></span>${o.apptbRight || ''}
      <button class="sgk-tbbtn sgk-only-q">${esc(t.exit)}</button></div>
    ${body}
    <div class="sgk-footer sgk-only-q"><span class="sgk-msg">${o.msg || ''}</span>${o.footer || ''}</div>
    <div class="sgk-status sgk-only-s"><span class="sgk-status-msg">${o.msg || ''}</span><span class="sgk-status-logo"></span>
      <span class="sgk-status-info"><span class="sgk-tri">&#x25B7;</span><span>${sys} &#x25BE;</span><span>${esc(S.host || 'sapdev')}</span><span>INS</span></span></div>`;
  }

  // 누를 수 있는 버튼: 메시지, 화면 이동, 팝업 중 하나라도 있으면
  const pressable = b => !!(b.msg || b.goto || b.confirm || b.values || b.result || b.popup || b.needSel);
  // views 를 준 버튼은 그 보기(variants id)에서만 보인다 (예: 조회 전용 보기에서 전기 버튼 숨김, 실제 EXCLUDING)
  const inView = (b, vid) => !b.views || !vid || b.views.includes(vid);

  // 보기 전환 버튼 (GUI 상태의 토글 하나, 예: MODE). 글자는 지금 보기의 switchText
  function switchButton(scr, item) {
    const v = currentVariant(scr).v, text = (item && item.text) || v.switchText || scr.switchText || '보기 전환';
    return `<button class="sgk-tbbtn" title="${esc(text)}" data-act="vnext" data-scr="${esc(scr.id)}">${ic((item && item.icon) || scr.switchIcon || 'b_list')}<span>${esc(text)}</span></button>`;
  }

  // 애플리케이션 툴바 버튼 (GUI 상태의 사용자 기능). { switch: true } 자리에 보기 전환 버튼이 들어간다
  function appButtons(scr, vid) {
    const list = scr.apptb || [];
    const auto = scr.variants && scr.variantSwitch === 'apptb' && !list.some(b => b.switch) ? switchButton(scr) : '';
    return auto + list.map((b, i) => {
      if (b.switch) return scr.variants ? switchButton(scr, b) : '';
      if (!inView(b, vid)) return '';
      const act = pressable(b) ? ` data-act="custom" data-scr="${esc(scr.id)}" data-btn="apptb:${i}"` : '';
      const text = b.text && !b.iconOnly ? `<span>${esc(b.text)}</span>` : '';
      return `<button class="sgk-tbbtn" title="${esc(b.tip || b.text || '')}"${act}>${b.icon ? ic(b.icon) : ''}${text}${noteMark('버튼 ' + (b.text || b.tip || ''), b.note)}</button>`;
    }).join('');
  }

  function footerButtons(scr, extra) {
    return (extra || '') + (scr.footer || []).map((b, i) => {
      const act = pressable(b) ? ` data-act="custom" data-scr="${esc(scr.id)}" data-btn="footer:${i}"` : '';
      return `<button class="sgk-pbtn${b.emph ? ' is-emph' : ''}"${act}>${esc(b.text)}</button>`;
    }).join('');
  }

  /* ---------- 선택화면 ---------- */
  const POS = { label: 1, labelW: 31, field: 33 };

  function inputHTML(val, len, o) {
    o = o || {};
    return `<span class="sgk-input${o.focus ? ' is-focus' : ''}${o.req ? ' is-req' : ''}${o.readonly ? ' is-readonly' : ''}${o.num ? ' is-num' : ''}${o.free ? ' is-free' : ''}" style="--w:${len}">${esc(val)}</span>`;
  }

  // 검색 도움말 단추는 실제 GUI 처럼 커서가 있는 필드에만 그린다. f4: 'always' 면 항상 그린다
  const f4btn = r => (r.f4 && (r.focus || r.f4 === 'always')) ? `<span class="sgk-f4">${ic('f_inpv')}</span>` : '';

  // 다중 선택 단추. 아이콘은 테마마다 다르다: Horizon 은 상자와 화살표(B_MORE, 실측), 나머지는 화살표
  const multiBtn = r => `<span class="sgk-multi${r.multiOn ? ' is-on' : ''}" title="Multiple Selection">${ic('b_arri', 'sgk-not-h')}${ic('b_more', 'sgk-only-h')}</span>`;

  function selRow(scr, r, key) {
    const t = T(), st = sst(scr.id);
    const len = r.vlen || r.len || 10;                 // vlen = 화면에 보이는 길이 (VISIBLE LENGTH)
    const f4 = f4btn(r);
    const f4w = f4 ? 3 : 0;
    const label = (txt, req) => `<span class="sgk-label" style="--c:${POS.label};--w:${POS.labelW}">${esc(txt)}${req ? '<span class="sgk-req sgk-only-q">*</span>' : ''}${spec(r.field)}${noteMark(txt || r.field, r.note)}</span>`;
    let h = '';
    switch (r.type) {
      case 'param':
        h = label(r.label, r.req) + `<span class="sgk-col" style="--c:${POS.field}">${inputHTML(r.value, len, r)}${f4}</span>`;
        if (r.out) h += `<span class="sgk-col sgk-text" style="--c:${r.outCol || POS.field + len + 4 + f4w}">${esc(r.out)}</span>`;
        break;
      case 'range': {
        // noInt: SELECT-OPTIONS ... NO INTERVALS. 입력 하나 뒤에 다중 선택 단추만 있다
        if (r.noInt) {
          h = label(r.label, r.req) + `<span class="sgk-col" style="--c:${POS.field}">${inputHTML(r.low, len, r)}${f4}</span>`;
          if (r.multi !== false) h += `<span class="sgk-col" style="--c:${POS.field + len + 2 + f4w}">${multiBtn(r)}</span>`;
          break;
        }
        // 다이나프로 칸은 테마와 상관없이 같다. S4H 실측(스크립팅 좌표, 2026-12-11): 입력 33칸, "to" 52칸(5칸 폭), 두 번째 입력 58칸,
        // 다중 선택 단추 77칸. 보이는 길이 18 까지 이 자리에 고정이고 검색 도움말 단추가 떠도 밀리지 않는다. 더 긴 입력만 뒤로 민다
        const to = Math.max(52, POS.field + len + 1);
        const high = to + 6;
        h = label(r.label, r.req)
          + `<span class="sgk-col" style="--c:${POS.field}">${inputHTML(r.low, len, r)}${f4}</span>`
          + `<span class="sgk-col sgk-text sgk-to" style="--c:${to}">${esc(t.to)}</span>`
          + `<span class="sgk-col" style="--c:${high}">${inputHTML(r.high, len)}</span>`;
        if (r.multi !== false) h += `<span class="sgk-col" style="--c:${Math.max(77, high + len + 1)}">${multiBtn(r)}</span>`;
        break;
      }
      case 'radio': {
        const cur = st.form[key], items = r.items || [];
        const gm = noteMark(r.label || '라디오 그룹', r.note);   // 그룹 메모를 먼저 달아 항목 메모보다 번호가 앞선다
        const on = i => cur != null ? cur === i : !!items[i].on;
        const attr = i => `data-act="radio" data-scr="${esc(scr.id)}" data-key="${key}" data-i="${i}"`;
        const tail = (it, i) => spec(it.field) + (i === 0 && !r.showLabel ? gm : '') + noteMark(it.label, it.note);
        // stack: PARAMETERS ... RADIOBUTTON GROUP 기본 배치. 한 줄에 하나, 단추가 1칸, 글자는 단추 오른쪽
        if (r.stack) return items.map((it, i) => `<div class="sgk-row"><span class="sgk-col" style="--c:${it.col != null ? it.col : 1}" ${attr(i)}><span class="sgk-radio${on(i) ? ' is-on' : ''}"></span><span class="sgk-clabel">${esc(it.label)}</span>${tail(it, i)}</span></div>`).join('');
        // 기본: BEGIN OF LINE + COMMENT + RADIOBUTTON 으로 한 줄에 둔 배치. 글자 다음 단추, 17칸 간격.
        // showLabel 이면 그룹 이름을 1~31칸 COMMENT 로 쓰고 항목은 33칸부터 둔다 (입력 필드와 줄이 맞는다)
        const base = r.showLabel ? POS.field : 1;
        h = (r.showLabel ? `<span class="sgk-label" style="--c:${POS.label};--w:${POS.labelW}">${esc(r.label || '')}${gm}</span>` : '')
          + items.map((it, i) => `<span class="sgk-col" style="--c:${it.col != null ? it.col : base + i * 17}" ${attr(i)}><span class="sgk-rlabel">${esc(it.label)}</span><span class="sgk-radio${on(i) ? ' is-on' : ''}"></span>${tail(it, i)}</span>`).join('');
        break;
      }
      case 'check': {
        const on = st.form[key] != null ? st.form[key] : !!r.on;
        h = `<span class="sgk-col" style="--c:${r.col != null ? r.col : 1}" data-act="check" data-scr="${esc(scr.id)}" data-key="${key}"><span class="sgk-check${on ? ' is-on' : ''}"></span><span class="sgk-clabel">${esc(r.label)}</span>${spec(r.field)}${noteMark(r.label, r.note)}</span>`;
        break;
      }
      case 'file':
        h = (r.label ? label(r.label, r.req) : '') + `<span class="sgk-col" style="--c:${r.label ? POS.field : (r.col != null ? r.col : 1)}">${inputHTML(r.value, r.vlen || r.len || 60, Object.assign({ free: true }, r))}${r.f4 === false ? '' : `<span class="sgk-f4">${ic('f_inpv')}</span>`}${r.label ? '' : noteMark('파일 경로', r.note)}</span>`;
        break;
      case 'text':
        h = `<span class="sgk-col sgk-text" style="--c:${r.col != null ? r.col : 1}">${esc(r.value)}${noteMark(r.value, r.note)}</span>`;
        break;
      default: // 'blank'
        h = '';
    }
    return `<div class="sgk-row">${h}</div>`;
  }

  function selectionScreen(scr) {
    const t = T(), st = sst(scr.id);
    const blocks = (scr.blocks || []).map((b, bi) =>
      `<div class="sgk-block">${b.title ? `<div class="sgk-block-head">${esc(b.title)}${noteMark(b.title, b.note)}</div>` : ''}<div class="sgk-block-body">${(b.rows || []).map((r, ri) => selRow(scr, r, bi + '-' + ri)).join('')}</div></div>`).join('');
    const apptb =
      `<button class="sgk-tbbtn sgk-only-s" title="${esc(t.exec)} (F8)" data-act="run" data-scr="${esc(scr.id)}">${ic('b_exec')}</button>`
      + `<button class="sgk-tbbtn sgk-only-s" title="${esc(t.getVar)} (Shift+F5)">${ic('b_vari')}</button>`
      + `<button class="sgk-tbbtn sgk-only-q">${ic('f_save')}<span>${esc(t.saveVar)}</span></button>`
      // 변형 가져오기 단추는 저장된 변형이 있을 때만 나온다. variants: false 면 그리지 않는다 (Horizon 실측 화면은 변형 없는 프로그램이라 없었다)
      + (scr.variants === false ? '' : `<button class="sgk-tbbtn sgk-only-q" title="${esc(t.getVar)}">${ic('b_vari')}</button>`)
      + appButtons(scr)
      + `<button class="sgk-tbbtn is-menu sgk-only-q">${esc(t.more)}</button>`;
    const exec = `<button class="sgk-pbtn is-emph" data-act="run" data-scr="${esc(scr.id)}">${esc(t.exec)}</button>`;
    return chrome(scr, `<div class="sgk-content">${blocks}</div>`, { apptb, msg: st.msg || '', footer: footerButtons(scr, exec) });
  }

  // 실행(F8) 대상: 고른 라디오 항목에 runTo 가 있으면 그 화면, 없으면 화면의 runTo, 그것도 없으면 다음 화면
  function runTarget(scr) {
    const st = sst(scr.id);
    let target = null;
    (scr.blocks || []).forEach((b, bi) => (b.rows || []).forEach((r, ri) => {
      if (r.type !== 'radio') return;
      const key = bi + '-' + ri, cur = st.form[key];
      const idx = cur != null ? cur : (r.items || []).findIndex(it => it.on);
      const it = (r.items || [])[idx];
      if (it && it.runTo) target = it.runTo;
    }));
    const i = M.screens.indexOf(scr);
    return target || scr.runTo || (M.screens[i + 1] || scr).id;
  }

  // 체크박스 keepIf: 켜져 있으면 ALV 행을 그 조건으로 거른다 (예: 출하완료 제외). filterScreens 로 대상 화면을 좁힌다
  function rowFilters(scrId) {
    const fs = [];
    M.screens.filter(s => s.type === 'selection').forEach(s => {
      const st = sst(s.id);
      (s.blocks || []).forEach((b, bi) => (b.rows || []).forEach((r, ri) => {
        if (r.type !== 'check' || typeof r.keepIf !== 'function') return;
        const k = bi + '-' + ri, on = st.form[k] != null ? st.form[k] : !!r.on;
        if (on && (!r.filterScreens || r.filterScreens.includes(scrId))) fs.push(r.keepIf);
      }));
    });
    return fs;
  }

  /* ---------- ALV ---------- */
  function parseNum(v) {
    if (v == null || v === '') return null;
    let s = String(v).trim(); let trailing = false;
    if (/-$/.test(s)) { trailing = true; s = '-' + s.slice(0, -1); }
    const n = parseFloat(s.replace(/,/g, ''));
    if (isNaN(n)) return null;
    return { n, dec: (s.split('.')[1] || '').replace(/[^0-9]/g, '').length, trailing };
  }
  function sumOf(vals) {
    let dec = 0, total = 0, trailing = false, any = false;
    vals.forEach(v => { const p = parseNum(v); if (!p) return; any = true; total += p.n; dec = Math.max(dec, p.dec); trailing = trailing || p.trailing; });
    if (!any) return '';
    const abs = Math.abs(total).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    return total < 0 ? (trailing ? abs + '-' : '-' + abs) : abs;
  }

  // 합계 행: ALV 처럼 sum 열마다 자기 ref(통화·단위 참조 열, CFIELDNAME/QFIELDNAME) 값별로 합계를 낸다.
  // 참조 값이 여러 개면 합계 행이 그만큼 늘고, 각 줄에 그 줄의 통화·단위를 채운다
  function totalRows(cols, rows, fixed) {
    const sumCols = cols.filter(c => c.sum);
    if (!sumCols.length && !fixed) return [];
    if (fixed) {
      const tot = Object.assign({}, fixed);
      sumCols.forEach(c => { if (tot[c.k] == null) tot[c.k] = sumOf(rows.map(r => r[c.k])); });
      return [tot];
    }
    const lines = [];
    sumCols.forEach(c => {
      const groups = new Map();
      rows.forEach(r => { const g = c.ref ? (r[c.ref] == null ? '' : r[c.ref]) : ''; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(r[c.k]); });
      // 통화·단위 키 순서로 줄을 세운다 (데이터 순서나 필터에 따라 줄 순서가 바뀌지 않게)
      [...groups.entries()].sort((a, b) => String(a[0]).localeCompare(String(b[0]))).forEach(([g, vals], i) => {
        lines[i] = lines[i] || {};
        lines[i][c.k] = sumOf(vals);
        if (c.ref) lines[i][c.ref] = g;
      });
    });
    return lines;
  }

  // noZero 열은 0 을 빈칸으로 보인다 (ALV 필드 카탈로그 NO_ZERO)
  const shown = (c, v) => { if (!c.noZero) return v; const p = parseNum(v); return p && p.n === 0 ? '' : v; };

  function currentVariant(scr) {
    const st = sst(scr.id), vs = scr.variants;
    const v = vs ? (vs.find(x => x.id === st.variant) || vs[0]) : scr;
    if (vs && !st.variant) st.variant = v.id;
    return { v, vid: vs ? v.id : '_' };
  }

  function alvScreen(scr) {
    const t = T(), st = sst(scr.id);
    const vs = scr.variants;
    const { v, vid } = currentVariant(scr);
    const pick = k => (v[k] !== undefined ? v[k] : scr[k]);   // 보기에 값이 있으면 보기 값, 없으면 화면 값
    const cols = v.columns || scr.columns || [], rows = variantRows(scr);
    if (!st.init[vid]) { rows.forEach((r, i) => { if (r._open) st.open.add(vid + ':r' + i); }); st.init[vid] = 1; }
    const hasKids = rows.some(r => r._children && r._children.length);
    const lastKey = cols.map(c => !!c.key).lastIndexOf(true);
    const sel = scr.selection !== false;
    const zebra = v.zebra != null ? v.zebra : (scr.zebra != null ? scr.zebra : !hasKids);
    const sid = esc(scr.id);
    // 행 펼치기: 기본은 실제 구현처럼 "+/-" 머리글의 아이콘 핫스팟 열(ICON_EXPAND / ICON_COLLAPSE). 'triangle' 이면 ▸▾
    const iconExp = pick('expander') !== 'triangle';
    const keepCol = !!pick('childKeepCol');                   // 하위 행에서도 열 색(col)을 살린다
    const subBy = pick('subtotalBy');                         // 이 열 값이 바뀔 때마다 소계 행

    // 툴바: ALV 표준 버튼 + 보기 전환 + 펼치기/접기 + 사용자 버튼. 합계 버튼은 숫자 열이 있을 때만 나온다
    // fullscreen: 전체 화면 ALV(REUSE_ALV_GRID_DISPLAY, CL_SALV_TABLE 전체 화면). 그리드에 자체 툴바가 없고
    // 표준 기능이 애플리케이션 툴바(GUI 상태)에 아이콘 버튼으로 나온다. 사용자 버튼과 보기 전환도 그 줄에 붙는다
    const full = !!pick('fullscreen');
    const b = (n, tip, o) => {
      o = o || {};
      const cls = full ? 'sgk-tbbtn' : 'sgk-alvbtn' + (o.dd ? ' is-dd' : '');
      return `<button class="${cls}${o.on ? ' is-pressed' : ''}" title="${esc(tip)}"${o.attr || ''}>${ic(n)}${o.text ? `<span>${esc(o.text)}</span>` : ''}${o.note ? noteMark('버튼 ' + tip, o.note) : ''}</button>`;
    };
    const sep = full ? '' : '<span class="sgk-sep"></span>';
    const numeric = cols.some(c => c.sum || c.r);
    // 표준 버튼 순서와 아이콘은 S4H Quartz ALV 실측(2026-10-21 155034): 상세 | 정렬 2 찾기 2 필터▾ (합계▾ 소계) | 인쇄 보기▾ 내보내기▾ | 레이아웃▾ | 정보
    // 합계는 ICON_SUM(b_summ). b_sumi 는 리소스 설명이 "Weiterleiten"(전달)이라 쓰지 않는다
    // 전체 화면 ALV 는 S4H Horizon 실측(2026-12-11, 스크립팅 좌표): 상세, 정렬 2, 필터, 합계, 인쇄 미리보기, Excel, 로컬 파일, 메일, 레이아웃 변경, 정보.
    // 찾기와 인쇄는 Fiori 계열 테마에서 툴바 오른쪽(Exit 앞)에 있다
    let tb = full
      ? b('b_detl', 'Details') + b('b_srtu', 'Sort in Ascending Order') + b('b_srtd', 'Sort in Descending Order') + b('b_filt', 'Set Filter')
        + (numeric ? b('b_summ', 'Total') : '') + b('b_layt', 'Print Preview') + b('x__xls', 'Microsoft Excel') + b('b_down', 'Local File...')
        + b('t_mail', 'Mail Recipient') + b('varian', 'Change Layout...') + b('b_info', 'Information')
      : b('b_detl', 'Details') + sep + b('b_srtu', 'Sort in Ascending Order') + b('b_srtd', 'Sort in Descending Order')
        + b('b_srch', 'Find') + b('b_sere', 'Find Next') + b('b_filt', 'Set Filter', { dd: 1 })
        + (numeric ? b('b_summ', 'Total', { dd: 1 }) + b('b_sump', 'Subtotals...') : '')
        + sep + b('b_prnt', 'Print') + b('b_layt', 'Views', { dd: 1 }) + b('b_down', 'Export', { dd: 1 })
        + sep + b('b_list', 'Select Layout...', { dd: 1 }) + sep + b('b_info', 'Information');
    // 보기 전환: 기본은 ALV 툴바의 눌림 버튼들, variantSwitch: 'apptb' 이면 GUI 상태의 토글 버튼 하나 (appButtons)
    if (vs && scr.variantSwitch !== 'apptb') tb += sep + vs.map(x => b(x.icon || 'b_list', x.label, { text: x.label, on: x.id === v.id, attr: ` data-act="variant" data-scr="${sid}" data-v="${esc(x.id)}"` })).join('');
    // 전체 펼치기/접기: ICON_EXPAND_ALL(b_aexp) / ICON_COLLAPSE_ALL(b_acom). expandIconOnly 면 글자 없이 툴팁만 (실제 구현에 흔함)
    const iconOnly = !!pick('expandIconOnly');
    const ex = { text: pick('expandText') || t.expand, icon: pick('expandIcon') || 'b_aexp' };
    const co = { text: pick('collapseText') || t.collapse, icon: pick('collapseIcon') || 'b_acom' };
    if (hasKids) tb += sep + b(ex.icon, ex.text, { text: iconOnly ? '' : ex.text, attr: ` data-act="expall" data-scr="${sid}"` })
      + b(co.icon, co.text, { text: iconOnly ? '' : co.text, attr: ` data-act="colall" data-scr="${sid}"` });
    const tbar = (pick('toolbar') || []).map((c, i) => [c, i]).filter(([c]) => inView(c, vid));   // 보기마다 다른 사용자 버튼
    if (tbar.length) tb += sep + tbar.map(([c, i]) => b(c.icon || 'b_okay', c.text || c.tip || '', { text: c.iconOnly ? '' : c.text, note: c.note, attr: ` data-act="custom" data-scr="${sid}" data-btn="toolbar:${i}"` })).join('');

    // 머리글
    const expHead = iconExp ? '<th class="c sgk-exp-h">+/-</th>' : '<th class="c" style="width:14px"></th>';
    const head = `<tr>${sel ? `<th class="sgk-sel" data-act="selall" data-scr="${sid}"><span class="sgk-selall"></span></th>` : ''}${hasKids ? expHead : ''}`
      + cols.map((c, i) => `<th class="${c.r ? 'r' : ''}${c.icon ? ' c' : ''}${i === lastKey ? ' k-last' : ''}"${c.w ? ` style="min-width:calc(var(--sgk-grid-cw, var(--sgk-cw)) * ${c.w} + var(--sgk-grid-cw-extra, 0px))"` : ''}>${esc(c.t)}${spec(c.spec)}${noteMark('열 ' + c.t, c.note)}</th>`).join('') + '</tr>';

    const cell = (c, i, row, child, indent) => {
      const val = row[c.k], cc = (row._cell && row._cell[c.k]) || (child && keepCol && c.col) || null;
      // 셀 색이 있으면 열 색 대신 쓰고 is-cell 로 행 색보다 앞서게 한다 (CSS 참고)
      const cls = [c.r ? 'r' : '', c.icon ? 'c' : '', c.key && !child ? 'k' : '', i === lastKey ? 'k-last' : '', cc ? cc + ' is-cell' : (c.col || ''),
        indent ? 'ind' : ''].filter(Boolean).join(' ');
      let html = esc(shown(c, val));
      if (c.icon && val) html = ic(val);
      else if (c.link && val && !child) html = `<span class="sgk-link"${(c.linkMsg || c.linkGoto) ? ` data-act="link" data-scr="${sid}" data-col="${i}" data-val="${esc(val)}"` : ''}>${html}</span>`;
      return `<td${cls ? ` class="${cls}"` : ''}>${html}</td>`;
    };

    // 합계·소계 행 (cls: is-total / is-subtotal). 소계 행은 첫 줄의 소계 기준 열에 그 값을 쓴다
    const sumRow = (tot, ti, cls, key) => `<tr class="${cls}">` + (sel ? '<td class="sgk-sel"></td>' : '') + (hasKids ? '<td></td>' : '')
      + cols.map((c, i) => {
        if (cls === 'is-total' && i === 0 && ti === 0 && (tot[c.k] == null || tot[c.k] === '')) return `<td>${ic('b_summ')}</td>`;
        if (key != null && c.k === subBy) return `<td>${ti === 0 ? esc(key) : ''}</td>`;
        return `<td class="${c.r ? 'r' : ''}">${esc(shown(c, tot[c.k] != null ? tot[c.k] : ''))}</td>`;
      }).join('') + '</tr>';

    let body = '', kidCount = 0, grp = [];
    rows.forEach((r, ri) => {
      const id = vid + ':r' + ri, kids = r._children || [], open = st.open.has(id);
      kidCount += kids.length;
      const trCls = [st.sel.has(id) ? 'is-selected' : '', kids.length ? 'has-kids' : '', r._row ? 'r' + r._row : ''].filter(Boolean).join(' ');
      const exp = !kids.length ? '' : iconExp ? `<span class="sgk-exp is-ic" data-act="exp" data-scr="${sid}">${ic(open ? 'b_cols' : 'b_expa')}</span>`
        : `<span class="sgk-exp" data-act="exp" data-scr="${sid}">${open ? '&#x25BE;' : '&#x25B8;'}</span>`;
      body += `<tr${trCls ? ` class="${trCls}"` : ''} data-id="${esc(id)}">`
        + (sel ? `<td class="sgk-sel" data-act="sel" data-scr="${sid}"><span class="sgk-selcb"></span></td>` : '')
        + (hasKids ? `<td class="c">${exp}</td>` : '')
        + cols.map((c, i) => cell(c, i, r, false, false)).join('') + '</tr>';
      if (open) kids.forEach(k => {
        const ind = cols.findIndex(c => k[c.k] != null && k[c.k] !== '');
        body += `<tr class="lv2 r${k._row || v.childRow || 'c2i'}">` + (sel ? '<td class="sgk-sel"></td>' : '') + (hasKids ? '<td></td>' : '')
          + cols.map((c, i) => cell(c, i, k, true, i === ind)).join('') + '</tr>';
      });
      if (subBy) {
        grp.push(r);
        const next = rows[ri + 1];
        if (!next || next[subBy] !== r[subBy]) { totalRows(cols, grp).forEach((tot, ti) => { body += sumRow(tot, ti, 'is-subtotal', r[subBy]); }); grp = []; }
      }
    });

    // 합계: totals 가 false 면 없음 (예: 계층 보기는 합계 없이, 상세 보기만 합계·소계)
    const tset = pick('totals');
    if (tset !== false) totalRows(cols, rows, tset || null).forEach((tot, ti) => { body += sumRow(tot, ti, 'is-total'); });

    const grid = `<table class="sgk-grid${zebra ? '' : ' no-zebra'}"><thead>${head}</thead><tbody>${body}</tbody></table>`;
    const content = `<div class="sgk-content is-alv${full ? ' is-full' : ''}"><div class="sgk-alv">${full ? '' : `<div class="sgk-alv-tb">${tb}</div>`}<div class="sgk-alv-scroll">${grid}</div></div></div>`;
    const message = v.message || scr.message;
    const msg = st.msg || (message ? msgHTML('s_okay', fill(message, { rows: rows.length, children: kidCount })) : '');
    const apptb = (full ? tb : '') + appButtons(scr, vs ? vid : null) + `<button class="sgk-tbbtn is-menu sgk-only-q">${esc(t.more)}</button>`;
    const apptbRight = full ? `<button class="sgk-tbbtn sgk-only-q" title="Find">${ic('b_srch')}</button><button class="sgk-tbbtn sgk-only-q" title="Print">${ic('b_prnt')}</button>` : '';
    return chrome(scr, content, { apptb, apptbRight, msg, footer: footerButtons(scr), title: v.title });
  }

  /* ---------- 사용자 정의 화면 (키트 클래스로 직접 쓴 HTML) ---------- */
  function customScreen(scr) {
    const st = sst(scr.id);
    const apptb = appButtons(scr) + `<button class="sgk-tbbtn is-menu sgk-only-q">${esc(T().more)}</button>`;
    return chrome(scr, `<div class="sgk-content">${scr.html || ''}</div>`, { apptb, msg: st.msg || scr.message || '', footer: footerButtons(scr) });
  }

  /* ---------- 렌더링 ---------- */
  function screenHTML(scr) {
    if (scr.type === 'alv') return alvScreen(scr);
    if (scr.type === 'custom') return customScreen(scr);
    return selectionScreen(scr);
  }

  /* ---------- 팝업 (POPUP_TO_CONFIRM, POPUP_GET_VALUES, REUSE_ALV_GRID_DISPLAY 팝업) ----------
     실제 화면과 대조하지 않은 근사 모양이다. 버튼 정의의 confirm → values 순서로 띄우고, 끝나면 msg 와 result(ALV 팝업)를 낸다 */
  function gridHTML(cols, rows) {
    const lastKey = cols.map(c => !!c.key).lastIndexOf(true);
    const head = '<tr>' + cols.map((c, i) => `<th class="${c.r ? 'r' : ''}${c.icon ? ' c' : ''}${i === lastKey ? ' k-last' : ''}">${esc(c.t)}</th>`).join('') + '</tr>';
    const body = rows.map(r => '<tr>' + cols.map((c, i) => {
      const cc = r._cell && r._cell[c.k];
      const cls = [c.r ? 'r' : '', c.icon ? 'c' : '', c.key ? 'k' : '', i === lastKey ? 'k-last' : '', cc ? cc + ' is-cell' : (c.col || '')].filter(Boolean).join(' ');
      return `<td${cls ? ` class="${cls}"` : ''}>${c.icon && r[c.k] ? ic(r[c.k]) : esc(shown(c, r[c.k]))}</td>`;
    }).join('') + '</tr>').join('');
    return `<div class="sgk-alv-scroll"><table class="sgk-grid"><thead>${head}</thead><tbody>${body}</tbody></table></div>`;
  }

  function popupHTML(scr) {
    const p = ST.popup; if (!p || p.scr !== scr.id) return '';
    const sid = esc(scr.id), step = p.steps[p.i], d = p.d, vars = { n: p.n };
    const btn = (act, inner, emph, tip) => `<button class="sgk-pbtn${emph ? ' is-emph' : ''}" data-act="${act}" data-scr="${sid}"${tip ? ` title="${esc(tip)}"` : ''}>${inner}</button>`;
    let src, body, foot, cls = '';
    if (step === 'confirm') {
      src = d.confirm;
      body = `<div class="sgk-popup-msg">${ic(src.icon || 'm_ques')}<div>${esc(fill(src.text || '', vars))}</div></div>`;
      foot = btn('pop-yes', esc(src.yes || 'Yes'), true) + btn('pop-no', esc(src.no || 'No'))
        + (src.cancel === false ? '' : btn('pop-no', `${ic('f_canc')}<span>${esc(src.cancel || 'Cancel')}</span>`));
    } else if (step === 'values') {
      src = d.values;
      body = `<div class="sgk-popup-fields">${(src.fields || []).map((f, i) => `<div class="sgk-popup-field"><span class="sgk-popup-label">${esc(f.label)}</span>${inputHTML(fill(f.value || '', vars), f.len || 10, { focus: i === 0, req: f.req })}</div>`).join('')}</div>`;
      foot = btn('pop-yes', ic('f_okay'), false, src.ok || 'Continue') + btn('pop-no', ic('f_canc'), false, src.cancel || 'Cancel');
    } else {
      src = p.alv; cls = ' is-alv';
      body = gridHTML(src.columns || [], src.rows || []);
      foot = btn('pop-yes', ic('f_okay'), false, 'Continue');
    }
    return `<div class="sgk-popup-veil"></div><div class="sgk-popup${cls}"><div class="sgk-popup-head">${esc(src.title || '')}${noteMark('팝업 ' + (src.title || ''), src.note)}</div>`
      + `<div class="sgk-popup-body">${body}</div><div class="sgk-popup-foot">${foot}</div></div>`;
  }

  function win(scr, h) {
    NOTES = [];
    const inner = screenHTML(scr), pop = popupHTML(scr);
    const list = NOTES.length ? `<ol>${NOTES.map(n => `<li><b>${esc(n.target)}</b> ${esc(n.text)}</li>`).join('')}</ol>` : '';
    // 화면 메모 + 지금 보기(variants)의 메모
    const head = [scr.note, scr.variants ? currentVariant(scr).v.note : null].filter(Boolean).map(n => `<div>${esc(n)}</div>`).join('');
    const panel = (head || list) ? `<div class="mk-screen-note">${head}${list}</div>` : '';
    return `${panel}<div class="sgk${ST.spec ? ' sgk-show-spec' : ''}" data-theme="${ST.theme}" style="--sgk-win-min-h:${h}px">${inner}${pop}</div>`;
  }

  // 흐름 보기 구분 문구. enterText 가 없고 라디오 항목의 runTo 가 이 화면이면 갈래로 표시한다
  // (화면은 위아래로 이어 그리지만 요약/상세처럼 둘 중 하나로 가는 흐름임을 알 수 있게)
  function flowSep(s) {
    if (s.enterText) return `<div class="mk-flow-sep">${esc(s.enterText)}</div>`;
    for (const sel of M.screens.filter(x => x.type === 'selection'))
      for (const b of sel.blocks || []) for (const r of b.rows || []) {
        const it = r.type === 'radio' && (r.items || []).find(x => x.runTo === s.id);
        if (it) return `<div class="mk-flow-sep is-branch">갈래: ${esc(sel.label || sel.id)}에서 ${r.label ? esc(r.label) + ' = ' : ''}'${esc(it.label)}' 선택 후 실행(F8)</div>`;
      }
    return `<div class="mk-flow-sep">${esc(T().next)}</div>`;
  }

  function render() {
    const stage = document.getElementById('sgk-stage');
    try {
      if (ST.view === 'flow') {
        stage.innerHTML = M.screens.map((s, i) => (i ? flowSep(s) : '') + win(s, s.type === 'alv' ? 620 : 420)).join('');
      } else {
        const s = M.screens.find(x => x.id === ST.view) || M.screens[0];
        stage.innerHTML = win(s, s.height || (s.type === 'alv' ? 720 : 640));
      }
      stage.classList.toggle('mk-show-spec', ST.spec);
      SGK.paint(stage);
      document.body.removeAttribute('data-sgk-error');
      const w = Math.max(0, ...[...stage.querySelectorAll('.sgk-grid')].map(g => g.scrollWidth));
      document.body.setAttribute('data-sgk-gridw', String(w));
      // 페이지 전체 높이 (메모 상자, 흐름 보기 포함). render_check 가 창 높이를 맞출 때 읽는다
      document.body.setAttribute('data-sgk-pageh', String(document.documentElement.scrollHeight));
      document.body.setAttribute('data-sgk-view', ST.view);   // 실행(run=1) 뒤 실제로 보이는 화면. render_check 가 파일 이름에 쓴다
    } catch (e) {
      document.body.setAttribute('data-sgk-error', String(e && e.stack || e));
      stage.innerHTML = `<pre style="color:#b00">${esc(e && e.stack || e)}</pre>`;
    }
    document.querySelectorAll('#sgk-bar [data-view]').forEach(x => x.classList.toggle('on', x.dataset.view === ST.view));
    document.querySelectorAll('#sgk-bar [data-theme-btn]').forEach(x => x.classList.toggle('on', x.dataset.themeBtn === ST.theme));
  }

  function buildBar() {
    const bar = document.getElementById('sgk-bar');
    const views = M.screens.map(s => `<button data-view="${esc(s.id)}">${esc(s.label || s.id)}</button>`).join('')
      + (M.screens.length > 1 && M.flow !== false ? '<button data-view="flow">흐름</button>' : '');
    bar.innerHTML = `<b>${esc(M.program || '')} ${esc(M.version || '시안')}</b><span>화면</span><span class="mk-seg">${views}</span>`
      + `<span>테마</span><span class="mk-seg"><button data-theme-btn="signature">Signature</button><button data-theme-btn="quartz">Quartz</button><button data-theme-btn="horizon">Horizon</button></span>`
      + `<label><input type="checkbox" id="sgk-spec"${ST.spec ? ' checked' : ''}> 스펙 ID 표시</label><span class="mk-note">${esc(M.title || '')}</span>`;
    bar.addEventListener('click', e => {
      const v = e.target.closest('[data-view]'), th = e.target.closest('[data-theme-btn]');
      if (v) { ST.view = v.dataset.view; render(); }
      if (th) { ST.theme = th.dataset.themeBtn; SGK.setTheme(ST.theme); render(); }
    });
    bar.querySelector('#sgk-spec').addEventListener('change', e => { ST.spec = e.target.checked; render(); });
  }

  function findButton(scr, ref) {
    const [where, idx] = String(ref).split(':');
    const tbar = scr.type === 'alv' ? (currentVariant(scr).v.toolbar || scr.toolbar) : scr.toolbar;
    return ((where === 'toolbar' ? tbar : where === 'footer' ? scr.footer : scr.apptb) || [])[+idx];
  }

  // 버튼 처리: needSel 검사 → 팝업 단계(confirm 확인, values 값 입력) → msg·goto, 결과 ALV 팝업(result) 또는 단독 ALV 팝업(popup)
  function press(scr, d) {
    const st = sst(scr.id), n = st.sel.size;
    if (d.needSel && !n) { st.msg = msgHTML('s_ledy', d.warn || '행을 선택하세요.'); ST.popup = null; return; }
    const steps = ['confirm', 'values'].filter(k => d[k]);
    if (steps.length) { ST.popup = { scr: scr.id, d, steps, i: 0, n }; return; }
    finish(scr, d, n);
  }

  function finish(scr, d, n) {
    if (d.msg) sst(scr.id).msg = msgHTML(d.msgIcon || 's_okay', fill(d.msg, { n }));
    const alv = d.result || d.popup;
    ST.popup = alv ? { scr: scr.id, d, steps: ['alv'], i: 0, n, alv } : null;
    if (d.goto) { ST.view = d.goto; ST.popup = null; }
  }

  // 팝업 응답: 예/계속이면 다음 단계, 아니오/취소면 닫는다 (cancelMsg 가 있으면 상태 메시지)
  function popAnswer(yes) {
    const p = ST.popup; if (!p) return;
    const step = p.steps[p.i];
    if (!yes || step === 'alv') { ST.popup = null; if (!yes && step !== 'alv' && p.d.cancelMsg) sst(p.scr).msg = msgHTML('s_ledy', p.d.cancelMsg); return; }
    p.i++;
    if (p.i >= p.steps.length) finish(M.screens.find(s => s.id === p.scr), p.d, p.n);
  }

  // 화면에 보이는 행 (체크박스 keepIf 로 거른 뒤). 행 순번은 이 배열 기준이다
  // 소계 기준 열(subtotalBy)이 있으면 ALV 정렬처럼 그 열 값 순서로 세운다 (같은 값끼리는 원래 순서)
  function variantRows(scr) {
    const { v } = currentVariant(scr), fs = rowFilters(scr.id), by = v.subtotalBy !== undefined ? v.subtotalBy : scr.subtotalBy;
    const rows = (v.rows || []).filter(r => fs.every(f => f(r)));
    return by ? rows.map((r, i) => [r, i]).sort((a, b) => String(a[0][by] == null ? '' : a[0][by]).localeCompare(String(b[0][by] == null ? '' : b[0][by])) || a[1] - b[1]).map(x => x[0]) : rows;
  }

  function act(scr, a, tr) {
    const st = sst(scr.id), kind = a.dataset.act;
    const vid = currentVariant(scr).vid;
    if (kind === 'run') run(scr);
    if (kind === 'variant') { st.variant = a.dataset.v; st.sel.clear(); st.msg = null; }
    if (kind === 'exp' && tr) st.open.has(tr.dataset.id) ? st.open.delete(tr.dataset.id) : st.open.add(tr.dataset.id);
    if (kind === 'expall') variantRows(scr).forEach((r, i) => { if (r._children && r._children.length) st.open.add(vid + ':r' + i); });
    if (kind === 'colall') st.open.clear();
    if (kind === 'sel' && tr) st.sel.has(tr.dataset.id) ? st.sel.delete(tr.dataset.id) : st.sel.add(tr.dataset.id);
    if (kind === 'selall') {
      const ids = variantRows(scr).map((r, i) => vid + ':r' + i);
      const all = ids.length && ids.every(i => st.sel.has(i)); ids.forEach(i => all ? st.sel.delete(i) : st.sel.add(i));
    }
    if (kind === 'radio') st.form[a.dataset.key] = +a.dataset.i;
    if (kind === 'check') { const k = a.dataset.key; const b = a.querySelector('.sgk-check'); st.form[k] = !(b && b.classList.contains('is-on')); }
    if (kind === 'custom') { const d = findButton(scr, a.dataset.btn); if (d) press(scr, d); }
    if (kind === 'link') { const { v } = currentVariant(scr); follow(scr, (v.columns || scr.columns || [])[+a.dataset.col], a.dataset.val); }
    if (kind === 'pop-yes') popAnswer(true);
    if (kind === 'pop-no') popAnswer(false);
    if (kind === 'vnext') {   // GUI 상태의 보기 전환 토글
      const vs = scr.variants || [], i = vs.findIndex(x => x.id === vid);
      if (vs.length) { st.variant = vs[(i + 1) % vs.length].id; st.sel.clear(); st.msg = null; }
    }
  }

  // 핫스팟을 누른 결과: 메시지를 띄우거나 다른 화면으로 간다
  function follow(scr, c, val) {
    if (c && c.linkMsg) sst(scr.id).msg = msgHTML('s_okay', fill(c.linkMsg, { value: val }));
    if (c && c.linkGoto) ST.view = c.linkGoto;
  }

  function run(scr) {
    ST.view = runTarget(scr);
    if (ST.view !== scr.id) sst(ST.view).msg = null; else sst(scr.id).msg = msgHTML('s_okay', scr.runMessage || 'Executed');
  }

  function onClick(e) {
    const a = e.target.closest('[data-act]'); if (!a) return;
    const scr = M.screens.find(s => s.id === a.dataset.scr); if (!scr) return;
    act(scr, a, a.closest('tr'));
    render();
  }

  function onDblClick(e) {
    const tr = e.target.closest('tr.has-kids'); if (!tr) return;
    const exp = tr.querySelector('[data-act="exp"]'); if (!exp) return;
    const st = sst(exp.dataset.scr); st.open.has(tr.dataset.id) ? st.open.delete(tr.dataset.id) : st.open.add(tr.dataset.id);
    render();
  }

  // 주소 매개변수로 상호작용 뒤 상태를 바로 연다 (렌더 점검용).
  // 선택화면: radio=P_DET, check=P_ZERO, uncheck=P_ZERO, run=1 (실행해서 runTo 화면으로 간 뒤 아래 ALV 매개변수를 적용)
  // ALV: variant, expand=all, select=0,2, press=<버튼 글자>, link=<행 순번>,<열 k 또는 순번>
  function applyQuery(q) {
    let scr = M.screens.find(s => s.id === ST.view); if (!scr) return;
    if (scr.type === 'selection') {
      const st = sst(scr.id), list = n => (q.get(n) || '').split(',').filter(Boolean);
      (scr.blocks || []).forEach((b, bi) => (b.rows || []).forEach((r, ri) => {
        const key = bi + '-' + ri;
        if (r.type === 'radio') { const i = (r.items || []).findIndex(it => list('radio').includes(it.field)); if (i >= 0) st.form[key] = i; }
        if (r.type === 'check' && list('check').includes(r.field)) st.form[key] = true;
        if (r.type === 'check' && list('uncheck').includes(r.field)) st.form[key] = false;
      }));
      if (q.get('run') !== '1') return;
      run(scr);
      scr = M.screens.find(s => s.id === ST.view);
    }
    if (!scr || scr.type !== 'alv') return;
    const st = sst(scr.id);
    if (q.get('variant')) st.variant = q.get('variant');
    const { vid } = currentVariant(scr);
    if (q.get('expand') === 'all') variantRows(scr).forEach((r, i) => { if (r._children && r._children.length) st.open.add(vid + ':r' + i); });
    if (q.get('select')) q.get('select').split(',').filter(Boolean).forEach(i => st.sel.add(vid + ':r' + (+i)));
    if (q.get('press')) {
      const all = [].concat(currentVariant(scr).v.toolbar || scr.toolbar || [], scr.apptb || [], scr.footer || []);
      const d = all.find(x => x.text === q.get('press') || x.tip === q.get('press')); if (d) press(scr, d);
    }
    // answer=yes,no: 떠 있는 팝업에 차례로 답한다 (예: 확인 팝업 예 → 값 입력 계속 → 결과 팝업)
    if (q.get('answer')) q.get('answer').split(',').filter(Boolean).forEach(x => popAnswer(x !== 'no'));
    if (q.get('link')) {
      const [ri, ck] = q.get('link').split(','), { v } = currentVariant(scr), cols = v.columns || scr.columns || [];
      const c = cols.find(x => x.k === ck) || cols[+ck], row = variantRows(scr)[+ri];
      if (c && row) follow(scr, c, row[c.k]);
    }
  }

  window.SGKMock = {
    start(config) {
      M = config;
      document.title = `${M.program || ''} ${M.version || '시안'}`.trim();   // 템플릿 <title> 을 고치지 않아도 탭 제목이 맞게
      const q = new URLSearchParams(location.search);
      ST.theme = q.get('theme') || M.theme || SGK.savedTheme('signature');
      ST.view = q.get('view') || M.screens[0].id;
      ST.spec = q.get('spec') === '1';
      if (q.get('wide') === '1') document.documentElement.style.setProperty('--mk-max', 'none');
      document.body.setAttribute('data-sgk-screens', M.screens.map(s => s.id).concat(M.screens.length > 1 && M.flow !== false ? ['flow'] : []).join(','));
      buildBar();
      applyQuery(q);
      const stage = document.getElementById('sgk-stage');
      stage.addEventListener('click', onClick);
      stage.addEventListener('dblclick', onDblClick);
      render();
    }
  };
})();
