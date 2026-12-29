'use strict';
function seq(n,c){const a=[];for(let i=0;i<c;i++)a.push(F[n+i]);return a;}
function blit(f,x,y,w,h){
  const c=bake(f);
  if(c===ART.a)ctx.drawImage(c,f[0],f[1],f[2],f[3],x,y,w,h);
  else ctx.drawImage(c,x,y,w,h);
}
function dot(x,y,r,col){
  ctx.fillStyle=col;
  ctx.beginPath();
  ctx.arc(x,y,r,0,6.2832);
  ctx.fill();
}
function eyes(t,x,y,flip,lx,ly){
  const e=EYES[t];
  if(!e)return;
  const cx=x+(flip?16-e[0]:e[0]),cy=y+e[1],g=e[2];
  dot(cx-g,cy,2.1,'#14102a');dot(cx+g,cy,2.1,'#14102a');
  dot(cx-g,cy,1.7,'#fff');dot(cx+g,cy,1.7,'#fff');
  dot(cx-g+lx*0.7,cy+ly*0.4,0.95,'#14102a');dot(cx+g+lx*0.7,cy+ly*0.4,0.95,'#14102a');
}
function parseTrack(str){
  const tk=str.trim().split(/\s+/);
  const out=new Array(tk.length).fill(null);
  let last=-1;
  for(let i=0;i<tk.length;i++){
    const k=tk[i];
    if(k==='-'){if(last>=0)out[last].len++;}
    else if(k==='_'){last=-1;}
    else{out[i]={f:noteFreq(k),len:1};last=i;}
  }
  return out;
}
function rep(s,n){return (s+' ').repeat(n).trim();}
function noiseAt(t,d,v,f,type){
  const s=A.ctx.createBufferSource(),g=A.ctx.createGain(),fl=A.ctx.createBiquadFilter();
  s.buffer=A.noise;
  fl.type=type;fl.frequency.value=f;
  g.gain.setValueAtTime(v,t);
  g.gain.exponentialRampToValueAtTime(0.0001,t+d);
  s.connect(fl);fl.connect(g);g.connect(A.dest||A.master);
  s.start(t);s.stop(t+d+0.02);
}
function kick(t){
  const o=A.ctx.createOscillator(),g=A.ctx.createGain();
  o.type='sine';
  o.frequency.setValueAtTime(150,t);
  o.frequency.exponentialRampToValueAtTime(42,t+0.12);
  g.gain.setValueAtTime(0.5,t);
  g.gain.exponentialRampToValueAtTime(0.0001,t+0.14);
  o.connect(g);g.connect(A.dest||A.master);
  o.start(t);o.stop(t+0.16);
}
function stopSong(){
  pendingSong=-1;
  A.song=null;
}
function sweep(f0,f1,d,type,v,delay){
  const t=A.ctx.currentTime+(delay||0);
  const o=A.ctx.createOscillator(),g=A.ctx.createGain();
  o.type=type;
  o.frequency.setValueAtTime(f0,t);
  if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+d);
  g.gain.setValueAtTime(v,t);
  g.gain.exponentialRampToValueAtTime(0.0001,t+d);
  o.connect(g);g.connect(A.dest||A.master);
  o.start(t);o.stop(t+d+0.02);
}
function held(a){return kheld[a]>0||touchHeld[a];}
function hap(ms){if(save.settings.vib&&navigator.vibrate)navigator.vibrate(ms);}
function cs(){return save.slots[slotIdx]||(save.slots[slotIdx]=newSlot());}
function hpMax(){return Math.max(2,4+owned.heart+[2,0,-1][save.settings.diff|0]);}
function fmtTime(f){const t=Math.floor(f/60);return Math.floor(t/60)+':'+(t%60<10?'0':'')+(t%60);}
function manaMax(){return 10+owned.mana*4;}
function costOf(it){return it.cost+it.step*owned[it.id];}
function relicList(){
  const a=[];
  if(owned.flare)a.push('flare');
  if(owned.disc)a.push('disc');
  if(owned.dash)a.push('dash');
  return a;
}
function curRelic(){
  const l=relicList();
  return l.length?l[relicSel%l.length]:null;
}
function syncUi(){
  const n=relicList().length;
  elRelic.style.visibility=n>0?'visible':'hidden';
  elSwap.style.visibility=n>1?'visible':'hidden';
}
function swapRelic(){
  const l=relicList();
  if(l.length>1){relicSel=(relicSel+1)%l.length;sfx('ping');}
}
function buyItem(i){
  const it=SHOP[i];
  if(owned[it.id]>=it.max){sfx('ping');return;}
  const c=costOf(it);
  if(gold<c){sfx('hurt');return;}
  gold-=c;
  owned[it.id]++;
  sfx('coin');
  commitSlot();
}
function addPop(x,y,s,col){
  for(let i=0;i<POP.length;i++){
    const q=POP[i];
    if(!q.on){q.on=true;q.x=x;q.y=y;q.t=40;q.s=s;q.col=col;return;}
  }
}
function updateHints(){
  if(stageIdx!==0||cs().medals[0]>0||hintDone>=6)return;
  const x=player.x,t=TOUCHQ();
  const H=[
    [60,'◀ ▶  '+(t?'조이스틱으로':'방향키/WASD로')+' 움직이세요'],
    [190,'⬆ '+(t?'A':'Z / Space')+'  점프. 길게 누르면 더 높이'],
    [340,'⚔ '+(t?'B':'X / J')+'  삽질. 블록과 적을 부숩니다'],
    [520,'⬇ 공중에서 '+(t?'▼ + B':'↓ + X')+'  아래찍기. 적을 밟고 튕깁니다'],
    [700,'💎 골드를 모으세요  🚩 쓰러지면 여기서 부활'],
    [900,'🌀 상점에서 유물을 사면 '+(t?'R':'C')+' 로 사용']
  ];
  const h=H[hintDone];
  if(x>h[0]){hintTxt=h[1];hintT=260;hintDone++;}
}
function updateBag(){
  if(!bag)return;
  bag.t++;
  const p=player;
  if(p.dead||bag.t<90)return;
  BG.x=bag.x;BG.y=bag.y;
  if(ov(p,BG)){
    gold+=bag.v;cpGold+=bag.v;
    addPop(bag.x+5,bag.y-4,'+'+bag.v,'Y');
    sfx('coin');
    burst(bag.x+5,bag.y+5,10,'YWO',2,0.1);
    bag=null;
  }
}
function updatePops(){
  for(let i=0;i<POP.length;i++)if(POP[i].on&&--POP[i].t<=0)POP[i].on=false;
}
function ov(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function makeBuilder(){
  const g=[];
  for(let r=0;r<LH;r++)g.push(new Array(320).fill('.'));
  const b={g:g,x:0,top:11,ents:[],arenaInfo:null};
  b.set=(c,r,ch)=>{if(r>=0&&r<LH&&c>=0&&c<320)g[r][c]=ch;};
  b.rect=(c,r,w,h,ch)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)b.set(c+i,r+j,ch);};
  b.flat=(n,fn)=>{const s=b.x;b.rect(s,b.top,n,LH-b.top,'#');b.x+=n;if(fn)fn(s,b.top,n);return b;};
  b.gap=(n,fn)=>{const s=b.x;b.x+=n;if(fn)fn(s,b.top,n);return b;};
  b.up=k=>{b.top-=k;return b;};
  b.down=k=>{b.top+=k;return b;};
  b.plat=(c,r,w)=>b.rect(c,r,w,1,'#');
  b.dirt=(c,r,w,h)=>b.rect(c,r,w||1,h||1,'%');
  b.spike=(c,r,w)=>b.rect(c,r,w||1,1,'^');
  b.ent=(t,c,r,v)=>{b.ents.push({t:t,c:c,r:r,v:v||0});};
  b.gem=(c,r,v)=>b.ent('gem',c,r,v||1);
  b.gems=(c,r,n,v)=>{for(let i=0;i<n;i++)b.gem(c+i,r,v);};
  b.dirtGem=(c,r,v)=>{b.set(c,r,'%');b.ent('gemin',c,r,v||5);};
  b.crumble=(c,r,w)=>b.rect(c,r,w,1,'c');
  b.spring=(c,r)=>b.ent('spring',c,r);
  b.chest=(c,r,v)=>b.ent('chest',c,r,v||30);
  b.arena=(kind)=>{
    const a0=b.x;
    b.flat(14);
    const a1=b.x;
    b.rect(a1,0,12,LH,'#');
    b.x=a1+12;
    b.arenaInfo={a0:a0,a1:a1,kind:kind,top:b.top};
    return b;
  };
  return b;
}
function moveBody(b,dx,dy){
  b.cx=0;b.cy=0;
  if(dx!==0){
    b.x+=dx;
    const r0=Math.floor(b.y/16),r1=Math.floor((b.y+b.h-0.01)/16);
    if(dx>0){
      const c=Math.floor((b.x+b.w-0.01)/16);
      for(let r=r0;r<=r1;r++){if(solidAt(c,r)){b.x=c*16-b.w;b.cx=1;break;}}
    }else{
      const c=Math.floor(b.x/16);
      for(let r=r0;r<=r1;r++){if(solidAt(c,r)){b.x=c*16+16;b.cx=-1;break;}}
    }
  }
  if(dy!==0){
    b.y+=dy;
    const c0=Math.floor(b.x/16),c1=Math.floor((b.x+b.w-0.01)/16);
    if(dy>0){
      const r=Math.floor((b.y+b.h-0.01)/16);
      for(let c=c0;c<=c1;c++){if(solidAt(c,r)){b.y=r*16-b.h;b.cy=1;break;}}
    }else{
      const r=Math.floor(b.y/16);
      for(let c=c0;c<=c1;c++){if(solidAt(c,r)){b.y=r*16+16;b.cy=-1;break;}}
    }
  }
}
function breakDirt(c,r){
  grid[r][c]='.';
  burst(c*16+8,r*16+8,8,'TOB',1.8,0.15);
  sfx('break');
  for(let i=0;i<gems.length;i++){
    const g=gems[i];
    if(g.hide&&g.tc===c&&g.tr===r)g.hide=false;
  }
  if(Math.random()<0.4)dropGem(c*16+8,r*16+4,1);
}
function breakDirtIn(h){
  const c0=Math.floor(h.x/16),c1=Math.floor((h.x+h.w-0.01)/16);
  const r0=Math.floor(h.y/16),r1=Math.floor((h.y+h.h-0.01)/16);
  let n=0;
  for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){
    if(r>=0&&r<LH&&c>=0&&c<LW&&grid[r][c]==='%'){breakDirt(c,r);n++;}
  }
  return n;
}
function spikeIn(h){
  const c0=Math.floor(h.x/16),c1=Math.floor((h.x+h.w-0.01)/16);
  const r0=Math.floor(h.y/16),r1=Math.floor((h.y+h.h-0.01)/16);
  for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){
    if(r>=0&&r<LH&&c>=0&&c<LW&&grid[r][c]==='^'){
      const sx=c*16+2,sy=r*16+8;
      if(h.x<sx+12&&h.x+h.w>sx&&h.y<sy+8&&h.y+h.h>sy)return true;
    }
  }
  return false;
}
function dropGem(x,y,n,special){
  for(let i=0;i<n;i++){
    const roll=Math.random();
    const v=special?(roll<0.6?1:roll<0.72?5:roll<0.95?0:-1):(roll<0.8?1:5);
    gems.push({x:x-4,y:y-4,w:8,h:8,vx:(Math.random()-0.5)*1.6,vy:-2.5-Math.random()*1.5,v:v,fixed:false,alive:true,id:null,hide:false,tc:0,tr:0,cx:0,cy:0});
  }
}
function newPlayer(x,y){
  return {x:x,y:y,w:10,h:14,vx:0,vy:0,dir:1,onGround:false,coy:0,jb:0,atk:0,swing:0,pogo:false,bounce:false,inv:0,hurt:0,grace:0,hp:hpMax(),maxhp:hpMax(),dashT:0,combo:0,dead:false,deadT:0,safeX:x,safeY:y,safeT:0,cx:0,cy:0};
}
function pauseGame(){
  state='paused';
  showMenu('pause');
}
function resumeGame(){
  hideMenu();
  state='play';
  if(A.ctx)A.ctx.resume();
}
function fellInPit(){
  const p=player;
  p.hp--;
  if(p.hp<=0){killPlayer();return;}
  p.x=p.safeX;p.y=p.safeY;p.vx=0;p.vy=0;
  p.inv=100;p.hurt=0;
  sfx('hurt');
}
function pogoStep(){
  const p=player;
  if(!p.pogo||p.vy<=0)return;
  HB.x=p.x-1;HB.y=p.y+p.h-3;HB.w=p.w+2;HB.h=Math.max(10,p.vy+6);
  let bounce=false,hit=false;
  for(let i=0;i<enemies.length;i++){
    const e=enemies[i];
    if(e.alive&&ov(HB,e)){hitEnemy(e,'pogo');bounce=true;hit=true;}
  }
  if(boss&&boss.alive&&boss.state!=='sleep'&&ov(HB,boss)){
    hurtBoss(boss);
    bounce=true;
    hit=true;
  }
  for(let i=0;i<projs.length;i++){
    const q=projs[i];
    if(q.alive&&ov(HB,q)){q.alive=false;burst(q.x+q.w/2,q.y+q.h/2,6,'WL',1.5,0.05);bounce=true;hit=true;}
  }
  for(let i=0;i<chests.length;i++){
    const c=chests[i];
    if(!c.open&&ov(HB,c)){openChest(c);bounce=true;}
  }
  if(breakDirtIn(HB)>0)bounce=true;
  if(spikeIn(HB))bounce=true;
  if(bounce){
    p.vy=-5.4;p.bounce=true;p.grace=8;p.onGround=false;
    if(hit){
      p.combo++;
      if(p.combo>=2){gold+=p.combo;addPop(p.x+p.w/2,p.y-6,p.combo>=3?COMBO_MSG[p.combo%COMBO_MSG.length]+' X'+p.combo:'X'+p.combo,'Y');}
    }
    sfx('pogo');
  }
}
function swingStep(){
  const p=player;
  if(p.atk<4||p.atk>12)return;
  HB.w=17;HB.h=12;HB.y=p.y+1;
  HB.x=p.dir>0?p.x+p.w-3:p.x-14;
  for(let i=0;i<enemies.length;i++){
    const e=enemies[i];
    if(e.alive&&e.sw!==p.swing&&ov(HB,e)){e.sw=p.swing;hitEnemy(e,'swing');}
  }
  if(boss&&boss.alive&&boss.sw!==p.swing&&ov(HB,boss)){
    boss.sw=p.swing;
    hurtBoss(boss);
  }
  for(let i=0;i<projs.length;i++){
    const q=projs[i];
    if(q.alive&&ov(HB,q)){q.alive=false;sfx('ping');burst(q.x+q.w/2,q.y+q.h/2,6,'WL',1.5,0.05);}
  }
  for(let i=0;i<chests.length;i++){
    const c=chests[i];
    if(!c.open&&ov(HB,c))openChest(c);
  }
  breakDirtIn(HB);
}
function updatePlayer(){
  const p=player;
  if(p.dead){
    p.deadT++;
    p.vy+=0.25;
    p.y+=p.vy;
    if(p.deadT>=70)fadeA=Math.min(1,(p.deadT-70)/25);
    if(p.deadT>=96)respawnPlayer();
    return;
  }
  const L=held('left'),R=held('right'),D=held('down'),J=held('jump');
  const ice=THEMES[stageIdx].ice===true;
  if(p.inv>0)p.inv--;
  if(p.hurt>0)p.hurt--;
  if(p.grace>0)p.grace--;
  let ix=0;
  if(p.hurt<=0)ix=(R?1:0)-(L?1:0);
  if(ix!==0){
    p.vx+=ix*(p.onGround?(ice?0.08:0.42):0.24);
    if(p.vx>1.75)p.vx=1.75;
    if(p.vx<-1.75)p.vx=-1.75;
    if(p.atk<=0)p.dir=ix;
  }else if(p.hurt<=0){
    const fr=p.onGround?(ice?0.03:0.4):0.05;
    if(p.vx>fr)p.vx-=fr;else if(p.vx<-fr)p.vx+=fr;else p.vx=0;
  }else{
    p.vx*=0.96;
  }
  if(press.jump)p.jb=10;else if(p.jb>0)p.jb--;
  if(p.onGround)p.coy=8;else if(p.coy>0)p.coy--;
  if(p.jb>0&&p.coy>0&&p.hurt<=0){
    p.vy=-5.7;p.jb=0;p.coy=0;p.onGround=false;
    sfx('jump');hap(8);
  }
  if(p.hurt<=0){
    p.ab=press.attack?9:Math.max(0,(p.ab|0)-1);
    if(p.ab>0){
      if(!p.onGround&&D){startPogo();p.ab=0;}
      else if(p.atk<=0&&!p.pogo){startSwing();p.ab=0;}
    }
    if(press.pogo&&!p.onGround)startPogo();
  }
  if(press.swap)swapRelic();
  if(press.relic&&p.hurt<=0)useRelic();
  if(p.atk>0)p.atk--;
  let g=0.3;
  if(p.vy<0&&!J&&!p.bounce)g=0.7;
  else if(J&&!p.pogo&&p.vy>-0.8&&p.vy<0.8)g=0.18;
  if(p.vy>=0)p.bounce=false;
  p.vy+=g;
  const mf=p.pogo?7:6;
  if(p.vy>mf)p.vy=mf;
  if(p.dashT>0){
    p.dashT--;
    p.vx=p.dir*4.8;p.vy=0;
    burst(p.x+5,p.y+7,1,'SI',0.3,0);
    if(p.dashT===0)p.vx=p.dir*1.4;
  }
  pogoStep();
  moveBody(p,p.vx,0);
  if(p.cx!==0)p.vx=0;
  moveBody(p,0,p.vy);
  if(p.cy===1){
    if(p.vy>3)burst(p.x+5,p.y+p.h,6,'LW',1,0);
    p.onGround=true;p.vy=0;p.pogo=false;p.combo=0;
    checkCrumble();
  }else{
    p.onGround=false;
    if(p.cy===-1)p.vy=0;
  }
  swingStep();
  if(p.onGround&&p.hurt<=0){
    const rb=Math.floor((p.y+p.h)/16);
    const c0=Math.floor(p.x/16),c1=Math.floor((p.x+p.w-0.01)/16);
    if(solidAt(c0,rb)&&solidAt(c1,rb)&&solidAt(c0-1,rb)&&solidAt(c1+1,rb)&&grid[rb][c0]!=='c'&&grid[rb][c1]!=='c'){
      if(++p.safeT>8){p.safeX=p.x;p.safeY=p.y;}
    }else p.safeT=0;
  }else p.safeT=0;
  if(p.inv<=0&&p.grace<=0){
    if(spikeIn(p)){
      hurtPlayer(p.x+p.w/2+(p.vx>=0?-1:1));
      if(!p.dead)p.vy=-4;
    }
  }
  if(p.y>LH*16+24)fellInPit();
}
function updateProjs(){
  const p=player;
  let n=0;
  for(let i=0;i<projs.length;i++){
    const q=projs[i];
    if(!q.alive)continue;
    q.t++;q.vy+=q.g;q.x+=q.vx;q.y+=q.vy;
    if(q.kind==='slide'){
      q.life--;
      if(q.life<=0||solidAt(Math.floor((q.x+(q.vx>0?q.w:0))/16),Math.floor((q.y+q.h/2)/16)))q.alive=false;
    }else if(q.y>LH*16+20||q.x<-20||q.x>LW*16+20){
      q.alive=false;
    }else if(solidAt(Math.floor((q.x+q.w/2)/16),Math.floor((q.y+q.h/2)/16))){
      q.alive=false;
      burst(q.x+q.w/2,q.y+q.h/2,5,q.kind==='fire'?'YR':q.kind==='ice'?'IW':q.kind==='rock'?'OB':'EG',1.5);
    }
    if(q.alive&&!p.dead&&p.inv<=0&&p.grace<=0&&ov(p,q)){
      hurtPlayer(q.x+q.w/2);
      if(q.kind!=='slide')q.alive=false;
    }
    if(q.alive)projs[n++]=q;
  }
  projs.length=n;
}
function updateHazards(){
  const p=player;
  let n=0;
  for(let i=0;i<hazards.length;i++){
    const h=hazards[i];
    if(h.warn>0)h.warn--;
    else{
      h.life--;
      if(!p.dead&&p.inv<=0&&p.grace<=0&&ov(p,h))hurtPlayer(h.x+h.w/2);
    }
    if(h.life>0)hazards[n++]=h;
  }
  hazards.length=n;
}
function useRelic(){
  const id=curRelic();
  if(!id)return;
  const p=player;
  if(mana<RCOST[id]){sfx('ping');return;}
  if(id==='disc'){
    for(let i=0;i<fproj.length;i++)if(fproj[i].kind==='disc'&&fproj[i].alive)return;
    fproj.push({kind:'disc',x:p.x+p.w/2-6,y:p.y+1,w:12,h:12,vx:p.dir*3.4,vy:0,alive:true,t:0,phase:0,pass:1,bossPass:0,cx:0,cy:0});
  }else if(id==='flare'){
    fproj.push({kind:'flare',x:p.x+p.w/2-4+p.dir*6,y:p.y+3,w:8,h:8,vx:p.dir*2.8,vy:-1.2,alive:true,t:0,bn:0,cx:0,cy:0});
  }else{
    if(p.dashT>0)return;
    p.dashT=9;p.grace=16;p.pogo=false;p.atk=0;
  }
  mana-=RCOST[id];
  sfx(id==='dash'?'jump':'swing');
}
function updateFproj(){
  const p=player;
  let n=0;
  for(let i=0;i<fproj.length;i++){
    const q=fproj[i];
    if(!q.alive)continue;
    q.t++;
    if(q.kind==='flare'){
      q.vy+=0.12;
      moveBody(q,q.vx,0);
      if(q.cx!==0)q.alive=false;
      else{
        moveBody(q,0,q.vy);
        if(q.cy===1){q.vy=-3;if(++q.bn>2)q.alive=false;}
        else if(q.cy===-1)q.vy=0;
      }
      if(q.t>140)q.alive=false;
      if(q.t%3===0)burst(q.x+4,q.y+4,1,'RY',0.4,0);
    }else if(q.phase===0){
      q.x+=q.vx;
      if(q.t>=24){q.phase=1;q.pass=2;}
    }else{
      const dx=p.x+p.w/2-(q.x+q.w/2),dy=p.y+7-(q.y+q.h/2);
      const l=Math.sqrt(dx*dx+dy*dy)||1;
      q.x+=dx/l*3.8;q.y+=dy/l*3.8;
      if(l<8)q.alive=false;
    }
    if(q.alive){
      for(let j=0;j<enemies.length;j++){
        const e=enemies[j];
        if(!e.alive||!ov(q,e))continue;
        if(q.kind==='flare'){hitEnemy(e,'flare');q.alive=false;break;}
        if(e.dsc!==q.pass){e.dsc=q.pass;hitEnemy(e,'disc');}
      }
    }
    if(q.alive&&boss&&boss.alive&&boss.state!=='sleep'&&ov(q,boss)){
      if(q.kind==='flare'){hurtBoss(boss);q.alive=false;}
      else if(q.bossPass!==q.pass){q.bossPass=q.pass;hurtBoss(boss);}
    }
    if(q.alive){
      for(let j=0;j<chests.length;j++)if(!chests[j].open&&ov(q,chests[j]))openChest(chests[j]);
      for(let j=0;j<projs.length;j++){
        const pr=projs[j];
        if(pr.alive&&ov(q,pr)){pr.alive=false;burst(pr.x+pr.w/2,pr.y+pr.h/2,5,'WL',1.4,0.05);}
      }
      breakDirtIn(q);
    }
    if(q.alive)fproj[n++]=q;
  }
  fproj.length=n;
}
function trigCrumble(c,r){
  for(let i=0;i<crumbles.length;i++)if(crumbles[i].c===c&&crumbles[i].r===r)return;
  crumbles.push({c:c,r:r,t:28,st:0});
}
function checkCrumble(){
  const p=player;
  const rb=Math.floor((p.y+p.h)/16);
  if(rb>=LH)return;
  const c0=Math.floor(p.x/16),c1=Math.floor((p.x+p.w-0.01)/16);
  for(let c=c0;c<=c1;c++)if(grid[rb][c]==='c')trigCrumble(c,rb);
}
function updateCrumbles(){
  let n=0;
  for(let i=0;i<crumbles.length;i++){
    const q=crumbles[i];
    q.t--;
    if(q.st===0){
      if(q.t%4===0)burst(q.c*16+8,q.r*16+14,1,'LD',0.6,0.1);
      if(q.t<=0){grid[q.r][q.c]='.';q.st=1;q.t=220;}
    }else if(q.t<=0){
      if(!tileBlocked(q.c,q.r)){
        grid[q.r][q.c]='c';
        continue;
      }
      q.t=20;
    }
    crumbles[n++]=q;
  }
  crumbles.length=n;
}
function updatePillars(){
  const p=player;
  if(stageIdx!==2||fight||bossDone||p.x<240)return;
  if(--pillarT<=0){
    pillarT=170;
    hazards.push({x:p.x+p.dir*46-5,y:0,w:14,h:LH*16,warn:60,life:26});
  }
}
function updateGems(){
  const p=player;
  for(let i=0;i<gems.length;i++){
    const g=gems[i];
    if(!g.alive||g.hide)continue;
    if(!g.fixed){
      g.vy+=0.2;
      moveBody(g,g.vx,0);
      if(g.cx!==0)g.vx=-g.vx*0.5;
      moveBody(g,0,g.vy);
      if(g.cy===1){
        g.vy=-g.vy*0.4;
        if(Math.abs(g.vy)<0.6)g.vy=0;
        g.vx*=0.7;
      }
      if(g.y>LH*16+30){g.alive=false;continue;}
    }
    if(owned.magnet&&!p.dead){
      const mx=p.x+p.w/2-(g.x+4),my=p.y+7-(g.y+4);
      const md=Math.sqrt(mx*mx+my*my);
      if(md<46&&md>1){g.x+=mx/md*1.8;g.y+=my/md*1.8;if(!g.fixed)g.vy=0;}
    }
    if(!p.dead&&p.x<g.x+g.w+2&&p.x+p.w>g.x-2&&p.y<g.y+g.h+2&&p.y+p.h>g.y-2){
      g.alive=false;
      if(g.v>0){gold+=g.v;gemStreak++;gemT=45;coinSfx();hap(6);addPop(g.x+2,g.y-4,gemStreak>=4?'+'+g.v+' x'+gemStreak:'+'+g.v,gemStreak>=4?'Y':'W');}
      else if(g.v===0){mana=Math.min(manaMax(),mana+2);sfx('cp');}
      else{p.hp=Math.min(p.maxhp,p.hp+1);sfx('cp');}
      if(g.id!==null)got.add(g.id);
      burst(g.x+4,g.y+4,4,'WY',1.2,0.02);
    }
  }
  let n=0;
  for(let i=0;i<gems.length;i++)if(gems[i].alive)gems[n++]=gems[i];
  gems.length=n;
}
function updateCps(){
  const p=player;
  for(let i=0;i<cps.length;i++){
    const c=cps[i];
    if(c.idx>cpIdx&&ov(p,c)){
      cpIdx=c.idx;
      gotCp=new Set(got);
      cpGold=gold;
      p.hp=p.maxhp;
      mana=manaMax();
      sfx('cp');
      burst(c.x+8,c.y+6,14,'YRW',2,0.05);
      noteT=100;noteTxt='체크포인트';
    }
  }
}
function pickSpot(b){
  const ar=lv.arena;
  const gy=ar.top*16;
  let s=(Math.random()*3)|0;
  if(s===b.spot)s=(s+1)%3;
  b.spot=s;
  if(s===0){b.x=ar.a0*16+22;b.y=gy-b.h-40;}
  else if(s===1){b.x=(ar.a0+ar.a1)*8-b.w/2;b.y=gy-b.h-82;}
  else{b.x=ar.a1*16-22-b.w;b.y=gy-b.h-40;}
}
function dropRocks(n){
  const ar=lv.arena;
  for(let i=0;i<n;i++){
    const x=i===0?player.x:ar.a0*16+16+Math.random()*(ar.a1-ar.a0-2)*16-10;
    const q=shoot('rock',x,cam.y-18-i*14,0,0,0.18,10,10);
    q.life=0;
  }
}
function updMole(b){
  const p=player;
  const ph=b.hp<=b.maxhp/2?1:0;
  const pcx=p.x+p.w/2,bcx=b.x+b.w/2;
  b.st--;
  if(b.state==='walk'){
    b.dir=pcx<bcx?-1:1;
    b.vx=b.dir*(0.6+0.25*ph);
    if(b.st<=0){
      if(Math.random()<0.5){b.state='prep';b.st=22;b.vx=0;}
      else{b.state='roar';b.st=60;b.vx=0;}
    }
  }else if(b.state==='prep'){
    b.vx=0;
    b.dir=pcx<bcx?-1:1;
    if(b.st<=0){
      b.vy=-6.4;
      b.vx=clamp((pcx-bcx)/38,-2.4,2.4);
      b.state='air';b.st=999;
      sfx('jump');
    }
  }else if(b.state==='roar'){
    b.vx=0;
    if(b.st===30){dropRocks(3+ph*2);sfx('boom');shake=6;}
    if(b.st<=0){b.state='walk';b.st=80-ph*30;}
  }
  b.vy+=0.3;if(b.vy>6.5)b.vy=6.5;
  moveBody(b,b.vx,0);
  if(b.cx!==0&&b.state==='air')b.vx=0;
  moveBody(b,0,b.vy);
  if(b.cy!==0)b.vy=0;
  if(b.state==='air'&&b.cy===1){
    b.state='walk';b.st=70-ph*30;
    shake=8;sfx('boom');
    burst(b.x+b.w/2,b.y+b.h,12,'TOB',2.2,0.1);
    if(ph)dropRocks(2);
  }
}
function updOwl(b){
  const p=player;
  const ar=lv.arena,gy=ar.top*16;
  const ph=b.hp<=b.maxhp/2?1:0;
  const minX=ar.a0*16+6,maxX=ar.a1*16-6-b.w;
  b.st--;
  b.flap++;
  b.dir=(p.x+p.w/2)<(b.x+b.w/2)?-1:1;
  if(b.state==='hover'){
    const cx=(ar.a0+ar.a1)*8-b.w/2;
    const tx=cx+Math.sin(b.t*0.025)*70;
    b.x+=(tx-b.x)*0.03;
    b.y+=(62+Math.sin(b.t*0.07)*8-b.y)*0.05;
    if(b.st<=0){
      if(Math.random()<0.5){b.state='shoot';b.st=70;}
      else{b.state='tele';b.st=36;}
    }
  }else if(b.state==='shoot'){
    if(b.st===52||b.st===38||b.st===24){
      const bx=b.x+b.w/2,by=b.y+b.h-4;
      let dx=p.x+p.w/2-bx,dy=p.y+p.h/2-by;
      const l=Math.sqrt(dx*dx+dy*dy)||1;
      const sp=1.8+ph*0.4;
      shoot('ice',bx-3,by,dx/l*sp,dy/l*sp,0,6,10);
      sfx('hit');
    }
    if(b.st<=0){b.state='tele';b.st=36;}
  }else if(b.state==='tele'){
    b.x+=((p.x-6)-b.x)*0.06;
    if(b.st<=0){b.state='dive';b.vy=3.8+ph*0.6;b.st=0;sfx('swing');}
  }else if(b.state==='dive'){
    b.y+=b.vy;
    if(b.y>=gy-b.h){
      b.y=gy-b.h;
      b.state='ground';b.st=55-ph*12;
      shake=8;sfx('boom');
      burst(b.x+b.w/2,gy-2,14,'IWS',2.2,0.1);
      const s1=shoot('slide',b.x+b.w/2-4,gy-8,-1.8,0,0,8,8);s1.life=90;
      const s2=shoot('slide',b.x+b.w/2-4,gy-8,1.8,0,0,8,8);s2.life=90;
    }
  }else if(b.state==='ground'){
    if(b.st<=0)b.state='rise';
  }else if(b.state==='rise'){
    b.y-=2.2;
    if(b.y<=62){b.state='hover';b.st=130-ph*35;}
  }
  b.x=clamp(b.x,minX,maxX);
}
function updLord(b){
  const p=player;
  const ar=lv.arena,gy=ar.top*16;
  const ph=b.hp<=b.maxhp/2?1:0;
  b.st--;
  b.dir=(p.x+p.w/2)<(b.x+b.w/2)?-1:1;
  b.y+=Math.sin(b.t*0.08)*0.3;
  if(b.state==='appear'){
    b.alpha=1-Math.max(0,b.st)/24;
    if(b.st<=0){
      b.alpha=1;
      b.nextAtk++;
      if(b.nextAtk%3===0){b.state='cast2';b.st=100-ph*20;}
      else{b.state='cast1';b.st=70-ph*10;}
    }
  }else if(b.state==='cast1'){
    if(b.st===(50-ph*8)){
      const bx=b.x+b.w/2,by=b.y+8;
      const n=ph?5:3;
      const base=Math.atan2(p.y+p.h/2-by,p.x+p.w/2-bx);
      for(let i=0;i<n;i++){
        const a=base+(i-(n-1)/2)*0.28;
        shoot('fire',bx-4,by-4,Math.cos(a)*1.7,Math.sin(a)*1.7,0,8,8);
      }
      sfx('hit');
    }
    if(b.st<=0){b.state='fade';b.st=20;}
  }else if(b.state==='cast2'){
    if(b.st===(80-ph*14)){
      const n=ph?4:3;
      for(let i=0;i<n;i++){
        const x=i===0?p.x+p.w/2-7:ar.a0*16+20+Math.random()*(ar.a1-ar.a0-3)*16;
        hazards.push({x:x,y:gy-120,w:14,h:120,warn:50,life:40});
      }
    }
    if(b.st<=0){b.state='fade';b.st=20;}
  }else if(b.state==='fade'){
    b.alpha=Math.max(0,b.st/20);
    if(b.st<=0){b.state='gone';b.st=34-ph*10;b.alpha=0;}
  }else if(b.state==='gone'){
    if(b.st<=0){pickSpot(b);b.state='appear';b.st=24;}
  }
}
function stepGame(){
  const p=player;
  playFrames++;
  if(freeze>0){freeze--;updateCamera(false);return;}
  updatePlayer();
  if(!p.dead){
    if(!fight&&boss&&boss.alive&&p.x>(lv.arena.a0+3)*16)startFight();
    updateEnemies();
    updateBoss();
    updateProjs();
    updateHazards();
    updateGems();
    updateCps();
    updateFproj();
    updateSprings();
    updateCrumbles();
    updatePillars();
  }
  updateParts();
  updatePops();
  updateBag();
  updateHints();
  if(gemT>0)gemT--;else gemStreak=0;
  if(rewT>0)rewT--;
  if(!player.dead){
    if(!gift1&&player.x>110){gift1=true;gold+=20;rewTxt='오늘의 보너스 +20';rewT=110;sfx('clear');hap(30);burst(player.x+5,player.y,18,'WYR',2.4,0.08);}
    if(!gift2&&player.x>420){gift2=true;gold+=25;rewTxt='잘 버티고 있습니다 +25';rewT=110;sfx('clear');hap(30);burst(player.x+5,player.y,18,'WYR',2.4,0.08);}
    if(msI<MS.length&&gold-msBase>=MS[msI]){const r=REW[msI];gold+=r[1];rewTxt=r[0]+' +'+r[1];rewT=110;msI++;sfx('clear');hap(40);burst(player.x+5,player.y,24,'WYR',3,0.1);shake=4;}
  }
  if(bossSayT>0)bossSayT--;
  if(!player.dead&&player.onGround&&Math.abs(player.vx)<0.1)idleT++;else idleT=0;
  if(idleT===420){addPop(player.x+4,player.y-10,'거의 다 묻었다','W');idleT=0;}
  if(hintT>0)hintT--;
  if(shake>0)shake--;
  if(bannerT>0)bannerT--;
  if(noteT>0)noteT--;
  if(fadeA>0&&!p.dead)fadeA=Math.max(0,fadeA-0.05);
  if(clearT>0){
    clearT--;
    if(clearT===0){
      state='clear';clearWait=0;
      const q=cs();
      q.unlocked=Math.max(q.unlocked,Math.min(2,stageIdx+1));
      const dd=deaths-stageDeaths0;
      stageGrade=dd===0?3:dd<=2?2:1;
      q.medals[stageIdx]=Math.max(q.medals[stageIdx],stageGrade);
      if(stageIdx===2)q.cleared=true;
      commitSlot();
      stopSong();
      sfx('clear');
    }
  }
  updateCamera(false);
}
function update(){
  frame++;
  if(state==='title'){
    titleT++;
  }else if(state==='paused'){
    if(press.pause&&menuName==='pause')resumeGame();
  }else if(state==='clear'){
    clearWait++;
    if(clearWait>45&&(press.start||press.jump||press.attack)){
      if(stageIdx<2){state='shop';shopCur=0;clearWait=0;showMenu('shop');}
      else nextStage();
    }
  }else if(state==='shop'){
    clearWait++;
  }else if(state==='ending'){
    clearWait++;
    if(clearWait>60&&(press.start||press.jump||press.attack)){stopSong();enterTitle();}
  }else if(state==='play'){
    if(press.pause)pauseGame();
    else stepGame();
  }
  clearPress();
}
function R(col,x,y,w,h){
  ctx.fillStyle=flashOn?'#fcfcfc':PCOL[col];
  ctx.fillRect(x,y,w,h);
}
function band(img,scroll,y,w,h,al){
  let x=-(Math.round(scroll)%w);
  if(x>0)x-=w;
  let c=BAKEB.get(img);
  if(!c){
    if(!img.complete||!img.naturalWidth)return;
    c=mkBake(img,0,0,img.naturalWidth,img.naturalHeight,w,h);
    if(al<1){
      const g=c.getContext('2d');
      g.globalCompositeOperation='destination-in';
      g.fillStyle='rgba(0,0,0,'+al+')';
      g.fillRect(0,0,c.width,c.height);
    }
    BAKEB.set(img,c);
  }
  for(;x<VW;x+=w)ctx.drawImage(c,x,y,w,h);
}
function bld(i){return (i*2654435761>>>0);}
function loop(t){
  let dt=Math.min(100,t-last);
  if(dt>14&&dt<19)dt=16.667;
  last=t;
  acc+=dt;
  let n=0;
  while(acc>=16.667&&n<5){update();acc-=16.667;n++;}
  if(n===5)acc=0;
  if(n)draw();
  requestAnimationFrame(loop);
}
function head(t){panelEl.appendChild(mk('div','ph',t));}
function list(){const l=mk('div','pl');panelEl.appendChild(l);return l;}
function applyUi(){
  const S=save.settings,b=document.body;
  b.classList.toggle('stick',S.stick===1);
  b.style.setProperty('--ts',[0.85,1,1.2][S.tscale]||1);
  if(S.touch===1)b.classList.add('touch');
  else if(!(('ontouchstart' in window)||navigator.maxTouchPoints>0||(window.matchMedia&&window.matchMedia('(pointer:coarse)').matches)))b.classList.remove('touch');
}
function jsMove(e){
  const r=jsEl.getBoundingClientRect();
  const m=r.width/2;
  let dx=e.clientX-(r.left+m),dy=e.clientY-(r.top+m);
  const l=Math.hypot(dx,dy);
  if(l>m){dx=dx/l*m;dy=dy/l*m;}
  jkEl.style.transform='translate('+dx+'px,'+dy+'px)';
  touchHeld.left=dx<-m*0.3;
  touchHeld.right=dx>m*0.3;
  touchHeld.down=dy>m*0.55;
}
function jsEnd(e){
  if(e.pointerId!==jsId)return;
  jsId=-1;
  touchHeld.left=false;touchHeld.right=false;touchHeld.down=false;
  jkEl.style.transform='';
}
function newSlot(){return {unlocked:0,gold:50,owned:{heart:0,mana:0,flare:0,disc:0,dash:0,magnet:0},deaths:0,time:0,best:0,medals:[0,0,0],cleared:false};}
function persist(){
  try{localStorage.setItem('diggoquest2',JSON.stringify(save));}catch(e){}
}
function commitSlot(){
  const q=cs();
  q.gold=gold;q.deaths=deaths;q.time=playFrames;
  for(const k in q.owned)q.owned[k]=owned[k]|0;
  q.best=Math.max(q.best,gold);
  persist();
}
function loadStage(idx,respawn){
  const th=THEMES[idx];
  const bld=makeBuilder();
  STAGES[idx](bld);
  grid=bld.g;
  LW=bld.x;
  lv={ents:bld.ents,arena:bld.arenaInfo};
  enemies=[];gems=[];projs=[];cps=[];hazards=[];fproj=[];springs=[];chests=[];crumbles=[];pillarT=120;freeze=0;
  for(let i=0;i<PN;i++)PART[i].on=false;
  for(let i=0;i<lv.ents.length;i++)spawnEnt(lv.ents[i]);
  boss=makeBoss(lv.arena);
  fight=false;bossDone=false;clearT=0;
  let px=2*16+3,py=11*16-14;
  if(respawn&&cpIdx>=0&&cps[cpIdx]){
    const c=cps[cpIdx];
    px=c.c*16+3;py=(c.r+1)*16-14;
  }
  player=newPlayer(px,py);
  updateCamera(true);
}
function burst(x,y,n,cols,sp,g){
  for(let i=0;i<n;i++){
    const q=freePart();
    if(!q)return;
    const a=Math.random()*6.283,s=Math.random()*sp;
    q.on=true;q.x=x;q.y=y;
    q.vx=Math.cos(a)*s;q.vy=Math.sin(a)*s-sp*0.4;
    q.life=18+((Math.random()*22)|0);
    q.col=cols[(Math.random()*cols.length)|0];
    q.sz=1+((Math.random()*2)|0);
    q.g=g===undefined?0.12:g;
  }
}
function hurtPlayer(srcX){
  const p=player;
  if(p.inv>0||p.dead||p.grace>0)return;
  p.hp--;
  p.inv=100;p.hurt=14;p.pogo=false;p.atk=0;
  p.vx=((p.x+p.w/2)<srcX?-1:1)*2.2;
  p.vy=-3.2;
  shake=6;
  if(save.settings.vib&&navigator.vibrate)navigator.vibrate(40);
  sfx('hurt');
  if(p.hp<=0)killPlayer();
}
function killPlayer(){
  const p=player;
  if(p.y>LH*16-16){bagPos.x=p.safeX;bagPos.y=p.safeY+p.h-10;}
  else{bagPos.x=p.x;bagPos.y=p.y+p.h-10;}
  p.dead=true;p.deadT=0;p.vy=-4.5;p.vx=0;p.pogo=false;
  deaths++;
  deathMsg=DEATH_MSG[(deaths*7+frame)%DEATH_MSG.length];
  sfx('die');hap(70);
  stopSong();
}
function shoot(kind,x,y,vx,vy,g,w,h){
  const q={kind:kind,x:x,y:y,vx:vx,vy:vy,g:g,w:w,h:h,alive:true,t:0,life:0};
  projs.push(q);
  return q;
}
