'use strict';
function txtP(s,x,y,col,sc,al){
  sc=sc||1;
  s=String(s).toUpperCase();
  const w=s.length*4*sc-sc;
  if(al==='c')x-=Math.floor(w/2);else if(al==='r')x-=w;
  ctx.fillStyle=PCOL[col];
  for(let i=0;i<s.length;i++){
    const g=FONT[s[i]];
    if(!g)continue;
    for(let k=0;k<15;k++){
      if(g[k]==='1')ctx.fillRect(x+i*4*sc+(k%3)*sc,y+Math.floor(k/3)*sc,sc,sc);
    }
  }
}
function txtPS(s,x,y,col,sc,al){
  txtP(s,x+sc,y+sc,'K',sc,al);
  txtP(s,x,y,col,sc,al);
}
function txt(s,x,y,col,sc,al){
  sc=sc||1;
  s=String(s);
  let px=5*sc+4;
  ctx.font=px+'px '+KFONT;
  const maxW=VW-6;
  const w=ctx.measureText(s).width;
  if(w>maxW){px=Math.max(6,px*maxW/w);ctx.font=px+'px '+KFONT;}
  ctx.textBaseline='top';
  ctx.textAlign=al==='c'?'center':al==='r'?'right':'left';
  ctx.lineJoin='round';
  ctx.lineWidth=Math.max(1.6,px*0.24);
  ctx.strokeStyle='#000';
  ctx.strokeText(s,x,y);
  ctx.fillStyle=PCOL[col];
  ctx.fillText(s,x,y);
}
function txtS(s,x,y,col,sc,al){
  txt(s,x,y,col,sc,al);
}
function txtL(s,x,y,col,px){
  ctx.font=px+'px '+LFONT;
  ctx.textBaseline='top';
  ctx.textAlign='center';
  ctx.lineJoin='round';
  ctx.strokeStyle='#000';
  ctx.lineWidth=Math.max(3,px*0.2);
  ctx.strokeText(s,x,y+px*0.08);
  ctx.fillStyle=PCOL['K'];
  ctx.fillText(s,x,y+px*0.08);
  ctx.lineWidth=Math.max(3,px*0.2);
  ctx.strokeText(s,x,y);
  ctx.fillStyle=PCOL[col];
  ctx.fillText(s,x,y);
}
function resize(){
  const W=window.innerWidth,H=window.innerHeight;
  const por=H>W;
  let nw,nh,s;
  if(por){
    s=W/160;
    const ctrl=Math.max(200,Math.round(H*0.3));
    nw=160;nh=clamp(Math.floor((H-ctrl)/s),180,240);
  }else{
    nw=clamp(Math.ceil(180*W/H),320,480);
    nh=180;
    if(180*W/H<320)nh=clamp(Math.ceil(320*H/W),180,240);
    s=Math.max(W/nw,H/nh);
  }
  const nk=Math.max(2,Math.min(6,Math.round(s*DPQuality.ratio)));
  if(nw!==VW||nh!==VH||por!==portrait||cv.width!==nw*nk){
    portrait=por;VW=nw;VH=nh;K=nk;
    cv.width=VW*K;cv.height=VH*K;
    document.body.classList.toggle('portrait',portrait);
    SKY.fill(null);BAKE.clear();BAKEW.clear();BAKEB.clear();
  }
  ctx.imageSmoothingEnabled=false;
  const w=Math.round(VW*s),h=Math.round(VH*s);
  cv.style.width=w+'px';
  cv.style.height=h+'px';
  cv.style.left=Math.round((W-w)/2)+'px';
  cv.style.top=portrait?'0px':Math.round((H-h)/2)+'px';
}
function drawBag(cx,cy){
  if(!bag)return;
  const x=Math.round(bag.x-cx),y=Math.round(bag.y-cy)-((bag.t>>4)&1);
  if(x<-12||x>VW+12)return;
  spr(F.bag,x,y);
}
function drawTiles(cx,cy){
  const t=stageIdx;
  const c0=Math.max(0,Math.floor(cx/16)),c1=Math.min(LW-1,Math.floor((cx+VW)/16));
  const r0=Math.max(0,Math.floor(cy/16)),r1=Math.min(LH-1,Math.floor((cy+VH)/16));
  for(let r=r0;r<=r1;r++){
    for(let c=c0;c<=c1;c++){
      const ch=grid[r][c];
      if(ch==='.')continue;
      const x=c*16-cx,y=r*16-cy;
      if(ch==='#'){
        const up=r>0?grid[r-1][c]:'#';
        const v=(c*7+r*3)&3;
        spr((up==='#'||up==='%')?BODYF[t][v]:TOPF[t][v],x,y);
      }else if(ch==='%')spr(DIRTF[t],x,y);
      else if(ch==='^')spr(F.spike,x,y);
      else if(ch==='c')spr(F.crumble,x,y);
    }
  }
}
function updateCamera(snap){
  const p=player;
  let tx,ty;
  const maxX=LW*16-VW,maxY=LH*16-VH;
  if(fight){
    const ar=lv.arena,aw=(ar.a1-ar.a0)*16;
    if(VW>=aw)tx=ar.a0*16-(VW-aw)/2;
    else tx=clamp(p.x+p.w/2-VW/2,ar.a0*16,ar.a1*16-VW);
    ty=maxY;
  }else{
    tx=p.x+p.w/2-VW/2+p.dir*20;
    ty=p.y+p.h/2-VH*0.55;
  }
  tx=clamp(tx,0,maxX);
  ty=clamp(ty,0,maxY);
  if(snap){cam.x=tx;cam.y=ty;}
  else{cam.x+=(tx-cam.x)*0.1;cam.y+=(ty-cam.y)*0.1;}
}
const LQC=[['#1c5cc0','#2f86e8','#6cc0ff','#e4f8ff'],['#1a3a78','#3a78c8','#8ad0ff','#f0fcff'],['#7a1408','#d8421a','#ff9a2a','#ffe98a']],LQF=[],daR=new DPFX.Ribbon(14),pkR=new DPFX.Ribbon(9);
function drawBg(th,cx,cy){
  const fxOn=DPFX.on;
  const t=stageIdx,base=176-cy;
  let sky=SKY[t];
  if(!sky||sky.fx!==fxOn){
    sky=SKY[t]=document.createElement('canvas');
    sky.width=VW*K;sky.height=VH*K;
    const x=sky.getContext('2d');
    x.scale(K,K);
    const g=x.createLinearGradient(0,0,0,VH);
    g.addColorStop(0,th.sky[0]);g.addColorStop(1,th.sky[1]);
    x.fillStyle=g;x.fillRect(0,0,VW,VH);
    sky.fx=fxOn;if(fxOn&&t===0)DPFX.sky(x,VW,VH,.62);
    const v=x.createRadialGradient(VW/2,VH/2,VH*0.45,VW/2,VH/2,Math.max(VW,VH)*0.75);
    v.addColorStop(0,'rgba(0,0,0,0)');
    v.addColorStop(1,'rgba(0,0,0,0.38)');
    x.fillStyle=v;x.fillRect(0,0,VW,VH);
  }
  ctx.drawImage(sky,0,0,VW,VH);
  if(t===0){
    if(fxOn){for(let i=0;i<5;i++){const w=78+(i*29)%50,p=VW+w*2;ctx.drawImage(DPFX.cloud(i%3),(((i*113-cx*0.12+frame*0.06*(1+i%2))%p)+p)%p-w,2+(i*23)%44,w,w*0.42);}DPFX.flare(ctx,VW*0.8,20,58,VW*0.45,VH*0.6,0.75);}
    else for(let i=0;i<5;i++){
      const x=(((i*110-cx*0.12)%550)+550)%550-70;
      const sc=0.6+(i%3)*0.2,f=F.cloud;
      blit(f,x,8+(i*23)%40,f[6]*sc,f[7]*sc);
    }
    band(ART.bg_far0,cx*0.2,base-116,480,120,0.85);
    band(ART.bg_near0,cx*0.45,base-54,480,62);
    ctx.fillStyle='#2a9c34';
    ctx.fillRect(0,base+7,VW,Math.max(0,VH-base-7));
  }else if(t===1){
    band(ART.bg_far1,cx*0.3,base-112,480,120,0.75);
    band(ART.bg_top1,cx*0.5,0,480,40,0.9);
    ctx.fillStyle='#1d2668';
    ctx.fillRect(0,base+7,VW,Math.max(0,VH-base-7));
  }else{
    if(fxOn)for(let i=0;i<3;i++){const w=110+i*30,p=VW+w*2;ctx.globalAlpha=0.55;ctx.drawImage(DPFX.cloud(i,'#9a8cc8','#241a3c'),(((i*149-cx*0.1+frame*0.05)%p)+p)%p-w,6+i*18,w,w*0.42);ctx.globalAlpha=1;}
    spr(F.moon,230,14);
    DPFX.flare(ctx,238,22,40,VW*0.4,VH*0.6,0.45,'#d8dcff');
    band(ART.bg_far2,cx*0.35,base-114,480,120,0.92);
    ctx.fillStyle='#2e2040';
    ctx.fillRect(0,base+5,VW,Math.max(0,VH-base-5));
  }
}
function drawPit(th,cx,cy){
  if(!grid)return;
  const y0=(LH-1)*16-cy;
  const c0=Math.max(0,Math.floor(cx/16)),c1=Math.min(LW-1,c0+Math.ceil(VW/16)+1);
  const f=LIQF[stageIdx],lq=bake(f),baked=lq!==ART.a,lx=baked?0:f[0],ly=baked?0:f[1],hw=(baked?lq.width:f[2])/2,lh=baked?lq.height:f[3];
  for(let c=c0;c<=c1;c++){
    if(grid[LH-1][c]!=='.')continue;
    const x=c*16-cx;
    const w=Math.round(Math.sin((frame+c*8)*0.1)*1.5);
    ctx.drawImage(lq,lx+(c&1)*hw,ly,hw,lh,x,y0+2+w,16,16);
    if(DPFX.on){const q=LQF[stageIdx]||(LQF[stageIdx]=DPFX.flow(LQC[stageIdx],64,12));ctx.globalAlpha=0.8;ctx.drawImage(q[(frame>>3)%12],(c&3)*16,0,16,11,x,y0+7+w,16,11);ctx.globalAlpha=1;}
  }
}
function drawPick(ox,oy){
  const p=player,d=p.dir;
  const cxp=Math.round(p.x+p.w/2)-ox;
  if(p.pogo){
    sprRot(F.shovel,cxp,Math.round(p.y+p.h)-oy-5,Math.PI,5,16,1);
    return;
  }
  const hx=cxp+d*2,hy=Math.round(p.y+8)-oy;
  const t=16-p.atk;
  if(t<4)sprRot(F.shovel,hx,hy,-d*0.35,5,16,1);
  else if(t<=12)sprRot(F.shovel,hx-d*2,hy,d*1.5708,5,16,1);
  else sprRot(F.shovel,hx,hy,d*2.3,5,16,1);
}
function drawMole(b,ox,oy){spr(F.mole,ox,oy,b.dir<0);}
function drawOwl(b,ox,oy){
  const up=((b.flap>>3)&1)===0&&b.state!=='dive';
  spr(up?F.owl_up:F.owl_down,ox,oy);
}
function drawLord(b,ox,oy){
  ctx.globalAlpha=b.alpha;
  spr(LORDF[(b.t>>3)&1],ox,oy,b.dir<0);
  ctx.globalAlpha=1;
}
function drawEntities(th,cx,cy){
  for(let i=0;i<cps.length;i++){
    const c=cps[i];
    const x=c.x-cx,y=c.y-cy;
    if(x<-20||x>VW+20)continue;
    spr(c.idx<=cpIdx?CPON[(frame>>3)&1]:F.cp_off,x,y);
  }
  for(let i=0;i<springs.length;i++){
    const s=springs[i];
    const x=s.x-cx,y=s.y-cy;
    if(x<-20||x>VW+20)continue;
    spr(SPRF[s.t>0?1:0],x,y);
  }
  for(let i=0;i<chests.length;i++){
    const c=chests[i];
    const x=c.x-cx,y=c.y-cy;
    if(x<-20||x>VW+20)continue;
    spr(CHF[c.open?1:0],x,y);
  }
  for(let i=0;i<gems.length;i++){
    const g=gems[i];
    if(g.hide)continue;
    const x=g.x-cx,y=g.y-cy;
    if(x<-10||x>VW+10)continue;
    const bob=g.fixed?Math.round(Math.sin((frame+g.tc*9)*0.1)):0;
    spr(GEMS[g.v],Math.round(x),Math.round(y)+bob);
    if(((frame+(g.x|0))&31)<3)dot(x+2.5,y+bob+2,1,'#fff');
  }
  const mon=MONF[stageIdx];
  for(let i=0;i<enemies.length;i++){
    const e=enemies[i];
    if(!e.alive)continue;
    const x=Math.round(e.x-cx),y=Math.round(e.y-cy);
    if(x<-24||x>VW+24)continue;
    if(e.t==='bat'){
      spr(mon.bat[e.state===0?0:((e.age>>3)&1)],x-2,y-4);
      continue;
    }
    let f,ox=x-2;
    const flip=e.dir<=0;
    if(e.t==='slime')f=mon.slime[(e.age>>4)&1];
    else if(e.t==='beetle'){f=mon.beetle[(e.age>>3)&1];ox=x-1;}
    else if(e.t==='hopper')f=mon.hopper[e.cy===1?0:1];
    else f=mon.spitter[0];
    const oy=y+e.h-16;
    spr(f,ox,oy,flip);
    eyes(e.t,ox,oy,flip,e.state===0?0:Math.sign(player.x-e.x),(e.age>>5)&1);
  }
  if(boss&&boss.alive){
    flashOn=boss.inv>0&&((boss.inv>>1)&1)===1;
    const ox=Math.round(boss.x)-cx,oy=Math.round(boss.y)-cy;
    if(boss.kind==='mole')drawMole(boss,ox-2,oy);
    else if(boss.kind==='owl')drawOwl(boss,ox-1,oy);
    else drawLord(boss,ox,oy);
    flashOn=false;
  }
  for(let i=0;i<hazards.length;i++){
    const h=hazards[i];
    const x=h.x-cx,y=h.y-cy;
    if(h.warn>0){
      if((h.warn>>2)&1){
        ctx.globalAlpha=0.55;R('Y',x+6,y,2,h.h);ctx.globalAlpha=1;
        dot(x+7,y+h.h-2,3,'#fcb800');
      }
    }else{
      ctx.globalAlpha=0.4;R('R',x-2,y,h.w+4,h.h);
      ctx.globalAlpha=0.85;R('R',x+1,y,h.w-2,h.h);
      ctx.globalAlpha=1;R('Y',x+4,y,h.w-8,h.h);R('W',x+6,y,h.w-12,h.h);
      dot(x+h.w/2,y+h.h-1,h.w*0.55,'#fcb800');dot(x+h.w/2,y+h.h-1,h.w*0.28,'#fff');
    }
  }
  for(let i=0;i<projs.length;i++){
    const q=projs[i];
    const x=Math.round(q.x-cx),y=Math.round(q.y-cy);
    DPFX.streak(ctx,x+4,y+4,q.vx||0,q.vy||0,18,7,q.kind==='ice'?'#9fe8ff':'#ffb060',0.7);
    if(q.kind==='rock')spr(F.pr_rock,x,y);
    else if(q.kind==='ice')spr(F.pr_ice,x,y);
    else if(q.kind==='fire')spr(F.pr_fire,x,y,q.vx<0);
    else if(q.kind==='slide')spr(F.pr_slide,x,y);
    else spr(F.pr_spit,x,y);
  }
  for(let i=0;i<fproj.length;i++){
    const q=fproj[i];
    const x=Math.round(q.x-cx),y=Math.round(q.y-cy);
    DPFX.streak(ctx,x+5,y+5,q.vx||0,q.vy||0,24,9,q.kind==='flare'?'#ffb040':'#9fe8ff',0.8);
    if(q.kind==='flare')spr(F.pr_fire,x,y,q.vx<0);
    else sprRot(F.pr_disc,x+6,y+6,frame*0.35,6,6,1);
  }
  for(let i=0;i<POP.length;i++){
    const q=POP[i];
    if(q.on)txtS(q.s,Math.round(q.x-cx),Math.round(q.y-cy-(40-q.t)*0.4),q.col,1,'c');
  }
  const p=player;
  if(!(p.inv>0&&!p.dead&&((p.inv>>2)&1))){
    if(p.dashT>0||p.pogo)daR.push(p.x+p.w/2,p.y+p.h/2,50);else daR.fade();
    if(p.atk>0&&!p.pogo){const a=clamp((16-p.atk)/12,0,1)*2.6-0.35;pkR.push(p.x+p.w/2+p.dir*(2+Math.sin(a)*17),p.y+8-Math.cos(a)*17,60);}else pkR.fade();
    daR.draw(ctx,cx,cy,13,'#8ff0ff',0.55);pkR.draw(ctx,cx,cy,9,'#ffffff',0.7);
    let key='idle';
    if(p.dead)key='jump';
    else if(p.pogo)key='pogo';
    else if(!p.onGround)key='jump';
    else if(Math.abs(p.vx)>0.3)key=((frame>>3)&1)?'run1':'run2';
    const ox=Math.round(p.x)-cx,oy=Math.round(p.y)-cy;
    spr(HERO[key],ox-3,oy+p.h-16,p.dir<=0);
    if(!p.dead&&(p.atk>0||p.pogo))drawPick(cx,cy);
  }
  for(let i=0;i<PN;i++){
    const q=PART[i];
    if(!q.on)continue;
    dot(q.x-cx,q.y-cy,q.sz*0.75,PCOL[q.col]);
  }
}
function drawScene(){
  const th=THEMES[stageIdx];
  let sx=0,sy=0;
  if(shake>0&&save.settings.shake){sx=((Math.random()*5)|0)-2;sy=((Math.random()*5)|0)-2;}
  const cx=Math.round(cam.x)+sx,cy=Math.round(cam.y)+sy;
  drawBg(th,cx,cy);
  drawPit(th,cx,cy);
  drawTiles(cx,cy);
  drawEntities(th,cx,cy);
  drawBag(cx,cy);
  if(save.settings.shake&&player)DPFX.rise(shake,6,14,(player.x-cx)/VW,(player.y-cy)/VH);
  DPFX.radial(ctx,cv);
  drawHud();
}
function draw(){
  ctx.setTransform(K,0,0,K,0,0);
  ctx.imageSmoothingEnabled=true;
  ctx.imageSmoothingQuality='low';
  ctx.globalAlpha=1;
  if(state==='title'){
    drawTitle();
    return;
  }
  if(state==='shop'){
    R('N',0,0,VW,VH);
    ctx.globalAlpha=0.55;R('K',0,0,VW,VH);ctx.globalAlpha=1;
    return;
  }
  drawScene();
  if(fadeA>0){
    ctx.globalAlpha=fadeA;
    R('K',0,0,VW,VH);
    ctx.globalAlpha=1;
  }
  if(state==='paused'){
    ctx.globalAlpha=0.6;R('K',0,0,VW,VH);ctx.globalAlpha=1;
  }else if(state==='clear'){
    ctx.globalAlpha=0.75;R('K',0,0,VW,VH);ctx.globalAlpha=1;
    txtS(['사본 하나를 묻었습니다','조회수가 멈췄습니다','다음 사본이 있는 곳으로 갑니다'][stageIdx%3],VW/2,Math.floor(VH*0.25),'Y',portrait?2:3,'c');
    txtS('골드 '+gold,VW/2,Math.floor(VH*0.25)+30,'W',2,'c');
    txtS('★ '+GR[stageGrade]+'    ☠ '+(deaths-stageDeaths0)+'    ⏱ '+fmtTime(playFrames-stageT0),VW/2,Math.floor(VH*0.25)+50,'L',1,'c');
    if((clearWait>>5)&1)txtS(document.body.classList.contains('touch')?'화면을 터치해 계속':'엔터 키로 계속',VW/2,Math.floor(VH*0.6),'W',1,'c');
  }else if(state==='ending'){
    R('K',0,0,VW,VH);
    for(let i=0;i<30;i++){
      const x=(i*53+frame*0.3)%VW,y=(i*37+frame*0.6)%VH;
      R(i%3?'Y':'W',Math.round(x),Math.round(y),2,2);
    }
    const y0=Math.floor(VH*0.1);
    txtS('영상을 묻었습니다!',VW/2,y0,'Y',portrait?3:4,'c');
    txtS('다음 주 워크숍에 장기자랑이 또 있습니다',VW/2,y0+32,'W',1,'c');
    txtS('총 골드 '+gold,VW/2,y0+44,'W',2,'c');
    const sec=Math.floor(playFrames/60);
    txtS('시간 '+Math.floor(sec/60)+':'+(sec%60<10?'0':'')+(sec%60),VW/2,y0+62,'L',1,'c');
    txtS('사망 '+deaths+'회 · 삽질 '+swingN+'회',VW/2,y0+74,'L',1,'c');
    txtS(deaths<=1?'영상 완전 삭제':deaths<=4?'화질 144p로 저하':deaths<=9?'비공개 전환':'일부 공개',VW/2,y0+86,'Y',2,'c');
    spr(HERO.idle,Math.floor(VW/2)-8,Math.floor(VH*0.74));
    if((clearWait>>5)&1)txtS(document.body.classList.contains('touch')?'화면을 터치해 처음으로':'엔터 키로 처음으로',VW/2,Math.floor(VH*0.89),'L',1,'c');
  }
}
