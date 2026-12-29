'use strict';
function mkBake(src,sx,sy,sw,sh,w,h){
  const c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(w*K));c.height=Math.max(1,Math.round(h*K));
  const x=c.getContext('2d');
  x.imageSmoothingEnabled=true;
  x.imageSmoothingQuality='high';
  x.drawImage(src,sx,sy,sw,sh,0,0,c.width,c.height);
  return c;
}
function bake(f){
  let c=BAKE.get(f);
  if(!c){
    if(!ART.a.complete||!ART.a.naturalWidth)return ART.a;
    c=mkBake(ART.a,f[0],f[1],f[2],f[3],f[6],f[7]);BAKE.set(f,c);
  }
  return c;
}
function bakeWhite(f){
  let c=BAKEW.get(f);
  if(!c){
    const w=WHITE.get(f);
    if(!w)return null;
    c=mkBake(w,0,0,f[2],f[3],f[6],f[7]);BAKEW.set(f,c);
  }
  return c;
}
function spr(f,x,y,flip){
  const w=f[6],h=f[7],dy=y+f[5];
  let dx=x+f[4];
  if(flip){
    ctx.setTransform(-K,0,0,K,(2*x+w+2*f[4])*K,0);
  }
  const wh=flashOn?bakeWhite(f):null;
  if(wh)ctx.drawImage(wh,dx,dy,w,h);
  else blit(f,dx,dy,w,h);
  if(flip)ctx.setTransform(K,0,0,K,0,0);
}
function sprRot(f,px,py,ang,ax,ay,sc){
  ctx.save();
  ctx.translate(px,py);
  ctx.rotate(ang);
  blit(f,(f[4]-ax)*sc,(f[5]-ay)*sc,f[6]*sc,f[7]*sc);
  ctx.restore();
}
function freePart(){
  for(let k=0;k<PN;k++){
    partI=(partI+1)%PN;
    if(!PART[partI].on)return PART[partI];
  }
  return null;
}
function updateParts(){
  for(let i=0;i<PN;i++){
    const q=PART[i];
    if(!q.on)continue;
    q.vy+=q.g;q.x+=q.vx;q.y+=q.vy;
    if(--q.life<=0)q.on=false;
  }
}
function startStage(){
  bag=null;stageDeaths0=deaths;stageT0=playFrames;hintT=0;hintDone=0;
  msI=0;msBase=gold;rewT=0;firstKill=false;gift1=false;gift2=false;gemStreak=0;gemT=0;
  cpIdx=-1;
  got=new Set();gotCp=new Set();
  cpGold=gold;
  mana=manaMax();
  syncUi();
  loadStage(stageIdx,false);
  state='play';
  bannerT=160;
  fadeA=1;
  playSong(stageIdx);
}
function startGame(si,stage){
  slotIdx=si;
  const q=cs();
  gold=q.gold;deaths=q.deaths;playFrames=q.time;relicSel=0;
  owned=Object.assign({},q.owned);
  stageIdx=clamp(stage|0,0,q.unlocked);
  hideMenu();
  sfx('start');
  startStage();
}
function startSwing(){
  const p=player;
  p.atk=16;
  swingN++;
  if(swingN%25===0)addPop(p.x+p.w/2,p.y-14,'삽질 '+swingN+'회','Y');
  p.swing=++swingSeq;
  sfx('swing');
}
function startPogo(){
  const p=player;
  if(p.pogo)return;
  p.pogo=true;
  p.atk=0;
  if(p.vy<2.5)p.vy=2.5;
  sfx('swing');
}
function updateSprings(){
  const p=player;
  for(let i=0;i<springs.length;i++){
    const s=springs[i];
    if(s.t>0)s.t--;
    if(p.vy>=0&&ov(p,s)&&p.x+p.w/2>s.x+2&&p.x+p.w/2<s.x+14){
      p.vy=-9.2;p.onGround=false;p.coy=0;p.bounce=true;p.pogo=false;p.combo=0;
      s.t=10;
      sfx('pogo');
      burst(s.x+8,s.y+2,6,'LW',1.2,0);
    }
  }
}
function startFight(){
  fight=true;
  closeGate(false);
  boss.state='intro';
  boss.st=100;
  bossSay=BOSS_LINE[boss.kind]||'';bossSayT=110;
  shake=10;
  sfx('boom');
  playSong(3+stageIdx);
}
function startBossAI(b){
  b.t=0;
  if(b.kind==='mole'){b.state='walk';b.st=70;}
  else if(b.kind==='owl'){b.state='hover';b.st=100;}
  else{b.state='appear';b.st=24;b.alpha=0;pickSpot(b);b.nextAtk=0;}
}
function mk(tag,cls,txt,fn){
  const e=document.createElement(tag);
  if(cls)e.className=cls;
  if(txt!==undefined&&txt!==null)e.textContent=txt;
  if(fn)e.addEventListener('click',ev=>{ev.preventDefault();audioUnlock();sfx('ping');fn(ev);});
  return e;
}
