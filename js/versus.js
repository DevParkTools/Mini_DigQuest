let tapeGems=0,tapeFar=0,tapeBonus=0,tapeGold=0;
const baseTapeUpdate=update,baseTapePause=pauseGame,baseTapeStage=startStage;
startStage=()=>{
  baseTapeStage();
  if(Match.playing){tapeBonus+=tapeFar;tapeFar=0;tapeGold=gold;}
};
update=()=>{
  if(Match.frozen){clearPress();return;}
  baseTapeUpdate();
  if(!Match.playing)return;
  if(gold>tapeGold)tapeGems+=gold-tapeGold;
  tapeGold=gold;
  if(player)tapeFar=Math.max(tapeFar,Math.floor(player.x/16));
  if(state==='clear'){tapeBonus+=300;stageIdx=(stageIdx+1)%3;startStage();}
};
pauseGame=()=>{if(Match.playing)Match.askQuit();else baseTapePause();};
const MP=Match.setup({
  game:'Mini_DigQuest',title:'영상 먼저 묻기',desc:'같은 길을 120초 동안 달립니다. 보석을 많이 줍고 멀리 간 쪽이 이깁니다. 150점마다 상대에게 돌을 떨어뜨립니다.',
  rule:'score',time:120,aiScore:[180,360,620],aiStep:1,attackEvery:150,attackText:'상대가 돌을 떨어뜨렸습니다',
  theme:{accent:'#ff4fa3',accentInk:'#fff',bg:'#f1ecff',ink:'#2a1a5e',line:'#2a1a5e',font:'"Noto Sans KR",system-ui,sans-serif'},hudTop:58
},{
  prepare(m){
    save.slots[0]=newSlot();save.slots[0].unlocked=2;
    tapeGems=0;tapeFar=0;tapeBonus=0;
    startGame(0,m.seed%3);
    tapeBonus=0;tapeGold=gold;
  },
  score:()=>tapeGems+tapeFar+tapeBonus,
  attacked(n){
    if(!player||player.dead)return;
    for(let i=0;i<Math.min(n*3,9);i++){
      const q=shoot('rock',player.x+(i%3-1)*26,cam.y-18-i*14,0,0,.18,10,10);
      q.life=0;
    }
  }
});
