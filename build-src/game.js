// ===== 저장, 설정 =====
const $=id=>document.getElementById(id);
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
// ===== 저장 데이터 버전 =====
// 기록은 이 기기(localStorage)에 남아서 새 버전이 나와도 그대로 이어져요.
// 새 버전이 어떤 기록과 맞지 않게 바뀌면, 그 부분의 숫자만 1 올려 주세요. 그 부분만 처음부터 시작해요.
//  rec: 우리 팀 기록 (점수 계산 방법이 바뀌면 올림)
//  opt: 고른 친구, 소리 (값의 뜻이 바뀌면 올림)
const DATA_VER={rec:1,opt:1};
const DATA_KEYS={rec:['kongCombo.recs'],opt:['kongCombo.pet','kongCombo.pet2','kongCombo.sound']};
const DATA_RESET=[];
(function migrate(){
 let had=false;try{had=Object.keys(localStorage).some(k=>k.startsWith('kongCombo.')&&k!=='kongCombo.dataVer')}catch(e){}
 let old=LS.get('kongCombo.dataVer',null);
 if(!old||typeof old!=='object')old=had?{rec:1,opt:1}:{};
 for(const part in DATA_VER){
  if(old[part]==null||old[part]===DATA_VER[part])continue;
  for(const k of DATA_KEYS[part])try{localStorage.removeItem(k)}catch(e){}
  DATA_RESET.push(part);
 }
 LS.set('kongCombo.dataVer',DATA_VER);
})();
// 콩콩펫런에서 지어 준 이름과 진화 모습 (같은 주소에서 열 때)
const GR_NAMES=LS.get('geckoRun.names',{})||{},GR_CTOP=LS.get('geckoRun.ctop',{})||{},GR_FORM=LS.get('geckoRun.form',{})||{};
const PETS=['crested','leopard','fattail','cat','dog','snake'];
const BASE_NAME={crested:'크레스티드 게코',leopard:'레오파드 게코',fattail:'펫테일 게코',cat:'고양이',dog:'강아지',snake:'꼬마 뱀'};
const nameOf=id=>{const v=GR_NAMES[id];return typeof v==='string'&&v.trim()?v.trim().slice(0,10):BASE_NAME[id]};
const formOf=id=>{const v=+GR_CTOP[id]||0,st=v>=3000?2:v>=1000?1:0,f=GR_FORM[id];return typeof f==='number'&&f>=0&&f<=st?f:st};
const okPet=p=>PETS.includes(p)?p:'crested';
let MYPET=okPet(LS.get('kongCombo.pet','crested')),P2PET=LS.get('kongCombo.pet2','cat');if(!PETS.includes(P2PET))P2PET='cat';
let SOUND=LS.get('kongCombo.sound',true)!==false;
let RECS=LS.get('kongCombo.recs',[]);if(!Array.isArray(RECS))RECS=[];
RECS=RECS.filter(r=>r&&typeof r.s==='number');
// 친구 그림: 다른 기기 친구는 그 기기에서 보내 준 모습(f)으로 그려요
function petDraw(c,id,mode,t,run,f){id=okPet(id);const fm=typeof f==='number'&&f>=0&&f<=2?f:formOf(id),s=EVO[id][fm].p;if(id==='cat')cat(c,t,run,mode,s);else if(id==='dog')dog(c,t,run,mode,s);else if(id==='snake')snake(c,t+20,run,mode,s);else gecko(c,id,t,run,mode,s)}
function heartP(c,x,y,s){c.beginPath();c.moveTo(x,y+s*.9);c.bezierCurveTo(x-s*1.4,y,x-s*.7,y-s*1.1,x,y-s*.35);c.bezierCurveTo(x+s*.7,y-s*1.1,x+s*1.4,y,x,y+s*.9);c.fill()}
function star(c,x,y,r){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr2=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*rr2,y+Math.sin(a)*rr2)}c.closePath();c.fill()}

// ===== 소리 =====
let ac=null,master=null;
function actx(){
 if(!ac){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  try{ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.connect(ac.destination)}catch(e){return null}}
 if(ac.state!=='running')ac.resume();return ac}
function tone(f1,f2,dur,type,vol,delay){if(!SOUND)return;try{if(!actx())return;const t=ac.currentTime+(delay||0),o=ac.createOscillator(),g=ac.createGain();o.type=type||'triangle';o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(vol||.1,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(master);o.start(t);o.stop(t+dur+.02)}catch(e){}}
const sfx={
 ui(){tone(700,900,.06,'triangle',.07)},
 jump(n){tone(n>1?620:420,n>1?1100:820,.14,'square',.05)},
 clear(){tone(900,1800,.09,'triangle',.09);tone(1400,2400,.12,'sine',.06,.05)},
 knock(){tone(300,220,.08,'square',.07)},
 miss(){tone(260,200,.12,'sine',.06)},
 hit(){tone(300,90,.3,'sawtooth',.08)},
 kong(){tone(1300,1700,.06,'sine',.06)},
 heart(){[0,4,7].forEach((s,i)=>tone(660*Math.pow(2,s/12),660*Math.pow(2,s/12),.12,'triangle',.08,i*.07))},
 ready(){[0,7,12].forEach((s,i)=>tone(784*Math.pow(2,s/12),784*Math.pow(2,s/12),.1,'triangle',.07,i*.05))},
 dash(){[0,4,7,12,16,19].forEach((s,i)=>tone(523*Math.pow(2,s/12),523*Math.pow(2,s/12),.16,'square',.06,i*.05))},
 cd(n){tone(n?660:990,n?660:990,.14,'triangle',.1)},
 over(){[7,4,0,-5].forEach((s,i)=>tone(523*Math.pow(2,s/12),523*Math.pow(2,s/12),.22,'triangle',.1,i*.15))},
 link(){[0,4,7,12].forEach((s,i)=>tone(523*Math.pow(2,s/12),523*Math.pow(2,s/12),.14,'triangle',.09,i*.08))},
 stage(){[0,5,9,12].forEach((s,i)=>tone(587*Math.pow(2,s/12),587*Math.pow(2,s/12),.12,'triangle',.07,i*.07))}
};

// ===== 화면 =====
const cv=$('cv'),cx=cv.getContext('2d');
const W=960,H=540,GY=430,RX=220,SPAWN=1500,CR=540,GMAX=10,GRAV=2600;
let SC=1,OY=0,VW=W,DPR=1,CW=0,CH=0;
function layout(){DPR=Math.min(2,window.devicePixelRatio||1);CW=innerWidth;CH=innerHeight;cv.width=Math.round(CW*DPR);cv.height=Math.round(CH*DPR);SC=Math.min(CH/H,CW/W);VW=CW/SC;OY=(CH-H*SC)/2}
addEventListener('resize',layout);layout();
const coarse=matchMedia('(hover:none) and (pointer:coarse)').matches;

// ===== 동네 (25초마다 바뀜) =====
const TH=[
 {n:'풀밭 마을',sky:['#8fdcf2','#e6fbff'],h1:'#a5dea0',h2:'#79c77f',gr:'#86c96f',dirt:'#c99a64',low:['#9aa3ad','#b07a4a','#5fb35f'],big:'#d9a66b'},
 {n:'바닷가',sky:['#78cff5','#fff1d0'],h1:'#7fd4ef',h2:'#45b3dc',gr:'#f3d9a0',dirt:'#dfb676',low:['#f2a7a0','#c9945a','#ff8a6b'],big:'#f0cf8a'},
 {n:'사탕 나라',sky:['#ffc8e6','#fff2fa'],h1:'#ffc0dd',h2:'#f79cc8',gr:'#c9a8ff',dirt:'#a07ce6',low:['#7fd6c2','#d9a066','#ff7fa8'],big:'#ff9ccf'},
 {n:'눈 마을',sky:['#b7d4ff','#f4f8ff'],h1:'#ffffff',h2:'#dbe8ff',gr:'#f7fbff',dirt:'#b9cce6',low:['#e9f2ff','#9fb7d6','#5f9e7a'],big:'#ffffff'},
 {n:'별빛 밤',sky:['#2b2a6b','#6b5bb5'],h1:'#4a4394',h2:'#39337a',gr:'#4f8a66',dirt:'#3a6250',low:['#8a86b8','#8f6a4a','#7fe0c8'],big:'#b89cff'}];

// ===== 게임 계산 (방장 기기 또는 한 기기 모드에서만) =====
function newWorld(){return{t:0,cd:3.2,d:0,sp:330,sc:0,h:3,inv:0,g:0,dash:0,stage:0,y:0,vy:0,air:0,jumps:0,
 obs:[],its:[],nid:1,next:1.4,ev:[],tr:0,cl:0,hop:0,over:0,jp:-9,cp:-9,ccd:0,paused:0,rd:0}}
const LOWS=[{w:46,h:38},{w:76,h:32},{w:44,h:56}];
function addOb(S,k,x,v){
 const o={id:S.nid++,k,x,v,st:0,hp:1,pt:0,th:S.stage%5,y0:0};
 if(k==='low'){o.w=LOWS[v].w;o.h=LOWS[v].h}
 else if(k==='big'){o.w=84;o.h=230;o.hp=(S.stage>=3&&Math.random()<.3)?2:1}
 else{o.w=86;o.h=62;o.y0=44}
 o.c=k!=='low';S.obs.push(o);return o}
function addIt(S,k,x,y){S.its.push({id:S.nid++,k,x,y,got:0})}
function spawn(S){
 const st=S.stage,r=Math.random();let mr=0;for(const o of S.obs)mr=Math.max(mr,o.x+o.w);const x=Math.max(SPAWN,mr+S.sp*.8);
 if(r<.48){addOb(S,'low',x,Math.floor(Math.random()*3));
  if(Math.random()<.45)for(let i=0;i<4;i++)addIt(S,'tr',x-60+i*45,70+Math.sin(i/3*Math.PI)*70)}
 else if(r<.84){const bees=st>=1&&Math.random()<.35;addOb(S,bees?'bees':'big',x,0);
  if(Math.random()<.35)for(let i=0;i<3;i++)addIt(S,'tr',x+140+i*40,20)}
 else{ // 두 사람이 같이 바빠지는 묶음
  addOb(S,'big',x,0);addOb(S,'low',x+(st>=2?230:300),Math.floor(Math.random()*3))}
 if(Math.random()<.22)addIt(S,'bub',x+200,210+Math.random()*90);
 if(S.h<5&&Math.random()<.06)addIt(S,'ht',x+120,140);
 const k=Math.max(.62,1-st*.06);
 S.next=(1.05+Math.random()*.75)*k*(S.dash>0?.8:1)}
const ov=(ax,ay,aw,ah,bx,by,bw,bh)=>ax<bx+bw&&ax+aw>bx&&ay<by+bh&&ay+ah>by;
function update(S,dt){
 const E=(...a)=>S.ev.push(a);
 if(S.over||S.paused)return;
 if(S.cd>0){const a=Math.ceil(S.cd);S.cd-=dt;const b=Math.ceil(Math.max(0,S.cd));if(b!==a&&S.cd<=3)E('cd',b);return}
 S.t+=dt;
 const stg=Math.floor(S.t/25);if(stg!==S.stage){S.stage=stg;E('stg',stg%5)}
 S.sp=Math.min(640,330+S.t*2)*(S.dash>0?1.45:1);
 const dx=S.sp*dt;S.d+=dx;S.sc+=dx/20*(S.dash>0?2:1);
 if(S.air){S.vy-=GRAV*dt;S.y+=S.vy*dt;if(S.y<=0){S.y=0;S.vy=0;S.air=0;S.jumps=0}}
 const rx=RX-22,rw=60,ry=S.y+4,rh=48;
 for(const o of S.obs){
  o.x-=dx;if(o.st===1)o.pt+=dt;
  if(o.st!==0)continue;
  if(ov(rx,ry,rw,rh,o.x+6,o.y0,o.w-12,o.h-6)){
   if(S.dash>0){o.st=1;o.pt=0;S.sc+=10;E('c',o.id,Math.round(o.x+o.w/2),Math.round(o.y0+Math.min(o.h,120)/2),1)}
   else if(S.inv<=0){o.st=2;S.h--;S.inv=1.6;E('hit');if(S.h<=0){S.over=1;E('over')}}
  }else if(!o.c&&o.x+o.w<rx){o.st=3;S.hop++;S.sc+=5;if(S.g<GMAX){S.g++;if(S.g===GMAX)E('rdy')}E('ok',Math.round(o.x+o.w/2))}
 }
 S.obs=S.obs.filter(o=>o.x+o.w>-120&&!(o.st===1&&o.pt>.45));
 for(const it of S.its){
  it.x-=dx*(it.k==='bub'?.85:1);
  if(it.got)continue;
  if(S.dash>0&&it.k!=='bub'&&it.x<RX+320&&it.x>RX-40){it.x+=(RX-it.x)*Math.min(1,dt*8);it.y+=(S.y+30-it.y)*Math.min(1,dt*8)}
  if(it.k!=='bub'&&ov(rx-6,ry-6,rw+12,rh+12,it.x-14,it.y-14,28,28)){it.got=1;
   if(it.k==='tr'){S.tr++;S.sc+=3;E('tr',Math.round(it.x),Math.round(it.y))}else{S.h=Math.min(5,S.h+1);E('ht',Math.round(it.x),Math.round(it.y))}}
 }
 S.its=S.its.filter(i=>!i.got&&i.x>-60);
 S.inv=Math.max(0,S.inv-dt);S.ccd=Math.max(0,S.ccd-dt);
 if(S.dash>0){S.dash-=dt;if(S.dash<=0){S.dash=0;S.inv=Math.max(S.inv,1)}}
 S.next-=dt;if(S.next<=0)spawn(S);
}
// role: 'j' 점프, 'c' 치우기
function act(S,role){
 const E=(...a)=>S.ev.push(a);
 if(S.cd>0||S.over||S.paused)return;
 if(role==='j'){S.jp=S.t;if(S.jumps<2){S.vy=S.jumps?800:900;S.air=1;S.jumps++;E('j',S.jumps)}}
 else{S.cp=S.t;
  if(S.ccd<=0){
   let best=null;for(const o of S.obs)if(o.c&&o.st===0&&o.x+o.w>RX-30&&o.x<RX+CR&&(!best||o.x<best.x))best=o;
   if(best){best.hp--;S.ccd=.12;const tx=Math.round(best.x+best.w/2),ty=Math.round(best.y0+Math.min(best.h,140)/2);
    if(best.hp<=0){best.st=1;best.pt=0;S.cl++;S.sc+=10;if(S.g<GMAX){S.g++;if(S.g===GMAX)E('rdy')}E('c',best.id,tx,ty,0)}else E('k',best.id,tx,ty)}
   else{let b=null;for(const it of S.its)if(it.k==='bub'&&!it.got&&it.x>RX-40&&it.x<RX+760&&(!b||it.x<b.x))b=it;
    if(b){b.got=1;S.tr+=3;S.sc+=15;S.ccd=.12;E('b',Math.round(b.x),Math.round(b.y))}
    else{S.ccd=.4;E('m')}}
  }
 }
 if(S.g>=GMAX&&S.dash<=0&&Math.abs(S.jp-S.cp)<.45){S.dash=5;S.g=0;E('dash')}
}

// ===== 효과 =====
let FX=[],TX=[],PJ=[],SHAKE=0,BANNER=null,FLASH=0;
function addTx(x,y,txt,col,big){TX.push({x,y,txt,col,life:1,big})}
function burst(x,y,cols,n,sp){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=(sp||220)*(.4+Math.random());FX.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v+80,life:.6+Math.random()*.3,c:cols[i%cols.length],s:3+Math.random()*4,st:Math.random()<.4})}}
const HELP={x:RX-80,y:GY-255};
function fxEv(evs){
 for(const e of evs){const k=e[0];
  if(k==='j')sfx.jump(e[1]);
  else if(k==='c'){sfx.clear();PJ.push({x0:HELP.x+20,y0:HELP.y,x1:e[2],y1:GY-e[3],t:0});setTimeout(()=>{burst(e[2],GY-e[3],['#ffd84d','#ff6fa3','#7fe0c8','#fff'],18,280);addTx(e[2],GY-e[3]-40,e[4]?'쾅!':'콩!','#ff6fa3',1)},120)}
  else if(k==='k'){sfx.knock();PJ.push({x0:HELP.x+20,y0:HELP.y,x1:e[2],y1:GY-e[3],t:0});addTx(e[2],GY-e[3]-40,'한 번 더!','#ff6fa3')}
  else if(k==='b'){sfx.clear();PJ.push({x0:HELP.x+20,y0:HELP.y,x1:e[1],y1:GY-e[2],t:0});burst(e[1],GY-e[2],['#bdf3ff','#fff','#ffd84d'],12,200);addTx(e[1],GY-e[2]-30,'콩 +3','#3fb6a8')}
  else if(k==='m'){sfx.miss();addTx(HELP.x+10,HELP.y-60,'헛손질~','#9b8b7a')}
  else if(k==='ok'){addTx(RX+30,GY-120,'+5','#ff9a3c')}
  else if(k==='tr'){sfx.kong();burst(e[1],GY-e[2],['#e8c27a','#fff3c8'],5,120)}
  else if(k==='ht'){sfx.heart();addTx(e[1],GY-e[2]-30,'하트 +1','#ff6fa3',1)}
  else if(k==='hit'){sfx.hit();SHAKE=.35;addTx(RX+20,GY-110,'아야!','#d93b5c',1);try{navigator.vibrate&&navigator.vibrate(120)}catch(er){}}
  else if(k==='rdy'){sfx.ready();BANNER={txt:'콤비 대시 준비! 둘이 같이 톡!',t:0,col:'#ff6fa3'}}
  else if(k==='dash'){sfx.dash();FLASH=.5;BANNER={txt:'콤비 대시!!',t:0,col:'#ff9a3c'}}
  else if(k==='stg'){sfx.stage();BANNER={txt:TH[e[1]].n+' 도착!',t:0,col:'#3fb6a8'}}
  else if(k==='cd')sfx.cd(e[1]);
  else if(k==='over')sfx.over();
 }
}
function updFx(dt){
 for(const p of FX){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=500*dt;p.life-=dt}FX=FX.filter(p=>p.life>0);
 for(const t of TX){t.y-=40*dt;t.life-=dt*.9}TX=TX.filter(t=>t.life>0);
 for(const p of PJ)p.t+=dt*7;PJ=PJ.filter(p=>p.t<1);
 SHAKE=Math.max(0,SHAKE-dt);FLASH=Math.max(0,FLASH-dt);if(BANNER){BANNER.t+=dt;if(BANNER.t>2.2)BANNER=null}
}

// ===== 그리기 =====
function face(c,x,y,s,mood){ // 장애물의 졸린 얼굴
 c.strokeStyle='#3b2414';c.lineWidth=2.5*s;c.lineCap='round';
 if(mood==='pop'){c.beginPath();c.arc(x-7*s,y,3*s,0,7);c.stroke();c.beginPath();c.arc(x+7*s,y,3*s,0,7);c.stroke()}
 else{c.beginPath();c.arc(x-7*s,y-1*s,3.5*s,.15*Math.PI,.85*Math.PI);c.stroke();c.beginPath();c.arc(x+7*s,y-1*s,3.5*s,.15*Math.PI,.85*Math.PI);c.stroke()}
 c.fillStyle='rgba(255,110,120,.45)';el(c,x-13*s,y+5*s,3.5*s,2.5*s);el(c,x+13*s,y+5*s,3.5*s,2.5*s);
 if(mood==='grr'){c.beginPath();c.moveTo(x-4*s,y+7*s);c.quadraticCurveTo(x,y+4*s,x+4*s,y+7*s);c.stroke()}
 else{c.beginPath();c.arc(x,y+5*s,2.5*s,.1,Math.PI-.1);c.stroke()}
}
function drawLow(c,o,t){
 const T=TH[o.th],x=o.x,w=o.w,h=o.h,b=GY,col=T.low[o.v];
 c.fillStyle='rgba(0,0,0,.15)';el(c,x+w/2,b+3,w/2+4,6);
 if(o.v===0){c.fillStyle=col;c.beginPath();c.ellipse(x+w/2,b-h/2+2,w/2,h/2+2,0,Math.PI,0);c.lineTo(x+w,b);c.lineTo(x,b);c.fill();
  c.fillStyle='rgba(255,255,255,.35)';el(c,x+w*.35,b-h*.7,w*.15,h*.12);face(c,x+w/2,b-h*.45,.8)}
 else if(o.v===1){c.fillStyle=col;rr(c,x,b-h,w,h,h/2);c.fill();c.fillStyle='rgba(255,255,255,.25)';rr(c,x+8,b-h+5,w-30,6,3);c.fill();
  c.fillStyle='#f3d6a8';el(c,x+w-h/2+2,b-h/2,h/2-4,h/2-4);c.strokeStyle='#b07a4a';c.lineWidth=2;c.beginPath();c.arc(x+w-h/2+2,b-h/2,h/4-2,0,7);c.stroke();face(c,x+w*.38,b-h*.5,.7)}
 else{if(o.th===3||o.th===2){c.fillStyle=col;for(let i=0;i<3;i++){c.beginPath();c.moveTo(x+w/2,b-h+i*14);c.lineTo(x+w/2+16+i*4,b-h+22+i*14);c.lineTo(x+w/2-16-i*4,b-h+22+i*14);c.fill()}c.fillStyle='#8f6a4a';c.fillRect(x+w/2-4,b-12,8,12)}
  else{c.fillStyle=col;el(c,x+w/2,b-h*.42,w/2,h*.42);el(c,x+w*.3,b-h*.65,w*.3,h*.3);el(c,x+w*.7,b-h*.68,w*.3,h*.32);el(c,x+w/2,b-h*.85,w*.28,h*.2)}
  if(o.th===4){c.fillStyle='rgba(127,224,200,.35)';el(c,x+w/2,b-h/2,w*.8,h*.7)}
  face(c,x+w/2,b-h*.42,.7)}
}
function drawBig(c,o,t,pop){
 const T=TH[o.th],x=o.x,w=o.w,h=o.h,b=GY,th=o.th;
 c.save();
 if(pop){const k=o.pt/.45;c.globalAlpha=Math.max(0,1-k);c.translate(x+w/2,b-h/2);c.scale(1+k*.5,1+k*.5);c.translate(-(x+w/2),-(b-h/2))}
 if(o.hit){c.translate(Math.sin(t*60)*3,0)}
 c.fillStyle='rgba(0,0,0,.15)';el(c,x+w/2,b+3,w/2+8,7);
 if(th===0){for(let i=0;i<4;i++){const yy=b-(i+1)*57,xx=x+(i%2?4:-2);c.fillStyle=T.big;rr(c,xx,yy,w,55,8);c.fill();c.strokeStyle='#a8743f';c.lineWidth=3;c.stroke();c.beginPath();c.moveTo(xx+8,yy+8);c.lineTo(xx+w-8,yy+47);c.moveTo(xx+w-8,yy+8);c.lineTo(xx+8,yy+47);c.stroke()}
  c.fillStyle='#fff3e0';rr(c,x+10,b-h+18,w-20,34,10);c.fill();face(c,x+w/2,b-h+34,.9,pop?'pop':'grr')}
 else if(th===1){c.fillStyle=T.big;c.beginPath();c.moveTo(x-6,b);c.lineTo(x+6,b-h+40);c.lineTo(x+w-6,b-h+40);c.lineTo(x+w+6,b);c.fill();
  for(let i=0;i<4;i++){c.fillRect(x+4+i*(w-8)/4,b-h+22,(w-8)/8,20)}c.fillStyle='#e6b96a';c.fillRect(x+w/2-12,b-40,24,40);c.fillStyle='#ff6fa3';c.fillRect(x+w/2-1,b-h-8,3,30);c.beginPath();c.moveTo(x+w/2+2,b-h-8);c.lineTo(x+w/2+22,b-h-1);c.lineTo(x+w/2+2,b-h+6);c.fill();face(c,x+w/2,b-h+80,.9,pop?'pop':'grr')}
 else if(th===2){const wob=Math.sin(t*6+o.id)*4;c.fillStyle=T.big;c.globalAlpha*=.92;c.beginPath();c.moveTo(x,b);c.quadraticCurveTo(x-6+wob,b-h/2,x+4,b-h+16);c.quadraticCurveTo(x+w/2,b-h-14+wob,x+w-4,b-h+16);c.quadraticCurveTo(x+w+6-wob,b-h/2,x+w,b);c.fill();c.globalAlpha/=.92;
  c.fillStyle='rgba(255,255,255,.5)';el(c,x+w*.3,b-h+44,8,20,.2);face(c,x+w/2,b-h+70,.9,pop?'pop':'grr')}
 else if(th===3){c.fillStyle='#fff';c.strokeStyle='#c9d9f0';c.lineWidth=3;for(const[yy,r]of[[b-52,50],[b-136,40],[b-200,32]]){c.beginPath();c.arc(x+w/2,yy,r,0,7);c.fill();c.stroke()}
  c.fillStyle='#ff7f8f';c.fillRect(x+w/2-34,b-178,68,12);c.fillStyle='#ff9a3c';c.beginPath();c.moveTo(x+w/2,b-198);c.lineTo(x+w/2+20,b-194);c.lineTo(x+w/2,b-190);c.fill();face(c,x+w/2,b-206,.8,pop?'pop':'grr')}
 else{c.fillStyle='#f3e6d0';rr(c,x+w/2-18,b-120,36,120,12);c.fill();c.fillStyle=T.big;c.beginPath();c.ellipse(x+w/2,b-130,w/2+20,h-130,0,Math.PI,0);c.fill();
  c.fillStyle='rgba(255,255,255,.7)';for(const[dx,dy,r]of[[-26,-170,10],[18,-190,12],[30,-150,7],[-6,-205,6]])el(c,x+w/2+dx,b+dy,r,r);c.fillStyle='rgba(184,156,255,.25)';el(c,x+w/2,b-150,w,h*.6);face(c,x+w/2,b-60,.9,pop?'pop':'grr')}
 c.restore();
}
function drawBees(c,o,t,pop){
 c.save();if(pop){const k=o.pt/.45;c.globalAlpha=Math.max(0,1-k)}
 for(let i=0;i<3;i++){const bx=o.x+14+i*28+Math.sin(t*8+i*2)*6,by=GY-o.y0-o.h/2+Math.cos(t*9+i)*10+(i===1?-14:6);
  c.fillStyle='rgba(255,255,255,.75)';el(c,bx-4,by-11,8,6,-.5);el(c,bx+5,by-11,8,6,.5);
  c.fillStyle='#ffd84d';el(c,bx,by,15,11);c.fillStyle='#3b2414';c.fillRect(bx-4,by-10,4,20);c.fillRect(bx+4,by-10,3,20);
  c.fillStyle='#3b2414';el(c,bx+9,by-3,2,2);c.fillStyle='rgba(255,110,120,.5)';el(c,bx+10,by+3,3,2)}
 c.restore();
}
function drawItem(c,it,t){
 const x=it.x,y=GY-it.y;
 if(it.k==='tr'){const b=Math.sin(t*5+it.id)*3;c.fillStyle='#e8c27a';el(c,x,y+b,10,13,.4);c.fillStyle='#c9944a';el(c,x+2,y+b+2,3,7,.4);c.fillStyle='rgba(255,255,255,.7)';el(c,x-4,y+b-5,3,4,.4)}
 else if(it.k==='ht'){const b=Math.sin(t*4)*4;c.fillStyle='#ff6fa3';heartP(c,x,y+b,16);c.fillStyle='rgba(255,255,255,.6)';el(c,x-7,y+b-6,4,3)}
 else{const b=Math.sin(t*2+it.id)*12;c.fillStyle='rgba(190,240,255,.35)';el(c,x,y+b,30,30);c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=3;c.beginPath();c.arc(x,y+b,30,0,7);c.stroke();
  c.fillStyle='#fff';el(c,x-11,y+b-12,6,4,-.6);for(let i=0;i<3;i++){c.fillStyle='#e8c27a';el(c,x-9+i*9,y+b+4-(i===1?6:0),6,8,.4)}}
}
function drawBg(c,S,t){
 const T=TH[S.stage%5],top=-OY/SC,bot=H+OY/SC;
 const g=c.createLinearGradient(0,top,0,GY);g.addColorStop(0,T.sky[0]);g.addColorStop(1,T.sky[1]);c.fillStyle=g;c.fillRect(0,top,VW,GY-top);
 if(S.stage%5===4){c.fillStyle='#fff';for(let i=0;i<40;i++){const x=((i*137-S.d*.03)%VW+VW)%VW,y=top+((i*71)%(GY-top-120));c.globalAlpha=.4+.4*Math.sin(t*2+i);el(c,x,y,1.8,1.8)}c.globalAlpha=1;c.fillStyle='#fff6c8';el(c,VW-140,90,34,34);c.fillStyle=T.sky[0];el(c,VW-126,82,30,30)}
 else{c.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<5;i++){const x=((i*290-S.d*.08)%(VW+300)+VW+300)%(VW+300)-150,y=60+(i*53)%120;el(c,x,y,46,16);el(c,x+26,y-10,30,16);el(c,x-24,y-4,24,12)}}
 for(const[col,base,amp,sp,f]of[[T.h1,GY-120,30,.15,190],[T.h2,GY-60,22,.35,110]]){c.fillStyle=col;c.beginPath();c.moveTo(0,GY);for(let x=0;x<=VW+20;x+=20){const u=x+S.d*sp;c.lineTo(x,base-Math.sin(u/f)*amp-Math.sin(u/(f*.43))*amp*.4)}c.lineTo(VW+20,GY);c.fill()}
 c.fillStyle=T.gr;c.fillRect(0,GY,VW,18);c.fillStyle=T.dirt;c.fillRect(0,GY+18,VW,bot-GY-18);
 c.fillStyle='rgba(255,255,255,.18)';for(let x=-((S.d)%80);x<VW;x+=80){rr(c,x,GY+30,36,8,4);c.fill();rr(c,x+40,GY+58,22,6,3);c.fill()}
}
function drawGame(S,age,now){
 const a=S.paused||S.cd>0||S.over?0:age,xs=S.sp*a,t=S.t+a;
 const c=cx;c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,CW,CH);
 const sh=SHAKE>0?Math.sin(now*.08)*SHAKE*18:0;
 c.setTransform(DPR*SC,0,0,DPR*SC,sh*DPR,DPR*OY);
 drawBg(c,{stage:S.stage,d:S.d+xs},t);
 c.save();c.translate(-xs,0);
 for(const it of S.its)drawItem(c,it,t);
 for(const o of S.obs){
  if(o.k==='low')drawLow(c,o,t);else if(o.k==='big')drawBig(c,o,t,o.st===1);else drawBees(c,o,t,o.st===1);
  if(o.c&&o.st===0&&o.x-xs<RX+CR&&o.x+o.w-xs>RX-30){const mx=o.x+o.w/2,my=GY-(o.k==='bees'?o.y0+o.h+30:Math.min(o.h,230)+34),p=1+Math.sin(t*12)*.08;
   c.fillStyle='#ff6fa3';el(c,mx,my,17*p,17*p);c.fillStyle='#fff';c.font='26px Jua, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('!',mx,my+1);
   if(o.hp>1){c.fillStyle='#fff';for(let i=0;i<o.hp;i++)el(c,mx-7+i*14,my+26,5,5);c.fillStyle='#ff6fa3';for(let i=0;i<o.hp;i++)el(c,mx-7+i*14,my+26,3,3)}}
 }
 c.restore();
 // 달리는 친구
 let y=S.y;if(S.air&&a>0)y=Math.max(0,S.y+S.vy*a-GRAV*a*a/2);
 const fr=Math.floor(t*33);
 if(S.dash>0){for(let i=0;i<6;i++){c.fillStyle=['#ff6f6f','#ffb347','#ffe66d','#7fe0a0','#7fc8ff','#c49bff'][i];c.globalAlpha=.75;rr(c,RX-200,GY-y-58+i*8,180,8,4);c.fill()}c.globalAlpha=1}
 c.fillStyle='rgba(0,0,0,.18)';el(c,RX,GY+3,40-Math.min(20,y/8),7);
 if(!(S.inv>0&&!S.dash&&Math.floor(t*12)%2)){c.save();c.translate(RX,GY-y);if(S.dash>0)c.scale(1.1,1.1);
  petDraw(c,G.pj,S.inv>1.2?'dead':(fr%140<6?'blink':''),fr,!S.air,G.pjf);c.restore()}
 // 풍선 타고 따라오는 치우기 친구
 const hb=Math.sin(t*2.2)*8,hx=HELP.x,hy=HELP.y+hb;
 c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=2;ln(c,hx,hy+40,RX-10,GY-y-50);
 c.fillStyle='rgba(255,180,215,.35)';el(c,hx,hy,52,48);c.strokeStyle='#ffb3d1';c.lineWidth=3;c.beginPath();c.ellipse(hx,hy,52,48,0,0,7);c.stroke();
 c.fillStyle='rgba(255,255,255,.8)';el(c,hx-24,hy-26,10,6,-.6);
 c.save();c.translate(hx-6,hy+26);c.scale(.6,.6);petDraw(c,G.pc,fr%170<6?'blink':'',fr,false,G.pcf);c.restore();
 if(S.ccd>.15){c.fillStyle='rgba(255,255,255,.85)';rr(c,hx-30,hy-66,60,10,5);c.fill();c.fillStyle='#ff6fa3';rr(c,hx-30,hy-66,60*(1-S.ccd/.4),10,5);c.fill()}
 // 별 날리기, 반짝이, 글자
 for(const p of PJ){const k=p.t,px=p.x0+(p.x1-p.x0)*k,py=p.y0+(p.y1-p.y0)*k-Math.sin(k*Math.PI)*60;c.fillStyle='#ffd84d';star(c,px,py,12);c.fillStyle='#fff';star(c,px,py,5)}
 for(const p of FX){c.globalAlpha=Math.min(1,p.life*2);c.fillStyle=p.c;if(p.st)star(c,p.x,p.y,p.s*1.6);else el(c,p.x,p.y,p.s,p.s)}c.globalAlpha=1;
 c.textAlign='center';c.textBaseline='middle';
 for(const tx of TX){c.globalAlpha=Math.min(1,tx.life*2);c.font=(tx.big?34:24)+'px Jua, sans-serif';c.lineWidth=5;c.strokeStyle='#fff';c.strokeText(tx.txt,tx.x,tx.y);c.fillStyle=tx.col;c.fillText(tx.txt,tx.x,tx.y)}c.globalAlpha=1;
 if(FLASH>0){c.fillStyle='rgba(255,255,255,'+FLASH+')';c.fillRect(0,-OY/SC,VW,H+2*OY/SC)}
 drawHud(c,S,t,now);
}
function txtO(c,s,x,y,size,col,stroke){c.font=size+'px Jua, sans-serif';c.lineWidth=Math.max(4,size/6);c.strokeStyle=stroke||'#fff';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)}
function drawHud(c,S,t,now){
 c.setTransform(DPR,0,0,DPR,0,0);
 const u=Math.max(.75,Math.min(1.3,Math.min(CW/900,CH/560)));
 const top=8;
 c.textBaseline='middle';
 // 하트
 c.textAlign='left';for(let i=0;i<Math.max(3,S.h);i++){c.fillStyle=i<S.h?'#ff6fa3':'rgba(255,255,255,.6)';heartP(c,70+i*32*u,top+24,13*u)}
 // 점수
 c.textAlign='right';txtO(c,String(Math.floor(S.sc)),CW-14,top+22,Math.round(34*u),'#3b2414');
 txtO(c,String(S.tr),CW-14,top+53*u,Math.round(20*u),'#7a5a40');const tw=c.measureText(String(S.tr)).width;c.fillStyle='#e8c27a';el(c,CW-24-tw-8*u,top+53*u,7*u,9*u,.4);
 // 콤비 게이지
 const bw=Math.min(300,CW*.36)*u,bx=CW/2-bw/2,by=top+12;
 c.fillStyle='rgba(255,255,255,.8)';rr(c,bx-4,by-4,bw+8,26*u+8,16);c.fill();
 if(S.dash>0){const g=c.createLinearGradient(bx,0,bx+bw,0);['#ff6f6f','#ffb347','#ffe66d','#7fe0a0','#7fc8ff','#c49bff'].forEach((col,i)=>g.addColorStop(i/5,col));c.fillStyle=g;rr(c,bx,by,bw*S.dash/5,26*u,13);c.fill()}
 else{const full=S.g>=GMAX;for(let i=0;i<GMAX;i++){const sx=bx+bw*(i+.5)/GMAX,on=i<S.g;c.fillStyle=on?(full?['#ff6f6f','#ffb347','#ffe66d','#7fe0a0','#7fc8ff','#c49bff'][(i+Math.floor(t*8))%6]:'#ffd84d'):'#e8e0d0';star(c,sx,by+13*u,(full?11+Math.sin(t*10)*2:10)*u)}
  c.textAlign='center';if(full)txtO(c,'둘이 같이 톡!',CW/2,by+42*u,Math.round(20*u),'#ff6fa3');else txtO(c,'콤비 대시',CW/2,by+42*u,Math.round(15*u),'#7a5a40')}
 // 역할 안내
 const bot=CH-10;
 c.textAlign='center';
 if(G.mode==='local'){
  if(S.t<6||S.cd>0){c.fillStyle='rgba(255,154,60,.10)';c.fillRect(0,0,CW/2,CH);c.fillStyle='rgba(255,111,163,.10)';c.fillRect(CW/2,0,CW/2,CH);c.strokeStyle='rgba(255,255,255,.7)';c.setLineDash([10,10]);c.lineWidth=3;ln(c,CW/2,90,CW/2,CH-20);c.setLineDash([])}
  pill(c,CW*.25,bot-24*u,coarse?'왼쪽 톡: 점프':'점프: 스페이스 · W','#ff9a3c',u);pill(c,CW*.75,bot-24*u,coarse?'오른쪽 톡: 치우기':'치우기: 엔터 · L','#ff6fa3',u);
 }else{
  const mine=G.myRole==='j'?'내 역할: 점프':'내 역할: 치우기',col=G.myRole==='j'?'#ff9a3c':'#ff6fa3';
  pill(c,CW/2,bot-24*u,mine+(coarse?' (화면 톡)':' (스페이스)'),col,u);
  if(NET.lag>400)pill(c,CW/2,bot-64*u,'연결이 느려요…','#9b8b7a',u*.8);
 }
 if(CH>CW*1.15&&S.t<8)pill(c,CW/2,CH*.68,'가로로 돌리면 더 크게 보여요','#3fb6a8',u*.85);
 if(S.cd>0&&S.cd<=3.2){const k=Math.ceil(S.cd);txtO(c,k>3?'준비':String(k),CW/2,CH/2,Math.round(96*u),'#ff9a3c')}
 if(BANNER){const k=BANNER.t;c.globalAlpha=k>1.8?(2.2-k)/.4:1;txtO(c,BANNER.txt,CW/2,CH*.32-Math.min(1,k*3)*10,Math.round(40*u),BANNER.col);c.globalAlpha=1}
}
function pill(c,x,y,s,col,u){c.font=Math.round(20*u)+'px Jua, sans-serif';const w=c.measureText(s).width+30*u;c.fillStyle=col;rr(c,x-w/2,y-18*u,w,36*u,18*u);c.fill();c.fillStyle='#fff';c.fillText(s,x,y+1)}

// ===== 두 기기 연결 (PeerJS / WebRTC) =====
// 방장 기기가 게임을 계산하고, 친구 기기는 그림을 받아서 그려요. 누르기만 방장에게 보내요.
const PROTO=1;
const NET={peer:null,conn:null,host:false,code:'',on:false,last:0,lag:0,ping:0,tries:0,timer:0};
function peerOpts(){const q=new URLSearchParams(location.search).get('peer');
 if(q){const[h,p]=q.split(':');return{host:h,port:+p||9000,path:'/',secure:location.protocol==='https:'&&h!=='localhost',debug:0}}
 // 우리 연결 서버 (방을 만들고 들어갈 때만 써요)
 return{host:'peer.nexalab.app',port:443,path:'/',secure:true,debug:0}}
const PID=c=>'kongcombo-'+c+'-k8';
function send(m){try{if(NET.conn&&NET.conn.open)NET.conn.send(m)}catch(e){}}
function netClose(){clearTimeout(NET.timer);NET.on=false;const c=NET.conn,p=NET.peer;NET.conn=null;NET.peer=null;try{c&&c.close()}catch(e){}try{p&&p.destroy()}catch(e){}}
function errText(e){const t=e&&e.type;
 if(t==='peer-unavailable')return'그 번호의 방이 없어요. 번호를 다시 봐 주세요.';
 if(t==='browser-incompatible')return'이 브라우저는 연결 기능이 없어요. 크롬이나 사파리로 열어 주세요.';
 if(t==='network'||t==='server-error'||t==='socket-error'||t==='socket-closed')return'연결 서버에 닿지 않아요. 인터넷이 켜져 있는지 봐 주세요. (방을 만들고 들어갈 때만 인터넷이 필요해요)';
 return'연결이 안 됐어요. 다시 해 볼까요? ('+(t||'?')+')'}
function setSt(id,s,bad){const e=$(id);e.textContent=s||'';e.classList.toggle('bad',!!bad);e.classList.toggle('dots',!bad&&!!s&&/중$/.test(s))}
function showCode(code){$('hostCode').innerHTML='';for(const ch of code){const b=document.createElement('b');b.textContent=ch;$('hostCode').appendChild(b)}}
function hostStart(){
 netClose();MODE='net';show('host');NET.tries=0;
 $('hostCode').innerHTML='<b class="e">·</b><b class="e">·</b><b class="e">·</b><b class="e">·</b>';
 if(typeof Peer==='undefined'){setSt('hostSt',errText({type:'browser-incompatible'}),1);return}
 if(navigator.onLine===false){setSt('hostSt','지금 인터넷이 꺼져 있어요. 와이파이를 켜고 다시 눌러 주세요.',1);return}
 tryCode();
}
function tryCode(){
 const code=String(1000+Math.floor(Math.random()*9000));setSt('hostSt','방 번호를 만드는 중');
 let p;try{p=new Peer(PID(code),peerOpts())}catch(e){setSt('hostSt',errText(e),1);return}
 NET.peer=p;NET.host=true;
 p.on('open',()=>{if(NET.peer!==p)return;NET.code=code;showCode(code);setSt('hostSt','친구를 기다리는 중')});
 p.on('connection',c=>{if(NET.peer!==p)return;if(NET.conn){c.on('open',()=>{try{c.send({k:'full'})}catch(e){}setTimeout(()=>c.close(),400)});return}bindConn(c)});
 p.on('error',e=>{if(NET.peer!==p)return;if(e.type==='unavailable-id'&&NET.tries++<6){try{p.destroy()}catch(er){}NET.peer=null;tryCode();return}
  if(NET.on&&(e.type==='network'||e.type==='server-error'||e.type==='socket-error'||e.type==='socket-closed'))return; // 이미 연결됐으면 서버는 없어도 돼요
  if(PH==='host')setSt('hostSt',errText(e),1)});
 p.on('disconnected',()=>{if(NET.peer===p&&!NET.on&&PH==='host')try{p.reconnect()}catch(e){}});
}
function joinGo(code){
 netClose();MODE='net';
 if(typeof Peer==='undefined'){setSt('joinSt',errText({type:'browser-incompatible'}),1);return}
 if(navigator.onLine===false){setSt('joinSt','지금 인터넷이 꺼져 있어요. 와이파이를 켜고 다시 눌러 주세요.',1);return}
 setSt('joinSt','방을 찾는 중');
 let p;try{p=new Peer(peerOpts())}catch(e){setSt('joinSt',errText(e),1);return}
 NET.peer=p;NET.host=false;
 p.on('open',()=>{if(NET.peer!==p)return;const c=p.connect(PID(code),{reliable:true,serialization:'json'});bindConn(c);
  NET.timer=setTimeout(()=>{if(!NET.on&&PH==='join'){setSt('joinSt','친구 기기와 이어지지 않아요. 두 기기가 같은 와이파이인지 보고 다시 눌러 주세요.',1);netClose()}},15000)});
 p.on('error',e=>{if(NET.peer!==p)return;if(NET.on&&e.type!=='peer-unavailable')return;if(PH==='join'){setSt('joinSt',errText(e),1);netClose()}});
}
function bindConn(c){
 NET.conn=c;
 c.on('open',()=>{if(NET.conn!==c)return;clearTimeout(NET.timer);NET.on=true;NET.last=performance.now();send({k:'hi',v:PROTO,me:meInfo()})});
 c.on('data',m=>{if(NET.conn!==c||!m||typeof m!=='object')return;NET.last=performance.now();onData(m)});
 c.on('close',()=>{if(NET.conn===c)lost('친구와 연결이 끊겼어요')});
 c.on('error',()=>{if(NET.conn===c&&NET.on)lost('친구와 연결이 끊겼어요')});
}
const meInfo=()=>({pet:MYPET,nm:nameOf(MYPET),f:formOf(MYPET)});
const cleanInfo=i=>({pet:okPet(i&&i.pet),nm:String(i&&i.nm||'친구').slice(0,10),f:Math.max(0,Math.min(2,+(i&&i.f)||0))});
function lost(msg){
 if(!NET.conn&&!NET.peer)return;
 netClose();releaseWake();
 if(MODE!=='net')return;
 if(['lobby','play','res','pause','host','join'].includes(PH)){S=null;V=null;$('mTitle').textContent='앗, 연결이 끊겼어요';$('mText').textContent=msg+'. 와이파이를 확인하고 방을 다시 만들어 주세요.';show('msg');PH='msg'}
}
// 대기실 (방장이 정해서 알려 줘요)
let LOB={hr:'j',h:null,g:null};
function onData(m){
 const k=m.k;
 if(k==='hi'){
  if(m.v!==PROTO){$('mTitle').textContent='게임 버전이 달라요';$('mText').textContent='두 기기 모두 게임을 새로 고침해서 같은 버전으로 맞춰 주세요.';netClose();show('msg');PH='msg';return}
  if(NET.host){LOB={hr:LOB.hr||'j',h:meInfo(),g:cleanInfo(m.me)};send({k:'lob',L:LOB});sfx.link();toLobby()}
  return}
 if(k==='full'){setSt('joinSt','그 방에는 벌써 친구가 있어요.',1);netClose();return}
 if(k==='ping'){send({k:'pong',t:m.t});return}
 if(k==='pong'){NET.lag=performance.now()-m.t;return}
 if(k==='bye'){lost('친구가 그만하기를 눌렀어요');return}
 if(NET.host){
  if(k==='swap'&&PH==='lobby'){LOB.hr=LOB.hr==='j'?'c':'j';send({k:'lob',L:LOB});renderLobby();sfx.ui()}
  else if(k==='pet'&&PH==='lobby'){LOB.g=cleanInfo(m.me);send({k:'lob',L:LOB});renderLobby()}
  else if(k==='go'&&(PH==='lobby'||PH==='res'))startGame();
  else if(k==='tolob'&&PH==='res'){send({k:'tolob'});toLobby()}
  else if(k==='in'&&S&&PH==='play')act(S,LOB.hr==='j'?'c':'j');
  else if(k==='pause'&&S&&PH==='play')setPause(true);
  else if(k==='resume'&&S)setPause(false);
  else if(k==='quit'&&S)endGame();
 }else{
  if(k==='lob'){const first=PH!=='lobby'&&PH!=='res'&&PH!=='play';LOB={hr:m.L.hr==='c'?'c':'j',h:cleanInfo(m.L.h),g:cleanInfo(m.L.g)};if(first){sfx.link();toLobby()}else renderLobby()}
  else if(k==='tolob')toLobby();
  else if(k==='start'){G={mode:'net',pj:okPet(m.pj.pet),pjf:m.pj.f,pc:okPet(m.pc.pet),pcf:m.pc.f,myRole:LOB.hr==='j'?'c':'j'};V=null;resetFx();PH='play';show(null);reqWake()}
  else if(k==='s'&&PH!=='lobby'){onSnap(m)}
  else if(k==='ps'){if(m.on){$('pSt').textContent=m.by===1?'친구가 잠깐 멈췄어요':'';show('pause');PH='pause'}else if(PH==='pause'){show(null);PH='play'}}
  else if(k==='res'){showRes(m.r)}
 }
}
// 친구 기기: 받은 그림 상태
let V=null,VAT=0;
function onSnap(m){
 V={t:m.t,cd:m.cd,d:m.d,sp:m.sp,sc:m.sc,h:m.h,inv:m.inv,g:m.g,dash:m.dash,y:m.y,vy:m.vy,air:m.a,stage:m.st,tr:m.tr,ccd:m.cc,paused:m.p,over:m.ov,
  obs:m.o.map(a=>({id:a[0],k:a[1],v:a[2],x:a[3],w:a[4],h:a[5],y0:a[6],st:a[7],hp:a[8],th:a[9],pt:a[10],c:a[1]!=='low'})),
  its:m.i.map(a=>({id:a[0],k:a[1],x:a[2],y:a[3]}))};
 VAT=performance.now();if(m.e&&m.e.length)fxEv(m.e);
}
let NEV=[],LASTSNAP=0;
function snap(S,evs){return{k:'s',t:+S.t.toFixed(3),cd:+S.cd.toFixed(2),d:Math.round(S.d),sp:Math.round(S.sp),sc:Math.floor(S.sc),h:S.h,inv:+S.inv.toFixed(2),g:S.g,dash:+S.dash.toFixed(2),
 y:+S.y.toFixed(1),vy:Math.round(S.vy),a:S.air,st:S.stage,tr:S.tr,cc:+S.ccd.toFixed(2),p:S.paused,ov:S.over,
 o:S.obs.map(o=>[o.id,o.k,o.v,Math.round(o.x),o.w,o.h,o.y0,o.st,o.hp,o.th,+o.pt.toFixed(2)]),i:S.its.map(i=>[i.id,i.k,Math.round(i.x),Math.round(i.y)]),e:evs}}

// ===== 흐름 =====
let PH='home',MODE='local',S=null,G={mode:'local',pj:'crested',pc:'cat',myRole:'j'};
const OVS=['home','host','join','lobby','pets','rec','guide','res','pause','msg'];
function show(n){try{document.activeElement&&document.activeElement.blur()}catch(e){}for(const o of OVS)$('o-'+o).classList.toggle('on',o===n);$('bar').style.display=(n===null)?'block':'none';if(n)PH=n}
function resetFx(){FX=[];TX=[];PJ=[];BANNER=null;FLASH=0;SHAKE=0}
function toLobby(){PH='lobby';show('lobby');renderLobby()}
function roleBadge(r){return r==='j'?'<span class="role j">점프</span>':'<span class="role c">치우기</span>'}
function renderLobby(){
 const box=$('lob');box.innerHTML='';let cards;
 if(MODE==='local'){cards=[{who:coarse?'왼쪽 사람':'왼쪽 사람 (스페이스·W)',info:{pet:MYPET,nm:nameOf(MYPET)},r:'j',chg:()=>{MYPET=PETS[(PETS.indexOf(MYPET)+1)%6];LS.set('kongCombo.pet',MYPET);renderLobby()}},
  {who:coarse?'오른쪽 사람':'오른쪽 사람 (엔터·L)',info:{pet:P2PET,nm:nameOf(P2PET)},r:'c',chg:()=>{P2PET=PETS[(PETS.indexOf(P2PET)+1)%6];LS.set('kongCombo.pet2',P2PET);renderLobby()}}];
  $('lobTitle').textContent='한 기기로 둘이';$('lobSwap').style.display='none';$('lobSt').textContent='화면 왼쪽은 점프, 오른쪽은 치우기예요'}
 else{const myR=NET.host?LOB.hr:(LOB.hr==='j'?'c':'j'),me=NET.host?LOB.h:LOB.g,fr=NET.host?LOB.g:LOB.h;
  cards=[{who:'나',info:me||meInfo(),r:myR,chg:()=>{MYPET=PETS[(PETS.indexOf(MYPET)+1)%6];LS.set('kongCombo.pet',MYPET);if(NET.host){LOB.h=meInfo();send({k:'lob',L:LOB});renderLobby()}else send({k:'pet',me:meInfo()})}},
   {who:'친구',info:fr||{pet:'cat',nm:'친구'},r:myR==='j'?'c':'j'}];
  $('lobTitle').textContent='친구와 연결됐어요!';$('lobSwap').style.display='';$('lobSt').textContent=(NET.host?'방 '+NET.code+' · ':'')+'둘 중 누가 눌러도 출발해요'}
 for(const cd of cards){const d=document.createElement('div');d.className='pc '+cd.r;
  d.innerHTML=`<div class="who"></div><canvas width="280" height="180"></canvas><div class="nm"></div>${roleBadge(cd.r)}`;
  d.querySelector('.who').textContent=cd.who;d.querySelector('.nm').textContent=cd.info.nm;
  const cc=d.querySelector('canvas').getContext('2d');cc.scale(2,2);cc.translate(72,72);petDraw(cc,cd.info.pet,'',0,false,cd.info.f);
  if(cd.chg){const b=document.createElement('button');b.type='button';b.className='btn sm';b.textContent='친구 바꾸기';b.onclick=()=>{sfx.ui();cd.chg()};d.appendChild(b)}
  box.appendChild(d)}
}
function startGame(){
 S=newWorld();resetFx();
 if(MODE==='local'){G={mode:'local',pj:MYPET,pjf:formOf(MYPET),pc:P2PET,pcf:formOf(P2PET),myRole:'j'}}
 else{const hj=LOB.hr==='j',a=LOB.h,b=LOB.g;const pj=hj?a:b,pc=hj?b:a;G={mode:'net',pj:pj.pet,pjf:pj.f,pc:pc.pet,pcf:pc.f,myRole:LOB.hr};send({k:'start',pj,pc});NEV=[]}
 PH='play';show(null);reqWake();actx();
}
function setPause(on,byMe){
 if(MODE==='net'&&!NET.host){send({k:on?'pause':'resume'});return}
 if(!S||S.over)return;
 if(on){if(S.paused)return;S.paused=1;$('pSt').textContent=byMe||MODE==='local'?'':'친구가 잠깐 멈췄어요';show('pause');PH='pause';if(MODE==='net')send({k:'ps',on:1,by:byMe?1:0})}
 else{if(!S.paused)return;S.paused=0;S.cd=Math.max(S.cd,2.2);show(null);PH='play';if(MODE==='net')send({k:'ps',on:0})}
}
function endGame(){if(MODE==='net'&&!NET.host){send({k:'quit'});return}if(S&&!S.over){S.over=1;S.paused=0;S.ev.push(['over'])}}
function finish(){
 const r={sc:Math.floor(S.sc),d:Math.round(S.d/50),tr:S.tr,cl:S.cl,hop:S.hop,t:Math.round(S.t),pj:G.pj,pc:G.pc};
 if(MODE==='net')send({k:'res',r});
 setTimeout(()=>showRes(r),900);
}
function showRes(r){
 if(PH!=='play'&&PH!=='pause')return;
 releaseWake();
 const sc=Math.max(0,Math.floor(+r.sc||0)),best=RECS.length?RECS[0].s:0;
 RECS.push({s:sc,d:+r.d||0,tr:+r.tr||0,cl:+r.cl||0,hop:+r.hop||0,m:MODE==='net'?'n':'l',pj:okPet(r.pj),pc:okPet(r.pc),at:Date.now()});
 RECS.sort((a,b)=>b.s-a.s);RECS=RECS.slice(0,30);LS.set('kongCombo.recs',RECS);
 $('rScore').textContent=sc;$('rNew').textContent=sc>best?'우리 팀 새 기록!':'최고 기록 '+best;
 $('rTitle').textContent=sc>=3000?'환상의 콤비!':sc>=1200?'우리 팀 최고!':'잘 달렸어요!';
 $('rStats').innerHTML=`<div><b>${+r.d||0}m</b>달린 거리</div><div><b>${(+r.hop||0)+(+r.cl||0)}</b>넘고 치운 것</div><div><b>${+r.tr||0}</b>모은 콩</div>`;
 $('rLobby').textContent=MODE==='net'?'역할 바꾸기':'친구 바꾸기';$('rSt').textContent='';
 show('res');PH='res';
}
// 화면 켜 두기
let WL=null;
async function reqWake(){try{if(navigator.wakeLock&&!WL){WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>{WL=null})}}catch(e){}}
function releaseWake(){try{WL&&WL.release()}catch(e){}WL=null}

// ===== 버튼 =====
const tap=(id,fn)=>$(id).addEventListener('click',()=>{sfx.ui();fn()});
tap('hHost',hostStart);
let JC='';
function renderJoin(){const b=$('joinCode');b.innerHTML='';for(let i=0;i<4;i++){const e=document.createElement('b');e.textContent=JC[i]||'·';if(!JC[i])e.className='e';b.appendChild(e)}$('padGo').disabled=JC.length!==4}
(function(){const pad=$('pad');for(const k of['1','2','3','4','5','6','7','8','9','지우기','0','들어가기']){const b=document.createElement('button');b.type='button';b.textContent=k;
 if(k==='들어가기'){b.className='go';b.id='padGo'}b.onclick=()=>{sfx.ui();padKey(k)};pad.appendChild(b)}})();
function padKey(k){if(k==='지우기')JC=JC.slice(0,-1);else if(k==='들어가기'){if(JC.length===4)joinGo(JC);return}else if(JC.length<4)JC+=k;setSt('joinSt','');renderJoin()}
tap('hJoin',()=>{netClose();JC='';renderJoin();setSt('joinSt','');show('join')});
tap('hLocal',()=>{netClose();MODE='local';toLobby()});
tap('hPet',()=>{renderPets();show('pets')});
tap('hRec',()=>{renderRecs();show('rec')});
tap('hGuide',()=>show('guide'));
tap('hostCancel',()=>{netClose();goHome()});
tap('joinCancel',()=>{netClose();goHome()});
tap('lobSwap',()=>{if(NET.host){LOB.hr=LOB.hr==='j'?'c':'j';send({k:'lob',L:LOB});renderLobby()}else send({k:'swap'})});
tap('lobGo',()=>{if(MODE==='local'||NET.host)startGame();else{send({k:'go'});$('lobSt').textContent='출발해요!'}});
tap('lobLeave',()=>{send({k:'bye'});setTimeout(netClose,150);goHome()});
tap('rAgain',()=>{if(MODE==='local'||NET.host)startGame();else{send({k:'go'});$('rSt').textContent='출발해요!'}});
tap('rLobby',()=>{if(MODE==='local')toLobby();else if(NET.host){send({k:'tolob'});toLobby()}else send({k:'tolob'})});
tap('rHome',()=>{if(MODE==='net'){send({k:'bye'});setTimeout(netClose,150)}goHome()});
tap('pGo',()=>{if(MODE==='local'||NET.host)setPause(false);else send({k:'resume'})});
tap('pEnd',()=>{if(MODE==='local'||NET.host){S.paused=0;show(null);PH='play';endGame()}else send({k:'quit'})});
tap('bPause',()=>setPause(true,true));
tap('mOk',goHome);
for(const b of document.querySelectorAll('[data-back]'))b.addEventListener('click',()=>{sfx.ui();goHome()});
function goHome(){S=null;V=null;releaseWake();show('home');PH='home';renderHome()}
function renderHome(){
 const best=RECS.length?RECS[0].s:0;let s=best?'우리 팀 최고 기록 '+best+'점':'';
 if(DATA_RESET.length)s=(s?s+' · ':'')+'새 버전이라 '+DATA_RESET.map(p=>({rec:'기록',opt:'설정'}[p])).join(', ')+'을(를) 처음부터 시작해요';
 $('hNote').textContent=s;
}
function renderPets(){
 const box=$('petList');box.innerHTML='';
 for(const id of PETS){const b=document.createElement('button');b.type='button';b.className='fr'+(id===MYPET?' on':'');
  b.innerHTML='<canvas width="240" height="160"></canvas><span class="nm"></span><span class="ab"></span>';b.querySelector('.nm').textContent=nameOf(id);b.querySelector('.ab').textContent=EVO[id][formOf(id)].n;
  const c=b.querySelector('canvas').getContext('2d');c.scale(2,2);c.translate(62,66);petDraw(c,id,'',0,false);
  b.onclick=()=>{sfx.ui();MYPET=id;LS.set('kongCombo.pet',MYPET);if(MODE==='local'&&P2PET===id){}renderPets()};box.appendChild(b)}
}
function renderRecs(){
 const box=$('recList');box.innerHTML='';
 if(!RECS.length){box.innerHTML='<div class="rc"><span class="s">아직 기록이 없어요. 친구랑 같이 달려 봐요!</span></div>';return}
 RECS.forEach((r,i)=>{const d=document.createElement('div');d.className='rc';const dt=new Date(r.at);
  d.innerHTML=`<span class="n">${i+1}</span><span class="s">${r.s}점<br><small>${r.d}m · 콩 ${r.tr} · ${r.m==='n'?'두 기기':'한 기기'} · ${dt.getMonth()+1}/${dt.getDate()}</small></span><canvas width="200" height="80" style="width:100px;height:40px"></canvas>`;
  const c=d.querySelector('canvas').getContext('2d');c.scale(.9,.9);c.translate(70,80);petDraw(c,r.pj,'',0,false);c.translate(110,0);petDraw(c,r.pc,'',0,false);
  box.appendChild(d)})
}

// ===== 누르기 =====
function press(role){
 actx();
 if(PH!=='play')return;
 if(MODE==='local'){if(S)act(S,role)}
 else if(NET.host){if(S)act(S,LOB.hr)}
 else send({k:'in'});
}
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(PH!=='play')return;
 if(MODE==='local')press(e.clientX<CW/2?'j':'c');else press(G.myRole)});
addEventListener('keydown',e=>{
 const k=e.key;
 if(PH==='join'){e.preventDefault();if(/^[0-9]$/.test(k))padKey(k);else if(k==='Backspace')padKey('지우기');else if(k==='Enter')padKey('들어가기');return}
 if(PH==='pause'&&(k===' '||k==='Escape')){e.preventDefault();$('pGo').click();return}
 if(PH!=='play')return;
 if(k==='Escape'||k==='p'||k==='P'){setPause(true,true);return}
 if(e.repeat)return;
 const kk=k.toLowerCase();
 if(MODE==='local'){if(k===' '||kk==='w'){e.preventDefault();press('j')}else if(k==='Enter'||kk==='l'){e.preventDefault();press('c')}}
 else if(k===' '||k==='Enter'||k==='ArrowUp'||kk==='w'||kk==='l'){e.preventDefault();press(G.myRole)}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&PH==='play'&&S&&(MODE==='local'||NET.host))setPause(true,true);else if(document.hidden&&PH==='play'&&MODE==='net'&&!NET.host)send({k:'pause'});
 if(!document.hidden&&(PH==='play'))reqWake()});

// ===== 홈 그림 =====
const homeC=$('homeArt');
function drawHome(now){
 const r=homeC.getBoundingClientRect(),w=r.width,h=r.height;if(!w)return;const dp=Math.min(2,devicePixelRatio||1);
 if(homeC.width!==Math.round(w*dp)){homeC.width=Math.round(w*dp);homeC.height=Math.round(h*dp)}
 const c=homeC.getContext('2d');c.setTransform(dp,0,0,dp,0,0);c.clearRect(0,0,w,h);
 const s=Math.min(1.4,h/150),t=now/1000,fr=Math.floor(now/30),jy=Math.max(0,Math.sin(t*3))*40*s;
 c.fillStyle='#86c96f';rr(c,w*.1,h-22*s,w*.8,14*s,7*s);c.fill();
 c.save();c.translate(w*.38,h-18*s-jy);c.scale(s,s);petDraw(c,MYPET,fr%140<6?'blink':'',fr,jy<2);c.restore();
 const bx=w*.66,by=h*.42+Math.sin(t*2)*6;c.fillStyle='rgba(255,180,215,.4)';el(c,bx,by,48*s,44*s);c.strokeStyle='#ffb3d1';c.lineWidth=3;c.beginPath();c.ellipse(bx,by,48*s,44*s,0,0,7);c.stroke();
 c.save();c.translate(bx-6*s,by+24*s);c.scale(.55*s,.55*s);petDraw(c,MYPET===P2PET?PETS[(PETS.indexOf(MYPET)+3)%6]:P2PET,'',fr,false);c.restore();
 c.fillStyle='#ffd84d';star(c,bx+60*s+Math.sin(t*4)*8,by-30*s,10*s);
}

// ===== 돌리기 =====
let LAST=performance.now(),ACC=0;
function loop(now){
 requestAnimationFrame(loop);
 const dt=Math.min(.1,(now-LAST)/1000);LAST=now;
 const owner=MODE==='local'||NET.host;
 if(S&&owner&&(PH==='play'||PH==='pause')){
  if(!S.paused){ACC+=dt;let n=0;while(ACC>=1/60&&n<8){update(S,1/60);ACC-=1/60;n++}if(n>=8)ACC=0}
  const evs=S.ev.splice(0);if(evs.length)fxEv(evs);
  if(MODE==='net'){NEV.push(...evs);if(now-LASTSNAP>=(S.paused||S.over?120:33)){send(snap(S,NEV));NEV=[];LASTSNAP=now}}
  if(S.over&&!S.done){S.done=1;finish()}
 }
 if(PH==='play'||PH==='pause'||(PH==='res'&&(S||V))){updFx(dt);const st=owner?S:V;if(st)drawGame(st,owner?0:Math.min(.12,(now-VAT)/1000),now);else{cx.setTransform(1,0,0,1,0,0);cx.fillStyle='#bdeee6';cx.fillRect(0,0,cv.width,cv.height)}}
 if(PH==='home')drawHome(now);
}
setInterval(()=>{if(!NET.on)return;const now=performance.now();send({k:'ping',t:now});if(now-NET.last>10000)lost('친구 기기에서 소식이 없어요')},1000);
renderHome();requestAnimationFrame(loop);
if('serviceWorker'in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
