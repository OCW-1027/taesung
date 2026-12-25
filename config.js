/* 회사별 설정. 두 사이트(태성, 데모)에서 다른 파일은 config.js와 data.js 둘뿐이고 나머지는 같은 파일을 씀 */
var SITE={
  key:'taesung', demo:false, fyBase:2025,
  company:'태성주식회사', short:'태성㈜', name:'태성', ja:'泰成株式会社', jaShort:'泰成',
  note:'자본금1천만엔, 도쿄도, 소규모법인', bank:'미츠이스미토모', broker:'SMBC닛코증권',
  /* 매달 마감 때 확인할 전표: [이름, 설명, 기한(일), 차변, 대변, 적요에 들어가는 말] */
  tasks:[['세무 고문료·기장료','매월 1일 청구, 20일까지',20,'','110','ティグレ|티그레'],
         ['인터넷뱅킹 수수료','전월분이 21~24일경 인출',24,'','110','EB'],
         ['임원 급여','25일 지급',25,'510','110',''],
         ['법인카드 결제','26일경 인출, 사용이 없으면 생략',26,'230','110','']],
  firebase:{apiKey:"AIzaSyChjWfvQhha3oDhnL7OwsK_IoArC9mpIiw",authDomain:"taesung-finance.firebaseapp.com",projectId:"taesung-finance",storageBucket:"taesung-finance.firebasestorage.app",messagingSenderId:"981953361911",appId:"1:981953361911:web:fa65288dd64d7a74e860f2"}
};
