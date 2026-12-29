'use strict';
function spawnEnt(e){
  const t=e.t;
  if(t==='gem'||t==='gemin'){
    const id=e.c+','+e.r;
    if(got.has(id))return;
    gems.push({x:e.c*16+4,y:e.r*16+4,w:8,h:8,vx:0,vy:0,v:e.v,fixed:true,alive:true,id:id,hide:t==='gemin',tc:e.c,tr:e.r,cx:0,cy:0});
  }else if(t==='hopper'){
    enemies.push({t:t,x:e.c*16+2,y:(e.r+1)*16-8,w:12,h:8,vx:0,vy:0,dir:-1,alive:true,cx:0,cy:0,sw:-1,age:0,cd:40,state:0});
  }else if(t==='spring'){
    springs.push({x:e.c*16,y:(e.r+1)*16-8,w:16,h:8,t:0});
  }else if(t==='chest'){
    const id='k'+e.c+','+e.r;
    if(!got.has(id))chests.push({x:e.c*16+1,y:(e.r+1)*16-12,w:14,h:12,open:false,v:e.v,id:id});
  }else if(t==='cp'){
    cps.push({idx:cps.length,x:e.c*16,y:e.r*16-8,w:16,h:24,c:e.c,r:e.r});
  }else if(t==='slime'){
    enemies.push({t:t,x:e.c*16+2,y:(e.r+1)*16-8,w:12,h:8,vx:0,vy:0,dir:-1,alive:true,cx:0,cy:0,sw:-1,age:0,cd:0,state:0});
  }else if(t==='beetle'){
    enemies.push({t:t,x:e.c*16+1,y:(e.r+1)*16-8,w:14,h:8,vx:0,vy:0,dir:-1,alive:true,cx:0,cy:0,sw:-1,age:0,cd:0,state:0});
  }else if(t==='spitter'){
    enemies.push({t:t,x:e.c*16+2,y:(e.r+1)*16-12,w:12,h:12,vx:0,vy:0,dir:-1,alive:true,cx:0,cy:0,sw:-1,age:0,cd:60,state:0});
  }else if(t==='bat'){
    enemies.push({t:t,x:e.c*16+2,y:e.r*16+4,w:12,h:8,vx:0,vy:0,dir:-1,alive:true,cx:0,cy:0,sw:-1,age:0,cd:0,state:0});
  }
}
function makeBoss(ar){
  const d=BD[ar.kind];
  const b={kind:ar.kind,name:d.name,x:(ar.a1-6)*16-d.w/2,y:ar.top*16-d.h,w:d.w,h:d.h,vx:0,vy:0,hp:d.hp,maxhp:d.hp,inv:0,state:'sleep',st:0,t:0,dir:-1,alive:true,sw:-1,alpha:1,cx:0,cy:0,onGround:false,flap:0,spot:1,nextAtk:0,flash:false};
  if(ar.kind==='owl')b.y=ar.top*16-b.h-70;
  if(ar.kind==='lord'){b.y=ar.top*16-b.h-58;b.alpha=0;}
  return b;
}
function respawnPlayer(){
  got=new Set(gotCp);
  const lost=Math.floor(cpGold*0.25);
  gold=cpGold-lost;cpGold=gold;
  bag=lost>0?{x:bagPos.x,y:bagPos.y,v:lost,stage:stageIdx,t:0}:null;
  mana=manaMax();
  loadStage(stageIdx,true);
  fadeA=1;
  bannerT=0;
  playSong(stageIdx);
}
function hitEnemy(e,how){
  if(e.t==='beetle'&&how==='swing'){
    sfx('ping');
    burst(e.x+e.w/2,e.y+2,4,'LW',1.2,0);
    player.vx=-player.dir*1.4;
    return false;
  }
  e.alive=false;
  freeze=2;
  burst(e.x+e.w/2,e.y+e.h/2,10,'WLY',2,0.1);
  sfx('hit');hap(14);
  if(!firstKill){firstKill=true;gold+=15;addPop(e.x+4,e.y-14,'첫 처치 +15','Y');}
  if(Math.random()<0.7)dropGem(e.x+e.w/2,e.y+e.h/2,1,true);
  return true;
}
function hurtBoss(b){
  if(!b.alive||b.state==='intro'||b.state==='dying'||b.state==='sleep'||b.inv>0)return false;
  if(b.kind==='lord'&&b.alpha<0.5)return false;
  b.hp--;
  freeze=5;
  b.inv=34;
  sfx('bhit');
  shake=5;
  burst(b.x+b.w/2,b.y+b.h/2,12,'WYR',2.2,0.1);
  if(b.hp<=0){
    b.state='dying';b.st=100;
    bossSay=BOSS_DIE[b.kind]||'';bossSayT=120;freeze=14;
    for(let i=0;i<projs.length;i++)projs[i].alive=false;
    hazards.length=0;
    stopSong();
    sfx('boom');
  }
  return true;
}
function updateEnemies(){
  const p=player;
  for(let i=0;i<enemies.length;i++){
    const e=enemies[i];
    if(!e.alive)continue;
    if(e.x<cam.x-160||e.x>cam.x+VW+160)continue;
    e.age++;
    if(e.t==='slime'||e.t==='beetle'){
      const sp=e.t==='slime'?0.45:0.5;
      e.vy+=0.3;if(e.vy>6)e.vy=6;
      moveBody(e,e.dir*sp,0);
      if(e.cx!==0)e.dir=-e.dir;
      moveBody(e,0,e.vy);
      if(e.cy!==0)e.vy=0;
      if(e.cy===1){
        const ahead=Math.floor((e.x+(e.dir>0?e.w+2:-2))/16);
        const below=Math.floor((e.y+e.h+2)/16);
        if(!solidAt(ahead,below))e.dir=-e.dir;
      }
    }else if(e.t==='hopper'){
      e.vy+=0.3;if(e.vy>6)e.vy=6;
      moveBody(e,e.vx,0);
      if(e.cx!==0)e.vx=0;
      moveBody(e,0,e.vy);
      if(e.cy===1){
        e.vy=0;e.vx=0;
        if(--e.cd<=0){e.vy=-4.8;e.dir=p.x<e.x?-1:1;e.vx=e.dir*1.15;e.cd=45+((Math.random()*30)|0);}
      }else if(e.cy===-1)e.vy=0;
    }else if(e.t==='bat'){
      if(e.state===0){
        if(Math.abs(p.x-e.x)<84&&Math.abs(p.y-e.y)<100){e.state=1;if(((e.x>>3)+frame)%3===0)addPop(e.x+4,e.y-8,TAUNT[(e.x>>4)%TAUNT.length],'R');}
      }else{
        const dx=p.x+p.w/2-(e.x+e.w/2);
        e.vx+=dx>0?0.03:-0.03;
        if(e.vx>0.9)e.vx=0.9;
        if(e.vx<-0.9)e.vx=-0.9;
        e.dir=e.vx>=0?1:-1;
        e.x+=e.vx;
        e.y+=(p.y+2-e.y)*0.015+Math.sin(e.age*0.15)*0.7;
      }
    }else if(e.t==='spitter'){
      e.dir=(p.x+p.w/2)<(e.x+e.w/2)?-1:1;
      if(Math.abs(p.x-e.x)<150&&Math.abs(p.y-e.y)<48){
        if(--e.cd<=0){
          const q=shoot('seed',e.dir>0?e.x+e.w:e.x-5,e.y+3,e.dir*1.3,0,0,5,5);
          q.life=0;
          e.cd=110;
        }
      }
    }
    if(ov(p,e)&&p.inv<=0&&p.grace<=0&&!p.dead)hurtPlayer(e.x+e.w/2);
  }
}
function updateBoss(){
  const b=boss;
  if(!b||!b.alive)return;
  b.t++;
  if(b.inv>0)b.inv--;
  if(b.state==='sleep')return;
  if(b.state==='intro'){
    b.st--;
    if(b.kind==='lord')b.alpha=1-Math.max(0,b.st)/100;
    if(b.st<=0)startBossAI(b);
    return;
  }
  if(b.state==='dying'){
    b.st--;
    if(b.st%5===0)burst(b.x+Math.random()*b.w,b.y+Math.random()*b.h,8,'WYRO',2.4,0.05);
    if(b.st%12===0)sfx('hit');
    if(b.st<=0){
      b.alive=false;
      burst(b.x+b.w/2,b.y+b.h/2,40,'WYRO',4,0.08);
      shake=14;sfx('boom');
      for(let i=0;i<22;i++){
        const roll=Math.random();
        gems.push({x:b.x+b.w/2-4,y:b.y+b.h/2-4,w:8,h:8,vx:(Math.random()-0.5)*4,vy:-3-Math.random()*3,v:roll<0.6?1:5,fixed:false,alive:true,id:null,hide:false,tc:0,tr:0,cx:0,cy:0});
      }
      closeGate(true);
      bossDone=true;
      clearT=230;
    }
    return;
  }
  if(b.kind==='mole')updMole(b);
  else if(b.kind==='owl')updOwl(b);
  else updLord(b);
  const p=player;
  if(b.alpha>0.5&&!p.dead&&p.inv<=0&&p.grace<=0&&ov(p,b))hurtPlayer(b.x+b.w/2);
}
