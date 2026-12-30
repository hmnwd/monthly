'use strict';
function articleURL(group){return group.dataset.url;}
function copied(btn,msg){const status=btn.closest('.share').querySelector('[data-status]');status.textContent=msg;}
const offline=location.protocol==='file:'||location.protocol==='about:'||location.protocol==='blob:';
document.querySelectorAll('.share').forEach(group=>{
  const url=articleURL(group);
  const fb=group.querySelector('[data-facebook]'),x=group.querySelector('[data-x]');
  // These links already contain the final public URL even with JS disabled.
  [fb,x].forEach(link=>link.addEventListener('click',ev=>{
    if(offline){ev.preventDefault();copied(link,'공개 발행 후 공유할 수 있습니다.');}
  }));
  const btn=group.querySelector('[data-copy]');
  const message=offline?'예정된 공개 주소를 복사했습니다. 발행 후 접속할 수 있습니다.':'링크가 복사되었습니다.';
  btn.addEventListener('click',async()=>{
    try { await navigator.clipboard.writeText(url);copied(btn,message); }
    catch {
      const t=document.createElement('textarea');t.value=url;t.style.position='fixed';t.style.opacity='0';document.body.append(t);t.select();
      let ok=false;try{ok=document.execCommand('copy')}catch{} t.remove();
      if(ok)copied(btn,message);else{copied(btn,'아래 링크를 직접 복사해 주세요.');window.prompt('글 링크',url);}
    }
  });
});

// Inline pictures remain ordinary links when JavaScript is unavailable.
const viewer=document.createElement('dialog');
viewer.id='image-viewer';
viewer.setAttribute('aria-label','이미지 확대 보기');
viewer.innerHTML='<div class="viewer-top"><strong data-viewer-title>이미지</strong><div class="viewer-tools"><button type="button" data-size>원본 크기</button><a data-save download>이미지 저장 ↓</a><a data-original target="_blank" rel="noopener">새 탭 ↗</a><button type="button" data-close aria-label="이미지 닫기">닫기 ×</button></div></div><div class="viewer-stage"><img alt=""></div>';
document.body.append(viewer);
const viewImg=viewer.querySelector('img'),stage=viewer.querySelector('.viewer-stage'),sizeBtn=viewer.querySelector('[data-size]');
let lastPicture=null;
document.querySelectorAll('[data-enlarge]').forEach(a=>a.addEventListener('click',ev=>{
 if(!viewer.showModal)return;
 ev.preventDefault();lastPicture=a;const source=a.querySelector('img');
 viewImg.src=a.href;viewImg.alt=source?.alt||'이미지';
 viewer.querySelector('[data-viewer-title]').textContent=viewImg.alt;
 viewer.querySelector('[data-original]').href=a.href;
 const save=viewer.querySelector('[data-save]');save.href=a.href;
 const original=a.dataset.filename||'image';const ext=original.match(/\.[a-z0-9]+$/i)?.[0]||'';
 save.download=(viewImg.alt.replace(/[\\/:*?<>|"\x00-\x1f]/g,'_').slice(0,100)||'이미지')+ext;
 stage.classList.remove('actual');sizeBtn.textContent='원본 크기';
 viewer.showModal();document.body.style.overflow='hidden';stage.scrollTop=stage.scrollLeft=0;
 viewer.querySelector('[data-close]').focus();
}));
sizeBtn.addEventListener('click',()=>{const actual=stage.classList.toggle('actual');sizeBtn.textContent=actual?'화면 맞춤':'원본 크기';stage.scrollTop=stage.scrollLeft=0;});
viewer.querySelector('[data-close]').addEventListener('click',()=>viewer.close());
viewer.addEventListener('close',()=>{document.body.style.overflow='';lastPicture?.focus();});
