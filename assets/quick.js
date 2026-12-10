/* 오른쪽 떠 있는 연락 버튼 (전화 · 인스타그램 · 카카오톡 · 네이버 플레이스) */
(function () {
  if (document.getElementById('hb-quick')) return;
  var LINKS = [
    { key: 'tel', label: '전화 문의', href: 'tel:01029462275', bg: '#2E3A2F', fg: '#F5F0E8',
      svg: '<path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z" fill="currentColor"/>' },
    { key: 'insta', label: '인스타그램', href: 'https://www.instagram.com/healthboy_81/', bg: '#D6336C', fg: '#ffffff', blank: true,
      svg: '<rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.3" cy="6.7" r="1.2" fill="currentColor"/>' },
    { key: 'kakao', label: '카카오톡 상담', href: 'https://pf.kakao.com/_LEXxaG/chat', bg: '#FEE500', fg: '#191919', blank: true,
      svg: '<path d="M12 4C7 4 3 7.1 3 11c0 2.5 1.7 4.7 4.2 5.9l-.9 3.3c-.1.3.3.6.6.4l3.9-2.6c.4 0 .8.1 1.2.1 5 0 9-3.1 9-7S17 4 12 4z" fill="currentColor"/>' },
    { key: 'place', label: '네이버 플레이스', href: 'https://m.place.naver.com/place/1098086539/home', bg: '#03C75A', fg: '#ffffff', blank: true,
      svg: '<path d="M6 4h3.6l4.8 7V4H18v16h-3.6l-4.8-7v7H6z" fill="currentColor"/>' }
  ];

  var css = '' +
    '#hb-quick{position:fixed;right:18px;bottom:86px;z-index:95;display:flex;flex-direction:column;gap:10px;transition:bottom .25s ease}' +
    '#hb-quick a{position:relative;width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 22px rgba(30,25,15,.18);transition:transform .2s ease;text-decoration:none}' +
    '#hb-quick a:hover{transform:translateY(-2px)}' +
    '#hb-quick a svg{width:24px;height:24px}' +
    '#hb-quick a .tip{position:absolute;right:58px;top:50%;transform:translateY(-50%);white-space:nowrap;background:rgba(28,38,32,.92);color:#fff;font-size:13px;font-weight:600;padding:6px 10px;border-radius:8px;opacity:0;pointer-events:none;transition:opacity .2s}' +
    '#hb-quick a:hover .tip,#hb-quick a:focus-visible .tip{opacity:1}' +
    '@media (max-width:833px){#hb-quick{right:12px;gap:8px}#hb-quick a{width:44px;height:44px}#hb-quick a svg{width:22px;height:22px}#hb-quick a .tip{display:none}}' +
    '@media print{#hb-quick{display:none}}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var box = document.createElement('nav');
  box.id = 'hb-quick';
  box.setAttribute('aria-label', '빠른 연락');
  LINKS.forEach(function (l) {
    var a = document.createElement('a');
    a.href = l.href;
    a.setAttribute('aria-label', l.label);
    a.setAttribute('data-track', 'quick_' + l.key);
    a.style.background = l.bg;
    a.style.color = l.fg;
    if (l.blank) { a.target = '_blank'; a.rel = 'noopener'; }
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + l.svg + '</svg><span class="tip">' + l.label + '</span>';
    box.appendChild(a);
  });
  document.body.appendChild(box);

  /* 아래쪽에 떠 있는 다른 버튼(내 몸 알아보기, 모바일 하단 상담 바)과 겹치지 않게 높이 조절 */
  var fixedEls = [];
  function scan() {
    fixedEls = [];
    var els = document.querySelectorAll('body *');
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (e === box || box.contains(e)) continue;
      var p = getComputedStyle(e).position;
      if (p === 'fixed' || p === 'sticky') fixedEls.push(e);
    }
  }
  function place() {
    var vh = window.innerHeight, vw = window.innerWidth, need = 18;
    for (var i = 0; i < fixedEls.length; i++) {
      var e = fixedEls[i], s = getComputedStyle(e);
      if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0 || s.pointerEvents === 'none') continue;
      var r = e.getBoundingClientRect();
      if (!r.width || !r.height || r.height > vh * 0.4) continue;
      if (r.bottom < vh - 140) continue;
      if (r.right < vw - 80) continue;
      need = Math.max(need, vh - r.top + 12);
    }
    box.style.bottom = need + 'px';
  }
  var t;
  function later() { clearTimeout(t); t = setTimeout(place, 150); }
  window.addEventListener('resize', function () { scan(); later(); });
  window.addEventListener('scroll', later, { passive: true });
  window.addEventListener('load', function () { scan(); place(); });
  setTimeout(function () { scan(); place(); }, 300);
  setTimeout(function () { scan(); place(); }, 1500);
})();
