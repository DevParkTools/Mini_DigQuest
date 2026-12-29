'use strict';
function stage1(b){
  b.flat(16,(s,t)=>{b.gems(s+7,t-2,4);});
  b.flat(12,(s,t)=>{b.dirt(s+3,t-2,1,2);b.gem(s+3,t-4);b.gems(s+9,t-3,2);b.ent('slime',s+8,t-1);});
  b.gap(3,(s,t)=>{b.gem(s+1,t-3);});
  b.flat(12,(s,t)=>{b.spike(s+4,t-1,2);b.gems(s+4,t-3,2);b.ent('beetle',s+9,t-1);});
  b.up(2).flat(10,(s,t)=>{b.ent('bat',s+5,t-5);b.gems(s+3,t-2,5);});
  b.gap(3,(s,t)=>{b.gem(s+1,t-3);});
  b.flat(8,(s,t)=>{b.ent('cp',s+2,t-1);b.ent('slime',s+6,t-1);});
  b.down(2).flat(14,(s,t)=>{b.gems(s+3,t-2,3);b.ent('slime',s+7,t-1);b.ent('hopper',s+11,t-1);});
  b.flat(12,(s,t)=>{b.spring(s+2,t-1);b.gems(s+4,t-8,4);b.chest(s+10,t-1,30);});
  b.gap(11,(s,t)=>{b.plat(s+1,t-1,2);b.crumble(s+5,t-2,2);b.plat(s+9,t-1,2);b.gems(s+1,t-3,2);b.gems(s+5,t-4,2);b.gems(s+9,t-3,2);});
  b.flat(10,(s,t)=>{b.dirt(s+4,t-3,1,3);b.dirtGem(s+6,t-1,5);b.ent('beetle',s+8,t-1);b.chest(s+9,t-1,30);});
  b.up(1).flat(10,(s,t)=>{b.ent('spitter',s+7,t-1);b.gems(s+2,t-2,3);});
  b.gap(3,(s,t)=>{b.gem(s+1,t-3);});
  b.flat(6,(s,t)=>{b.ent('cp',s+1,t-1);});
  b.down(1).flat(14,(s,t)=>{b.ent('bat',s+4,t-5);b.ent('slime',s+8,t-1);b.ent('bat',s+11,t-5);b.gems(s+6,t-3,3);});
  b.flat(12,(s,t)=>{b.spike(s+3,t-1,2);b.spike(s+8,t-1,2);b.gems(s+3,t-3,2);b.gems(s+8,t-3,2);});
  b.flat(8,(s,t)=>{b.ent('cp',s+2,t-1);});
  b.arena('mole');
}
function stage2(b){
  b.flat(14,(s,t)=>{b.gems(s+6,t-2,4);});
  b.flat(10,(s,t)=>{b.ent('hopper',s+3,t-1);b.ent('bat',s+7,t-5);b.chest(s+8,t-1,30);});
  b.gap(3,(s,t)=>{b.gem(s+1,t-3);});
  b.flat(8,(s,t)=>{b.dirt(s+2,t-2,1,2);b.ent('spitter',s+6,t-1);b.gems(s+3,t-3,3);});
  b.up(2).flat(8,(s,t)=>{b.ent('beetle',s+4,t-1);b.gems(s+1,t-3,3);});
  b.gap(9,(s,t)=>{b.plat(s+2,t-1,2);b.crumble(s+6,t-2,2);b.gems(s+2,t-3,2);b.gems(s+6,t-4,2);});
  b.flat(10,(s,t)=>{b.ent('cp',s+2,t-1);b.spike(s+6,t-1,2);b.gems(s+6,t-3,2);});
  b.down(2).flat(10,(s,t)=>{b.ent('slime',s+3,t-1);b.ent('bat',s+7,t-5);b.gems(s+5,t-2,2);});
  b.gap(3,(s,t)=>{b.gem(s+1,t-3);});
  b.flat(6,(s,t)=>{b.dirt(s+3,t-3,1,3);b.gems(s+4,t-1,2);});
  b.gap(3,(s,t)=>{b.gem(s+1,t-3);});
  b.flat(12,(s,t)=>{b.ent('beetle',s+4,t-1);b.ent('spitter',s+10,t-1);b.gems(s+2,t-2,3);});
  b.up(2).flat(8,(s,t)=>{b.ent('bat',s+4,t-5);b.gems(s+2,t-2,4);});
  b.gap(3,(s,t)=>{b.gem(s+1,t-3);});
  b.flat(4,(s,t)=>{b.ent('cp',s+1,t-1);});
  b.gap(12,(s,t)=>{b.plat(s+2,t-1,2);b.crumble(s+6,t-2,2);b.plat(s+10,t-1,2);b.ent('bat',s+6,t-6);b.gems(s+2,t-3,2);b.gems(s+10,t-3,2);});
  b.flat(10,(s,t)=>{b.ent('slime',s+3,t-1);b.ent('beetle',s+7,t-1);b.spring(s+9,t-1);b.gems(s+11,t-8,3);});
  b.down(2).flat(12,(s,t)=>{b.spike(s+3,t-1,2);b.spike(s+8,t-1,2);b.gems(s+3,t-3,2);b.gems(s+8,t-3,2);b.dirtGem(s+6,t-1,20);});
  b.flat(8,(s,t)=>{b.ent('cp',s+2,t-1);});
  b.arena('owl');
}
function stage3(b){
  b.flat(12,(s,t)=>{b.gems(s+5,t-2,4);b.spring(s+3,t-1);b.gems(s+6,t-8,3);});
  b.flat(10,(s,t)=>{b.spike(s+3,t-1,2);b.gems(s+3,t-3,2);b.ent('slime',s+8,t-1);});
  b.gap(3,(s,t)=>{b.gem(s+1,t-3);});
  b.flat(8,(s,t)=>{b.ent('beetle',s+3,t-1);b.ent('spitter',s+6,t-1);});
  b.up(2).flat(8,(s,t)=>{b.ent('bat',s+4,t-5);b.gems(s+2,t-2,4);});
  b.gap(3,(s,t)=>{b.gem(s+1,t-3);});
  b.up(1).flat(6,(s,t)=>{b.ent('cp',s+1,t-1);b.dirt(s+4,t-2,1,2);b.gem(s+4,t-4);});
  b.gap(12,(s,t)=>{b.plat(s+2,t-1,2);b.crumble(s+6,t-2,3);b.plat(s+10,t-1,2);b.ent('bat',s+7,t-7);b.gem(s+7,t-4);b.gems(s+2,t-3,2);});
  b.flat(8,(s,t)=>{b.ent('hopper',s+2,t-1);b.ent('beetle',s+5,t-1);b.ent('spitter',s+7,t-1);b.chest(s+4,t-1,40);});
  b.down(3).flat(10,(s,t)=>{b.spike(s+3,t-1,2);b.spike(s+7,t-1,1);b.gems(s+3,t-3,2);b.gem(s+7,t-3);});
  b.gap(3,(s,t)=>{b.gem(s+1,t-3);});
  b.flat(8,(s,t)=>{b.dirt(s+3,t-3,1,3);b.dirtGem(s+5,t-1,20);b.ent('bat',s+6,t-5);});
  b.gap(3,(s,t)=>{b.gem(s+1,t-3);});
  b.flat(6,(s,t)=>{b.ent('cp',s+1,t-1);});
  b.flat(10,(s,t)=>{b.spike(s+2,t-1,1);b.ent('bat',s+4,t-5);b.ent('bat',s+6,t-6);b.ent('spitter',s+9,t-1);b.gems(s+4,t-2,3);});
  b.gap(2,(s,t)=>{b.gem(s+1,t-3);});
  b.up(2).flat(8,(s,t)=>{b.ent('beetle',s+3,t-1);b.ent('slime',s+6,t-1);b.gems(s+1,t-3,3);});
  b.down(2).flat(12,(s,t)=>{b.spike(s+3,t-1,2);b.spike(s+7,t-1,2);b.ent('spitter',s+11,t-1);b.gems(s+3,t-3,2);b.gems(s+7,t-3,2);});
  b.flat(8,(s,t)=>{b.ent('cp',s+2,t-1);});
  b.arena('lord');
}
function solidAt(c,r){
  if(c<0||c>=LW)return true;
  if(r<0||r>=LH)return false;
  const ch=grid[r][c];
  return ch==='#'||ch==='%'||ch==='c';
}
function nextStage(){
  hideMenu();
  if(stageIdx<2){stageIdx++;startStage();}
  else{state='ending';clearWait=0;commitSlot();stopSong();playSong(0);}
}
function tileBlocked(c,r){
  CR.x=c*16;CR.y=r*16;
  if(ov(player,CR))return true;
  for(let i=0;i<enemies.length;i++)if(enemies[i].alive&&ov(enemies[i],CR))return true;
  return !!(boss&&boss.alive&&ov(boss,CR));
}
