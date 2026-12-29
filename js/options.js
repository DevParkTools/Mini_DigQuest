const setOf=save.settings;
const setRange=(label,k)=>({tab:'sound',type:'range',label,min:0,max:10,step:1,format:v=>v*10+'%',get:()=>setOf[k],set:v=>{setOf[k]=v}});
const setSwitch=(tab,label,k,hint)=>({tab,type:'toggle',label,hint,get:()=>!!setOf[k],set:v=>{setOf[k]=v?1:0}});
const setChoice=(tab,label,k,options,hint)=>({tab,type:'choice',label,options,hint,get:()=>setOf[k],set:v=>{setOf[k]=v}});
DPQuality.onChange(resize);
DPSettings.setup({
theme:{bg:'#f1ecff',text:'#2a1a5e',accent:'#ff4fa3',accentText:'#ffffff',line:'#2a1a5e',off:'#b6abd6'},
onChange(){applyVol();persist();applyUi()},
rows:[
setRange('배경음','bgm'),
setRange('효과음','sfx'),
DPFX.row,
setSwitch('screen','화면 흔들림','shake'),
setChoice('control','조이스틱과 버튼','touch',[[0,'자동'],[1,'항상 표시']]),
setChoice('control','이동 방식','stick',[[0,'방향 버튼'],[1,'조이스틱']]),
setChoice('control','버튼 크기','tscale',[[0,'작게'],[1,'보통'],[2,'크게']]),
setSwitch('control','진동','vib'),
setChoice('game','난이도','diff',[[0,'쉬움'],[1,'보통'],[2,'어려움']],'쉬움은 체력이 2칸 늘고 어려움은 1칸 줍니다')
]
});
