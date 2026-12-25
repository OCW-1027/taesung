/* 뒤로가기: 화면·탭·창을 연 순서대로 되돌리고 있던 자리로 복원. 첫 화면에서 더 뒤로 가면 종료 확인.
   보여주기만 담당 (전표·잔액 데이터를 쓰지 않음)
   방문 기록 한 칸 = {i:화면 번호, n:맨 아래에서 몇 번째, d:겹쳐 열린 창 수, p:메뉴, t:탭}. 맨 아래 칸 {x:1}에 닿으면 종료 확인 */
(function(){
'use strict';
var H=window.history,R=document.documentElement,M=document.getElementById('M'),modal=document.getElementById('modal'),calcEl=document.getElementById('calc');
var $=function(s,r){return (r||document).querySelector(s);},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};
var E={},V=null,seq=Date.now(),armed=false,busy=false,left=false,wait=0,menuTap=false,exiting=false,under=[],base='',drawn=true,inSlip=false,slipOpen=false,justClosed=false,timer=0,KEEP=20;
try{H.scrollRestoration='manual';}catch(e){}
var FILT={gl_mo:'filterGL',jrn_mo:'filterJrn',jrn_acct:'filterJrn',jrn_vendor:'filterJrn',jrn_search:'filterJrn',slip_mo:'filterSlipsByMonth'};
var locked=function(){return R.classList.contains('locked');};
var getY=function(){return [M.scrollTop,window.scrollY];},setY=function(y){M.scrollTop=y[0];window.scrollTo(0,y[1]);};
var tabNow=function(){var t=$('#M .tab.on');return t&&t.dataset.tab||'';};
var editNow=function(){return cur==='slip'&&window._editSlipId||0;};
var view=function(){return {p:cur,t:tabNow(),e:editNow()};};
var same=function(a,b){return a.p===b.p&&a.t===b.t&&a.e===b.e;};
var sig=function(){return JSON.stringify(D,function(k,v){return k==='snapshots'||k==='_lastSaved'?undefined:v;})+JSON.stringify(SET)+new Date().toDateString();};
var hash=function(s){for(var h=5381,i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))|0;return h+':'+s.length;};
var inner=function(r){return $$('div,ul',r).filter(function(e){return e.scrollTop||e.scrollLeft;}).map(function(e){return [e,e.scrollTop,e.scrollLeft];});};
var putInner=function(a){a.forEach(function(x){x[0].scrollTop=x[1];x[0].scrollLeft=x[2];});};

/* 지금 화면의 자리 저장. 다른 메뉴로 갈 때는 화면을 통째로 보관해 입력 중이던 내용까지 그대로 돌아옴 */
function stash(whole){
  if(left||!V)return;left=true;var x=E[V.i]={p:V.p,t:V.t,e:V.e,y:getY(),f:{}};
  Object.keys(FILT).forEach(function(k){var e=$('#M #'+k);if(e)x.f[k]=e.value;});
  if(!whole)return;
  x.sig=hash(sig());if(base&&base!==x.sig){base='';return;}   // 이 화면에서 저장·삭제를 했으면 보관하지 않음 (저장한 입력이 되살아나 두 번 기표되지 않게)
  base='';x.s=inner(M);x.dom=document.createDocumentFragment();while(M.firstChild)x.dom.appendChild(M.firstChild);
  Object.keys(E).sort().slice(0,-KEEP).forEach(function(k){delete E[k].dom;delete E[k].s;});
}
var go0=go;
go=function(p){
  if(!pages[p])return;
  if(busy)return go0(p);
  if(!V)V=view();
  if(menuTap&&p==='slip')window._editSlipId=null;      // 메뉴에서 연 전표작성은 항상 새 전표
  var stay=p===V.p&&p===cur&&(p!=='slip'||(window._editSlipId||0)===V.e),y=getY(),x;
  stash(!stay);if(p!=='slip')window._editSlipId=null;  // 수정하던 전표 번호가 다음 새 전표에 남지 않게
  try{go0(p);}catch(e){x=E[V.i];if(x&&x.dom){M.textContent='';M.appendChild(x.dom);cur=V.p;}left=false;throw e;}
  setY(stay&&!menuTap&&p!=='slip'?y:[0,0]);drawn=true;plan();
};
goTab=function(p,t){go(p);var e=$('#M .tab[data-tab="'+t+'"]');if(e&&!e.classList.contains('on'))e.click();};
function putTab(t){if(t&&tabNow()!==t){var e=$('#M .tab[data-tab="'+t+'"]');if(e)e.click();}}

/* 겹쳐 열린 창 */
function ov(){
  var a=[];if(!calcEl.classList.contains('hidden'))a.push('calc');
  if(modal.classList.contains('hidden')||!modal.firstChild)under=[];else under.concat(0).forEach(function(){a.push('modal');});
  if($('.u-pop'))a.push('pop');if($('.u-pal'))a.push('pal');return a;
}
function closeTop(){
  var t=ov().pop();
  if(t==='pal')$('.u-pal').remove();else if(t==='pop')$('.u-pop').remove();else if(t==='calc')calcEl.classList.add('hidden');
  else if(t==='modal'){var u=under.pop();if(u&&u.sig===hash(sig())){modal.textContent='';modal.appendChild(u.dom);putInner(u.s);slipOpen=false;}else closeModal();}
}
function closeAll(){for(var k=0;k<9&&ov().length;k++){under=[];closeTop();}}
var show0=showModal,close0=closeModal,slip0=viewSlip;
showModal=function(t,h){
  var open=!modal.classList.contains('hidden');
  if(inSlip&&!slipOpen&&modal.firstChild&&(open||justClosed)){   // 목록 창에서 전표를 열면 목록을 밑에 보관
    if(!open)modal.classList.remove('hidden');
    var u={s:justClosed||inner(modal),sig:hash(sig()),dom:document.createDocumentFragment()};while(modal.firstChild)u.dom.appendChild(modal.firstChild);under=[u];
  }else if(!inSlip)under=[];
  slipOpen=inSlip;show0(t,h);plan();
};
closeModal=function(){
  if(!modal.classList.contains('hidden')){justClosed=inner(modal);if(slipOpen)justClosed=false;setTimeout(function(){justClosed=false;},0);}
  under=[];close0();
};
viewSlip=function(id){inSlip=true;try{slip0(id);}finally{inSlip=false;}};

/* 화면 상태와 방문 기록 맞추기 */
function plan(){clearTimeout(timer);timer=setTimeout(sync,0);}
function hop(n){wait=setTimeout(function(){wait=0;plan();},700);H.go(n);}
function sync(){
  if(drawn){drawn=false;base=hash(sig());}
  btn();if(!armed||busy||locked()||$('#uExit')||wait)return;
  var s=H.state||{n:0,d:0},v=view(),o=ov().length;
  if(!same(v,V)){V=v;V.i=++seq;var st={i:V.i,n:s.d?s.n:s.n+1,d:0,p:v.p,t:v.t};if(s.d)H.replaceState(st,'');else H.pushState(st,'');s=st;}
  left=false;
  if(o<s.d)return hop(o-s.d);
  while(s.d<o){s={i:V.i,n:s.n+1,d:s.d+1,p:V.p,t:V.t};H.pushState(s,'');}
  btn();
}
/* 브라우저는 사용자가 한 번이라도 누른 뒤에 만든 기록만 뒤로가기로 인정하므로, 첫 누름에서 시작 */
function arm(){
  if(armed||locked())return;armed=true;if(!V)V=view();
  var s=H.state;if(s&&s.i){V.i=s.i;return;}
  H.replaceState({x:1,n:0,d:0},'');V.i=++seq;H.pushState({i:V.i,n:1,d:0,p:V.p,t:V.t},'');
}
function restore(s){
  var x=E[s.i]||{p:s.p,t:s.t,e:0,y:[0,0],f:{}},here=cur===x.p&&(V.e||0)===(x.e||0);
  if(!pages[x.p])x={p:'dash',t:'',e:0,y:[0,0],f:{}};
  left=false;stash(!here);busy=true;
  try{
    if(!here&&x.dom&&x.sig===hash(sig())){
      cur=x.p;window._editSlipId=x.e||null;uiShown(x.p);M.textContent='';M.appendChild(x.dom);putInner(x.s||[]);delete x.dom;
      if(cur==='dash')window.dispatchEvent(new Event('resize'));
    }else{
      if(!here){window._editSlipId=null;go0(x.p);}
      putTab(x.t);var fn={};Object.keys(x.f).forEach(function(k){var e=$('#M #'+k);if(e&&e.value!==x.f[k]){e.value=x.f[k];if(e.value===x.f[k])fn[FILT[k]]=1;else e.selectedIndex=0;}});
      Object.keys(fn).forEach(function(k){window[k]();});
    }
    setY(x.y);V=view();V.i=s.i;base=hash(sig());drawn=false;
  }finally{busy=false;left=false;}
}
window.addEventListener('popstate',function(ev){
  clearTimeout(wait);wait=0;var s=ev.state;
  if(locked()||!armed)return;
  if(!s||s.x){closeAll();if(exiting)ended();else ask();btn();return;}
  var q=$('#uExit');if(q)q.remove();
  if(!V||s.i!==V.i){closeAll();restore(s);}else while(ov().length>s.d)closeTop();
  var o=ov().length;if(s.d>o)hop(o-s.d);btn();
});

/* 종료 */
function box(h){var q=$('#uExit');if(q)q.remove();q=document.createElement('div');q.id='uExit';q.innerHTML=h;document.body.appendChild(q);var b=$('button.pri',q)||$('button',q);if(b)b.focus({preventScroll:true});return q;}
function ask(){
  var q=box('<div role="alertdialog" aria-labelledby="uExT"><h3 id="uExT">종료할까요?</h3><p>뒤로를 한 번 더 누르면 바로 나갑니다.</p><div><button data-x="stay">계속 사용</button><button class="pri" data-x="end">종료</button></div></div>');
  q.onclick=function(e){var b=e.target.closest('[data-x]');if(b&&b.dataset.x==='end')ended();else if(b||e.target===q)stay();};
}
function stay(){var q=$('#uExit');if(q)q.remove();exiting=false;var s=H.state;if(!s||s.x)H.pushState({i:V.i,n:1,d:0,p:V.p,t:V.t},'');btn();}
function ended(){
  exiting=false;var q=box('<div class="end"><b>Liberaura Finance</b><h3>종료했습니다</h3><p>이 창을 닫으셔도 됩니다.</p><div><button class="pri" data-x="stay">다시 열기</button></div></div>');q.className='full';
  q.onclick=function(e){if(e.target.closest('[data-x]'))stay();};
  try{window.close();}catch(e){}   // 앱으로 열었을 때는 창이 닫히고, 브라우저 탭에서는 위 안내가 남음
}
window.uiExit=function(){closeAll();var s=H.state;if(armed&&s&&s.n>0){exiting=true;H.go(-s.n);}else ended();};

/* 위쪽 ← 단추: 뒤로가기 단추가 없는 아이폰 앱 화면·PC 앱 창에서도 되돌아갈 수 있게 */
var bk=document.createElement('button');bk.className='abtn u-back';bk.hidden=true;bk.setAttribute('aria-label','이전 화면');bk.title='이전 화면';
bk.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';bk.onclick=function(){H.back();};
var br=$('.ab1 .brand');br.parentNode.insertBefore(bk,br);
function btn(){var s=H.state;bk.hidden=!(armed&&s&&s.n>1);}

window.addEventListener('click',function(e){
  arm();var t=e.target;if(!t.closest)return;
  if(t.closest('[data-a="go"]')){menuTap=true;setTimeout(function(){menuTap=false;},0);}
  if(!busy&&t.closest('#M .tab'))stash(false);
},true);
window.addEventListener('click',function(){if(!busy)plan();});
window.addEventListener('keydown',function(e){if(e.key!=='Escape')arm();plan();},true);
new MutationObserver(plan).observe(modal,{attributes:true,attributeFilter:['class']});
new MutationObserver(plan).observe(calcEl,{attributes:true,attributeFilter:['class']});
new MutationObserver(plan).observe(document.body,{childList:true});
new MutationObserver(function(){
  if(locked()){if(!armed)return;armed=false;exiting=false;left=false;closeAll();E={};var q=$('#uExit');if(q)q.remove();var s=H.state;if(s&&s.n>0)H.go(-s.n);btn();}
  else if(navigator.userActivation&&navigator.userActivation.hasBeenActive){V=view();setTimeout(function(){arm();plan();},0);}
}).observe(R,{attributes:true,attributeFilter:['class']});
/* 새로고침하면 보던 메뉴로 */
document.addEventListener('DOMContentLoaded',function(){
  var s=H.state;if(!s||!s.i||!pages[s.p])return;
  busy=true;try{if(s.p!==cur)go0(s.p);putTab(s.t);}finally{busy=false;}
  V=view();V.i=s.i;armed=!locked();if(s.d)hop(-s.d);btn();
});
})();
