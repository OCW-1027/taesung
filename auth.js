/* 로그인 화면. 실제 접근 제한은 Firestore 보안 규칙이 하고, 이 파일은 화면과 상태만 담당 */
(function(){
'use strict';
var root=document.documentElement,el=function(i){return document.getElementById(i);},btn=el('gateBtn'),msg=el('gateMsg'),off=el('gateOff'),auth=null;
el('gateCo').textContent=SITE.demo?'재무관리 시스템':SITE.company;
var open=function(){root.classList.remove('locked');if(typeof cur!=='undefined'&&cur==='dash')go('dash');};
var say=function(t){msg.textContent=t||'';};
if(SITE.demo){   // 시연 사이트: 로그인 화면은 보여주되 로그인 없이 들어감. 주소 끝에 #demo를 붙이면 바로 열림
  el('gateDemoW').hidden=false;
  el('gateDemo').onclick=function(){uiSetUser(null);open();};
  btn.onclick=function(){say('시연에서는 로그인하지 않아도 됩니다. 아래 버튼으로 들어가세요.');};
  window.uiLogout=function(){root.classList.add('locked');};
  if(location.hash==='#demo')el('gateDemo').onclick();
  return;
}
off.onclick=function(){uiSetUser(null);open();};
try{if(db)auth=firebase.auth();}catch(e){}
if(!auth){btn.disabled=true;say('로그인 서버에 연결할 수 없습니다. 인터넷 연결을 확인하고 새로고침해 주세요.');off.hidden=false;return;}
auth.languageCode='ko';
btn.onclick=function(){
  say('');btn.disabled=true;var P=firebase.auth.Auth.Persistence,p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
  auth.setPersistence(el('gateKeep').checked?P.LOCAL:P.SESSION).then(function(){return auth.signInWithPopup(p);}).catch(function(e){
    say(e.code==='auth/popup-blocked'?'브라우저가 로그인 창을 막았습니다. 팝업을 허용한 뒤 다시 눌러 주세요.':/popup-closed|cancelled/.test(e.code||'')?'':e.code==='auth/network-request-failed'?'인터넷 연결을 확인해 주세요.':'로그인하지 못했습니다. ('+(e.code||e.message)+')');
  }).then(function(){btn.disabled=false;});
};
window.uiLogout=function(){auth.signOut();};
auth.onAuthStateChanged(function(u){
  if(!u){uiSetUser(null);root.classList.add('locked');return;}
  // 허용된 계정인지는 서버 규칙이 판단: 읽기가 거절되면 다시 로그인 화면으로
  db.collection(FB_COL).doc(FB_DOC).get().then(function(){uiSetUser(u);open();say('');},function(e){
    if(e.code==='permission-denied'){auth.signOut().then(function(){say((u.email||'이 계정')+'은 사용 권한이 없습니다. 다른 계정으로 로그인해 주세요.');});}
    else{uiSetUser(u);open();}   // 인터넷이 끊긴 경우: 이미 로그인한 기기이므로 열어 둠
  });
});
})();
