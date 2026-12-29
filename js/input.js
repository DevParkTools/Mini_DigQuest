'use strict';
function clearPress(){press.jump=false;press.attack=false;press.pogo=false;press.start=false;press.pause=false;press.relic=false;press.swap=false;press.left=false;press.right=false;}
function bindBtn(el){
  const k=el.dataset.k;
  const on=e=>{
    e.preventDefault();
    audioUnlock();
    touchHeld[k]=true;
    if(k==='jump')press.jump=true;
    else if(k==='attack')press.attack=true;
    else if(k==='pogo')press.pogo=true;
    else if(k==='relic')press.relic=true;
    else if(k==='swap')press.swap=true;
    else if(k==='left')press.left=true;
    else if(k==='right')press.right=true;
    el.classList.add('on');
  };
  const off=e=>{
    e.preventDefault();
    touchHeld[k]=false;
    el.classList.remove('on');
    if(k==='left'||k==='right'){touchHeld.left=touchHeld.right=false;document.getElementById('bl').classList.remove('on');document.getElementById('br').classList.remove('on');}
  };
  el.addEventListener('pointerdown',on);
  el.addEventListener('pointerup',off);
  el.addEventListener('pointercancel',off);
  el.addEventListener('pointerleave',off);
  if(k==='left'||k==='right')el.addEventListener('pointermove',e=>{
    if(!touchHeld.left&&!touchHeld.right)return;
    const l=document.getElementById('bl'),r=document.getElementById('br'),q=l.getBoundingClientRect(),w=r.getBoundingClientRect(),v=e.clientX<(q.right+w.left)/2?'left':'right';
    if(touchHeld[v])return;
    touchHeld.left=v==='left';touchHeld.right=v==='right';press[v]=true;
    l.classList.toggle('on',v==='left');r.classList.toggle('on',v==='right');
  });
  el.addEventListener('contextmenu',e=>e.preventDefault());
}
function menuKey(e){
  const c=e.code;
  if(c==='Escape'||c==='KeyP'){
    e.preventDefault();
    if(menuName==='pause')resumeGame();
    else if(menuName==='settings'&&menuBack)menuBack();
    else if(menuName==='slots')showMenu('title');
    else if(menuName==='stages')showMenu('slots');
    return true;
  }
  const items=[...panelEl.querySelectorAll('.mb:not(.dis),input')];
  if(!items.length)return false;
  const ae=document.activeElement;
  const cur=items.indexOf(ae);
  const rng=!!ae&&ae.type==='range';
  if(rng&&(c==='ArrowLeft'||c==='ArrowRight'||c==='KeyA'||c==='KeyD')){
    e.preventDefault();
    ae.value=clamp((ae.value|0)+((c==='ArrowRight'||c==='KeyD')?1:-1),0,10);
    ae.dispatchEvent(new Event('input'));
    return true;
  }
  let d=0;
  if(c==='ArrowDown'||c==='KeyS'||c==='ArrowRight'||c==='KeyD')d=1;
  else if(c==='ArrowUp'||c==='KeyW'||c==='ArrowLeft'||c==='KeyA')d=-1;
  if(d){
    e.preventDefault();
    items[(cur+d+items.length)%items.length].focus();
    sfx('ping');
    return true;
  }
  if(c==='Enter'||c==='Space'||c==='KeyZ'||c==='KeyX'){
    e.preventDefault();
    if(cur>=0&&!rng)items[cur].click();
    else if(cur<0)items[0].focus();
    return true;
  }
  return false;
}
