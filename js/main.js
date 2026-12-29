'use strict';
for(let i=0;i<16;i++)PCOL[PALN[i]]=PALC[i];
const cv=document.getElementById('c');
const ctx=cv.getContext('2d',{alpha:false});
let VW=320,VH=180,portrait=false,K=1;
for(const k in ART_SRC){const im=new Image();ART[k]=im;im.src=ART_SRC[k];}
const F=ART_F;
const HERO={idle:F.hero_idle,run1:F.hero_run1,run2:F.hero_run2,jump:F.hero_jump,pogo:F.hero_pogo};
const GEMS={1:F.g1,5:F.g5,20:F.g20,0:F.g0,'-1':F.heartf};
const MONF=[0,1,2].map(t=>({slime:seq('slime'+t+'_',2),hopper:seq('hopper'+t+'_',2),beetle:seq('beetle'+t+'_',2),bat:seq('bat'+t+'_',2),spitter:seq('spitter'+t+'_',1)}));
const TOPF=[0,1,2].map(t=>seq('top'+t+'_',4));
const BODYF=[0,1,2].map(t=>seq('body'+t+'_',4));
const DIRTF=seq('dirt',3),LIQF=seq('liq',3);
const CPON=seq('cp_on',2),SPRF=seq('spring',2),CHF=seq('chest',2),LORDF=seq('lord',2);
const WHITE=new Map();
ART.a.addEventListener('load',()=>{
  for(const f of [F.mole,F.owl_up,F.owl_down,F.lord0,F.lord1]){
    const c=document.createElement('canvas');
    c.width=f[2];c.height=f[3];
    const x=c.getContext('2d');
    x.drawImage(ART.a,f[0],f[1],f[2],f[3],0,0,f[2],f[3]);
    x.globalCompositeOperation='source-in';
    x.fillStyle='#fff';
    x.fillRect(0,0,f[2],f[3]);
    WHITE.set(f,c);
  }
});
const BAKE=new Map(),BAKEW=new Map(),BAKEB=new Map();
let pendingSong=-1;
const SONGDEF=[
  {bpm:150,semi:0,
   lead:'E5 - G5 - C6 - G5 E5 D5 - F5 - A5 - F5 D5 E5 - G5 - C6 - B5 G5 A5 G5 F5 E5 D5 - _ _',
   bass:'C3 _ G2 _ C3 _ G2 _ F2 _ C3 _ F2 _ C3 _ C3 _ G2 _ C3 _ G2 _ F2 _ G2 _ G2 _ G2 G2',
   drum:'k.h.skh.'},
  {bpm:136,semi:0,
   lead:'A5 - C6 - E6 - C6 A5 G5 - B5 - D6 - B5 G5 F5 - A5 - C6 - A5 F5 E5 - G#5 - B5 - E6 -',
   bass:'A2 _ A3 _ A2 _ A3 _ G2 _ G3 _ G2 _ G3 _ F2 _ F3 _ F2 _ F3 _ E2 _ E3 _ E2 _ E3 _',
   drum:'k.h.s.hh'},
  {bpm:156,semi:0,
   lead:'D5 D5 - F5 A5 - G5 F5 E5 E5 - G5 A#5 - A5 G5 F5 F5 - A5 C6 - A#5 A5 G5 G5 A5 A#5 - A5 G5 -',
   bass:rep('D3',8)+' '+rep('C3',8)+' '+rep('A#2',8)+' '+rep('A2',8),
   drum:'kkhskhhs'},
  {bpm:176,semi:0,
   lead:'E5 E5 B5 E5 D6 E5 B5 E5 C5 C5 G5 C5 B5 C5 G5 C5 A4 A4 E5 A4 G5 A4 E5 A4 B4 B4 F#5 B4 A#5 B4 F#5 B4',
   bass:rep('E3',8)+' '+rep('C3',8)+' '+rep('A2',8)+' '+rep('B2',8),
   drum:'kkhskkhs'},
  {bpm:176,semi:2,boss:1},
  {bpm:176,semi:5,boss:1}
];
const SONGS=SONGDEF.map(d=>{
  const base=d.boss?SONGDEF[3]:d;
  return {dur:60/d.bpm/2,semi:d.semi,L:parseTrack(base.lead),B:parseTrack(base.bass),D:base.drum};
});
const kdown=new Set();
window.addEventListener('keydown',e=>{
  audioUnlock();
  if(menuName&&menuKey(e))return;
  const act=KEYMAP[e.code];
  if(act){
    e.preventDefault();
    if(!kdown.has(e.code)){
      kdown.add(e.code);
      kheld[act]++;
      if(act==='jump')press.jump=true;
      if(act==='attack')press.attack=true;
      if(act==='left')press.left=true;
      if(act==='right')press.right=true;
    }
    return;
  }
  if(e.code==='Enter'){e.preventDefault();if(!e.repeat)press.start=true;}
  else if(e.code==='KeyP'||e.code==='Escape'){if(!e.repeat)press.pause=true;}
  else if(e.code==='KeyC'){if(!e.repeat)press.relic=true;}
  else if(e.code==='KeyV'){if(!e.repeat)press.swap=true;}
  else if(e.code==='KeyM'){if(!e.repeat)setMute(!A.muted);}
});
window.addEventListener('keyup',e=>{
  const act=KEYMAP[e.code];
  if(act&&kdown.has(e.code)){
    kdown.delete(e.code);
    kheld[act]=Math.max(0,kheld[act]-1);
  }
});
window.addEventListener('blur',()=>{
  kdown.clear();
  for(const k in kheld)kheld[k]=0;
  for(const k in touchHeld)touchHeld[k]=false;
});
document.querySelectorAll('.b').forEach(bindBtn);
document.getElementById('bp').addEventListener('pointerdown',e=>{e.preventDefault();audioUnlock();press.pause=true;});
document.getElementById('bm').addEventListener('pointerdown',e=>{e.preventDefault();audioUnlock();setMute(!A.muted);});
cv.addEventListener('pointerdown',e=>{e.preventDefault();audioUnlock();if(state!=='shop')press.start=true;});
document.addEventListener('touchmove',e=>{if(!(e.target&&e.target.closest&&e.target.closest('.pl')))e.preventDefault();},{passive:false});
document.addEventListener('touchstart',()=>{document.body.classList.add('touch');},{passive:true,once:true});
if(('ontouchstart' in window)||navigator.maxTouchPoints>0||(window.matchMedia&&window.matchMedia('(pointer:coarse)').matches))document.body.classList.add('touch');
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    if(state==='play')pauseGame();
    if(A.ctx)A.ctx.suspend();
  }else if(A.ctx&&state!=='paused'){
    A.ctx.resume();
  }
});
window.addEventListener('resize',resize);
window.addEventListener('orientationchange',()=>setTimeout(resize,150));
if(window.visualViewport)window.visualViewport.addEventListener('resize',resize);
let state='title',stageIdx=0,gold=0,cpGold=0,cpIdx=-1;
let got=new Set(),gotCp=new Set();
let lv=null,grid=null,LW=0;
let player=null,enemies=[],gems=[],projs=[],cps=[],hazards=[],boss=null;
let hintT=0,hintTxt='',hintDone=0;
let cam={x:0,y:0},shake=0,frame=0,bannerT=0,clearT=0,titleT=0,fadeA=0,clearWait=0,noteT=0,noteTxt='';
let fight=false,bossDone=false,swingSeq=0,pausedFrom='play';
let msI=0,msBase=0,rewT=0,rewTxt='',firstKill=false,gift1=false,gift2=false,gemStreak=0,gemT=0;
let deathMsg='',swingN=0,bossSay='',bossSayT=0,idleT=0,tagI=0;
let owned={heart:0,mana:0,flare:0,disc:0,dash:0,magnet:0};
let mana=10,relicSel=0,fproj=[],springs=[],chests=[],crumbles=[],freeze=0,pillarT=120,selStage=0,shopCur=0,deaths=0,playFrames=0;
const save={slots:[null,null,null],settings:Object.assign({},DEFSET)};
let slotIdx=0,bag=null,stageDeaths0=0,stageT0=0,stageGrade=0;
try{
  const sv=JSON.parse(localStorage.getItem('diggoquest2')||'null');
  if(sv){
    for(let i=0;i<3;i++){
      const q=sv.slots&&sv.slots[i];
      if(q){
        const n=newSlot();
        n.unlocked=Math.min(2,q.unlocked|0);n.gold=q.gold|0;n.deaths=q.deaths|0;n.time=q.time|0;n.best=q.best|0;n.cleared=!!q.cleared;
        if(q.owned)for(const k in n.owned)n.owned[k]=q.owned[k]|0;
        if(q.medals)for(let j=0;j<3;j++)n.medals[j]=Math.min(3,q.medals[j]|0);
        save.slots[i]=n;
      }
    }
    if(sv.settings)for(const k in DEFSET)if(typeof sv.settings[k]==='number')save.settings[k]=sv.settings[k];
  }
}catch(e){}
for(let i=0;i<10;i++)POP.push({on:false,x:0,y:0,t:0,s:'',col:'Y'});
const elRelic=document.getElementById('bc'),elSwap=document.getElementById('bs');
const TOUCHQ=()=>document.body.classList.contains('touch');
for(let i=0;i<PN;i++)PART.push({on:false,x:0,y:0,vx:0,vy:0,life:0,col:'W',sz:1,g:0.12});
let partI=0;
const STAGES=[stage1,stage2,stage3];
let flashOn=false;
let skyG=null,skyH=0;
let dust=[];
let last=0,acc=0;
const menuEl=document.getElementById('menu'),panelEl=document.getElementById('panel');
let menuName='',menuBack=null,delArm=-1,focusHint=0,shopScroll=0;
const MENUS={
  title(){
    panelEl.appendChild(mk('button','mb big','▶  시작하기',()=>showMenu('slots')));
    panelEl.appendChild(mk('button','mb versus','⚔ 온라인 대전',()=>Match.open()));
    const r=mk('div','row');
    r.appendChild(mk('button','mb half','⚙ 설정',()=>openSettings(()=>showMenu('title'))));
    r.appendChild(mk('button','mb half','🎮 조작법',()=>showMenu('howto')));
    panelEl.appendChild(r);
    if(DPRotate.can)panelEl.appendChild(mk('button','mb center','🔄 화면 회전',()=>DPRotate.toggle()));
    panelEl.appendChild(mk('div','foot','신입 시절 장기자랑 영상을 땅에 묻으러 가는 삽질 액션'));
  },
  howto(){
    head('🎮 조작법');
    const t=document.body.classList.contains('touch');
    const l=list();
    const rows=t?[['🕹','왼쪽 조이스틱','이동'],['🅰','A 버튼','점프 (길게 = 높이)'],['🅱','B 버튼','삽질 · 블록 부수기'],['▼','▼ + B (공중)','아래찍기 · 적 밟고 튕김'],['🌀','R 버튼','유물 사용']]:[['⬅➡','← → / A D','이동'],['⬆','W / ↑ / Space / Z','점프 (길게 = 높이)'],['⚔','X / J','삽질 · 블록 부수기'],['⬇','S / ↓ + 공중에서 X','아래찍기 · 적 밟고 튕김'],['🌀','C','유물 사용'],['⏸','Esc / P','일시정지']];
    for(let i=0;i<rows.length;i++){
      const d=mk('div','kr');
      d.appendChild(mk('span','ki',rows[i][0]));
      d.appendChild(mk('span','kk',rows[i][1]));
      d.appendChild(mk('span','kv',rows[i][2]));
      l.appendChild(d);
    }
    panelEl.appendChild(mk('button','mb','← 뒤로',()=>showMenu('title')));
  },
  slots(){
    head('💾 저장 슬롯');
    const l=list();
    for(let i=0;i<3;i++){
      const q=save.slots[i];
      const row=mk('div','row');
      const info=q?('📍 스테이지 '+(Math.min(2,q.unlocked)+1)+(q.cleared?'  🏆':'')+'   💰 '+q.gold+'   ☠ '+q.deaths+'   ⏱ '+fmtTime(q.time)+'\n🏅 '+GR[q.medals[0]]+' / '+GR[q.medals[1]]+' / '+GR[q.medals[2]]):'✨ 비어 있음 — 눌러서 새 게임';
      const b=mk('button','mb slot','',()=>{if(!q)startGame(i,0);else showMenu('stages',i);});
      b.appendChild(mk('div','st','슬롯 '+(i+1)+(q?'  ▶ 이어하기':'')));
      b.appendChild(mk('div','si',info));
      row.appendChild(b);
      if(q)row.appendChild(mk('button','mb del',delArm===i?'정말 삭제?':'🗑',()=>{
        if(delArm===i){save.slots[i]=null;persist();delArm=-1;}
        else delArm=i;
        showMenu('slots');
      }));
      l.appendChild(row);
    }
    panelEl.appendChild(mk('button','mb','← 뒤로',()=>{delArm=-1;showMenu('title');}));
  },
  stages(i){
    const q=save.slots[i];
    head('🗺 스테이지 · 슬롯 '+(i+1));
    const l=list();
    for(let k=0;k<3;k++){
      const ok=k<=q.unlocked;
      const b=mk('button','mb'+(ok?'':' dis'),'',ok?()=>startGame(i,k):null);
      b.appendChild(mk('div','st',(ok?'⛰ ':'🔒 ')+(k+1)+'. '+THEMES[k].name));
      b.appendChild(mk('div','si',ok?'🏅 최고 등급 '+GR[q.medals[k]]:'이전 스테이지 클리어 시 해금'));
      l.appendChild(b);
    }
    focusHint=Math.min(q.unlocked,2);
    panelEl.appendChild(mk('button','mb','← 뒤로',()=>showMenu('slots')));
  },
  settings(){
    head('⚙ 설정');
    const l=list();
    const S=save.settings;
    const slider=(label,key)=>{
      const r=mk('div','row2');
      const lab=mk('span','lab',label+' '+S[key]);
      const inp=document.createElement('input');
      inp.type='range';inp.min=0;inp.max=10;inp.step=1;inp.value=S[key];
      inp.addEventListener('input',()=>{
        S[key]=inp.value|0;
        lab.textContent=label+' '+S[key];
        applyVol();persist();
        if(key==='sfx')sfx('coin');
      });
      r.appendChild(lab);r.appendChild(inp);l.appendChild(r);
    };
    const cycle=(label,key,opts)=>{
      const b=mk('button','mb','',()=>{
        S[key]=(S[key]+1)%opts.length;
        persist();applyUi();
        b.textContent=label+' :  '+opts[S[key]];
      });
      b.textContent=label+' :  '+opts[S[key]];
      l.appendChild(b);
    };
    slider('🎵 배경음악','bgm');
    slider('🔊 효과음','sfx');
    cycle('⚔ 난이도','diff',['쉬움 (체력 +2)','보통','어려움 (체력 -1)']);
    cycle('💥 화면 흔들림','shake',['끔','켬']);
    cycle('📳 진동','vib',['끔','켬']);
    cycle('🕹 터치 이동','stick',['방향 버튼','조이스틱']);
    cycle('↔ 터치 버튼 크기','tscale',['작게','보통','크게']);
    cycle('👆 터치 버튼 표시','touch',['자동','항상']);
    if(DPRotate.can)l.appendChild(mk('button','mb','🔄 화면 회전',()=>DPRotate.toggle()));
    if(document.documentElement.requestFullscreen){
      l.appendChild(mk('button','mb','⛶ 전체 화면',()=>{
        if(document.fullscreenElement){const r=document.exitFullscreen();if(r&&r.catch)r.catch(()=>{});}
        else{const r=document.documentElement.requestFullscreen();if(r&&r.catch)r.catch(()=>{});}
      }));
    }
    l.appendChild(mk('div','help','⌨ 이동 ←→ / AD    점프 Z / Space\n⚔ 공격 X / J    ⬇ 공중에서 ↓+X 아래찍기\n✦ 유물 C    ⇄ 교체 V    ⏸ P / Esc    🔇 M\n👜 죽으면 골드 25%가 가방으로! 되찾으세요'));
    panelEl.appendChild(mk('button','mb','← 뒤로',()=>{if(menuBack)menuBack();}));
  },
  pause(){
    head('⏸ 일시정지');
    panelEl.appendChild(mk('button','mb big','▶ 계속하기',resumeGame));
    panelEl.appendChild(mk('button','mb','⚙ 설정',()=>openSettings(()=>showMenu('pause'))));
    panelEl.appendChild(mk('button','mb','⌂ 타이틀로',()=>{stopSong();enterTitle();}));
  },
  shop(){
    head('🛒 떠돌이 상인');
    panelEl.appendChild(mk('div','gold','💰 '+gold));
    const l=list();
    for(let i=0;i<SHOP.length;i++){
      const it=SHOP[i],sold=owned[it.id]>=it.max,c=costOf(it);
      const b=mk('button','mb'+(sold||gold<c?' dis':''),'',sold||gold<c?null:()=>{shopScroll=l.scrollTop;focusHint=i;buyItem(i);showMenu('shop');});
      b.appendChild(mk('div','st',it.name+(it.max>1?'  ('+owned[it.id]+'/'+it.max+')':'')));
      b.appendChild(mk('div','si',it.desc+'   ·   '+(sold?'✔ 보유중':'💰 '+c)));
      l.appendChild(b);
    }
    l.scrollTop=shopScroll;
    shopScroll=0;
    panelEl.appendChild(mk('button','mb big','다음 스테이지 ▶',nextStage));
  }
};
const jsEl=document.getElementById('js'),jkEl=document.getElementById('jk');
let jsId=-1;
jsEl.addEventListener('pointerdown',e=>{
  e.preventDefault();
  audioUnlock();
  jsId=e.pointerId;
  if(jsEl.setPointerCapture)jsEl.setPointerCapture(e.pointerId);
  jsMove(e);
});
jsEl.addEventListener('pointermove',e=>{if(e.pointerId===jsId)jsMove(e);});
jsEl.addEventListener('pointerup',jsEnd);
jsEl.addEventListener('pointercancel',jsEnd);
resize();
if(document.fonts&&document.fonts.load)document.fonts.load('14px "Do Hyeon"','가나다').catch(()=>{});
syncUi();
applyUi();
enterTitle();
requestAnimationFrame(t=>{last=t;acc=8;requestAnimationFrame(loop);});
