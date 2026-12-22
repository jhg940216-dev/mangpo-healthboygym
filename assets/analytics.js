/* 전환 추적: 방문과 상담 버튼 클릭 '종류'만 기록합니다.
   이름·전화번호·상담 내용·불편 부위 등 입력한 내용은 절대 보내지 않습니다. 결과는 /admin.html */
(function(){
  var C = window.MP_STATS || {}, HOSTS = ['healthboymangpo.com', 'www.healthboymangpo.com'];
  var queued = window.mpq || [], off = false;
  window.mpq = { push: function(){} };
  try { off = localStorage.getItem('mpNoTrack') === '1'; } catch(e){}
  if (!C.url || !C.key || off || HOSTS.indexOf(location.hostname) < 0 || navigator.webdriver ||
      /bot|crawl|spider|yeti|preview|lighthouse/i.test(navigator.userAgent)) return;

  var PAGES = { '':'홈', 'index':'홈', 'coaches':'강사진', 'programs':'운동 프로그램', 'reviews':'회원 후기',
    'bodychallenge':'바디챌린지', 'ultra-needle':'울트라니들', 'faq':'자주 묻는 질문', 'location':'시설·오시는 길',
    'check':'내 몸 알아보기', 'body-check':'내 몸 알아보기', 'pilates':'필라테스 상담', 'privacy':'개인정보처리방침' };
  var page = PAGES[location.pathname.replace(/^\/|\.html$|\/$/g, '')] || '기타';

  function source(){
    var q = new URLSearchParams(location.search), utm = (q.get('utm_source') || '').toLowerCase(), h = '';
    if (q.has('n_media') || q.has('n_query') || q.has('n_ad_group')) return '네이버 파워링크';
    if (/^[a-z0-9._-]{1,30}$/.test(utm)) return '링크: ' + utm;
    if (q.has('gclid')) return '구글 광고';
    try { h = document.referrer ? new URL(document.referrer).hostname : ''; } catch(e){}
    if (!h || HOSTS.indexOf(h) > -1) return '직접 방문·알 수 없음';
    if (/(^|\.)ad(cr)?\.(search\.)?naver\.com$/.test(h)) return '네이버 파워링크';
    if (/(^|\.)(place|map|booking)\.naver\.com$/.test(h)) return '네이버 플레이스·지도';
    if (/(^|\.)(blog|cafe)\.naver\.com$/.test(h)) return '네이버 블로그·카페';
    if (/(^|\.)naver\.com$/.test(h)) return '네이버 검색';
    if (/(^|\.)google\.[a-z.]+$/.test(h)) return '구글 검색';
    if (/(^|\.)instagram\.com$/.test(h)) return '인스타그램';
    if (/(^|\.)kakao\.com$/.test(h)) return '카카오톡';
    if (/(^|\.)daum\.net$/.test(h)) return '다음 검색';
    return '다른 사이트';
  }
  function uuid(){
    if (crypto.randomUUID) return crypto.randomUUID();
    return '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, function(c){ return (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16); });
  }
  var s;
  try { s = JSON.parse(sessionStorage.getItem('mpVisit')); } catch(e){}
  if (!s || !s.id) { s = { id: uuid(), src: source() }; try { sessionStorage.setItem('mpVisit', JSON.stringify(s)); } catch(e){} }
  var device = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? '모바일' : 'PC';

  function send(name){
    try {
      fetch(C.url.replace(/\/$/, '') + '/rest/v1/rpc/mp_track', { method: 'POST', keepalive: true, credentials: 'omit',
        headers: { 'Content-Type': 'application/json', apikey: C.key },
        body: JSON.stringify({ p_sid: s.id, p_name: name, p_page: page, p_source: s.src, p_device: device }) }).catch(function(){});
    } catch(e){}
  }
  send('view');
  window.mpq = { push: send };
  [].forEach.call(queued, send);

  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var u = a.href;
    if (/^tel:/.test(u)) send('tel');
    else if (/^https:\/\/pf\.kakao\.com\//.test(u)) send('kakao');
    else if (/^https:\/\/(m\.)?booking\.naver\.com\//.test(u)) send('booking');
    else if (/^https:\/\/(m\.place|map)\.naver\.com\//.test(u)) send('place');
  }, true);
})();
