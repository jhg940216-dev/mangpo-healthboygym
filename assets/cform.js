/* 상담 신청서 — 구글 시트(Apps Script 웹 앱)로 접수.
   ENDPOINT가 비어 있으면 카카오톡 상담으로 대신 보냅니다. */
(function(){
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbxXkJWA6cMsYKNVseMYh2odzvjQ53OYoOBEImCA35HyKz-7ayJMstB3HdfBB-d4fnpv/exec'; // 망포점 WPT 배정시트 (윤아 계정 Apps Script)
  var KAKAO = 'https://pf.kakao.com/_LEXxaG/chat';
  function uid(){ try{ return crypto.randomUUID(); }catch(e){ return Date.now().toString(36)+Math.random().toString(36).slice(2); } }
  function track(n,l){ try{ if(window.va) window.va('event',{name:n,data:{label:l||''}}); }catch(e){} }
  document.querySelectorAll('form.cform').forEach(function(form){
    var err=form.querySelector('.cf-error'), ok=form.parentNode.querySelector('.cf-success'), btn=form.querySelector('.cf-submit');
    var label=btn.innerHTML, sending=false, id=uid();
    form.addEventListener('submit', async function(ev){
      ev.preventDefault();
      if(sending || !form.reportValidity()) return;
      var v=new FormData(form);
      var name=String(v.get('name')||'').trim();
      var phone=String(v.get('phone')||'').replace(/[^0-9]/g,'');
      var interest=String(v.get('interest')||'아직 고민 중');
      err.hidden=true;
      if(!/^01[016789]\d{7,8}$/.test(phone)){ err.textContent='연락받을 휴대폰 번호를 확인해 주세요.'; err.hidden=false; form.phone.focus(); return; }
      if(!ENDPOINT){
        var msg='[홈페이지 상담 신청]\n이름: '+name+'\n연락처: '+phone+'\n관심 운동: '+interest;
        try{ await navigator.clipboard.writeText(msg); }catch(e){}
        track('cform_kakao_fallback',interest); if(window.mpq) window.mpq.push('kakao');
        window.open(KAKAO,'_blank','noopener');
        err.textContent='카카오톡 상담 창을 열었어요. 신청 내용이 복사됐으니 채팅방에 붙여넣어 보내주세요.'; err.hidden=false;
        return;
      }
      sending=true; btn.disabled=true; btn.textContent='접수 중…'; form.setAttribute('aria-busy','true');
      try{
        var ctrl=('AbortController' in window)?new AbortController():null; var t=ctrl&&setTimeout(function(){ctrl.abort();},20000);
        var res=await fetch(ENDPOINT,{method:'POST',body:JSON.stringify({id:id,name:name,phone:phone,interest:interest,consent:v.get('consent')==='on',website:v.get('website')||'',page:location.pathname}),signal:ctrl&&ctrl.signal});
        clearTimeout(t);
        var r=await res.json();
        if(!r.ok) throw new Error(r.error||'접수하지 못했어요. 잠시 후 다시 시도해 주세요.');
        form.reset(); form.hidden=true; ok.hidden=false; ok.focus(); id=uid();
        track('cform_send',interest); if(window.mpq) window.mpq.push('form');
      }catch(e){
        err.textContent=(e.name==='AbortError'||e.name==='TypeError')?'접수 결과를 확인하지 못했어요. 연결을 확인하고 다시 눌러주세요. 같은 신청은 중복 접수되지 않아요.':e.message;
        err.hidden=false;
      }finally{
        sending=false; btn.disabled=false; btn.innerHTML=label; form.removeAttribute('aria-busy');
      }
    });
  });
})();
