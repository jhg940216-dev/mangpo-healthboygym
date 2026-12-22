/* =====================================================
   헬스보이짐앤필라걸 망포점 — 바꿀 곳은 여기 CONFIG 한 곳뿐입니다.
   값을 채우고 저장하면 모든 페이지의 버튼에 반영됩니다.
   ===================================================== */
var CONFIG = {
  KAKAO_URL: 'https://pf.kakao.com/_LEXxaG/chat', // 카카오톡 채널 채팅 주소
  PHONE: '010-2946-2275', // 대표 전화. 비워두면 전화 버튼이 숨겨집니다
  NAVER_PLACE_URL: 'https://m.place.naver.com/place/1098086539/home',            // 네이버 플레이스
  NAVER_REVIEW_URL: 'https://m.place.naver.com/place/1098086539/review/visitor', // 네이버 플레이스 방문자 후기
  NAVER_MAP_URL: 'https://map.naver.com/p/entry/place/1098086539',               // 네이버 지도
  NAVER_BOOKING_URL: 'https://m.booking.naver.com/booking/13/bizes/1091791',     // 네이버 예약
  GOOGLE_REVIEW_URL: 'https://share.google/i16Y3QsjYNn625hv3', // 구글 리뷰 (망포점)
  GA_ID: ''             // 구글 애널리틱스 측정 ID (예: 'G-XXXXXXX'). 없으면 비워두기
};
var CENTER = '헬스보이짐앤필라걸 망포점';

/* 관리자 통계(/admin.html)용 전환 추적 불러오기 */
window.mpq = window.mpq || [];
['assets/stats-config.js', 'assets/analytics.js'].forEach(function(src){
  var s = document.createElement('script'); s.src = src; s.async = false; document.head.appendChild(s);
});

/* ----- 아래는 수정하지 않아도 됩니다 ----- */
(function(){
  var doc = document, root = doc.documentElement;
  root.classList.remove('no-js');
  function ready(u){ return !!u && u.indexOf('[') === -1; }
  function $(s, c){ return (c || doc).querySelector(s); }
  function $$(s, c){ return [].slice.call((c || doc).querySelectorAll(s)); }

  /* 클릭 측정 (구글 애널리틱스 / Vercel) */
  if (CONFIG.GA_ID) {
    var g = doc.createElement('script'); g.async = true;
    g.src = 'https://www.googletagmanager.com/gtag/js?id=' + CONFIG.GA_ID; doc.head.appendChild(g);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', CONFIG.GA_ID);
  }
  function track(name, label){
    try {
      if (window.gtag) gtag('event', name, { label: label || '' });
      if (window.va) window.va('event', { name: name, data: { label: label || '' } });
    } catch(e){}
  }
  doc.addEventListener('click', function(e){
    var t = e.target.closest('[data-track]');
    if (t) track(t.getAttribute('data-track'), (t.textContent || '').trim().slice(0, 40));
  });

  /* 링크 연결: 카카오톡 · 전화 · 네이버 · 블로그 */
  $$('[data-kakao]').forEach(function(a){
    if (ready(CONFIG.KAKAO_URL)) { a.href = CONFIG.KAKAO_URL; a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    else a.addEventListener('click', function(e){ e.preventDefault(); openConsult(); });
  });
  $$('[data-link]').forEach(function(a){
    var type = a.getAttribute('data-link');
    var url = type === 'tel' ? (CONFIG.PHONE ? 'tel:' + CONFIG.PHONE.replace(/[^0-9+]/g, '') : '')
            : type === 'place' ? CONFIG.NAVER_PLACE_URL
            : type === 'review' ? CONFIG.NAVER_REVIEW_URL
            : type === 'map' ? CONFIG.NAVER_MAP_URL
            : type === 'booking' ? CONFIG.NAVER_BOOKING_URL
            : type === 'google' ? CONFIG.GOOGLE_REVIEW_URL : '';
    if (type === 'tel' && !url) { (a.closest('.tel-wrap') || a).hidden = true; return; }
    if (type === 'tel' && a.hasAttribute('data-show-number')) a.textContent = CONFIG.PHONE;
    if (ready(url)) { a.href = url; if (type !== 'tel') { a.target = '_blank'; a.rel = 'noopener noreferrer'; } }
    else a.addEventListener('click', function(e){ e.preventDefault(); toast('링크를 준비하고 있어요.'); });
  });
  $$('[data-blog]').forEach(function(a){
    var u = a.getAttribute('data-blog');
    if (u) { a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; } else a.hidden = true;
  });

  /* 모바일 메뉴 */
  var gn = $('.gn'), burger = $('.gn-btn');
  if (gn && burger) {
    var setMenu = function(o){
      gn.dataset.open = o ? 'true' : 'false';
      burger.setAttribute('aria-expanded', String(o));
      burger.setAttribute('aria-label', o ? '메뉴 닫기' : '메뉴 열기');
      doc.body.classList.toggle('gn-lock', o);
    };
    burger.addEventListener('click', function(){ setMenu(gn.dataset.open !== 'true'); });
    gn.addEventListener('click', function(e){ if (!e.target.closest('.ts-box') && e.target.closest('.gn-sheet a, .gn-sheet button')) setMenu(false); });
    doc.addEventListener('keydown', function(e){ if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function(){ if (innerWidth > 833) setMenu(false); });
  }

  /* 스크롤하면 부드럽게 나타나기 */
  var rv = $$('.reveal');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function(es){
      es.forEach(function(x){ if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    rv.forEach(function(el){ io.observe(el); });
  } else rv.forEach(function(el){ el.classList.add('in'); });

  /* 떠 있는 버튼은 하단에서 숨김, 모바일 하단 바는 첫 화면 버튼이 지나가면 표시 */
  var fab = $('.fab'), gf = $('.gf');
  if (fab && gf && 'IntersectionObserver' in window)
    new IntersectionObserver(function(es){ fab.classList.toggle('hide', es[0].isIntersecting); }).observe(gf);
  var bar = $('.sb-bar');
  if (bar) {
    var hero = $('[data-hero-cta]'), end = $('.visit') || $('.bottom');
    var heroIn = !!hero, endIn = false;
    var upd = function(){ var on = !heroIn && !endIn; bar.classList.toggle('on', on); doc.body.classList.toggle('sb-on', on); };
    if ('IntersectionObserver' in window) {
      if (hero) new IntersectionObserver(function(es){ heroIn = es[0].isIntersecting || es[0].boundingClientRect.top > 0; upd(); }).observe(hero);
      if (end) new IntersectionObserver(function(es){ endIn = es[0].isIntersecting; upd(); }).observe(end);
    } else heroIn = false;
    upd();
  }

  /* 알림 */
  var toastEl;
  function toast(msg){
    if (!toastEl) {
      toastEl = doc.createElement('div'); toastEl.setAttribute('role', 'status');
      toastEl.style.cssText = 'position:fixed;left:50%;bottom:110px;transform:translateX(-50%);z-index:2147483000;background:#1C2620;color:#F5F0E8;padding:12px 18px;border-radius:14px;font-size:14px;max-width:calc(100% - 32px);text-align:center;opacity:0;transition:opacity .2s;pointer-events:none';
      doc.body.appendChild(toastEl);
    }
    toastEl.textContent = msg; toastEl.style.opacity = '1';
    clearTimeout(toast._t); toast._t = setTimeout(function(){ toastEl.style.opacity = '0'; }, 3000);
  }

  /* ===== 빠른 상담 창 ===== */
  var PURPOSES = ['무료 운동 상담', 'PT·필라테스 체험 문의', '시설 및 이용권 안내'];
  var PURPOSE_KEYS = { consult: 0, trial: 1, membership: 2 };
  var INTERESTS = ['헬스', '퍼스널 트레이닝', '그룹 필라테스', '개인 필라테스', '체형·기능 개선 운동', '아직 고민 중'];
  var TIMES = ['오전', '점심', '오후', '저녁', '주말', '상관없음'];
  var pick = { purpose: PURPOSES[0], interest: [], time: '' };
  var panel, back, built = false, lastFocus = null;

  var css = '\
.qc-back{position:fixed;inset:0;z-index:2147482500;background:rgba(20,26,22,.36);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);opacity:0;transition:opacity .35s}\
.qc-back.on{opacity:1}\
.qc{position:fixed;top:12px;right:12px;bottom:12px;width:430px;max-width:calc(100vw - 24px);z-index:2147482600;background:#FFFDF9;color:#1F2620;border-radius:24px;box-shadow:0 30px 80px rgba(0,0,0,.25);display:flex;flex-direction:column;font-family:var(--font);transform:translateX(110%);transition:transform .5s cubic-bezier(.16,1,.3,1)}\
.qc.on{transform:none}\
.qc-head{padding:26px 26px 6px;position:relative}\
.qc-head h2{font-size:27px;margin:0 0 6px}\
.qc-head p{font-size:15px;color:#5E625A;margin:0;line-height:1.55;padding-right:30px}\
.qc-x{position:absolute;right:16px;top:16px;width:34px;height:34px;border-radius:50%;border:0;background:#ECE6DA;color:#5E625A;font-size:19px;line-height:34px;cursor:pointer;padding:0}\
.qc-body{flex:1;overflow:auto;padding:10px 26px 8px}\
.qc-l{display:block;font-size:14px;font-weight:600;margin:18px 0 9px}\
.qc-l small{font-weight:400;color:#8A8C84;margin-left:6px}\
.qc-chips{display:flex;flex-wrap:wrap;gap:8px}\
.qc-chip{border:1px solid #DDD5C7;background:#fff;color:#1F2620;border-radius:980px;padding:9px 15px;font-size:15px;cursor:pointer;font-family:inherit}\
.qc-chip[aria-pressed=true]{background:#2E3A2F;border-color:#2E3A2F;color:#fff}\
.qc input[type=text],.qc input[type=tel]{width:100%;border:1px solid #DDD5C7;border-radius:12px;padding:13px 14px;font-size:16px;font-family:inherit;color:#1F2620;background:#fff;outline:none}\
.qc input:focus{border-color:#2E3A2F;box-shadow:0 0 0 3px rgba(46,58,47,.15)}\
.qc-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}\
.qc-agree{display:flex;gap:10px;align-items:flex-start;font-size:13.5px;line-height:1.55;color:#4A4F48;margin:18px 0 4px;cursor:pointer}\
.qc-agree input{width:18px;height:18px;flex:0 0 auto;margin-top:2px;accent-color:#2E3A2F}\
.qc-foot{padding:14px 26px 22px;border-top:1px solid #ECE6DA}\
.qc-send{width:100%;border:0;border-radius:980px;background:#2E3A2F;color:#fff;font-size:17px;font-weight:600;padding:15px;cursor:pointer;font-family:inherit}\
.qc-send:hover{background:#3B4A3C}\
.qc-msg{font-size:13px;color:#8A8C84;text-align:center;margin:10px 0 0;line-height:1.5}\
.qc-msg.err{color:#B3261E}\
.qc-fb{margin:10px 0 0;padding:12px;border-radius:14px;background:#F5F0E8;font-size:14px;line-height:1.5}\
.qc-fb textarea{width:100%;margin:8px 0;border:1px solid #DDD5C7;border-radius:10px;padding:8px;font:inherit;font-size:13px;resize:vertical}\
.qc-fb button{width:100%;min-height:44px;border-radius:980px;border:0;background:#ECE6DA;font:inherit;font-size:15px;font-weight:600;cursor:pointer}\
@media(max-width:600px){.qc{top:auto;left:0;right:0;bottom:0;width:100%;max-width:none;max-height:92vh;border-radius:22px 22px 0 0;transform:translateY(105%)}.qc-head{padding:22px 20px 4px}.qc-head h2{font-size:24px}.qc-body{padding:8px 20px 6px}.qc-foot{padding:12px 20px calc(16px + env(safe-area-inset-bottom))}}';

  function el(h){ var d = doc.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; }
  function chips(list, key, multi){
    return '<div class="qc-chips" data-key="' + key + '">' + list.map(function(x){
      return '<button type="button" class="qc-chip" aria-pressed="false" data-v="' + x + '"' + (multi ? ' data-multi="1"' : '') + '>' + x + '</button>';
    }).join('') + '</div>';
  }
  function sync(){
    $$('.qc-chip', panel).forEach(function(b){
      var k = b.parentNode.dataset.key, v = b.dataset.v;
      var on = k === 'interest' ? pick.interest.indexOf(v) > -1 : pick[k] === v;
      b.setAttribute('aria-pressed', String(on));
    });
  }
  function build(){
    if (built) return; built = true;
    var st = doc.createElement('style'); st.textContent = css; doc.head.appendChild(st);
    back = el('<div class="qc-back" hidden></div>');
    panel = el('<section class="qc" role="dialog" aria-modal="true" aria-labelledby="qcTitle" hidden>\
<div class="qc-head"><button type="button" class="qc-x" aria-label="닫기">×</button><h2 id="qcTitle">빠른 상담</h2><p>몇 가지만 고르면 상담 내용이 정리돼요. 카카오톡 채팅방에 붙여넣고 보내면 망포점으로 전달됩니다.</p></div>\
<div class="qc-body">\
<span class="qc-l">문의 목적</span>' + chips(PURPOSES, 'purpose', false) + '\
<span class="qc-l">관심 있는 운동 <small>여러 개 선택</small></span>' + chips(INTERESTS, 'interest', true) + '\
<div class="qc-row"><div><span class="qc-l">성함 <small>선택</small></span><input type="text" id="qcName" autocomplete="name" placeholder="성함"></div>\
<div><span class="qc-l">연락처 <small>선택</small></span><input type="tel" id="qcPhone" autocomplete="tel" inputmode="tel" placeholder="010-0000-0000"></div></div>\
<span class="qc-l">편한 시간 <small>선택</small></span>' + chips(TIMES, 'time', false) + '\
<span class="qc-l">하고 싶은 말 <small>선택</small></span><input type="text" id="qcMemo" placeholder="예: 운동이 처음이라 PT부터 상담받고 싶어요">\
<label class="qc-agree"><input type="checkbox" id="qcAgree"><span>성함이나 연락처를 적은 경우, 상담 연락을 위한 개인정보 수집·이용에 동의합니다. (<a href="privacy.html" target="_blank">개인정보처리방침</a>)</span></label>\
</div>\
<div class="qc-foot"><button type="button" class="qc-send">카카오톡 열고 상담 내용 붙여넣기</button><p class="qc-msg" aria-live="polite">내용이 복사된 뒤 카카오톡 채팅방이 열려요. 붙여넣어 보내주세요.</p></div>\
</section>');
    doc.body.appendChild(back); doc.body.appendChild(panel);
    $$('.qc-chips', panel).forEach(function(box){
      box.addEventListener('click', function(e){
        var b = e.target.closest('.qc-chip'); if (!b) return;
        var k = box.dataset.key, v = b.dataset.v;
        if (b.dataset.multi) { var i = pick[k].indexOf(v); if (i > -1) pick[k].splice(i, 1); else pick[k].push(v); }
        else pick[k] = pick[k] === v && k !== 'purpose' ? '' : v;
        sync();
      });
    });
    back.addEventListener('click', closeConsult);
    $('.qc-x', panel).addEventListener('click', closeConsult);
    doc.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !panel.hidden) closeConsult(); });
    $('.qc-send', panel).addEventListener('click', send);
  }
  function openConsult(purposeKey, interest){
    build(); lastFocus = doc.activeElement;
    if (purposeKey != null && PURPOSE_KEYS[purposeKey] != null) pick.purpose = PURPOSES[PURPOSE_KEYS[purposeKey]];
    if (interest && pick.interest.indexOf(interest) < 0) pick.interest.push(interest);
    sync();
    back.hidden = false; panel.hidden = false;
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ back.classList.add('on'); panel.classList.add('on'); }); });
    root.style.overflow = 'hidden';
    setTimeout(function(){ var f = $('.qc-chip', panel); f && f.focus(); }, 300);
    track('consult_open', pick.purpose); window.mpq.push('consult_open');
  }
  function closeConsult(){
    back.classList.remove('on'); panel.classList.remove('on'); root.style.overflow = '';
    setTimeout(function(){ back.hidden = true; panel.hidden = true; }, 450);
    lastFocus && lastFocus.focus && lastFocus.focus();
  }
  function copyText(t){
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t);
    return new Promise(function(res, rej){
      var ta = doc.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0';
      doc.body.appendChild(ta); ta.select();
      try { doc.execCommand('copy') ? res() : rej(); } catch(e){ rej(e); }
      doc.body.removeChild(ta);
    });
  }
  function send(){
    var msg = $('.qc-msg', panel); msg.classList.remove('err');
    var name = $('#qcName', panel).value.trim(), phone = $('#qcPhone', panel).value.trim(), memo = $('#qcMemo', panel).value.trim();
    var digits = phone.replace(/[^0-9]/g, '');
    if (phone && !/^0\d{8,10}$/.test(digits)) { msg.textContent = '연락처를 다시 확인해 주세요. (예: 010-1234-5678)'; msg.classList.add('err'); $('#qcPhone', panel).focus(); return; }
    if ((phone || name) && !$('#qcAgree', panel).checked) { msg.textContent = '성함이나 연락처를 적으셨다면 개인정보 수집·이용에 동의해 주세요.'; msg.classList.add('err'); return; }
    var lines = ['[' + CENTER + ' 홈페이지 상담]', '', '• 문의 목적: ' + pick.purpose];
    lines.push('• 관심 운동: ' + (pick.interest.length ? pick.interest.join(', ') : '상담하면서 정할게요'));
    if (pick.time) lines.push('• 편한 시간: ' + pick.time);
    if (memo) lines.push('• 하고 싶은 말: ' + memo);
    if (name) lines.push('• 성함: ' + name);
    if (phone) lines.push('• 연락처: ' + phone);
    var text = lines.join('\n');
    track('consult_send', pick.purpose); window.mpq.push('kakao');
    var win = null;
    if (ready(CONFIG.KAKAO_URL)) { try { win = window.open(CONFIG.KAKAO_URL, '_blank'); if (win) win.opener = null; } catch(e){} }
    var old = $('.qc-fb', panel); if (old) old.remove();
    function fallback(copied){
      var fb = el('<div class="qc-fb"><p style="margin:0">' + (ready(CONFIG.KAKAO_URL) ? (copied ? '상담 내용은 복사됐어요. ' : '') + '카카오톡 창이 열리지 않았다면 아래 내용을 복사해 채팅방에 보내주세요.' : '카카오톡 상담 링크를 준비하고 있어요. 아래 내용을 복사해 두세요.') + '</p><textarea readonly rows="6"></textarea><button type="button">내용 복사</button></div>');
      $('textarea', fb).value = text; msg.parentNode.insertBefore(fb, msg.nextSibling);
      $('button', fb).addEventListener('click', function(){ var b = this; copyText(text).then(function(){ b.textContent = '복사됐어요'; }, function(){ var t = $('textarea', fb); t.focus(); t.select(); }); });
    }
    copyText(text).then(function(){
      msg.textContent = '상담 내용이 복사됐어요. 카카오톡 채팅방에 붙여넣고 전송해야 상담이 접수돼요.';
      if (!win) fallback(true);
    }, function(){
      msg.textContent = '자동 복사가 안 됐어요. 아래 내용을 복사해서 카카오톡에 붙여넣어 주세요.';
      fallback(false);
    });
  }
  // 상담 버튼: data-consult="consult|trial|membership", data-interest="그룹 필라테스" 등
  doc.addEventListener('click', function(e){
    var b = e.target.closest('[data-consult]'); if (!b) return;
    e.preventDefault(); openConsult(b.getAttribute('data-consult'), b.getAttribute('data-interest'));
  });
  window.openConsult = openConsult;

  /* ===== 글자 크기 조절 (화면 왼쪽 아래, 이 브라우저에 기억) ===== */
  var LEVELS = [1, 1.1, 1.2, 1.32], NAMES = ['기본', '조금 크게', '크게', '아주 크게'], KEY = 'mangpoTextSize', idx = 0;
  try { idx = Math.max(0, Math.min(LEVELS.length - 1, parseInt(localStorage.getItem(KEY) || '0', 10) || 0)); } catch(e){}
  var tsLabel, tsMinus, tsPlus;
  function applySize(){
    root.style.zoom = LEVELS[idx] === 1 ? '' : String(LEVELS[idx]);
    root.classList.toggle('ts-big', idx >= 2);
    if (tsLabel) tsLabel.textContent = NAMES[idx];
    if (tsMinus) tsMinus.disabled = idx === 0;
    if (tsPlus) tsPlus.disabled = idx === LEVELS.length - 1;
    try { localStorage.setItem(KEY, String(idx)); } catch(e){}
  }
  var tcss = doc.createElement('style');
  tcss.textContent = '.ts-box{position:fixed;left:16px;bottom:16px;z-index:2147482000;display:flex;align-items:center;gap:4px;padding:6px;border-radius:999px;background:rgba(255,253,249,.9);-webkit-backdrop-filter:saturate(180%) blur(20px);backdrop-filter:saturate(180%) blur(20px);box-shadow:0 4px 18px rgba(0,0,0,.14);border:1px solid rgba(31,38,32,.08);color:#1F2620;transition:bottom .45s cubic-bezier(.16,1,.3,1)}\
.ts-box span{font-size:13px;font-weight:600;padding:0 8px 0 10px;white-space:nowrap}.ts-box span em{font-style:normal;font-weight:400;color:#5E625A;margin-left:5px}\
.ts-box button{min-width:44px;height:40px;padding:0 10px;border-radius:999px;border:0;background:#F0EBE1;color:#1F2620;font-weight:700;cursor:pointer;line-height:1;font-family:inherit}\
.ts-box button:disabled{opacity:.35;cursor:default}.ts-box .ts-t{display:none}.ts-box .ts-m{font-size:14px}.ts-box .ts-p{font-size:17px}\
@media(max-width:600px){.ts-box{left:10px;bottom:10px;padding:4px}.ts-box span em{display:none}.ts-box button{min-width:40px;height:36px}.ts-box.ts-c span,.ts-box.ts-c .ts-m,.ts-box.ts-c .ts-p{display:none}.ts-box.ts-c .ts-t{display:block;font-size:15px;min-width:44px;height:44px;background:transparent}}\
.ts-box.ts-in{position:static;display:flex;width:max-content;margin:22px 0 0;padding:5px;background:#F0EBE1;border:0;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}\
.ts-box.ts-in .ts-m,.ts-box.ts-in .ts-p{min-width:48px;height:44px;background:#FFFDF9}\
@media print{.ts-box{display:none}}';
  doc.head.appendChild(tcss);
  var box = doc.createElement('div');
  box.className = 'ts-box'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', '글자 크기 조절');
  box.innerHTML = '<button type="button" class="ts-t" aria-label="글자 크기 조절 열기">가<small style="font-size:11px">+</small></button><span>글자 크기<em></em></span><button type="button" class="ts-m" aria-label="글자 작게">가−</button><button type="button" class="ts-p" aria-label="글자 크게">가+</button>';
  var small = function(){ return matchMedia('(max-width:600px)').matches; };
  if (small()) box.classList.add('ts-c');
  box.addEventListener('click', function(e){
    if (e.target.closest('.ts-t')) box.classList.remove('ts-c');
    clearTimeout(box._t); box._t = setTimeout(function(){ if (small() && !box.classList.contains('ts-in')) box.classList.add('ts-c'); }, 6000);
  });
  tsLabel = $('em', box); tsMinus = $('.ts-m', box); tsPlus = $('.ts-p', box);
  tsMinus.onclick = function(){ if (idx > 0) { idx--; applySize(); } };
  tsPlus.onclick = function(){ if (idx < LEVELS.length - 1) { idx++; applySize(); } };
  /* 모바일: 화면을 가리지 않게 메뉴(≡) 안에 넣고, PC: 왼쪽 아래에 띄우기 */
  var tsSub = $('.gn-sheet .gn-sheet-sub');
  var placeBox = function(){
    var inMenu = !!tsSub && matchMedia('(max-width:833px)').matches;
    box.classList.toggle('ts-in', inMenu);
    if (inMenu) { box.classList.remove('ts-c'); if (box.parentNode !== tsSub.parentNode) tsSub.parentNode.insertBefore(box, tsSub); }
    else { if (small()) box.classList.add('ts-c'); if (box.parentNode !== doc.body) doc.body.appendChild(box); }
  };
  placeBox(); window.addEventListener('resize', placeBox); applySize();

  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();

/* 메인 영상: 다른 페이지 갔다가 돌아와도(뒤로 가기 포함) 다시 자동 재생 */
(function () {
  var vids = document.querySelectorAll('.hero-video video');
  if (!vids.length) return;
  function playAll() {
    vids.forEach(function (v) {
      v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.playsInline = true;
      if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    });
  }
  playAll();
  window.addEventListener('pageshow', playAll);            // 뒤로 가기(bfcache) 복귀
  document.addEventListener('visibilitychange', function () { if (!document.hidden) playAll(); });
  window.addEventListener('focus', playAll);
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) playAll(); }); }, { threshold: 0.2 });
    vids.forEach(function (v) { io.observe(v); });
  }
  ['touchstart', 'scroll'].forEach(function (ev) { window.addEventListener(ev, playAll, { passive: true, once: true }); });
})();
