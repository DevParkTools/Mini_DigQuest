'use strict';
function noteFreq(n){
  const m=/^([A-G])(#?)(\d)$/.exec(n);
  const semi=NOTE_IDX[m[1]]+(m[2]?1:0)+(+m[3])*12;
  return 440*Math.pow(2,(semi-57)/12);
}
function audioUnlock(){
  if(A.ctx){
    if(A.ctx.state==='suspended')A.ctx.resume();
    return;
  }
  try{
    const AC=window.AudioContext||window.webkitAudioContext;
    A.ctx=new AC();
    A.master=A.ctx.createGain();
    A.master.gain.value=A.muted?0:0.3;
    A.master.connect(A.ctx.destination);
    A.musicBus=A.ctx.createGain();A.sfxBus=A.ctx.createGain();
    A.musicBus.connect(A.master);A.sfxBus.connect(A.master);
    applyVol();
    const len=A.ctx.sampleRate;
    const buf=A.ctx.createBuffer(1,len,A.ctx.sampleRate);
    const d=buf.getChannelData(0);
    for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
    A.noise=buf;
    setInterval(musicTick,30);
    if(pendingSong>=0)playSong(pendingSong);
  }catch(e){
    A.ctx=null;
  }
}
function tone(f,t,d,type,v){
  const o=A.ctx.createOscillator(),g=A.ctx.createGain();
  o.type=type;
  o.frequency.value=f;
  g.gain.setValueAtTime(0.0001,t);
  g.gain.linearRampToValueAtTime(v,t+0.006);
  g.gain.setValueAtTime(v,t+Math.max(0.01,d*0.6));
  g.gain.linearRampToValueAtTime(0.0001,t+d);
  o.connect(g);g.connect(A.dest||A.master);
  o.start(t);o.stop(t+d+0.02);
}
function playStep(s,i,t){
  const m=Math.pow(2,s.semi/12);
  const l=s.L[i];
  if(l)tone(l.f*m,t,s.dur*l.len*0.92,'square',0.14);
  const b=s.B[i];
  if(b)tone(b.f*m,t,s.dur*b.len*0.95,'triangle',0.32);
  const d=s.D[i%s.D.length];
  if(d==='k')kick(t);
  else if(d==='s')noiseAt(t,0.1,0.22,1500,'highpass');
  else if(d==='h')noiseAt(t,0.04,0.1,6000,'highpass');
}
function musicTick(){
  const s=A.song;
  if(!s||!A.ctx)return;
  A.dest=A.musicBus;
  const now=A.ctx.currentTime;
  if(A.next<now-0.4)A.next=now+0.05;
  while(A.next<now+0.2){
    playStep(s,A.step,A.next);
    A.step=(A.step+1)%s.L.length;
    A.next+=s.dur;
  }
}
function playSong(i){
  pendingSong=i;
  if(!A.ctx)return;
  A.song=SONGS[i];
  A.step=0;
  A.next=A.ctx.currentTime+0.08;
}
function applyVol(){
  if(!A.musicBus)return;
  A.musicBus.gain.value=save.settings.bgm/10;
  A.sfxBus.gain.value=save.settings.sfx/10;
}
function sfx(n){
  if(!A.ctx||A.muted)return;
  A.dest=A.sfxBus;
  const t=A.ctx.currentTime;
  switch(n){
    case 'jump':sweep(260,620,0.14,'square',0.14);break;
    case 'swing':sweep(520,200,0.07,'triangle',0.22);break;
    case 'hit':sweep(300,90,0.12,'square',0.16);noiseAt(t,0.08,0.15,2000,'highpass');break;
    case 'coin':sweep(988,988,0.06,'square',0.1);sweep(1319,1319,0.12,'square',0.1,0.06);break;
    case 'hurt':sweep(420,90,0.35,'sawtooth',0.18);break;
    case 'pogo':sweep(300,760,0.12,'square',0.15);break;
    case 'break':noiseAt(t,0.18,0.25,900,'lowpass');break;
    case 'cp':sweep(523,523,0.08,'square',0.12);sweep(659,659,0.08,'square',0.12,0.08);sweep(784,784,0.16,'square',0.12,0.16);break;
    case 'bhit':sweep(180,50,0.2,'square',0.2);noiseAt(t,0.12,0.2,1500,'highpass');break;
    case 'boom':noiseAt(t,0.5,0.35,400,'lowpass');sweep(120,30,0.5,'sine',0.35);break;
    case 'die':sweep(392,392,0.25,'sawtooth',0.18);sweep(370,370,0.25,'sawtooth',0.18,0.25);sweep(349,349,0.25,'sawtooth',0.18,0.5);sweep(330,200,0.6,'sawtooth',0.18,0.75);break;
    case 'clear':sweep(523,523,0.12,'square',0.14);sweep(659,659,0.12,'square',0.14,0.12);sweep(784,784,0.12,'square',0.14,0.24);sweep(1047,1047,0.4,'square',0.14,0.36);break;
    case 'ping':sweep(1800,1800,0.06,'square',0.1);break;
    case 'start':sweep(400,900,0.15,'square',0.14);break;
  }
}
function setMute(m){
  A.muted=m;
  if(A.master)A.master.gain.value=m?0:0.3;
  document.getElementById('bm').style.opacity=m?'0.4':'1';
}
function coinSfx(){if(!A.ctx||A.muted)return;A.dest=A.sfxBus;const f=988*Math.pow(1.0595,Math.min(gemStreak,12));sweep(f,f,0.06,'square',0.1);sweep(f*1.335,f*1.335,0.12,'square',0.1,0.06);}
