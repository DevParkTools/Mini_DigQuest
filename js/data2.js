'use strict';
const PALN='KWLDNSIGEBOYRTPM';
const PALC=['#000000','#fcfcfc','#bcbcbc','#6c6c6c','#0000bc','#3cbcfc','#a4e4fc','#007800','#58d854','#503000','#c84c0c','#fcb800','#d82800','#fca044','#6844fc','#f878f8'];
const PCOL={};
const LH=14;
const KFONT='"Do Hyeon","Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo","Nanum Gothic",sans-serif';
const FONT={A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'110101101101101',O:'010101101101010',P:'110101110100100',Q:'010101101111011',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',Y:'101101010010010',Z:'111001010100111','0':'111101101101111','1':'010110010010111','2':'110001010100111','3':'110001010001110','4':'101101111001001','5':'111100110001110','6':'011100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001110',':':'000010000010000','.':'000000000000010','!':'010010010000010','-':'000000111000000','/':'001001010100100','+':'000010111010000','?':'110001010000010','<':'001010100010001','>':'100010001010100'};
const LFONT='"Black Han Sans","Do Hyeon","Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo",Impact,sans-serif';
const ART={};
const EYES={slime:[8,11.6,2.5],hopper:[8,11.6,2.5],beetle:[12.6,11.8,1.6],spitter:[8,7,2.2]};
const SKY=[null,null,null];
const THEMES=[
  {name:'사내 연수원 언덕',bg:'S',pit:['S','I'],sky:['#3aa8f4','#c8f0ff']},
  {name:'영상 보관 동굴',bg:'N',ice:true,pit:['N','S'],sky:['#0c1040','#24307c']},
  {name:'단톡방 성',bg:'K',pit:['R','Y'],sky:['#14081e','#9a2a2a']}
];
const A={ctx:null,master:null,noise:null,song:null,step:0,next:0,dur:0.2,muted:false};
const NOTE_IDX={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const press={jump:false,attack:false,pogo:false,start:false,pause:false,relic:false,swap:false,left:false,right:false};
const kheld={left:0,right:0,down:0,jump:0,attack:0};
const touchHeld={left:false,right:false,down:false,jump:false,attack:false,pogo:false};
const KEYMAP={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowDown:'down',KeyS:'down',ArrowUp:'jump',KeyW:'jump',Space:'jump',KeyZ:'jump',KeyK:'jump',KeyX:'attack',KeyJ:'attack'};
const DEATH_MSG=['영상 조회수가 1 올랐습니다','인사팀이 영상을 저장했습니다','사내 게시판에 올라갔습니다','부장님이 단톡방에 공유했습니다','앙코르 요청이 들어왔습니다','화질이 4K로 개선되었습니다','자막이 추가되었습니다','썸네일이 가장 이상한 장면입니다','내년 신입 교육 자료로 선정되었습니다','삽만 돌아왔습니다'];
const TAUNT=['영상 잘 봤어','춤 또 보여 줘','앙코르!','센터 맞지?','저장했어','팬이에요'];
const COMBO_MSG=['필름 절단!','삭제 중','깊게 묻는다','증거 인멸','삽이 가볍다','한 삽 더'];
const BOSS_LINE={mole:'영상은 아직 재생 중입니다',owl:'원본은 연수원에 있습니다',lord:'어제 조회수 48회'};
const BOSS_DIE={mole:'원본은… 지웠다…',owl:'백업이… 하나 더…',lord:'클라우드는… 못 묻을 걸…'};
const TAGS=['신입 장기자랑, 3분 42초짜리 원본','춤은 혼자 췄고 반주는 없었다','조회수 48회, 전 직원 47명','묻을 곳은 단톡방 성 지하','삽은 총무팀에서 빌렸다','제목은 “열정 신입.mp4”'];
const REW=[['첫 골드. 삽 대여료입니다',3],['다섯 삽째',6],['땅이 부드럽습니다',10],['묻기 좋은 날씨입니다',15],['삽이 손에 익었습니다',20],['이달의 삽 후보',30]];
const MS=[8,20,40,70,110,160];
const DEFSET={bgm:7,sfx:8,shake:1,vib:1,stick:0,tscale:1,diff:1,touch:0};
const bagPos={x:0,y:0};
const GR=['-','B','A','S'];
const POP=[];
const RCOST={flare:2,disc:3,dash:2};
const SHOP=[
  {id:'heart',name:'❤ 청심환',cost:60,step:30,max:3,desc:'체력 +1'},
  {id:'mana',name:'💧 박카스 한 박스',cost:50,step:20,max:2,desc:'마나 +4'},
  {id:'flare',name:'🔥 부끄러움',cost:40,step:0,max:1,desc:'튕기는 화끈거림'},
  {id:'disc',name:'🌀 돌아온 USB',cost:60,step:0,max:1,desc:'던지면 다시 돌아온다'},
  {id:'dash',name:'⚡ 퇴장 스텝',cost:50,step:0,max:1,desc:'무대에서 내려오던 속도'},
  {id:'magnet',name:'🧲 앙코르 봉투',cost:40,step:0,max:1,desc:'주변 돈이 끌려온다'}
];
const BG={x:0,y:0,w:10,h:10};
const HB={x:0,y:0,w:0,h:0};
const PN=280;
const PART=[];
const BD={
  mole:{w:28,h:26,hp:8,name:'땅굴 파는 편집자'},
  owl:{w:24,h:24,hp:10,name:'밤샘 업로드 올빼미'},
  lord:{w:20,h:28,hp:14,name:'단톡방 마왕'}
};
const CR={x:0,y:0,w:16,h:16};
