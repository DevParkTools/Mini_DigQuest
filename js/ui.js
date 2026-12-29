'use strict';
function enterTitle(){
  state='title';titleT=0;
  showMenu('title');
}
function openChest(c){
  c.open=true;
  got.add(c.id);
  sfx('coin');
  burst(c.x+7,c.y+4,12,'YWO',2,0.1);
  const n=Math.round(c.v/5);
  for(let i=0;i<n;i++){
    gems.push({x:c.x+3,y:c.y,w:8,h:8,vx:(Math.random()-0.5)*3,vy:-3-Math.random()*2,v:5,fixed:false,alive:true,id:null,hide:false,tc:0,tr:0,cx:0,cy:0});
  }
}
function closeGate(open){
  const ar=lv.arena;
  for(let r=0;r<ar.top;r++){
    grid[r][ar.a0]=open?'.':'#';
  }
}
function drawHud(){
  const p=player;
  ctx.globalAlpha=0.45;R('K',1,1,Math.max(p.maxhp*9+6,58),38);ctx.globalAlpha=1;
  R('Y',1,1,Math.max(p.maxhp*9+6,58),1);
  for(let i=0;i<p.maxhp;i++)spr(i<p.hp?F.heartf:F.hearte,4+i*9+((p.hp===1&&i===0&&((frame>>4)&1))?1:0),4);
  spr(F.g1,4,14);
  txtS(String(gold),15,11,'W',2,'l');
  const mw=36,mf=Math.round(mw*mana/manaMax());
  R('K',3,27,mw+2,6);R('D',4,28,mw,4);
  R('S',4,28,mf,4);R('W',4,28,mf,1);
  const rl=curRelic();
  if(rl){
    const rx=mw+10;
    R('K',rx-1,25,11,11);
    if(rl==='flare')spr(F.pr_fire,rx,26);
    else if(rl==='disc')sprRot(F.pr_disc,rx+4.5,30.5,0,6,6,0.75);
    else sprRot(F.pr_dash,rx+4.5,30.5,0,6,4,0.75);
  }
  const th=THEMES[stageIdx];
  if(boss&&fight&&boss.alive&&boss.state!=='sleep'){
    const w=Math.min(110,VW-40),x=Math.floor((VW-w)/2),y=VH-12;
    txtS(boss.name,VW/2,y-12,'W',1,'c');
    R('K',x-1,y-1,w+2,7);
    R('D',x,y,w,5);
    R('R',x,y,Math.max(0,Math.round(w*boss.hp/boss.maxhp)),5);
    R('W',x,y,w,1);
  }
  if(boss&&fight&&boss.state==='intro'&&((boss.st>>3)&1))txtS(boss.name,VW/2,Math.floor(VH*0.3),'R',portrait?2:3,'c');
  const ak=stageIdx===1?'W':stageIdx===2?'Y':'E';
  for(let i=0;i<12;i++){
    const ax=(i*79+frame*(stageIdx===2?0.2:0.4)+Math.sin(frame*0.02+i)*8)%VW;
    const ay=stageIdx===2?VH-((i*53+frame*(0.5+i%3*0.2))%VH):(i*47+frame*(0.3+i%3*0.3))%VH;
    ctx.globalAlpha=0.6;dot(ax,ay,1.2,PCOL[ak]);ctx.globalAlpha=1;
  }
  if(rewT>0){
    const pl=Math.min(1,rewT/12),w2=Math.min(VW-8,170),x2=Math.floor((VW-w2)/2),y2=Math.max(Math.floor(VH*0.2),hintT>0?61:0);
    ctx.globalAlpha=0.7*pl;R('K',x2,y2,w2,18);ctx.globalAlpha=pl;R('Y',x2,y2,w2,1);R('Y',x2,y2+17,w2,1);
    txtS(rewTxt,VW/2,y2+3,((frame>>2)&1)?'Y':'W',1,'c');ctx.globalAlpha=1;
  }
  if(bossSayT>0){
    const bx=boss?Math.round(boss.x-cam.x+boss.w/2):VW/2;
    txtS('“'+bossSay+'”',Math.max(40,Math.min(VW-40,bx)),Math.floor(VH*0.2),'W',1,'c');
  }
  if(player.dead&&player.deadT>14)txtS(deathMsg,VW/2,Math.floor(VH*0.4),'R',portrait?2:3,'c');
  if(noteT>0)txtS(noteTxt,VW/2,26,'Y',1,'c');
  if(hintT>0){
    const a=hintT<30?hintT/30:1;
    ctx.globalAlpha=0.75*a;R('K',0,42,VW,16);ctx.globalAlpha=a;
    txt(hintTxt,VW/2,43,'W',1,'c');
    ctx.globalAlpha=1;
  }
  if(bannerT>0&&bannerT<=160){
    const a=bannerT<30?bannerT/30:1;
    const by=Math.max(62,Math.floor(VH*0.28));
    ctx.globalAlpha=a;
    R('K',0,by,VW,40);
    txtS('스테이지 '+(stageIdx+1),VW/2,by+4,'Y',2,'c');
    txtS(th.name,VW/2,by+24,'W',1,'c');
    ctx.globalAlpha=1;
  }
}
function drawTitle(){
  const gy=VH-30;
  if(!skyG||skyH!==VH){
    skyG=ctx.createLinearGradient(0,0,0,gy);
    skyG.addColorStop(0,'#1a1046');skyG.addColorStop(0.45,'#7a2a78');skyG.addColorStop(0.75,'#ff6a4a');skyG.addColorStop(1,'#ffd36a');
    skyH=VH;
  }
  ctx.fillStyle=skyG;ctx.fillRect(0,0,VW,gy+2);
  for(let i=0;i<26;i++){
    const sx=(bld(i)%VW),sy=(bld(i+99)%Math.max(10,Math.floor(gy*0.5)));
    if(((titleT>>4)+i)%5)R('W',sx,sy,1,1);
  }
  const sunX=Math.floor(VW*0.72),sunY=Math.floor(gy*0.8),sr=Math.floor(VH*0.2);
  ctx.globalAlpha=0.25;ctx.fillStyle='#ffe9a0';ctx.beginPath();ctx.arc(sunX,sunY,sr*1.5,0,6.283);ctx.fill();
  ctx.globalAlpha=0.5;ctx.beginPath();ctx.arc(sunX,sunY,sr*1.2,0,6.283);ctx.fill();
  ctx.globalAlpha=1;ctx.fillStyle='#fff3c0';ctx.beginPath();ctx.arc(sunX,sunY,sr,0,6.283);ctx.fill();
  band(ART.title_far,titleT*0.2,gy-96,480,100);
  band(ART.title_near,titleT*0.5,gy-77,480,80);
  const sc=Math.floor(titleT*1.6);
  for(let x=-(sc%16),n=Math.floor(sc/16);x<VW;x+=16,n++){
    spr(TOPF[0][n&3],x,gy);
    for(let y=gy+16;y<VH;y+=16)spr(BODYF[0][(n+y)&3],x,y);
  }
  const hx=Math.floor(VW*0.14),bob=((titleT>>3)&1)?1:0;
  const hf=((titleT>>3)&1)?HERO.run1:HERO.run2;
  ctx.drawImage(ART.a,hf[0],hf[1],hf[2],hf[3],hx-8,gy-28-bob,33,33);
  const slx=hx-40+Math.round(Math.sin(titleT*0.05)*4);
  spr(MONF[0].slime[(titleT>>4)&1],slx,gy-14);
  eyes('slime',slx,gy-14,false,1,0);
  if(titleT%90<8)addTitleDust(hx,gy);
  ctx.globalAlpha=0.45;R('K',0,0,VW,Math.floor(VH*0.02));ctx.globalAlpha=1;
  const pD=portrait?34:Math.min(40,Math.max(22,Math.floor(VH*0.19))),pQ=portrait?28:Math.min(32,Math.max(18,Math.floor(VH*0.15)));
  const yL=Math.floor(VH*(portrait?0.13:0.06));
  const bn=Math.abs(Math.sin(titleT*0.07))*3;
  const yq=yL+Math.round(pD*1.05);
  const bw=Math.min(VW-8,portrait?150:220),bh2=Math.round(pD*1.05+pQ*1.1)+12,bx=Math.floor((VW-bw)/2);
  ctx.globalAlpha=0.35;R('K',bx,yL-6,bw,bh2);ctx.globalAlpha=1;
  R('Y',bx,yL-6,bw,1);R('Y',bx,yL-6+bh2-1,bw,1);
  txtL('장기자랑 영상',VW/2,yL-bn,'Y',pD);
  txtL('묻으러 간다',VW/2,yq+bn*0.5,'W',pQ);
  const ang=Math.sin(titleT*0.06)*0.4;
  ctx.save();ctx.translate(bx+10,yL+pD*0.5);ctx.rotate(-0.6+ang);
  ctx.drawImage(ART.a,F.shovel[0],F.shovel[1],F.shovel[2],F.shovel[3],-8.5,-14,17,28.6);
  ctx.restore();
  const yS=yL-6+bh2+5;
  if(titleT%240===0)tagI=(tagI+1)%TAGS.length;
  const tw=Math.min(VW-12,portrait?140:200);
  ctx.globalAlpha=0.55;R('K',Math.floor((VW-tw)/2),yS-2,tw,13);ctx.globalAlpha=1;
  txtS(TAGS[tagI],VW/2,yS,'Y',1,'c');
  for(let i=0;i<16;i++){
    const cx2=(i*61+titleT*(0.4+i%3*0.3))%VW,cy2=(i*43+titleT*(0.8+i%4*0.4))%gy;
    dot(cx2,cy2,1.2,PCOL['YWRBL'[i%5]]);
  }
  txtS('Ver 1.0',VW-4,VH-10,'L',1,'r');
}
function addTitleDust(x,y){}
function hideMenu(){
  menuName='';
  menuEl.style.display='none';
  document.body.classList.remove('menuopen');
  for(const k in touchHeld)touchHeld[k]=false;
}
function showMenu(name,arg){
  menuName=name;
  panelEl.textContent='';
  menuEl.className=name==='title'?'title':'';
  MENUS[name](arg);
  menuEl.style.display='flex';
  document.body.classList.add('menuopen');
  if(!document.body.classList.contains('touch')){
    const all=panelEl.querySelectorAll('.mb:not(.dis)');
    const f=all[Math.min(focusHint,all.length-1)]||all[0];
    if(f&&f.focus)f.focus();
  }
  focusHint=0;
}
function openSettings(back){
  menuBack=back;
  showMenu('settings');
}
