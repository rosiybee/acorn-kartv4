const $=id=>document.getElementById(id);
const cv=$('cv'),ctx=cv.getContext('2d');
let D=1,W=0,H=0;
function resize(){D=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D}
addEventListener('resize',resize);resize();

/* ---------- 트랙 ---------- */
const LAPS=3,HW=104,TL=.72;
let CP;
const WB={x:-700,y:-1170,w:2440,h:1330};
let T=[],N=1,SP=1,TRK,TH,BP,BT,BA,BN,RA,RB,bake,decor=[];
const tan=i=>{const a=T[(i+1)%N],b=T[(i-1+N)%N],x=a[0]-b[0],y=a[1]-b[1],l=Math.hypot(x,y);return[x/l,y/l]};
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let R;
const ell=(g,x,y,rx,ry)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()};

const OL='#6a4a58';let LW=2.2;
const B=(x,y,rx,ry,c,sh)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7);ctx.fillStyle=sh;ctx.fill();ctx.lineWidth=LW;ctx.strokeStyle=OL;ctx.lineJoin='round';ctx.stroke();
 ctx.beginPath();ctx.ellipse(x-rx*.1,y-ry*.12,rx*.86,ry*.84,0,0,7);ctx.fillStyle=c;ctx.fill();
 ctx.fillStyle='rgba(255,255,255,.5)';ctx.beginPath();ctx.ellipse(x-rx*.35,y-ry*.45,rx*.22,ry*.14,-.5,0,7);ctx.fill()};
const RR=(x,y,w,h,r,c)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=c;ctx.fill();ctx.lineWidth=LW;ctx.strokeStyle=OL;ctx.lineJoin='round';ctx.stroke()};
const DOT=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7);ctx.fillStyle=c;ctx.fill()};

/* ---------- 바닥(잔디/길/개울/돌다리) ---------- */
/* ---------- 맵 만들기 (TRACKS는 maps.js) ---------- */
function buildTrack(def){
 CP=def.cp;TRK=makeTrack(def);T=TRK.T;N=TRK.N;TH=def.th;const th=TH,rl=def.rl||340;
 let per=0;for(let i=0;i<N;i++)per+=Math.hypot(T[(i+1)%N][0]-T[i][0],T[(i+1)%N][1]-T[i][1]);SP=per/N;
 let BI=0,bd=1e9;T.forEach((p,i)=>{const d=Math.hypot(p[0]-def.bridge[0],p[1]-def.bridge[1]);if(d<bd){bd=d;BI=i}});
 BP=T[BI];BT=tan(BI);BA=Math.atan2(BT[1],BT[0]);BN=[-BT[1],BT[0]];
 RA=[BP[0]-BN[0]*rl,BP[1]-BN[1]*rl];RB=[BP[0]+BN[0]*rl,BP[1]+BN[1]*rl];
 R=rng(def.seed);
bake=(()=>{const c=document.createElement('canvas');c.width=WB.w;c.height=WB.h;const g=c.getContext('2d');g.translate(-WB.x,-WB.y);
 g.fillStyle=th.grass;g.fillRect(WB.x,WB.y,WB.w,WB.h);
 const gc=th.blot;
 for(let i=0;i<240;i++){g.fillStyle=gc[i%4];ell(g,WB.x+R()*WB.w,WB.y+R()*WB.h,40+R()*90,25+R()*55)}
 g.strokeStyle=th.tuft;g.lineWidth=2.5;g.lineCap='round';
 for(let i=0;i<700;i++){const x=WB.x+R()*WB.w,y=WB.y+R()*WB.h;g.beginPath();g.moveTo(x-5,y);g.lineTo(x-2,y-8);g.moveTo(x,y);g.lineTo(x,y-10);g.moveTo(x+5,y);g.lineTo(x+2,y-8);g.stroke()}
 const fc=th.flowers;
 for(let i=0;i<260;i++){const x=WB.x+R()*WB.w,y=WB.y+R()*WB.h;g.fillStyle=fc[i%4];g.strokeStyle='#8a6a70';g.lineWidth=1.5;g.beginPath();g.arc(x,y,5,0,7);g.fill();g.stroke();g.fillStyle='#ffcf5a';g.beginPath();g.arc(x,y,1.8,0,7);g.fill()}
 if(th.extra==='rows'){g.lineCap='round';for(let n=0;n<46;n++){const cx=WB.x+R()*WB.w,cy=WB.y+R()*WB.h,L=120+R()*160;g.lineWidth=10;g.strokeStyle='#b8d466';
   for(let q=-3;q<=3;q++){g.beginPath();g.moveTo(cx-L/2,cy+q*20);g.lineTo(cx+L/2,cy+q*20);g.stroke()}
   for(let q=-3;q<=3;q++)for(let u=-L/2+10;u<L/2;u+=26){g.fillStyle='#ff6b86';g.beginPath();g.arc(cx+u,cy+q*20-2,3.2,0,7);g.fill()}}}
 else if(th.extra==='glow'){for(let n=0;n<140;n++){const x=WB.x+R()*WB.w,y=WB.y+R()*WB.h,gr=g.createRadialGradient(x,y,0,x,y,22);gr.addColorStop(0,'rgba(255,244,168,.85)');gr.addColorStop(1,'rgba(255,244,168,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,22,0,7);g.fill()}}
 for(const[w,col]of[[134,th.water[0]],[118,th.water[1]],[92,th.water[2]]]){g.lineWidth=w;g.strokeStyle=col;g.beginPath();g.moveTo(...RA);g.lineTo(...RB);g.stroke()}
 g.strokeStyle='#ffffffcc';g.lineWidth=3;for(let i=0;i<9;i++){const u=.1+i*.1,x=RA[0]+(RB[0]-RA[0])*u,y=RA[1]+(RB[1]-RA[1])*u;g.beginPath();g.arc(x+(i%2?18:-18),y,10,0,3.14);g.stroke()}
 g.lineCap='butt';g.lineJoin='round';
 const path=()=>{g.beginPath();T.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath()};
 path();g.lineWidth=HW*2+26;g.strokeStyle=th.road.border;g.stroke();
 path();g.lineWidth=HW*2+16;g.strokeStyle='#fff';g.stroke();
 g.setLineDash([26,26]);g.strokeStyle=th.road.curb;g.stroke();g.setLineDash([]);
 path();g.lineWidth=HW*2;g.strokeStyle=th.road.edge;g.stroke();
 path();g.lineWidth=HW*2-16;g.strokeStyle=th.road.main;g.stroke();
 path();g.lineWidth=5;g.setLineDash([22,28]);g.strokeStyle=th.road.dash;g.stroke();g.setLineDash([]);
 // 돌다리
 g.save();g.translate(BP[0],BP[1]);g.rotate(BA);g.lineJoin='round';
 g.lineWidth=4;g.strokeStyle=OL;g.fillStyle='#d9d0e2';g.beginPath();g.roundRect(-84,-HW-12,168,HW*2+24,8);g.fill();g.stroke();
 g.strokeStyle='#b3a7be';g.lineWidth=2;for(let x=-63;x<84;x+=21){g.beginPath();g.moveTo(x,-HW-10);g.lineTo(x,HW+10);g.stroke()}
 for(const y of[-HW-14,HW+4]){g.fillStyle='#cdc3d8';g.strokeStyle=OL;g.lineWidth=3.5;g.beginPath();g.roundRect(-92,y,184,11,5);g.fill();g.stroke()}
 for(const x of[-92,92])for(const y of[-HW-9,HW+9]){g.fillStyle='#b8adc4';g.beginPath();g.arc(x,y,9,0,7);g.fill();g.stroke()}
 g.restore();
 // 출발선
 const t0=tan(0);g.save();g.translate(T[0][0],T[0][1]);g.rotate(Math.atan2(t0[1],t0[0]));
 for(let y=-HW,r=0;y<HW;y+=12,r++)for(let q=0;q<2;q++){g.fillStyle=(r+q)%2?'#6a4a58':'#fff';g.fillRect(-12+q*12,y,12,12)}
 g.restore();
 return c})();

/* ---------- 마을 소품 ---------- */
decor=[];
const dTrack=(x,y)=>{let m=1e9;for(let i=0;i<N;i+=2)m=Math.min(m,Math.hypot(x-T[i][0],y-T[i][1]));return m};
const dRiver=(x,y)=>{const vx=RB[0]-RA[0],vy=RB[1]-RA[1];let t=((x-RA[0])*vx+(y-RA[1])*vy)/(vx*vx+vy*vy);t=Math.max(0,Math.min(1,t));return Math.hypot(x-RA[0]-vx*t,y-RA[1]-vy*t)};
def.s.forEach(([x,y])=>{if(dTrack(x,y)>HW+90)decor.push({x,y,k:'s'})});
def.h.forEach(([x,y,c])=>{if(dTrack(x,y)>HW+90)decor.push({x,y,k:'h',c})});
for(let i=0;i<600&&decor.length<175;i++){const x=WB.x+50+R()*(WB.w-100),y=WB.y+60+R()*(WB.h-110);
 if(dTrack(x,y)<HW+75||dRiver(x,y)<115)continue;const rr=R(),kd=rr<th.mix[0]?'t':rr<th.mix[0]+th.mix[1]?'b':'m';
 if(decor.some(d=>Math.hypot(d.x-x,d.y-y)<(d.k==='s'||d.k==='h'?160:kd==='t'?62:50)))continue;
 decor.push({x,y,k:kd,c:Math.floor(R()*4),s:.85+R()*.4})}
}
let curMap='forest';buildTrack(TRACKS.forest);
function loadMap(id){if(curMap!==id){buildTrack(TRACKS[id]||TRACKS.forest);curMap=id}}
const TREEC=[['#8fdc8a','#5fb866'],['#a8e68a','#76c46a'],['#7fd9b0','#4fb58a'],['#c4eb7e','#8cc857']];
const CAPC=[['#c9b3ff','#9a82e0'],['#ff9bb5','#e0698a'],['#9be8d0','#64c4a8']];
function drawDecor(d,sx,sy,Z){
 const sc=Z*(d.s||1)*(d.k==='t'?1.35:1.25);
 ctx.setTransform(D,0,0,D,0,0);ctx.translate(sx,sy);ctx.scale(sc,sc);LW=2.2/sc;
 ctx.fillStyle='rgba(70,40,60,.18)';ctx.beginPath();ctx.ellipse(0,0,d.k==='s'?40:d.k==='h'?34:d.k==='m'?24:24,10,0,0,7);ctx.fill();
 if(d.k==='t'){const c=TH.trees[d.c%TH.trees.length];RR(-5,-30,10,30,3,'#d9a98a');B(-17,-38,19,17,c[0],c[1]);B(17,-38,19,17,c[0],c[1]);B(0,-56,26,24,c[0],c[1])}
 else if(d.k==='b'){B(-10,-10,18,11,'#7fd98c','#4fb866');B(12,-9,17,10,'#8fe39a','#4fb866');B(0,-16,19,12,'#8fe39a','#4fb866');[[-12,-18],[3,-24],[14,-14],[-3,-11],[9,-8],[-16,-9]].forEach(([x,y])=>{DOT(x,y,4.2,4.2,'#ff4f6d');DOT(x-1.2,y-1.4,1.3,1.3,'#fff')})}
 else if(d.k==='m'){const c=TH.caps[d.c%3];for(const[x,q]of[[-8,1],[16,.7]]){ctx.save();ctx.translate(x,0);ctx.scale(q,q);RR(-5,-14,10,14,4,'#fff3e0');B(0,-18,17,12,c[0],c[1]);DOT(-5,-21,3,2.4,'#fff');DOT(6,-17,2.5,2,'#fff');ctx.restore()}}
 else if(d.k==='h'){const c=TH.caps[d.c%3];RR(-24,-54,48,54,12,'#fff3e0');RR(-7,-28,14,28,7,'#d9a07c');B(14,-38,6,6,'#ffe9a0','#f2c14e');
  B(0,-62,60,36,c[0],c[1]);[[-26,-68,7],[8,-86,8],[32,-62,6],[-4,-58,5]].forEach(([x,y,r])=>DOT(x,y,r,r*.8,'#fff'))}
 else{RR(-32,-50,64,50,10,'#fff0dc');RR(-8,-28,16,28,8,'#e89aa8');B(18,-34,7,7,'#ffe9a0','#f2c14e');
  B(0,-66,50,40,'#ff6f8a','#d9435f');[[-26,-62],[-10,-80],[12,-78],[28,-60],[0,-62],[-16,-50],[18,-48]].forEach(([x,y])=>DOT(x,y,3,2.2,'#ffe9a8'));
  B(-13,-100,11,6,'#7fd98c','#4fb866');B(13,-100,11,6,'#7fd98c','#4fb866');B(0,-104,10,7,'#8fe39a','#4fb866')}
}

/* ---------- 카트 (윗면+옆면이 보이는 스프라이트) ---------- */
const PCOL=['#ff8fab','#7ec8e3','#ffd166','#9be3a0','#c3a6ff','#ffb08a'],ICON={acorn:'🌰',strawberry:'🍓',teacup:'🍵',mushroom:'🍄',lemon:'🍋',blueberry:'🫐'};
function sup(rx,ry,n,tp){const o=[];for(let i=0;i<28;i++){const t=i/28*6.2832,c=Math.cos(t),s=Math.sin(t);let x=rx*Math.sign(c)*Math.abs(c)**(2/n),y=ry*Math.sign(s)*Math.abs(s)**(2/n);if(tp&&x>0)y*=1-tp*x/rx;o.push([x,y])}return o}
const KD={acorn:{sh:sup(27,19,2.4,.15),c:'#e8b878',sd:'#b98a54'},strawberry:{sh:sup(27,20,2.2,.35),c:'#ff6b86',sd:'#c93a58'},
 teacup:{sh:sup(22,22,2,0),c:'#fffaf5',sd:'#b7cde6'},mushroom:{sh:sup(27,22,2.6,0),c:'#c9b3ff',sd:'#8e76d6'},
 lemon:{sh:sup(30,17,1.7,0),c:'#ffe35a',sd:'#d9ae2a'},blueberry:{sh:sup(23,23,2,0),c:'#6f86e8',sd:'#3f55b3'}};
Object.values(KD).forEach(d=>{d.rx=Math.max(...d.sh.map(p=>p[0]));d.ry=Math.max(...d.sh.map(p=>p[1]))});
const HAT={acorn:['#b0764f','#8a5638',1,'#6e4128'],strawberry:['#ff6b86','#c93a58',1,'#5fb866'],teacup:['#fffaf5','#b7cde6',1,'#8fb7e8'],
 mushroom:['#c9b3ff','#8e76d6',1.45,'#fff'],lemon:['#ffe35a','#d9ae2a',1,'#6cc070'],blueberry:['#6f86e8','#3f55b3',1,'#ffe08a']};
function drawKart(k,sx,sy,S){
 const rl=k.roll,rt=rl?rl.t/rl.dur:0;let pt=0,cs=1,lift=0,aa=k.a;
 if(rl){if(rl.type===1)aa+=Math.sin(rt*18)*.09*(1-rt);else if(rl.type===2)pt=.5*Math.sin(Math.PI*Math.min(1,rt));
  else{const th=rl.dir*6.283*rt*rt*(3-2*rt);cs=Math.cos(th);lift=Math.abs(Math.sin(th))*20}}
 const sk=KD[k.skin]?k.skin:'acorn',d=KD[sk],c=Math.cos(aa),s=Math.sin(aa),HK=11,Ls=[0,2.2,4.4,6.6,8.8,11];
 const M=z=>ctx.setTransform(D*S*c,D*S*(TL*s-pt),-D*S*s*cs,D*S*TL*c*cs,D*sx,D*(sy-(z+lift)*S));
 const P=()=>{ctx.beginPath();d.sh.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath()};
 const E=(x,y,rx,ry,col,st)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7);ctx.fillStyle=col;ctx.fill();if(st){ctx.lineWidth=1.5;ctx.strokeStyle=st;ctx.stroke()}};
 ctx.lineJoin='round';
 M(-lift);ctx.fillStyle='rgba(70,40,60,.22)';ctx.beginPath();ctx.ellipse(4,5,d.rx+4,d.ry+4,0,0,7);ctx.fill();
 M(3);for(const x of[-15,15])for(const y of[-1,1]){ctx.beginPath();ctx.ellipse(x,y*(d.ry-1),7.5,4.8,0,0,7);ctx.fillStyle='#5b4a63';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=OL;ctx.stroke()}
 for(const z of Ls){M(z);P();ctx.lineWidth=5;ctx.strokeStyle=OL;ctx.stroke()}
 for(let i=0;i<5;i++){M(Ls[i]);P();ctx.fillStyle=d.sd;ctx.fill()}
 if(sk==='teacup'){M(6);ctx.beginPath();ctx.arc(-d.rx-2,0,6.5,Math.PI/2,Math.PI*1.5);ctx.lineCap='round';ctx.lineWidth=9;ctx.strokeStyle=OL;ctx.stroke();ctx.lineWidth=4.5;ctx.strokeStyle='#fffaf5';ctx.stroke();ctx.lineCap='butt'}
 M(HK);P();ctx.fillStyle=cs<0?'#6b5870':d.c;ctx.fill();ctx.lineWidth=1.8;ctx.strokeStyle=d.sd;ctx.stroke();
 if(cs<0){}else if(sk==='acorn'){E(-4,0,17,17,'#b0764f','#7a4a2e');E(-4,0,3.6,3.6,'#7a4a2e')}
 else if(sk==='strawberry'){[[-12,-11],[-12,11],[0,-13],[0,13],[11,-9],[11,9],[-20,0]].forEach(([x,y])=>E(x,y,2.3,1.6,'#ffe9a8'));
  for(let i=0;i<5;i++){ctx.save();ctx.translate(-6,0);ctx.rotate(i*1.2566);E(8,0,8,3.6,'#7fd98c','#3f9a56');ctx.restore()}}
 else if(sk==='teacup'){E(0,0,15,15,'#e0a46f','#a9c8e8');E(-3,-3,7,5,'#f0c595')}
 else if(sk==='mushroom'){[[-10,-8,5],[5,-12,4],[10,6,5.5],[-9,10,3.5],[-1,0,3]].forEach(([x,y,r])=>E(x,y,r,r*.8,'#fff'))}
 else if(sk==='lemon'){E(d.rx-1,0,3.5,3,'#d9ae2a','#a98318');E(-d.rx+1,0,3.5,3,'#d9ae2a','#a98318');
  [[-8,-5],[4,6],[10,-4],[-16,4],[-2,-8]].forEach(([x,y])=>E(x,y,1.6,1.2,'#f2c335'));ctx.save();ctx.translate(-4,0);ctx.rotate(-.6);E(7,0,9,4,'#7fd98c','#3f9a56');ctx.restore()}
 else{ctx.beginPath();for(let i=0;i<10;i++){const r=i%2?3:7,a=i*.6283-1.57;i?ctx.lineTo(4+Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(4+Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fillStyle='#2f3f95';ctx.fill()}
 E(-6,-7,8,3.5,'rgba(255,255,255,.35)');
 for(const y of[-1,1])E(d.rx-5,y*6.5,2.8,2.4,'#fff6b0',OL);
 // 몸(작게) + 머리(크게)
 ctx.setTransform(D,0,0,D,0,0);LW=1.6+S*1.1;
 const bx=sx-3*c*S,by=sy-(HK+lift)*S-3*s*S*TL,hr=13*S,hy=by-19*S,face=s>-.35&&cs>=0;
 B(bx,by-5*S,7.5*S,7*S,PCOL[k.ci%6],'#8a6b86');
 B(bx,hy,hr,hr,face?'#ffe3cc':'#7a5646',face?'#f0bf9f':'#5a3f33');
 if(face){const fx=bx+c*hr*.42,fy=hy+hr*.12+Math.max(0,s)*hr*.1;
  for(const e of[-1,1]){DOT(fx+e*hr*.32,fy,hr*.13,hr*.2,'#3b2a35');DOT(fx+e*hr*.32+hr*.04,fy-hr*.07,hr*.04,hr*.05,'#fff');DOT(fx+e*hr*.62,fy+hr*.3,hr*.17,hr*.1,'rgba(255,120,150,.5)')}}
 const h=HAT[sk];B(bx,hy-hr*.62,hr*h[2]*1.05,hr*.5,h[0],h[1]);B(bx,hy-hr*1.1,hr*.2,hr*.2,h[3],h[1]);
 return hy-hr*1.3;
}
function tag(k,sx,top){
 ctx.setTransform(D,0,0,D,0,0);ctx.font='bold 14px Jua,sans-serif';ctx.textAlign='center';
 const w=ctx.measureText(k.name).width+16,y=top-10;
 ctx.fillStyle=PCOL[k.ci%6];ctx.beginPath();ctx.roundRect(sx-w/2,y-11,w,21,10);ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=OL;ctx.stroke();
 ctx.lineWidth=3;ctx.strokeStyle=OL;ctx.strokeText(k.name,sx,y+4);ctx.fillStyle='#fff';ctx.fillText(k.name,sx,y+4);
 if(k===me){ctx.beginPath();ctx.moveTo(sx-6,y+10);ctx.lineTo(sx+6,y+10);ctx.lineTo(sx,y+17);ctx.closePath();ctx.fillStyle=PCOL[k.ci%6];ctx.fill();ctx.stroke()}
}

/* ---------- 상태 ---------- */
let fins=[],over=false,shake=0,ws,closed=false,myId=0,room={players:[],host:0,code:''},me=null,remotes=new Map(),racing=false,goTime=0,keys={},ps=[],lastSend=0,last=0,lastC=null,DT=.016,cam={x:0,y:0};
let assist=1;try{const v=localStorage.getItem('assist');if(v!==null)assist=+v}catch{}
const ALAB=['꺼짐','보통','강함'];
function cycleAssist(){assist=(assist+1)%3;try{localStorage.setItem('assist',assist)}catch{}toast('🎮 조작 도우미: '+ALAB[assist]);$('abtn').textContent='🎮 조작 도우미: '+ALAB[assist]}
let AC=null;
function audioInit(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch{}}
function snd(hard,v){if(!AC)return;try{const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=hard?'sine':'triangle';
 o.frequency.setValueAtTime(hard?150:720,t);o.frequency.exponentialRampToValueAtTime(hard?42:260,t+(hard?.28:.06));
 g.gain.setValueAtTime(v*(hard?.9:.3),t);g.gain.exponentialRampToValueAtTime(.001,t+(hard?.32:.08));o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.35);
 if(hard){const n=AC.createBufferSource(),b=AC.createBuffer(1,AC.sampleRate*.12,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);n.buffer=b;const ng=AC.createGain();ng.gain.value=v*.35;n.connect(ng);ng.connect(AC.destination);n.start(t)}}catch{}}
// 충돌 연출: 가벼우면 '톡'+먼지, 세면 '쿵'+별가루, 화면 흔들림은 직접 부딪힌 사람에게만
function hitFx(x,y,s,mine){const hard=s>=COLP.recoilFrom;
 for(let q=0;q<(hard?8:4);q++)ps.push({ty:'d',x,y,z:6,vx:(Math.random()-.5)*(hard?160:80),vy:(Math.random()-.5)*(hard?160:80),vz:20,g:0,l:.45,ml:.45});
 if(hard)for(let q=0;q<8;q++)ps.push({ty:'s',x,y,z:12,vx:(Math.random()-.5)*220,vy:(Math.random()-.5)*220,vz:60+Math.random()*90,g:260,l:.5,ml:.5,c:SC[q%4],ph:q});
 snd(hard,mine?1:.45);if(mine&&hard)shake=Math.min(1,s/450)}
const tx=o=>ws&&ws.readyState===1&&ws.send(JSON.stringify(o));
const show=n=>{['home','lobby'].forEach(s=>$(s).classList.toggle('hide',s!==n));$('hud').classList.toggle('hide',n!=='game')};
const fmt=ms=>{const s=ms/1000;return Math.floor(s/60)+':'+(s%60).toFixed(2).padStart(5,'0')};
function big(txt,ms){const e=$('big');e.textContent=txt;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');clearTimeout(big.t);if(ms)big.t=setTimeout(()=>e.textContent='',ms)}
function toast(m){const e=$('toast');e.textContent=m;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',2500)}

function mk(pl,s){const back=70+(s>>1)*80,n=Math.round(back/SP),i=(N-n)%N,t=tan(i),side=(s&1?1:-1)*34,a=Math.atan2(t[1],t[0]);
 const x=T[i][0]-t[1]*side,y=T[i][1]+t[0]*side;
 return{id:pl.id,name:pl.name,skin:pl.skin,ci:room.players.findIndex(q=>q.id===pl.id),x,y,a,vx:0,vy:0,kx:0,ky:0,w:0,av:0,steer:0,roll:null,g:0,ack:0,p:-n,idx:i,dist:0,drift:0,gauge:0,boost:0,tx:x,ty:y,ta:a,tp:-n,dl:0,bo:0,fin:0,time:0}}

/* ---------- 입력 ---------- */
const KM={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ShiftLeft:'shift',ShiftRight:'shift',Space:'space'};
let dbgCol=false;
addEventListener('keydown',e=>{if(e.code==='KeyH'&&racing&&!e.repeat)cycleAssist();
 if(e.code==='F2'&&!e.repeat){e.preventDefault();dbgCol=!dbgCol;toast('충돌 모양 보기: '+(dbgCol?'켜짐':'꺼짐'))}const k=KM[e.code];if(k){keys[k]=1;if(racing)e.preventDefault()}});
addEventListener('keyup',e=>{const k=KM[e.code];if(k)keys[k]=0});
addEventListener('blur',()=>keys={});

/* ---------- 주행 물리 ---------- */
function step(dt,t){
 const k=me,go=t>=goTime;
 kartStep(k,{go,up:keys.up,down:keys.down,left:keys.left,right:keys.right,shift:keys.shift,space:keys.space,assist},dt,TRK);
 // 겹침만 풀어줌 (충돌 충격은 서버가 한 번만 확정해서 'hit'으로 보내 줌 — 지연이 있어도 모두에게 같은 결과)
 if(go)remotes.forEach(r=>{const c=contactCaps(k,r);if(c){const m1=kartMass(k),m2=kartMass(r);k.x+=c.nx*c.pen*m2/(m1+m2);k.y+=c.ny*c.pen*m2/(m1+m2)}});
 if(!k.fin&&!k.sent&&k.p>=LAPS*N){k.sent=1;tx({t:'fin'})}
 if(go&&k.lost){k.lostT=(k.lostT||0)+dt;if(k.lostT>1.2&&t-(k.lostMsg||0)>3500){k.lostMsg=t;toast('🚧 길에서 너무 멀어요! 코스로 돌아가야 바퀴가 인정돼요')}}else k.lostT=0;
}
const SC=['#fff3a0','#ffd1e8','#ffffff','#ffe08a'];
function emit(k){const c=Math.cos(k.a),s=Math.sin(k.a),sp=Math.hypot(k.vx||0,k.vy||0);
 if((k.g||0)>.12&&sp>60&&Math.random()<.6)for(const sd of[-1,1])ps.push({ty:'l',x:k.x-c*17-s*sd*21,y:k.y-s*17+c*sd*21,z:3,vx:-c*40+(Math.random()-.5)*70,vy:-s*40+(Math.random()-.5)*70,vz:70+Math.random()*70,g:320,l:.5,ml:.5,c:['#6fcf6a','#8fe07a','#4fb866'][(Math.random()*3)|0],ph:Math.random()*6});   // 풀숲에서 바퀴 뒤로 튀는 풀잎
 if(k.dl&&Math.random()<.5)for(const sd of[-1,1])ps.push({ty:'d',x:k.x-c*18-s*sd*20,y:k.y-s*18+c*sd*20,z:3,vx:-c*25+(Math.random()-.5)*40,vy:-s*25+(Math.random()-.5)*40,vz:14+Math.random()*16,g:0,l:.55,ml:.55});
 if(k.bo&&!k.pbo)for(let i=0;i<14;i++){const an=Math.random()*6.283,v=70+Math.random()*130;ps.push({ty:'s',x:k.x,y:k.y,z:12,vx:Math.cos(an)*v,vy:Math.sin(an)*v*.7,vz:60+Math.random()*110,g:260,l:.5+Math.random()*.2,ml:.65,c:SC[i%4],ph:Math.random()*6})}
 if(k.bo&&Math.random()<.7)ps.push({ty:'s',x:k.x-c*26,y:k.y-s*26,z:8,vx:-c*90+(Math.random()-.5)*50,vy:-s*90+(Math.random()-.5)*50,vz:30+Math.random()*50,g:200,l:.3,ml:.3,c:SC[(Math.random()*4)|0],ph:Math.random()*6});
 k.pbo=k.bo}

/* ---------- 그리기 ---------- */
function draw(t){
 const FX0=-690,FX1=1730,FY0=-1150,FY1=140,KS=1.6;
 const Z=Math.min(W/(FX1-FX0),H*.96/((FY1-FY0)*TL)),ox=W/2-(FX0+FX1)/2*Z,oy=H/2-(FY0+FY1)/2*Z*TL+H*.03;
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=TH.grass;ctx.fillRect(0,0,cv.width,cv.height);
 ctx.setTransform(D*Z,0,0,D*Z*TL,D*ox,D*oy);ctx.drawImage(bake,WB.x,WB.y);
 const items=[];
 decor.forEach(d=>{const sx=d.x*Z+ox,sy=d.y*Z*TL+oy;if(sx<-160||sx>W+160||sy<-220||sy>H+160)return;items.push([d.y,()=>drawDecor(d,sx,sy,Z)])});
 [me,...remotes.values()].forEach(k=>items.push([k.y,()=>{const sx=k.x*Z+ox,sy=k.y*Z*TL+oy;tag(k,sx,drawKart(k,sx,sy,KS*Z))}]));
 items.sort((a,b)=>a[0]-b[0]).forEach(i=>i[1]());
 if(dbgCol)drawCol(Z,ox,oy);
 ctx.setTransform(D,0,0,D,0,0);
 ps.forEach(p=>{const x=p.x*Z+ox,y=p.y*Z*TL+oy-Math.max(0,p.z)*Z,a=p.l/p.ml;
  if(p.ty==='d'){ctx.globalAlpha=Math.min(1,a*1.4)*.85;ctx.beginPath();ctx.arc(x,y,(3+10*(1-a))*Z*1.5,0,7);ctx.fillStyle='#fffaf0';ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle='rgba(170,135,120,.55)';ctx.stroke()}
  else if(p.ty==='l'){ctx.globalAlpha=Math.min(1,a*2);ctx.fillStyle=p.c;ctx.beginPath();ctx.ellipse(x,y,7.5*Z,3.6*Z,p.ph+p.l*8,0,7);ctx.fill()}
  else{ctx.globalAlpha=Math.min(1,a*2);const r=(5+4*a)*Z*1.6,ph=p.ph+p.l*9;ctx.beginPath();
   for(let i=0;i<10;i++){const rr=i%2?r*.45:r,an=ph+i*.6283,px=x+Math.cos(an)*rr,py=y+Math.sin(an)*rr;i?ctx.lineTo(px,py):ctx.moveTo(px,py)}
   ctx.closePath();ctx.fillStyle=p.c;ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle='#c99a4a';ctx.stroke()}});
 ctx.globalAlpha=1}
function drawCol(Z,ox,oy){ctx.setTransform(D*Z,0,0,D*Z*TL,D*ox,D*oy);ctx.lineCap='round';
 [me,...remotes.values()].forEach(k=>{const c=capOf(k);ctx.beginPath();ctx.moveTo(c.ax,c.ay);ctx.lineTo(c.bx,c.by);
  ctx.lineWidth=c.r*2;ctx.strokeStyle=k===me?'rgba(255,60,90,.35)':'rgba(60,120,255,.35)';ctx.stroke();
  ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.beginPath();ctx.moveTo(k.x,k.y);ctx.lineTo(k.x+Math.cos(k.a)*40,k.y+Math.sin(k.a)*40);ctx.stroke()});
 ctx.lineCap='butt'}
function rankOf(){const all=[me,...remotes.values()];if(me.fin)return me.fin;let r=all.filter(k=>k.fin).length+1;all.forEach(k=>{if(k!==me&&!k.fin&&k.p>me.p)r++});return r}
function hud(t){
 const lap=Math.min(LAPS,Math.max(1,Math.floor(me.p/N)+1));
 $('hLap').textContent='🏁 '+lap+' / '+LAPS;$('hPos').textContent=rankOf()+'등 / '+(remotes.size+1);
 $('hTime').textContent=me.fin?fmt(me.time):fmt(Math.max(0,t-goTime));
 $('gFill').style.width=me.gauge*100+'%';$('gauge').classList.toggle('full',me.gauge>=1);
 $('gTxt').textContent=me.boost>0?'🔥 부스터!':me.gauge>=1?'SPACE 부스터!':'Shift 드리프트로 채우기';
 const rem=goTime-t,c=rem>3000?'준비!':rem>0?String(Math.ceil(rem/1000)):rem>-800?'GO!':'';
 if(c!==lastC){lastC=c;if(c)big(c,c==='GO!'?800:0)}
}
function frame(t){
 requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000||0);last=t;DT=dt;
 if(!racing||!me)return;
 step(dt,t);
 remotes.forEach(r=>{r.tx+=((r.vx||0)+(r.kx||0))*dt;r.ty+=((r.vy||0)+(r.ky||0))*dt;r.ta+=(r.av||0)*dt;r.kx=(r.kx||0)*Math.exp(-2.8*dt);r.ky=(r.ky||0)*Math.exp(-2.8*dt);if(r.roll){r.roll.t+=dt;if(r.roll.t>=r.roll.dur)r.roll=null}const f=Math.min(1,dt*12);r.x+=(r.tx-r.x)*f;r.y+=(r.ty-r.y)*f;let da=r.ta-r.a;da=Math.atan2(Math.sin(da),Math.cos(da));r.a+=da*f;r.p=r.tp;emit(r)});
 emit(me);
 ps.forEach(p=>{p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=p.g*dt});ps=ps.filter(p=>p.l>0);
 if(t-lastSend>50){lastSend=t;const r=v=>Math.round(v*10)/10;tx({t:'s',x:r(me.x),y:r(me.y),a:Math.round(me.a*100)/100,p:me.p,d:me.dl,b:me.bo,vx:Math.round(me.vx),vy:Math.round(me.vy),kx:Math.round(me.kx),ky:Math.round(me.ky),av:Math.round((me.w||0)*100)/100,og:Math.round((me.g||0)*3),ak:me.ack})}
 draw(t);hud(t);
 if(shake>0){shake=Math.max(0,shake-dt*3.5);cv.style.transform='translate('+((Math.random()-.5)*16*shake)+'px,'+((Math.random()-.5)*16*shake)+'px) scale(1.03)'}else if(cv.style.transform)cv.style.transform='';
}
requestAnimationFrame(frame);

/* ---------- 로비/네트워크 ---------- */
const previews={};
function preview(id){if(previews[id])return previews[id];
 const pts=spline(TRACKS[id].cp,12),c=document.createElement('canvas');c.width=236;c.height=100;const g=c.getContext('2d');
 g.fillStyle=TRACKS[id].th.grass;g.fillRect(0,0,236,100);
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),sc=Math.min(210/(x1-x0),80/(y1-y0));
 const mx=p=>118+(p[0]-(x0+x1)/2)*sc,my=p=>50+(p[1]-(y0+y1)/2)*sc;
 g.lineJoin='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(mx(p),my(p)):g.moveTo(mx(p),my(p)));g.closePath();
 g.lineWidth=13;g.strokeStyle=TRACKS[id].th.road.border;g.stroke();g.lineWidth=9;g.strokeStyle=TRACKS[id].th.road.main;g.stroke();
 g.fillStyle='#ff7b93';g.beginPath();g.arc(mx(pts[0]),my(pts[0]),5,0,7);g.fill();
 return previews[id]=c}
function renderMaps(){const box=$('maps');box.textContent='';const my=(room.players.find(p=>p.id===myId)||{}).vote;
 Object.keys(TRACKS).forEach(id=>{const n=room.players.filter(p=>p.vote===id).length,d=document.createElement('div');d.className='mc'+(my===id?' me':'');
  const t=document.createElement('div'),v=document.createElement('div');t.textContent=TRACKS[id].icon+' '+TRACKS[id].name;v.textContent='🗳️ '+n+'표';
  d.append(preview(id),t,v);d.onclick=()=>tx({t:'vote',map:id});box.append(d)})}
function renderLobby(){renderMaps();
 $('code').textContent=room.code;$('link').value=location.origin+'/?room='+room.code;
 $('cnt').textContent=room.players.length+' / 6명'+(/^(localhost|127\.|192\.168\.)/.test(location.hostname)?'  ⚠️ 지금 주소는 친구가 열 수 없어요. 터널 주소(trycloudflare.com)로 다시 접속해 주세요':'');
 const ul=$('plist');ul.textContent='';
 room.players.forEach((p,i)=>{const li=document.createElement('li');li.style.borderColor=PCOL[i%6];
  li.textContent=ICON[p.skin]+' '+p.name+(p.id===room.host?' 👑':'')+(p.id===myId?' (나)':'');ul.append(li)});
 const h=room.host===myId;$('start').classList.toggle('hide',!h);$('wait').classList.toggle('hide',h)
}
const medal=n=>['🥇','🥈','🥉'][n-1]||n+'등';
function renderBoard(){
 const ol=$('blist');ol.textContent='';$('board').classList.toggle('hide',!fins.length);
 fins.slice().sort((a,b)=>a.place-b.place).forEach(f=>{const li=document.createElement('li');li.textContent=medal(f.place)+' '+f.name+(f.id===myId?' (나)':'')+'  '+fmt(f.time);ol.append(li)});
 if(over)room.players.forEach(p=>{if(!fins.some(f=>f.id===p.id)){const li=document.createElement('li');li.textContent='… '+p.name+' (아직 달리는 중)';ol.append(li)}});
 const host=room.host===myId;$('bagain').classList.toggle('hide',!host);$('bwait').classList.toggle('hide',host||!over)}
function onMsg(m){
 switch(m.t){
 case 'hi':myId=m.id;break;
 case 'err':closed=true;ws.close();alert(m.msg);location.href=location.pathname;break;
 case 'room':room=m;if(m.phase==='lobby'){fins=[];over=false;racing=false;big('',0);show('lobby');renderLobby()}break;
 case 'start':
  loadMap(m.map);if(m.tally)toast('🗺️ '+(TRACKS[m.map]||TRACKS.forest).name+' — '+(m.tally[m.map]||0)+'표로 결정!');
  remotes.clear();ps=[];lastC=null;fins=[];over=false;renderBoard();
  room.players.forEach(pl=>{const k=mk(pl,m.slots[pl.id]);if(pl.id===myId)me=k;else remotes.set(pl.id,k)});
  goTime=performance.now()+m.in;racing=true;show('game');document.activeElement&&document.activeElement.blur();cam.x=me.x;cam.y=me.y;break;
 case 's':{const r=remotes.get(m.id);if(r){r.tx=m.x;r.ty=m.y;r.ta=m.a;r.tp=m.p;r.dl=m.d;r.bo=m.b;r.vx=m.vx;r.vy=m.vy;r.kx=m.kx||0;r.ky=m.ky||0;r.av=m.av||0;r.g=(m.og||0)/3}break}
 case 'hit':{const A=m.a===myId?me:remotes.get(m.a),Bk=m.b===myId?me:remotes.get(m.b);
  m.ev.forEach(e=>{const k=e.id===myId?me:remotes.get(e.id);if(!k)return;
   applyHit(k,e);if(e.id===myId){me.ack=Math.max(me.ack,m.seq);if(e.roll===3)toast('🌀 데굴데굴!')}});
  if(A&&Bk)hitFx(m.px,m.py,m.s,m.a===myId||m.b===myId);break}
 case 'fin':{const k=m.id===myId?me:remotes.get(m.id);if(k){k.fin=m.place;k.time=m.time}
  fins.push({id:m.id,name:k?k.name:'?',place:m.place,time:m.time});renderBoard();
  if(m.id===myId){big(m.place<=3?medal(m.place)+' '+m.place+'등!':m.place+'등으로 완주!',3200);toast('계속 달릴 수 있어요 🏎️')}
  else toast((k?k.name:'친구')+' 님이 '+medal(m.place)+(m.place<=3?' '+m.place+'등':'')+' 완주!');break}
 case 'left':{const r=remotes.get(m.id);if(r)toast(r.name+' 님이 나갔어요');remotes.delete(m.id);break}
 case 'results':over=true;renderBoard();break
 }
}
const inv=(new URLSearchParams(location.search).get('room')||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);
if(inv){$('hint').textContent='친구가 초대했어요! 방 코드: '+inv;$('go').textContent='입장하기'}
const setHint=(m,bad)=>{$('hint').textContent=m;$('hint').style.color=bad?'#e0506f':''};
if(location.protocol==='file:'){setHint('⚠️ 파일을 직접 열면 안 돼요! 터미널에서 npm start 실행 후 브라우저 주소창에 http://localhost:3000 을 입력해 주세요.',1);$('go').disabled=true}
$('go').onclick=()=>{const name=$('nick').value.trim();
 if(!name){setHint('닉네임을 먼저 입력해 주세요!',1);$('nick').focus();return}
 audioInit();$('go').disabled=true;setHint('서버에 연결하는 중… (무료 서버는 처음에 1분 가까이 걸릴 수 있어요)');
 let opened=false;
 const fail=m=>{if(closed)return;closed=true;try{ws.close()}catch{}setHint(m,1);$('go').disabled=false;closed=false};
 try{ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host)}catch(e){return fail('연결 주소가 올바르지 않아요.')}
 const to=setTimeout(()=>{if(!opened)fail('서버에 연결할 수 없어요. 서버가 켜져 있는지, 주소가 맞는지 확인해 주세요.')},70000);
 ws.onopen=()=>{opened=true;clearTimeout(to);tx(inv?{t:'join',room:inv,name}:{t:'create',name})};
 ws.onmessage=e=>onMsg(JSON.parse(e.data));
 ws.onerror=()=>{if(!opened){clearTimeout(to);fail('서버에 연결할 수 없어요. npm start 로 서버를 켠 뒤 http://localhost:3000 으로 접속했는지 확인해 주세요.')}};
 ws.onclose=()=>{if(opened&&!closed){alert('서버와 연결이 끊어졌어요');location.href=location.pathname}}};
$('nick').onkeydown=e=>{if(e.key==='Enter')$('go').click()};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('link').value)}catch{$('link').select();document.execCommand('copy')}toast('초대 링크를 복사했어요!')};
$('link').onclick=e=>e.target.select();
$('start').onclick=()=>tx({t:'start'});
$('abtn').textContent='🎮 조작 도우미: '+ALAB[assist];$('abtn').onclick=cycleAssist;
$('bagain').onclick=()=>{if(over||confirm('아직 경주 중이에요. 모두 대기실로 돌아갈까요?'))tx({t:'reset'});document.activeElement&&document.activeElement.blur()};
$('btitle').onclick=()=>$('blist').classList.toggle('hide');
