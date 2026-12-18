/* SAP GUI 시안 키트: 아이콘 렌더러와 테마 전환
   <span class="sgk-ic" data-ic="f_save"></span> 을 SAPGUI 아이콘 글꼴 글리프로 채운다.
   아이콘 이름은 sapgui-icons.js (SAP GUI 아이콘 이름 체계: f_ 시스템, b_ 버튼, s_ 상태) 를 따른다. */
(function () {
  var FORCE_SGI = /^(f_fstp|f_prvp|f_nxtp|f_lstp|f_help|f4help|SAPLogo)$/;

  function paint(root) {
    (root || document).querySelectorAll('.sgk-ic[data-ic]').forEach(function (el) {
      var parts = (window.SGK_ICONS || {})[el.getAttribute('data-ic')];
      if (!parts) { el.textContent = '?'; el.title = 'unknown icon: ' + el.getAttribute('data-ic'); return; }
      // 여러 조각 아이콘과 Belize 글리프가 틀린 아이콘은 Quartz, Horizon 에서도 SAPGUI-icons 글꼴로 그린다 (quartz.css, horizon.css 의 .is-multi)
      el.classList.toggle('is-multi', parts.length > 1 || FORCE_SGI.test(el.getAttribute('data-ic')));
      el.innerHTML = parts.map(function (p) {
        var neutral = p[1].toUpperCase() === '#666666';   // 회색 바탕 부분은 테마 단색으로 칠한다
        // data-c: 원래 색. 테마가 의미 색을 자기 색으로 바꿀 때 쓴다 (horizon.css)
        return '<i' + (neutral ? ' class="n"' : '') + ' data-c="' + p[1].replace('#', '').toUpperCase() + '" style="color:' + p[1] + '">&#x' + p[0] + ';</i>';
      }).join('');
    });
  }

  function setTheme(theme, scope) {
    (scope || document).querySelectorAll('.sgk').forEach(function (w) { w.setAttribute('data-theme', theme); });
    try { localStorage.setItem('sgk-theme', theme); } catch (e) { /* 저장 불가 환경은 무시 */ }
  }

  function savedTheme(fallback) {
    var q = new URLSearchParams(location.search).get('theme');
    if (q === 'quartz' || q === 'signature' || q === 'horizon') return q;
    try { return localStorage.getItem('sgk-theme') || fallback; } catch (e) { return fallback; }
  }

  window.SGK = { paint: paint, setTheme: setTheme, savedTheme: savedTheme };
  document.addEventListener('DOMContentLoaded', function () { paint(); });
})();
