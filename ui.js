/* 태성 재무 화면 레이어 v3 — 보여주기만 담당. 전표·잔액·종목 데이터를 쓰지 않음.
   index.html에서 ui.css / ui.js 두 줄을 빼면 이전 화면으로 돌아감 */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s);}, $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
var yen=function(n){return (n<0?'-':'')+'¥'+fm(Math.abs(n));};
var sgn=function(n){return n<0?'neg':'';};
var pref=function(k,v){try{if(v===undefined)return localStorage.getItem('taesung_ui_'+k);localStorage.setItem('taesung_ui_'+k,v);}catch(e){return null;}};
function localISO(d){d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}

var I={home:'<path d="M3 10.5 12 4l9 6.5V20h-6v-6H9v6H3z"/>',pen:'<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>',list:'<path d="M5 4h14v16H5zM8.5 9h7M8.5 13h7M8.5 17h4"/>',book:'<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>',bank:'<path d="M4 10h16L12 4zM6 10v7M10 10v7M14 10v7M18 10v7M4 20h16"/>',trend:'<path d="M4 18l5-6 4 3 7-9M15 6h5v5"/>',sheet:'<path d="M4 5h16v14H4zM4 10h16M10 10v9"/>',link:'<path d="M9 15l6-6M8 11l-2 2a3.5 3.5 0 0 0 5 5l2-2M16 13l2-2a3.5 3.5 0 0 0-5-5l-2 2"/>',box:'<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>',doc:'<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6"/>',gear:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',calc:'<path d="M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/>',find:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',cloud:'<path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9.500a4.200 4.200 0 0 1-.5 8.500z"/>',moon:'<path d="M20 14.500A8 8 0 0 1 9.500 4 8 8 0 1 0 20 14.500z"/>',out:'<path d="M14 4H5v16h9M10 12h10M16.500 8.500 20 12l-3.500 3.500"/>',down:'<path d="M12 5v14M6 13l6 6 6-6"/>',up:'<path d="M12 19V5M6 11l6-6 6 6"/>',swap:'<path d="M4 9h15M15 5l4 4-4 4M20 16H6M9 12.500 5.500 16 9 19.500"/>',more:'<path d="M5 7h14M5 12h14M5 17h14"/>'};
var ic=function(n){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+I[n]+'</svg>';};
var LOGO='<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="12" fill="#2a48e8"/><path d="M10 12.500h20" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/><path d="M20 20v9M12.500 24.500V29M27.500 20.500V29" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/></svg>';
var MENU=[['',[['dash','홈','home']]],['전표',[['slip','전표작성','pen'],['jrn','전표조회','list'],['gl','총계정원장','book']]],['자금',[['bank','법인계좌','bank'],['sec','유가증권','trend']]],['결산·보고',[['fs','재무제표','sheet'],['rpt','운용보고서','doc'],['oi','미결관리','link'],['asset','자산관리','box']]]];
var FSTABS=[['pl','손익계산서'],['bs','대차대조표'],['trial','시산표'],['tx','법인세추정'],['monthly','월차추이'],['expense','비용분석'],['cashflow','현금흐름'],['taxsum','소비세'],['withholding','원천징수'],['fyrep','결산자료']];

/* ── 틀: 왼쪽 메뉴, 위쪽 줄, 휴대폰 아래 메뉴 ── */
var item=function(m){return '<button class="ni" data-page="'+m[0]+'">'+ic(m[2])+'<span>'+m[1]+'</span></button>';};
$('.nav').innerHTML='<div class="u-co">'+LOGO+'<div>태성 재무<small>태성주식회사</small></div></div>'+MENU.map(function(g){return (g[0]?'<div class="u-grp">'+g[0]+'</div>':'')+g[1].map(item).join('');}).join('')+
  '<div style="flex:1"></div>'+item(['set','설정','gear'])+'<button class="nx" data-a="calc">'+ic('calc')+'<span>계산기</span></button>';
var top=document.createElement('header');top.className='u-top';
top.innerHTML='<button class="u-find" data-a="find">'+ic('find')+'<span>전표, 계정, 메뉴 찾기</span><kbd>Ctrl K</kbd></button><div class="u-sp"></div><button class="u-sync" data-a="sync" data-s="wait">'+ic('cloud')+'<em style="font-style:normal">서버 확인 중</em></button><div id="uFY"></div><div class="u-me"><button data-a="me" aria-label="내 계정">태</button></div>';
$('.app').insertBefore(top,$('.main'));
var mb=document.createElement('nav');mb.className='u-mb';
mb.innerHTML=[['dash','홈','home'],['jrn','전표','list'],['sec','증권','trend'],['bank','계좌','bank']].map(item).join('')+'<button class="nx" data-a="more">'+ic('more')+'<span>전체 메뉴</span></button>';
document.body.appendChild(mb);
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a;
  if(a==='find'||a==='more')openPalette();else if(a==='sync')showSyncModal();else if(a==='calc')$('#calc').classList.toggle('hidden');
  else if(a==='theme')setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
  else if(a==='me')meMenu();else if(a==='logout')uiLogout();
  else if(a==='go')go(b.dataset.p);else if(a==='copy')copySlip(+b.dataset.id);else if(a==='range'){pref('range',b.dataset.r);go('dash');}
});
document.addEventListener('click',function(e){var p=$('.u-pop');if(p&&!e.target.closest('.u-me'))p.remove();});
function meMenu(){
  var o=$('.u-pop');if(o)return o.remove();var u=window.uiUser,d=document.createElement('div');d.className='u-pop';
  d.innerHTML='<p>'+(u?'<b>'+esc(u.displayName||'사용자')+'</b>'+esc(u.email||''):'<b>태성주식회사</b>로그인하지 않은 상태')+'</p><button class="nx" data-a="theme">'+ic('moon')+'<span>밝은 화면 / 어두운 화면</span></button><button class="nx" data-a="sync">'+ic('cloud')+'<span>서버 동기화</span></button>'+(u?'<button class="nx" data-a="logout">'+ic('out')+'<span>로그아웃</span></button>':'');
  $('.u-me').appendChild(d);
}
window.uiSetUser=function(u){window.uiUser=u;var b=$('.u-me>button');b.textContent='태';if(u&&u.photoURL){var m=new Image();m.referrerPolicy='no-referrer';m.alt='';m.onload=function(){b.textContent='';b.appendChild(m);};m.src=u.photoURL;}else if(u&&u.displayName)b.textContent=u.displayName.slice(0,1);uiCheckSync();};
function setTheme(t){document.documentElement.dataset.theme=t;pref('theme',t);}
setTheme(pref('theme')||'light');

/* ── 화면 전환 뒤처리 ── */
var _go=go;
go=function(p){
  if(!pages[p])return;
  $('#M').classList.toggle('paper',p==='rpt');
  _go(p);$('.main').scrollTop=0;
  $('#uFY').innerHTML=fySelector();if(window.innerWidth<=860)$$('#uFY option').forEach(function(o){o.textContent=o.textContent.replace(/\s*\(.*/,'');});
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
  nav.push({g:'메뉴',t:'설정',k:'설정 set',f:function(){go('set');}});
  FSTABS.forEach(function(t){nav.push({g:'재무제표',t:t[1],k:'재무제표 '+t[1],f:function(){goTab('fs',t[0]);}});});
  nav.push({g:'재무제표',t:'수익실현 내역',k:'수익실현 유가증권 실현손익',f:function(){goTab('sec','real');}});
  nav.push({g:'작업',t:'종목 시세 업데이트',k:'시세 업데이트 현재가 주가',f:function(){go('sec');updatePrices();}},{g:'작업',t:'서버 동기화',k:'동기화 업로드 다운로드 firebase',f:showSyncModal},{g:'작업',t:'계산기',k:'계산기',f:function(){$('#calc').classList.remove('hidden');}});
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
  var inM=function(j,m){return jFullDate(j).slice(0,7)===m;},prev=new Date(+ym.slice(0,4),+ym.slice(5)-2,1),pm=localISO(prev).slice(0,7),mm=+ym.slice(5);
  var T=[['세무 고문료·기장료','매월 1일 청구, 20일까지',function(j){return j.cr==='110'&&/ティグレ|티그레/.test(j.desc);}],
         ['인터넷뱅킹 수수료','전월분이 21~24일경 인출',function(j){return j.cr==='110'&&/EB/.test(j.desc);}],
         ['임원 급여','25일 지급',function(j){return j.dr==='510'&&j.cr==='110';}],
         ['법인카드 결제','26일경 인출, 사용이 없으면 생략',function(j){return j.dr==='230'&&j.cr==='110';}]];
  var out=T.map(function(t){var f=D.journals.filter(function(j){return t[2](j)&&inM(j,ym);}),p=D.journals.filter(function(j){return t[2](j)&&inM(j,pm);})[0];
    return f.length?{ok:1,t:t[0],s:jFullDate(f[0]).slice(5).replace('-','/')+'  '+yen(f.reduce(function(s,j){return s+j.amt;},0))}:{t:t[0],s:t[1],b:p?'<button data-a="copy" data-id="'+p.id+'" title="지난달 전표를 작성 화면에 불러옵니다. 저장은 직접 누르셔야 합니다">불러오기</button>':''};});
  var c=(D.monthlyClosed||{})[ym];
  out.push(c?{ok:1,t:'월차마감',s:'총자산 '+yen(c.totA)}:{t:'월차마감',s:mm+'월 말 저장',b:'<button data-a="go" data-p="set">마감하기</button>'});
  return out;
}
pages.dash=function(){
  saveSnapshot(); // 기존 첫 화면과 같은 동작 (하루 1건 자산 기록)
  var c=calc(),d=dynamicFS(),now=localISO(),ym=now.slice(0,7),n=curFY(),mm=+ym.slice(5);
  var parts=[['엔화 예수금',c.secDep,1],['달러 예수금',c.fxJpy,2],['일본 주식',c.jpMv,3],['미국 주식',c.usMv,4],['법인계좌',c.bb,5],['기타 자산',c.totA-c.bb-c.secBal,6]].filter(function(p){return p[1]>0;});
  var hold=(D.holdJP||[]).map(function(h){return [h,3];}).concat((D.holdUS||[]).map(function(h){return [h,4];})).map(function(x){var h=x[0];return {k:x[1],t:h.tk,n:h.nm,q:h.sh,mv:h.mv,pl:h.mv-h.tc,r:h.tc?(h.mv/h.tc-1)*100:0};}).sort(function(a,b){return b.mv-a.mv;});
  var tasks=monthTasks(ym),done=tasks.filter(function(t){return t.ok;}).length,left=tasks.length-done;
  var al=getAlerts().filter(function(a){return a.cls!=='daily'&&!/월차마감/.test(a.title);});
  var rec=D.journals.slice().sort(function(a,b){return jSortKey(b).localeCompare(jSortKey(a));}).slice(0,5);
  var back=acctBalFY('414'),r=pref('range')||'fy',cash=(c.secDep+c.fxJpy+c.bb)/c.totA*100;
  var pc=function(v){return (v>0?'+':'')+v.toFixed(1)+'%';};
  var link=function(p,t){return '<div class="u-sp"></div><button class="u-lnk" data-a="go" data-p="'+p+'">'+t+'</button>';};
  return seedWarnBanner()+
  '<div class="u-hd"><div><p>'+new Date().toLocaleDateString('ko-KR',{month:'long',day:'numeric',weekday:'long'})+'</p><div class="pt">'+(left?mm+'월 마감까지 '+left+'건 남았습니다':mm+'월 마감을 모두 끝냈습니다')+'</div></div><div class="u-sp"></div><button class="u-go" data-a="go" data-p="slip">전표 작성</button></div>'+
  '<div class="u-dash">'+
  '<section class="u-hero w8"><div class="t"><div><p>총 보유 자산</p><strong class="num">'+yen(c.totA)+'</strong><div class="u-delta" id="uDelta"></div></div><div class="u-sp"></div><div class="u-seg">'+[['q','3개월'],['fy','제'+n+'기'],['all','전체']].map(function(x){return '<button data-a="range" data-r="'+x[0]+'" aria-pressed="'+(r===x[0])+'">'+x[1]+'</button>';}).join('')+'</div></div><div class="u-chart" id="uTrend"></div></section>'+
  '<section class="u-box w4">'+ring(done,tasks.length,mm+'월 마감 준비',left?'할 일을 누르면 지난달 전표가 채워집니다':'수고하셨습니다')+'<ul class="u-chk">'+tasks.map(function(t){return '<li class="'+(t.ok?'ok':'')+'"><i>'+(t.ok?'<svg viewBox="0 0 12 12"><path d="M2 6.500 5 9l5-6"/></svg>':'')+'</i><div><b>'+t.t+'</b><span class="num">'+t.s+'</span></div>'+(t.b||'')+'</li>';}).join('')+'</ul>'+
    (al.length?'<div class="u-al">'+al.map(function(a){return '<div title="'+esc(a.desc)+'"><span>'+esc(a.title)+'</span><b class="num">'+(a.days==='overdue'?'지연':a.days===0?'오늘':a.days+'일 뒤')+'</b></div>';}).join('')+'</div>':'')+'</section>'+
  '<section class="u-box w6"><div class="u-h">자산 구성</div><div class="u-mix">'+donut(parts,c.totA,cash)+'<div class="u-leg">'+parts.map(function(p){return '<div><i style="background:var(--c'+p[2]+')"></i><span>'+p[0]+'</span><span class="num">'+fm(p[1])+'</span><span class="num pc">'+(p[1]/c.totA*100).toFixed(1)+'%</span></div>';}).join('')+'</div></div></section>'+
  '<section class="u-box w6"><div class="u-h">보유 종목<span class="u-pill num '+(c.allPl<0?'neg':'pos')+'">평가손익 '+yen(c.allPl)+'</span>'+link('sec','모두 보기')+'</div><ul class="u-li">'+hold.map(function(h){return '<li><div class="u-av" style="--k:var(--c'+h.k+')">'+esc(h.n.slice(0,1))+'</div><div><b>'+esc(h.n)+'</b><span class="num">'+esc(h.t)+', '+fm(h.q)+'주</span></div><div class="r"><b class="num">'+fm(h.mv)+'</b><span class="num '+(h.pl<0?'neg':'pos')+'">'+fm(h.pl)+' ('+pc(h.r)+')</span></div></li>';}).join('')+'</ul></section>'+
  '<section class="u-box w6"><div class="u-h">제'+n+'기 손익'+link('fs','재무제표')+'</div><div class="u-big num '+sgn(d.ni)+'">'+yen(d.ni)+'</div><div class="u-st num">'+[['영업외수익',d.noiT],back<0?['전기 평가이익 환입 포함',back,1]:0,['판매관리비',-d.sgaT],['영업외비용',-d.noeT]].filter(Boolean).map(function(x){return '<div class="'+(x[2]?'s':'')+'"><span>'+x[0]+'</span><span>'+fm(x[1])+'</span></div>';}).join('')+'</div></section>'+
  '<section class="u-box w6"><div class="u-h">최근 전표'+link('jrn','모두 보기')+'</div><ul class="u-li">'+rec.map(function(j){var bank=j.cr==='110'?['up',3,'출금']:j.dr==='110'?['down',2,'입금']:['swap',1,'대체'];return '<li onclick="viewSlip('+j.id+')"><div class="u-av" style="--k:var(--c'+bank[1]+')">'+ic(bank[0])+'</div><div><b>'+esc(j.desc)+'</b><span class="num">'+jFullDate(j).slice(5).replace('-','/')+'  '+bank[2]+'  '+esc(acctNm(bank[0]==='down'?j.cr:j.dr))+'</span></div><div class="r"><b class="num">'+fm(j.amt)+'</b></div></li>';}).join('')+'</ul></section></div>';
};
function ring(a,b,t,s){var L=2*Math.PI*25;return '<div class="u-ring"><svg viewBox="0 0 60 60" role="img" aria-label="'+b+'건 중 '+a+'건 끝남"><circle cx="30" cy="30" r="25" style="fill:none;stroke:var(--field);stroke-width:7"/>'+(a?'<circle cx="30" cy="30" r="25" transform="rotate(-90 30 30)" stroke-dasharray="'+(L*a/b)+' '+L+'" style="fill:none;stroke:var(--gain);stroke-width:7;stroke-linecap:round"/>':'')+'<text x="30" y="35.500" text-anchor="middle">'+a+'/'+b+'</text></svg><div><b>'+t+'</b><span>'+s+'</span></div></div>';}
function donut(ps,tot,cash){
  var R=76,L=2*Math.PI*R,g=3,at=0;
  return '<svg viewBox="0 0 184 184" role="img" aria-label="자산 구성">'+ps.map(function(p){var len=p[1]/tot*L,o='<circle cx="92" cy="92" r="'+R+'" transform="rotate(-90 92 92)" stroke-dasharray="'+Math.max(1.5,len-g).toFixed(2)+' '+L+'" stroke-dashoffset="'+(-at).toFixed(2)+'" style="fill:none;stroke:var(--c'+p[2]+');stroke-width:22"><title>'+p[0]+' '+fm(p[1])+'</title></circle>';at+=len;return o;}).join('')+'<text class="c1" x="92" y="84" text-anchor="middle">현금성</text><text class="c2 num" x="92" y="110" text-anchor="middle">'+cash.toFixed(0)+'%</text></svg>';
}
function drawTrend(){
  var box=$('#uTrend');if(!box)return;var r=pref('range')||'fy',f=fyRange(curFY()),from='0',to='9';
  if(r==='fy'){from=f.start;to=f.end;}else if(r==='q'){var q=new Date();q.setMonth(q.getMonth()-3);from=localISO(q);}
  var s=(D.snapshots||[]).filter(function(x){return x.dt>=from&&x.dt<=to;}).sort(function(a,b){return a.dt.localeCompare(b.dt);});
  if(s.length<2){box.innerHTML='<p style="padding:70px 0;text-align:center;color:#d5dcff">이 기간의 자산 기록이 '+s.length+'건입니다. 다른 기간을 골라 보세요.</p>';$('#uDelta').textContent='';return;}
  var df=s[s.length-1].totA-s[0].totA;$('#uDelta').innerHTML='<b class="num">'+(df<0?'-':'+')+fm(Math.abs(df))+' ('+(df/s[0].totA*100).toFixed(1)+'%)</b>'+(+s[0].dt.slice(5,7))+'월 '+(+s[0].dt.slice(8))+'일 이후';
  var W=Math.max(280,box.clientWidth),H=Math.max(180,box.clientHeight),L=4,Rr=60,T=20,B=28,t=function(d){return +new Date(d+'T00:00:00');};
  var x0=t(s[0].dt),x1=t(s[s.length-1].dt),v=s.map(function(a){return a.totA;}),lo=Math.min.apply(0,v),hi=Math.max.apply(0,v);
  var raw=(hi-lo||hi*.02)/3,p=Math.pow(10,Math.floor(Math.log10(raw))),st=[1,2,2.5,5,10].map(function(k){return k*p;}).filter(function(k){return k>=raw;})[0];
  lo=Math.floor(lo/st)*st;hi=Math.ceil(hi/st)*st;
  var X=function(d){return L+(t(d)-x0)/(x1-x0)*(W-L-Rr);},Y=function(a){return T+(hi-a)/(hi-lo)*(H-T-B);},o='';
  for(var g=lo;g<=hi+1;g+=st)o+='<line x1="'+L+'" x2="'+(W-Rr)+'" y1="'+Y(g)+'" y2="'+Y(g)+'" stroke="#fff" stroke-opacity=".13"/><text x="'+(W-Rr+10)+'" y="'+(Y(g)+4)+'">'+fm(g/10000)+'만</text>';
  var m=new Date(x0);m.setDate(1);m.setMonth(m.getMonth()+1);for(var lx=-99;+m<=x1;m.setMonth(m.getMonth()+1)){var xx=X(localISO(m));if(xx-lx>44&&xx>16){o+='<text x="'+xx+'" y="'+(H-6)+'" text-anchor="middle">'+(m.getMonth()+1)+'월</text>';lx=xx;}}
  var P=s.map(function(a){return [X(a.dt),Y(a.totA)];}),path=smooth(P),e=s[s.length-1],base=H-B;
  box.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="총 보유 자산 추이"><defs><linearGradient id="uG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".26"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'+o+'<path d="'+path+'L'+P[P.length-1][0]+' '+base+'L'+P[0][0]+' '+base+'Z" fill="url(#uG)"/><path d="'+path+'" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><line class="ch" y1="'+T+'" y2="'+base+'" stroke="#fff" stroke-opacity=".5" style="display:none"/><circle class="cp" r="7" cx="'+X(e.dt)+'" cy="'+Y(e.totA)+'" style="fill:var(--spark);stroke:#fff;stroke-width:3"/></svg><div class="u-tip num"></div>';
  var sv=$('svg',box),tip=$('.u-tip',box),ch=$('.ch',sv),cp=$('.cp',sv);
  sv.onpointermove=function(ev){var b=sv.getBoundingClientRect(),mx=(ev.clientX-b.left)*W/b.width,n=s.reduce(function(a,c){return Math.abs(X(c.dt)-mx)<Math.abs(X(a.dt)-mx)?c:a;});var px=X(n.dt);ch.style.display='';ch.setAttribute('x1',px);ch.setAttribute('x2',px);cp.setAttribute('cx',px);cp.setAttribute('cy',Y(n.totA));tip.style.display='block';tip.innerHTML='<small>'+n.dt.replace(/-/g,'/')+'</small>'+yen(n.totA);tip.style.left=Math.max(64,Math.min(W-64,px))+'px';tip.style.top=(Y(n.totA)>96?Y(n.totA)-58:Y(n.totA)+34)+'px';};
  sv.onpointerleave=function(){tip.style.display='none';ch.style.display='none';cp.setAttribute('cx',X(e.dt));cp.setAttribute('cy',Y(e.totA));};
}
/* 기록된 점을 모두 지나고 위아래로 넘치지 않는 곡선 (monotone cubic) */
function smooth(P){
  var n=P.length,d=[],m=[],i,o='M'+P[0][0].toFixed(1)+' '+P[0][1].toFixed(1);
  for(i=0;i<n-1;i++)d[i]=(P[i+1][1]-P[i][1])/((P[i+1][0]-P[i][0])||1);
  m[0]=d[0];m[n-1]=d[n-2];for(i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
  for(i=0;i<n-1;i++){if(d[i]===0){m[i]=m[i+1]=0;continue;}var a=m[i]/d[i],b=m[i+1]/d[i],h=a*a+b*b;if(h>9){h=3/Math.sqrt(h);m[i]=h*a*d[i];m[i+1]=h*b*d[i];}}
  for(i=0;i<n-1;i++){var w=(P[i+1][0]-P[i][0])/3;o+='C'+(P[i][0]+w).toFixed(1)+' '+(P[i][1]+m[i]*w).toFixed(1)+' '+(P[i+1][0]-w).toFixed(1)+' '+(P[i+1][1]-m[i+1]*w).toFixed(1)+' '+P[i+1][0].toFixed(1)+' '+P[i+1][1].toFixed(1);}
  return o;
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
    if(n.indexOf('📎')<0){var z=n.replace(EMO,'');if(z.trim()||!n.trim())n=z;else if(/✏/.test(n))n='수정';else if(/📝/.test(n))n='전표';else if(/🗑/.test(n))n='삭제';else if(/[❌✖✕]/.test(n))n='삭제';else if(t.nextSibling)n='';}
    if(n!==s)t.nodeValue=n;});
}
new MutationObserver(function(ms){ms.forEach(function(m){if($('#M').classList.contains('paper')&&$('#M').contains(m.target))return;[].forEach.call(m.addedNodes,polish);});}).observe($('.app'),{childList:true,subtree:true});
new MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.addedNodes,polish);});}).observe($('#modal'),{childList:true,subtree:true});

/* ── 서버와 이 기기의 데이터가 같은지 표시 (읽기만) ── */
function sig(d){return JSON.stringify([(d.journals||[]).map(function(j){return [j.id,j.no,j.dr,j.cr,j.amt,j.desc];}),(d.holdJP||[]).concat(d.holdUS||[]).map(function(h){return [h.tk,h.sh,h.mv,h.tc];}),Object.keys(d.monthlyClosed||{}).sort(),d.fxSecDeposit]);}
window.uiCheckSync=async function(){
  var b=$('.u-sync'),set=function(s,t){b.dataset.s=s;$('em',b).textContent=t;b.title=t;};
  var on=false;try{on=!!(db&&db.collection);}catch(e){}if(!on)return set('off','서버 연결 안 됨');
  try{var x=await db.collection(FB_COL).doc(FB_DOC).get();if(!x.exists)return set('diff','서버에 데이터 없음');
    var s=JSON.parse(x.data().data);set.apply(0,sig(s)===sig(D)?['ok','서버와 같음']:['diff','서버와 다름']);
  }catch(e){set('err',e.code==='permission-denied'?'로그인 필요':'서버 확인 실패');}
};
var _sv=saveD,svT;saveD=function(){var r=_sv.apply(this,arguments);clearTimeout(svT);svT=setTimeout(uiCheckSync,1500);return r;};
})();
