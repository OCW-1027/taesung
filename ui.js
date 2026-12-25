/* Liberaura Finance 화면 — 보여주기만 담당. 전표·잔액·종목 데이터를 쓰지 않음 */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s);}, $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
var yen=function(n){return (n<0?'-':'')+'¥'+fm(Math.abs(n));};
var sgn=function(n){return n<0?'neg':'';};
var pref=function(k,v){try{if(v===undefined)return localStorage.getItem(SITE.key+'_ui_'+k);localStorage.setItem(SITE.key+'_ui_'+k,v);}catch(e){return null;}};
function localISO(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}

var I={exit:'<path d="M12 4v8M7.500 6.500a7.500 7.500 0 1 0 9 0"/>',home:'<path d="M3 10.5 12 4l9 6.5V20h-6v-6H9v6H3z"/>',pen:'<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>',list:'<path d="M5 4h14v16H5zM8.5 9h7M8.5 13h7M8.5 17h4"/>',book:'<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>',bank:'<path d="M4 10h16L12 4zM6 10v7M10 10v7M14 10v7M18 10v7M4 20h16"/>',trend:'<path d="M4 18l5-6 4 3 7-9M15 6h5v5"/>',sheet:'<path d="M4 5h16v14H4zM4 10h16M10 10v9"/>',link:'<path d="M9 15l6-6M8 11l-2 2a3.5 3.5 0 0 0 5 5l2-2M16 13l2-2a3.5 3.5 0 0 0-5-5l-2 2"/>',box:'<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>',doc:'<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6"/>',gear:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',calc:'<path d="M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/>',find:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',cloud:'<path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9.500a4.200 4.200 0 0 1-.5 8.500z"/>',moon:'<path d="M20 14.500A8 8 0 0 1 9.500 4 8 8 0 1 0 20 14.500z"/>',out:'<path d="M14 4H5v16h9M10 12h10M16.500 8.500 20 12l-3.500 3.500"/>',down:'<path d="M12 5v14M6 13l6 6 6-6"/>',up:'<path d="M12 19V5M6 11l6-6 6 6"/>',swap:'<path d="M4 9h15M15 5l4 4-4 4M20 16H6M9 12.500 5.500 16 9 19.500"/>',user:'<circle cx="12" cy="8" r="3.800"/><path d="M4.500 20c1.200-4 4-5.500 7.500-5.500s6.300 1.500 7.500 5.500"/>',more:'<path d="M5 7h14M5 12h14M5 17h14"/>'};
var ic=function(n){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+I[n]+'</svg>';};
var MENU=[['홈',[['dash','홈']]],['전표',[['slip','전표작성'],['jrn','전표조회'],['gl','총계정원장']]],['자금',[['bank','법인계좌'],['sec','유가증권']]],['결산',[['fs','재무제표'],['oi','미결관리'],['asset','자산관리']]],['보고서',[['rpt','운용보고서']]],['설정',[['set','설정']]]];
var grpOf=function(p){return MENU.filter(function(g){return g[1].some(function(m){return m[0]===p;});})[0]||MENU[0];};
var FSTABS=[['pl','손익계산서'],['bs','대차대조표'],['trial','시산표'],['tx','법인세추정'],['monthly','월차추이'],['expense','비용분석'],['cashflow','현금흐름'],['taxsum','소비세'],['withholding','원천징수'],['fyrep','결산자료']];

/* ── 틀: 위쪽 메뉴, 하위 탭, 휴대폰 아래 메뉴 ── */
var top=document.createElement('header');top.className='ab';
top.innerHTML='<div class="ab1"><button class="brand" data-a="go" data-p="dash"><b>Liberaura <span>Finance</span></b><small>'+esc(SITE.company)+'</small>'+(SITE.demo?'<em>시연</em>':'')+'</button><div class="grps">'+MENU.map(function(g){return '<button data-a="go" data-p="'+g[1][0][0]+'" data-g="'+g[0]+'">'+g[0]+'</button>';}).join('')+'</div>'+
  '<div class="abr"><button class="u-sync" data-a="sync" data-s="wait"><em style="font-style:normal"></em></button><button class="abtn" data-a="find" aria-label="찾기">'+ic('find')+'<span class="tx">찾기</span><kbd>Ctrl K</kbd></button><div id="uFY"></div><div class="u-me"><button class="abtn" data-a="me" aria-label="내 계정">'+ic('user')+'<span>'+esc(SITE.name)+'</span></button></div></div></div><div class="ab2" role="tablist" hidden></div>';
$('.app').insertBefore(top,$('.main'));
var mb=document.createElement('nav');mb.className='u-mb';
mb.innerHTML=[['dash','홈','home'],['jrn','전표','list'],['sec','증권','trend'],['bank','계좌','bank']].map(function(m){return '<button data-a="go" data-p="'+m[0]+'">'+ic(m[2])+'<span>'+m[1]+'</span></button>';}).join('')+'<button data-a="more">'+ic('more')+'<span>전체 메뉴</span></button>';
document.body.appendChild(mb);
function setNav(p){
  var g=grpOf(p),t=$('.ab2');$$('.grps button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.g===g[0]);});
  $$('.u-mb button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.p===p||(b.dataset.p==='jrn'&&g[0]==='전표'));});
  t.hidden=g[1].length<2;t.innerHTML=g[1].map(function(m){return '<button role="tab" data-a="go" data-p="'+m[0]+'" aria-selected="'+(m[0]===p)+'">'+m[1]+'</button>';}).join('');
  document.documentElement.style.setProperty('--abh',t.hidden?'50px':'88px');
  $('.grps button').classList.toggle('due',monthTasks(localISO().slice(0,7)).some(function(x){return x.sv===2;}));
}
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a;
  if(a==='find'||a==='more')openPalette();else if(a==='sync'){if(SITE.demo)toast('시연에서는 서버에 저장하지 않습니다','info');else showSyncModal();}else if(a==='calc')$('#calc').classList.toggle('hidden');
  else if(a==='theme')setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
  else if(a==='me')meMenu();else if(a==='price')updatePrices();else if(a==='logout')uiLogout();else if(a==='exit')uiExit();
  else if(a==='go')go(b.dataset.p);else if(a==='copy')copySlip(+b.dataset.id);else if(a==='range'){pref('range',b.dataset.r);go('dash');}
});
document.addEventListener('click',function(e){var p=$('.u-pop');if(p&&!e.target.closest('.u-me'))p.remove();});
function meMenu(){
  var o=$('.u-pop');if(o)return o.remove();var u=window.uiUser,d=document.createElement('div');d.className='u-pop';
  d.innerHTML='<p>'+(u?'<b>'+esc(u.displayName||'사용자')+'</b>'+esc(u.email||''):'<b>'+esc(SITE.company)+'</b>'+(SITE.demo?'가상 회사 자료로 보는 시연':'로그인하지 않은 상태'))+'</p><button class="nx" data-a="theme">'+ic('moon')+'<span>밝은 화면 / 어두운 화면</span></button><button class="nx" data-a="sync">'+ic('cloud')+'<span>서버 동기화</span></button>'+(u?'<button class="nx" data-a="logout">'+ic('out')+'<span>로그아웃</span></button>':'')+'<button class="nx" data-a="exit">'+ic('exit')+'<span>종료</span></button>';
  $('.u-me').appendChild(d);
}
window.uiSetUser=function(u){window.uiUser=u;var b=$('.u-me>button'),n=u?(u.displayName||u.email||''):SITE.name;b.innerHTML=ic('user')+'<span>'+esc(n)+'</span>';if(u&&u.photoURL){var m=new Image();m.referrerPolicy='no-referrer';m.alt='';m.onload=function(){var v=$('svg',b);if(v)v.replaceWith(m);};m.src=u.photoURL;}uiCheckSync();};
function setTheme(t){document.documentElement.dataset.theme=t;pref('theme',t);}
setTheme(pref('theme')||'light');

/* ── 화면 전환 뒤처리 ── */
var _go=go;
window.uiShown=function(p){ // 메뉴 표시·회기 선택칸 맞추기 (뒤로가기로 돌아올 때도 사용)
  $('#M').classList.toggle('paper',p==='rpt');$('#M').dataset.p=p;setNav(p);
  $('#uFY').innerHTML=fySelector();$$('#uFY option').forEach(function(o){o.textContent=o.textContent.replace(/\s*\(.*/,'');});
};
go=function(p){
  if(!pages[p])return;
  $('#M').classList.toggle('paper',p==='rpt');
  _go(p);uiShown(p);$('.main').scrollTop=0;
  if(p==='slip')afterSlip();
  if(p==='jrn')[['jrn_mo','모든 달'],['jrn_acct','모든 계정'],['jrn_vendor','모든 거래처']].forEach(function(x){var e=document.getElementById(x[0]);if(e&&e.options[0])e.options[0].textContent=x[1];});
  if(p==='dash')drawTrend();
};
function afterSlip(){
  var stp=$$('#M div').filter(function(x){return x.children.length===2&&x.textContent==='결재본인전결';})[0];if(stp)stp.className='u-stamp';
  // 날짜 기본값: 기존 코드는 UTC 기준이라 오전 9시 전에는 어제 날짜가 들어감 → 이 기기 날짜로
  if(!window._editSlipId)['sl_edt','sl_pdt'].forEach(function(i){var e=document.getElementById(i);if(e)e.value=localISO();});
  // 전표일람: 고정된 「제1기」 선택칸 대신 선택한 회기의 최근 달부터
  var mo=$('#slip_mo');if(!mo)return;var r=fyRange(curFY());
  var fySel=mo.parentNode.querySelector('select:not(#slip_mo)');if(fySel){fySel.innerHTML='<option>제'+curFY()+'기</option>';fySel.disabled=true;}
  var ks=[].slice.call(mo.options).filter(function(o){if(o.value==='all')return false;var k=o.value.slice(0,7).replace('/','-');return k>=r.start.slice(0,7)&&k<=r.end.slice(0,7);});
  if(ks.length){mo.innerHTML='';ks.reverse().forEach(function(o){mo.appendChild(o);});mo.selectedIndex=0;filterSlips(mo.value);}
}
/* 계정과목 164개를 이름·코드로 찾아 고르기 */
document.addEventListener('mousedown',function(e){var s=e.target.closest('.sl_acct');if(s&&!s.disabled){e.preventDefault();pickAcct(s);}});
document.addEventListener('keydown',function(e){
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPalette();return;}
  if(e.target.classList&&e.target.classList.contains('sl_acct')&&(e.key==='Enter'||e.key===' '||e.key==='ArrowDown')){e.preventDefault();pickAcct(e.target);return;}
  if(e.key==='Escape'&&!$('.u-pal')&&!$('#modal').classList.contains('hidden'))closeModal();
});
function pickAcct(sel){
  var items=D.accts.map(function(a){return {g:a.g,t:a.k,s:a.c,k:a.c+' '+a.k+' '+(a.n||''),f:function(){sel.value=a.c;sel.dispatchEvent(new Event('change',{bubbles:true}));updSlipBal();var am=sel.closest('tr').querySelector('.sl_amt');if(am)am.focus();}};});
  palette('계정 이름이나 코드',function(q){return hit(items,q).slice(0,q?40:200);});
}
function hit(list,q){q=q.trim().toLowerCase();if(!q)return list;var w=q.split(/\s+/);return list.filter(function(x){var k=(x.k||x.t).toLowerCase();return w.every(function(y){return k.indexOf(y)>=0;});});}
function openPalette(){
  var nav=[];MENU.forEach(function(g){g[1].forEach(function(m){nav.push({g:'메뉴',t:m[1],k:m[1]+' '+m[0],f:function(){go(m[0]);}});});});
    FSTABS.forEach(function(t){nav.push({g:'재무제표',t:t[1],k:'재무제표 '+t[1],f:function(){goTab('fs',t[0]);}});});
  nav.push({g:'재무제표',t:'수익실현 내역',k:'수익실현 유가증권 실현손익',f:function(){goTab('sec','real');}});
  nav.push({g:'작업',t:'종목 시세 업데이트',k:'시세 업데이트 현재가 주가',f:function(){go('sec');updatePrices();}},{g:'작업',t:'서버 동기화',k:'동기화 업로드 다운로드 firebase',f:showSyncModal},{g:'작업',t:'계산기',k:'계산기',f:function(){$('#calc').classList.remove('hidden');}},{g:'작업',t:'종료',k:'종료 나가기 닫기 exit',f:function(){uiExit();}});
  var ac=D.accts.map(function(a){return {g:'계정 원장',t:a.k,s:a.c,k:a.c+' '+a.k+' '+(a.n||''),f:function(){showGLDetail(a.c);}};});
  var js=D.journals.slice().sort(function(a,b){return jSortKey(b).localeCompare(jSortKey(a));}).map(function(j){return {g:'전표',t:j.desc,s:jFullDate(j)+'  '+fm(j.amt),k:[j.desc,j.no,j.vendor,j.amt,fm(j.amt),jFullDate(j)].join(' '),f:function(){viewSlip(j.id);}};});
  palette('메뉴, 계정, 적요, 금액, 날짜',function(q){return q.trim()?hit(nav,q).slice(0,8).concat(hit(ac,q).slice(0,6),hit(js,q).slice(0,30)):nav;});
}
function palette(ph,src){
  closePal();var w=document.createElement('div');w.className='u-pal';
  w.innerHTML='<div role="dialog" aria-label="찾기"><input placeholder="'+ph+'" aria-label="'+ph+'"><ul role="listbox"></ul></div>';
  document.body.appendChild(w);var inp=$('input',w),ul=$('ul',w),cu=0,list=[];
  function draw(){list=src(inp.value);cu=0;var g='';ul.innerHTML=list.length?list.map(function(x,i){var h=x.g!==g?'<li class="g">'+esc(x.g)+'</li>':'';g=x.g;return h+'<li class="o" role="option" data-i="'+i+'" aria-selected="'+(i===0)+'"><span>'+esc(x.t)+'</span>'+(x.s?'<small class="num">'+esc(x.s)+'</small>':'')+'</li>';}).join(''):'<li class="n">맞는 항목이 없습니다. 적요 일부나 금액으로 찾아보세요.</li>';}
  function mark(n){cu=Math.max(0,Math.min(list.length-1,n));$$('.o',ul).forEach(function(o,i){o.setAttribute('aria-selected',i===cu);if(i===cu)o.scrollIntoView({block:'nearest'});});}
  function run(i){var x=list[i];closePal();if(x)x.f();}
  inp.oninput=draw;inp.onkeydown=function(e){if(e.isComposing)return;if(e.key==='ArrowDown'){e.preventDefault();mark(cu+1);}else if(e.key==='ArrowUp'){e.preventDefault();mark(cu-1);}else if(e.key==='Enter'){e.preventDefault();run(cu);}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closePal();}};
  w.onclick=function(e){if(e.target===w)return closePal();var o=e.target.closest('.o');if(o)run(+o.dataset.i);};
  draw();inp.focus();
}
function closePal(){var p=$('.u-pal');if(p)p.remove();}

/* ── 첫 화면 ── */
function monthTasks(ym){
  var inM=function(j,m){return jFullDate(j).slice(0,7)===m;},prev=new Date(+ym.slice(0,4),+ym.slice(5)-2,1),pm=localISO(prev).slice(0,7),mm=+ym.slice(5),day=new Date().getDate(),last=new Date(+ym.slice(0,4),mm,0).getDate();
  var sv=function(d){return day>d?2:day===d?1:-1;};
  var out=SITE.tasks.map(function(t){
    var re=t[5]?new RegExp(t[5]):null,ok=function(j){return (!t[3]||j.dr===t[3])&&(!t[4]||j.cr===t[4])&&(!re||re.test(j.desc));};
    var f=D.journals.filter(function(j){return ok(j)&&inM(j,ym);}),p=D.journals.filter(function(j){return ok(j)&&inM(j,pm);})[0];
    return f.length?{ok:1,sv:0,t:t[0],s:jFullDate(f[0]).slice(5).replace('-','/')+' 처리, '+yen(f.reduce(function(s,j){return s+j.amt;},0))}:{t:t[0],s:t[1],sv:sv(t[2]),b:p?'<button class="sb pri" data-a="copy" data-id="'+p.id+'" title="지난달 전표를 작성 화면에 채웁니다. 저장은 직접 누르셔야 합니다">지난달 전표로 작성</button>':'<button class="sb" data-a="go" data-p="slip">전표 작성</button>'};});
  var c=(D.monthlyClosed||{})[ym];
  out.push(c?{ok:1,sv:0,t:'월차마감',s:'총자산 '+yen(c.totA)}:{t:'월차마감',s:mm+'월 '+last+'일까지 마감 저장',sv:sv(last),b:'<button class="sb" data-a="go" data-p="set">마감하기</button>'});
  return out;
}
pages.dash=function(){
  saveSnapshot(); // 기존 첫 화면과 같은 동작 (하루 1건 자산 기록)
  var c=calc(),d=dynamicFS(),now=localISO(),ym=now.slice(0,7),n=curFY(),mm=+ym.slice(5);
  var parts=[['엔화 예수금',c.secDep],['달러 예수금',c.fxJpy],['일본 주식',c.jpMv],['미국 주식',c.usMv],['법인계좌',c.bb],['기타 자산',c.totA-c.bb-c.secBal]].filter(function(p){return p[1]>0;}).sort(function(a,b){return b[1]-a[1];}),mx=parts.length?parts[0][1]:1;
  var hold=(D.holdJP||[]).concat(D.holdUS||[]).map(function(h){return {t:h.tk,n:h.nm,q:h.sh,mv:h.mv,tc:h.tc,pl:h.mv-h.tc,r:h.tc?(h.mv/h.tc-1)*100:0};}).sort(function(a,b){return b.mv-a.mv;});
  var tasks=monthTasks(ym),left=tasks.filter(function(t){return !t.ok;}).length;
  var al=getAlerts().filter(function(a){return a.cls!=='daily'&&!/월차마감/.test(a.title);});
  var rec=D.journals.filter(function(j){return jFullDate(j)<=now;}).sort(function(a,b){return jSortKey(b).localeCompare(jSortKey(a));}).slice(0,7);
  var back=acctBalFY('414'),r=pref('range')||'fy',dn=function(a){return a.days==='overdue'?'지연':a.days===0?'오늘':a.days+'일 뒤';};
  var K=[['총 보유 자산',c.totA,'법인계좌, 증권계좌, 기타 합계','bank'],['법인계좌',c.bb,'보통예금 잔액','bank'],['증권계좌',c.secBal,'예수금 '+fm(c.secDep+c.fxJpy),'sec'],['평가손익',c.allPl,hold.length+'종목, 취득 '+fm(c.allC),'sec'],
    d.sales?['매출',d.sales,'제'+n+'기 누계','fs']:['실현손익',c.rpl,'제'+n+'기 누계','sec'],['당기순이익',d.ni,'제'+n+'기 누계','fs']];
  var ft=tasks.filter(function(t){return !t.ok;})[0];tasks.forEach(function(t){if(t!==ft&&t.b)t.b=t.b.replace('sb pri','sb');});
  return seedWarnBanner()+
  '<section class="hx"><svg class="hxsky" viewBox="0 0 1400 170" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><g fill="none" stroke="#3b73d1" stroke-width="2" stroke-dasharray="9 9"><path d="M690 170C800 40 960 -20 1180 -30"/><path d="M690 170C830 10 1060 10 1270 78"/><path d="M790 176C940 150 1080 150 1250 178"/></g><g fill="#6d95cf"><circle cx="1270" cy="78" r="5"/><circle cx="690" cy="168" r="4"/></g></svg>'+
  '<div class="hxhead"><p>'+now+' ('+'일월화수목금토'[new Date().getDay()]+') '+esc(SITE.company)+'</p><h2>'+(left?mm+'월 마감까지 '+left+'건 남았습니다':mm+'월 마감을 모두 끝냈습니다')+'</h2>'+
  (SITE.demo?'<div class="hxnt"><b>시연</b><span>가상 회사 자료입니다. 입력한 내용은 저장되지 않습니다</span></div>':al.length?'<div class="hxnt"><b>'+dn(al[0])+'</b><span>'+esc(al[0].title)+'</span></div>':'')+'</div>'+
  '<div class="hxctl"><button class="pri" data-a="go" data-p="slip">전표 작성</button><button data-a="price">시세 업데이트</button><button data-a="go" data-p="rpt">운용보고서</button></div></section>'+
  '<div class="hk">'+K.map(function(k){return '<button data-a="go" data-p="'+k[3]+'"'+(k[0]==='평가손익'&&k[1]<0?' class="w"':'')+'><span>'+k[0]+'</span><b class="num">'+yen(k[1])+'</b><small class="num">'+k[2]+'</small></button>';}).join('')+'</div>'+
  '<div class="hm"><div class="hc">'+
  '<section class="u-box"><div class="u-h">'+mm+'월 마감 준비<i>'+left+'</i></div>'+tasks.map(function(t){return '<div class="hmi"><span class="sv'+(t.sv<0?'':' s'+t.sv)+'">'+(t.ok?'완료':t.sv===2?'지남':t.sv===1?'오늘':'예정')+'</span><span>'+t.t+'</span><span class="num">'+t.s+'</span>'+(t.b||'<span></span>')+'</div>';}).join('')+'</section>'+
  '<section class="u-box"><div class="u-h">자산 추이<small id="uDelta"></small><div class="u-sp"></div><div class="seg">'+[['q','3개월'],['fy','제'+n+'기'],['all','전체']].map(function(x){return '<button data-a="range" data-r="'+x[0]+'" aria-pressed="'+(r===x[0])+'">'+x[1]+'</button>';}).join('')+'</div></div><div class="u-chart" id="uTrend"></div></section>'+
  '<section class="u-box"><div class="u-h">보유 종목<i>'+hold.length+'</i><div class="u-sp"></div><button class="sb" data-a="go" data-p="sec">유가증권</button></div><div class="u-tbl"><table><thead><tr><th>종목</th><th class="r">수량</th><th class="r">취득원가</th><th class="r">평가액</th><th class="r">평가손익</th><th class="r">수익률</th></tr></thead><tbody>'+hold.map(function(h){return '<tr><td><b>'+esc(h.n)+'</b> <span class="mu">'+esc(h.t)+'</span></td><td class="r">'+fm(h.q)+'</td><td class="r">'+fm(h.tc)+'</td><td class="r">'+fm(h.mv)+'</td><td class="r '+(h.pl<0?'neg':'pos')+'">'+fm(h.pl)+'</td><td class="r '+(h.pl<0?'neg':'pos')+'">'+h.r.toFixed(2)+'%</td></tr>';}).join('')+'</tbody></table></div></section></div>'+
  '<div class="hc">'+
  '<section class="u-box"><div class="u-h">다가오는 일정</div>'+(al.length?'<div class="u-st">'+al.map(function(a){return '<div title="'+esc(a.desc)+'"><span>'+esc(a.title)+'</span><span class="num">'+dn(a)+'</span></div>';}).join('')+'</div>':'<p class="mu" style="font-size:13px">가까운 일정이 없습니다.</p>')+'</section>'+
  '<section class="u-box"><div class="u-h">자산 구성</div>'+parts.map(function(p){return '<div class="u-row"><span>'+p[0]+'</span><div class="u-bar"><i style="width:'+(p[1]/mx*100).toFixed(1)+'%"></i></div><span class="num">'+fm(p[1])+'</span><span class="num pc">'+(p[1]/c.totA*100).toFixed(1)+'%</span></div>';}).join('')+'</section>'+
  '<section class="u-box"><div class="u-h">제'+n+'기 손익<div class="u-sp"></div><button class="sb" data-a="go" data-p="fs">재무제표</button></div><div class="u-st num">'+[d.sales?['매출',d.sales]:0,d.cogs?['매출원가',-d.cogs]:0,['판매관리비',-d.sgaT],['영업외수익',d.noiT],back<0?['전기 평가이익 환입 포함',back,'s']:0,['영업외비용',-d.noeT],d.ct?['법인세등',-d.ct]:0,['당기순이익',d.ni,'t']].filter(Boolean).map(function(x){return '<div class="'+(x[2]||'')+'"><span>'+x[0]+'</span><span class="'+sgn(x[1])+'">'+fm(x[1])+'</span></div>';}).join('')+'</div></section>'+
  '<section class="u-box"><div class="u-h">최근 전표<div class="u-sp"></div><button class="sb" data-a="go" data-p="jrn">전표조회</button></div><div class="u-ls">'+rec.map(function(j){return '<button onclick="viewSlip('+j.id+')"><span class="num">'+jFullDate(j).slice(5).replace('-','/')+'</span><span>'+esc(j.desc)+'</span><span class="num">'+fm(j.amt)+'</span></button>';}).join('')+'</div></section></div></div>';
};
function drawTrend(){
  var box=$('#uTrend');if(!box)return;var r=pref('range')||'fy',f=fyRange(curFY()),from='0',to='9';
  if(r==='fy'){from=f.start;to=f.end;}else if(r==='q'){var q=new Date();q.setMonth(q.getMonth()-3);from=localISO(q);}
  var s=(D.snapshots||[]).filter(function(x){return x.dt>=from&&x.dt<=to;}).sort(function(a,b){return a.dt.localeCompare(b.dt);});
  if(s.length<2){box.innerHTML='<p style="padding:40px 0;text-align:center;color:var(--ink3)">이 기간의 자산 기록이 '+s.length+'건입니다. 다른 기간을 골라 보세요.</p>';$('#uDelta').textContent='';return;}
  var df=s[s.length-1].totA-s[0].totA;$('#uDelta').innerHTML=s[0].dt.slice(5).replace('-','/')+' 이후 <b class="num '+(df<0?'neg':'pos')+'">'+(df<0?'-':'+')+fm(Math.abs(df))+' ('+(df/s[0].totA*100).toFixed(1)+'%)</b>';
  var W=Math.max(300,box.clientWidth),H=box.clientWidth<520?190:230,L=2,R=62,T=14,B=26,t=function(d){return +new Date(d+'T00:00:00');};
  var x0=t(s[0].dt),x1=t(s[s.length-1].dt),v=s.map(function(a){return a.totA;}),lo=Math.min.apply(0,v),hi=Math.max.apply(0,v);
  var raw=(hi-lo||hi*.02)/3,p=Math.pow(10,Math.floor(Math.log10(raw))),st=[1,2,2.5,5,10].map(function(k){return k*p;}).filter(function(k){return k>=raw;})[0];
  lo=Math.floor(lo/st)*st;hi=Math.ceil(hi/st)*st;
  var X=function(d){return L+(t(d)-x0)/(x1-x0)*(W-L-R);},Y=function(a){return T+(hi-a)/(hi-lo)*(H-T-B);},o='';
  for(var g=lo;g<=hi+1;g+=st)o+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(g)+'" y2="'+Y(g)+'" style="stroke:var(--rule)"/><text x="'+(W-R+8)+'" y="'+(Y(g)+4)+'">'+fm(g/10000)+'만</text>';
  var m=new Date(x0);m.setDate(1);m.setMonth(m.getMonth()+1);for(var lx=-99;+m<=x1;m.setMonth(m.getMonth()+1)){var xx=X(localISO(m));if(xx-lx>44&&xx>16){o+='<text x="'+xx+'" y="'+(H-6)+'" text-anchor="middle">'+(m.getMonth()+1)+'월</text>';lx=xx;}}
  var pts=s.map(function(a){return X(a.dt).toFixed(1)+','+Y(a.totA).toFixed(1);});
  var e=s[s.length-1];
  box.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="총 보유 자산 추이">'+o+'<polygon points="'+pts.join(' ')+' '+X(e.dt).toFixed(1)+','+(H-B)+' '+X(s[0].dt).toFixed(1)+','+(H-B)+'" style="fill:var(--line);fill-opacity:.09"/><polyline points="'+pts.join(' ')+'" style="fill:none;stroke:var(--line);stroke-width:2;stroke-linejoin:round"/><line class="ch" y1="'+T+'" y2="'+(H-B)+'" style="stroke:var(--ink3);display:none"/><circle class="cp" r="5" cx="'+X(e.dt)+'" cy="'+Y(e.totA)+'" style="fill:var(--line);stroke:var(--surface);stroke-width:2"/></svg><div class="u-tip num"></div>';
  var sv=$('svg',box),tip=$('.u-tip',box),ch=$('.ch',sv),cp=$('.cp',sv);
  sv.onpointermove=function(ev){var b=sv.getBoundingClientRect(),mx=(ev.clientX-b.left)*W/b.width,n=s.reduce(function(a,c){return Math.abs(X(c.dt)-mx)<Math.abs(X(a.dt)-mx)?c:a;});var px=X(n.dt);ch.style.display='';ch.setAttribute('x1',px);ch.setAttribute('x2',px);cp.setAttribute('cx',px);cp.setAttribute('cy',Y(n.totA));tip.style.display='block';tip.textContent=n.dt.replace(/-/g,'/')+'  '+yen(n.totA);tip.style.left=Math.max(100,Math.min(W-80,px+18))+'px';};
  sv.onpointerleave=function(){tip.style.display='none';ch.style.display='none';cp.setAttribute('cx',X(e.dt));cp.setAttribute('cy',Y(e.totA));};
}
setTimeout(function(){uiCheckSync();},0);
var rz;window.addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){if(cur==='dash')drawTrend();},150);});

/* ── 기존 화면 안의 고정 색·작은 글씨·그림문자를 새 규칙으로 바꿔 표시 (운용보고서 제외) ── */
var FG={'#64748b':'ink2','#888':'ink3','#999':'ink3','#666':'ink2','#aaa':'ink3','#94a3b8':'ink3','#475569':'ink2','#334155':'ink','#1e3a5f':'ink','#1a1a2e':'ink','#2c3e6b':'ink','#1e40af':'ink','#1d4ed8':'ai','#1e3a8a':'ai','#2563eb':'ai','#7c3aed':'ai','#0891b2':'ai','#059669':'gain','#16a34a':'gain','#dc2626':'loss','#d97706':'warn','#92400e':'warn'};
var BG={'#fff':'surface','#ffffff':'surface','#f8f9fb':'sunk','#f8fafc':'sunk','#f1f3f6':'sunk','#f1f5f9':'sunk','#f5f5f5':'sunk','#f0f0f0':'sunk','#e8e8e8':'sunk','#dbeafe':'ai-weak','#eff6ff':'ai-weak','#f0f9ff':'ai-weak','#fffbeb':'warn-weak','#fefce8':'warn-weak','#fef3c7':'warn-weak','#fee2e2':'loss-weak','#fef2f2':'loss-weak','#d1fae5':'gain-weak','#f0fdf4':'gain-weak','#2563eb':'ai','#7c3aed':'ai','#0891b2':'ai','#d97706':'ai','#059669':'ai','#dc2626':'loss','#94a3b8':'ink3'};
var BD={'#e2e6ed':'rule','#e8e8e8':'rule','#f1f3f6':'rule','#cbd5e1':'rule2','#1e3a5f':'rule','#93c5fd':'rule2','#bfdbfe':'rule2','#fde68a':'rule2','#fca5a5':'loss','#bbf7d0':'rule2','#2563eb':'ai','#dc2626':'loss'};
var EMO=/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]\uFE0F?\s*/gu;
function fixStyle(el){
  var s=el.getAttribute('style');if(!s)return;var solid=false;
  var n=s.split(';').map(function(d){var i=d.indexOf(':');if(i<0)return d;var k=d.slice(0,i).trim().toLowerCase(),v=d.slice(i+1);
    if(k==='font-size'){var z=parseFloat(v);if(/px/.test(v)&&z<13)return k+':'+(z<=9?12:z<=10?12.5:13)+'px';return d;}
    var M=k.indexOf('background')===0?BG:k.indexOf('border')===0?BD:k==='color'?FG:null;if(!M)return d;
    return k+':'+v.replace(/#[0-9a-f]{3,6}\b/gi,function(h){var t=M[h.toLowerCase()];if(t&&M===BG&&(t==='ai'||t==='loss'||t==='ink3'))solid=true;return t?'var(--'+t+')':h;});}).join(';');
  if(solid)n=n.replace(/(^|;)\s*color:\s*#fff(fff)?/i,'$1color:var(--on-ai)');
  if(n!==s)el.setAttribute('style',n);
}
function polish(root){
  if(root.nodeType!==1)return;if(root.hasAttribute('style'))fixStyle(root);$$('[style]',root).forEach(fixStyle);
  var w=document.createTreeWalker(root,4),x,a=[];while((x=w.nextNode()))a.push(x);
  a.forEach(function(t){var s=t.nodeValue,n=s.replace(/¥-(?=[\d,])/g,'-¥').replace(/\(📝\)/g,'');
    n=n.replace(/📎\s*/g,'');if(/💰|📭|📂/.test(n)&&n.trim().length<3)n='';{var z=n.replace(EMO,'').replace(/[\u{1F1E6}-\u{1F1FF}]{2}\s*/gu,'');if(z.trim()||!n.trim())n=z;else if(/✏/.test(n))n='수정';else if(/📝/.test(n))n='전표';else if(/🗑/.test(n))n='삭제';else if(/[❌✖✕]/.test(n))n='삭제';else if(t.nextSibling)n='';}
    if(n!==s)t.nodeValue=n;});
}
new MutationObserver(function(ms){ms.forEach(function(m){if($('#M').classList.contains('paper')&&$('#M').contains(m.target))return;[].forEach.call(m.addedNodes,polish);});}).observe($('#M'),{childList:true,subtree:true});
new MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.addedNodes,polish);});}).observe($('#modal'),{childList:true,subtree:true});

/* ── 서버와 이 기기의 데이터가 같은지 표시 (읽기만) ── */
function sig(d){return JSON.stringify([(d.journals||[]).map(function(j){return [j.id,j.no,j.dr,j.cr,j.amt,j.desc];}),(d.holdJP||[]).concat(d.holdUS||[]).map(function(h){return [h.tk,h.sh,h.mv,h.tc];}),Object.keys(d.monthlyClosed||{}).sort(),d.fxSecDeposit]);}
window.uiCheckSync=async function(){
  if(SITE.demo){var q=$('.u-sync');if(q)q.style.display='none';return;}
  var b=$('.u-sync'),set=function(s,t){b.dataset.s=s;$('em',b).textContent=t;b.title=t;};
  var on=false;try{on=!!(db&&db.collection);}catch(e){}if(!on)return set('off','서버 연결 안 됨');
  try{var x=await db.collection(FB_COL).doc(FB_DOC).get();if(!x.exists)return set('diff','서버에 데이터 없음');
    var s=JSON.parse(x.data().data);set.apply(0,sig(s)===sig(D)?['ok','서버와 같음']:['diff','서버와 다름']);
  }catch(e){set('err',e.code==='permission-denied'?'로그인 필요':'서버 확인 실패');}
};
var _sv=saveD,svT;saveD=function(){var r=_sv.apply(this,arguments);clearTimeout(svT);svT=setTimeout(uiCheckSync,1500);return r;};
})();
