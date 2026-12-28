/* Kronos launcher animation library */
(()=>{
const styles=[{"id": "original", "name": "Original", "duration": 4, "ending": "auto", "neon": true}, {"id": "blue", "name": "Electric Blue", "duration": 4, "ending": "auto", "neon": true}, {"id": "pink", "name": "Neon Pink", "duration": 4, "ending": "auto", "neon": true}, {"id": "yellow", "name": "Golden Yellow", "duration": 4, "ending": "auto", "neon": true}, {"id": "red", "name": "Red Arcade", "duration": 5, "ending": "enter", "neon": false}, {"id": "crt", "name": "CRT", "duration": 7.5, "ending": "auto", "neon": false}, {"id": "little", "name": "Little K", "duration": 7, "ending": "auto", "neon": false}, {"id": "spin", "name": "Whirlwind", "duration": 5.2, "ending": "auto", "neon": false}, {"id": "mirage", "name": "Mirage", "duration": 6, "ending": "auto", "neon": false}, {"id": "thud", "name": "Heavyweight", "duration": 5.5, "ending": "auto", "neon": false}, {"id": "signal", "name": "Signal Lost", "duration": 6.1, "ending": "auto", "neon": false}, {"id": "countdown", "name": "Countdown", "duration": 7.4, "ending": "auto", "neon": false}, {"id": "wireframe", "name": "Wireframe", "duration": 6.5, "ending": "auto", "neon": false}, {"id": "stars", "name": "Constellation", "duration": 6.8, "ending": "auto", "neon": false}, {"id": "thunder", "name": "Thunderstruck", "duration": 9.8, "ending": "auto", "neon": false}, {"id": "wild", "name": "Wild Card", "duration": 7.7, "ending": "auto", "neon": false}, {"id": "inferno", "name": "Inferno", "duration": 9.15, "ending": "auto", "neon": false}, {"id": "ancient", "name": "Ancient Ruins", "duration": 7.35, "ending": "auto", "neon": false}];
function gallery(c){
const W=360,H=240,clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const palettes={original:['#f2f7ff','#86acff'],blue:['#c1e9ff','#006eff'],pink:['#ffd3ef','#ff1c9b'],yellow:['#fff7bc','#eac027'],red:['#ff6b72','#ed192d']};


function black(){c.globalAlpha=1;c.fillStyle='#030304';c.fillRect(0,0,W,H)}
function text(str,x,y,size,col,alpha=1,glow=null,align='center',font='Arial, Helvetica, sans-serif',weight='500'){
 c.save();c.globalAlpha=clamp(alpha);c.fillStyle=col;c.font=weight+' '+size+'px '+font;c.textAlign=align;c.textBaseline='middle';if(glow){c.shadowColor=glow;c.shadowBlur=12}c.fillText(str,x,y);c.restore();
}
function letterK(x=90,y=114,size=45,col='#f2f7ff',glow='#80aaff',alpha=1){text('K',x,y,size,col,alpha,glow)}
function rest(alpha=1,col='#f2f7ff',glow='#80aaff'){text('R O N O S',109,114,36,col,alpha,glow,'left');}
function subtitle(alpha=1,col='#cbd9ff',glow='#80aaff'){text('M O B I L E   G A M E   A R C A D E',180,148,9,col,alpha,glow)}
function logo(alpha=1,col='#f2f7ff',glow='#80aaff'){letterK(90,114,45,col,glow,alpha);rest(alpha,col,glow);subtitle(alpha,col,glow)}
function ending(t,d,fade=.7){return 1-clamp((t-(d-fade))/fade)}
function enterBtn(alpha){c.save();c.globalAlpha=clamp(alpha);c.strokeStyle='#d8313f';c.fillStyle='#170608';c.lineWidth=1;c.fillRect(130,172,100,31);c.strokeRect(130,172,100,31);c.restore();text('E N T E R',180,188,11,'#ff4651',alpha,'#e32334','center','monospace','700')}
function neon(t,key,d){
 const [col,glow]=palettes[key],manual=key==='red',pct=t/4*100;
 const stops=[[0,0],[5,0],[5.5,.38],[6.75,.38],[7.25,.05],[8.5,.05],[9,.5],[10.75,.5],[11.25,.07],[13,.07],[13.5,.63],[16.25,.63],[16.75,.1],[20,.1],[20.5,.78],[24.75,.78],[25.25,.12],[30,.12],[30.5,.9],[35,.9],[35.5,.2],[39.5,.2],[40,1],[100,1]];
 let flicker=1;for(let i=1;i<stops.length;i++){if(pct<=stops[i][0]){let u=clamp((pct-stops[i-1][0])/(stops[i][0]-stops[i-1][0]));flicker=mix(stops[i-1][1],stops[i][1],u);break}}
 const r=ease((pct-41)/21),a=manual?1:(pct>=77?0:1),size=38,spacing=6;
 c.save();c.font='500 '+size+'px Arial, Helvetica, sans-serif';const letters=[...'KRONOS'],widths=letters.map(ch=>c.measureText(ch).width);let x=(W-widths.reduce((sum,v)=>sum+v,0)-spacing*5)/2;
 letters.forEach((ch,i)=>{text(ch,x,113,size,col,(i===0?flicker:r)*a,glow,'left');x+=widths[i]+spacing});c.restore();
 subtitle(r*a,col,glow);
 if(manual)enterBtn(ease((t-2.5)/.7));
}
const glyphs={
 K:['10001','10010','10100','11000','10100','10010','10001'],r:['00000','00000','10110','11001','10000','10000','10000'],o:['00000','00000','01110','10001','10001','10001','01110'],n:['00000','00000','10110','11001','10001','10001','10001'],s:['00000','00000','01111','10000','01110','00001','11110'],m:['00000','00000','11010','10101','10101','10101','10101'],b:['10000','10000','10110','11001','10001','10001','11110'],i:['00100','00000','01100','00100','00100','00100','01110'],l:['01100','00100','00100','00100','00100','00100','01110'],e:['00000','00000','01110','10001','11111','10000','01111'],g:['00000','01111','10001','10001','01111','00001','11110'],a:['00000','00000','01110','00001','01111','10001','01111'],c:['00000','00000','01111','10000','10000','10000','01111'],d:['00001','00001','01101','10011','10001','10001','01111'],' ':['00000','00000','00000','00000','00000','00000','00000']
};
function pixels(str,x,y,s,a=1){c.save();c.fillStyle='#f1f0ec';c.globalAlpha=clamp(a);c.shadowColor='#f5f5f5';c.shadowBlur=2;for(let i=0;i<str.length;i++)(glyphs[str[i]]||glyphs[' ']).forEach((r,j)=>[...r].forEach((v,k)=>{if(v==='1')c.fillRect(x+i*6*s+k*s,y+j*s,s,s)}));c.restore()}
const path=[];function pathSeg(ax,ay,bx,by){let len=Math.abs(bx-ax)+Math.abs(by-ay);for(let d=0;d<len;d+=4)path.push([ax+Math.sign(bx-ax)*d,ay+Math.sign(by-ay)*d]);}
pathSeg(214,108,241,108);pathSeg(241,108,241,132);pathSeg(241,132,70,132);pathSeg(70,132,70,160);
function crt(t){c.fillStyle='#eee';if(t<1.6){if(Math.floor(t/.4)%2===0)c.fillRect(70,106,20,4)}
 else if(t<2.95){let n=Math.min(6,1+Math.floor((t-1.6)/.21));pixels('Kronos'.slice(0,n),70,82,4);if(n<6)c.fillRect(70+24*n,106,20,4)}
 else if(t<4.55){pixels('Kronos',70,82,4);let h=Math.min(path.length-1,Math.floor((t-2.95)/1.6*path.length));for(let i=Math.max(0,h-11);i<=h;i++){c.globalAlpha=.15+.85*(1-(h-i)/12);c.fillRect(path[i][0],path[i][1],3,3)}c.globalAlpha=1}
 else{let a=ending(t,7.5,.95),n=Math.min(18,Math.floor((t-4.55)/.075));pixels('Kronos',70,82,4,a);pixels('mobile game arcade'.slice(0,n),70,148,2,a);}
 c.save();c.globalAlpha=.11;c.fillStyle='#000';for(let y=0;y<H;y+=3)c.fillRect(0,y,W,1);c.restore();
}

function robot(x,y,t,front=false,running=false,air=false){
 c.save();c.translate(Math.round(x),Math.round(y));
 // The television is a side profile while running, then turns its screen toward the viewer.
 let w=front?35:27,half=Math.floor(w/2);
 c.fillStyle='#101720';c.fillRect(-half-2,-17,w+4,30);
 c.fillStyle='#566476';c.fillRect(-half,-15,w,26);
 c.fillStyle='#26313e';c.fillRect(-half+3,-12,w-6,20);
 if(front){
   c.fillStyle='#73d4ce';c.fillRect(-13,-10,26,15);
   c.fillStyle='#173c43';c.fillRect(-11,-8,22,11);
   pixels('K',-5,-8,1.5,1);
 }else{
   c.fillStyle='#3e4c5e';c.fillRect(-half+3,-12,w-8,18);
   c.fillStyle='#91a2b1';c.fillRect(half-4,-11,4,16);
   c.fillStyle='#1c2630';c.fillRect(-half+5,-7,7,2);c.fillRect(-half+5,-3,7,2);c.fillRect(-half+5,1,7,2);
 }
 c.fillStyle='#b9c0cb';c.fillRect(-3,-23,3,7);c.fillStyle='#df8052';c.fillRect(-5,-25,7,3);
 // Articulated knees, counter-phased running gait and little pixel boots.
 for(let i=0;i<2;i++){
   let phase=t*17+i*Math.PI,hip=front?(i?8:-8):(i?5:-6),kneeX=hip+(running?Math.sin(phase)*9:air?(i?5:-5):0),kneeY=19+(running?Math.cos(phase)*2:air?-3:0);
   let footX=hip+(running?Math.sin(phase-.9)*12:air?(i?8:-8):0),footY=28-(running?Math.max(0,Math.cos(phase-.25))*8:air?6:0);
   c.strokeStyle=i?'#a3b0bf':'#5d6c7d';c.lineWidth=3.5;c.lineCap='square';c.lineJoin='miter';
   c.beginPath();c.moveTo(hip,10);c.lineTo(Math.round(kneeX),Math.round(kneeY));c.lineTo(Math.round(footX),Math.round(footY));c.stroke();
   c.fillStyle=i?'#b8c5d1':'#748493';c.fillRect(Math.round(footX)-3,Math.round(footY),9,4);
 }
 c.restore();
}
function little(t){
 const stop=1.7,jumpStart=2.12,hit=2.65,land=3.32,exit=4.9,a=ending(t,7,.65);
 let x=-18,y=192,front=false,running=false,air=false;
 if(t<stop){x=mix(-22,90,t/stop);running=true;y-=Math.abs(Math.sin(t*17))*2}
 else if(t<jumpStart){x=90;front=true}
 else if(t<land){x=90;front=true;air=true;if(t<hit)y=mix(192,151,ease((t-jumpStart)/(hit-jumpStart)));else y=mix(151,192,ease((t-hit)/(land-hit)))}
 else{x=mix(90,400,clamp((t-land)/(exit-land)));running=true;y-=Math.abs(Math.sin(t*17))*2}
 if(t>=hit){
  let lit=ease((t-hit)/.16)*a;
  letterK(90,114,45,'#f0f9ff','#6faeff',lit);
  c.save();c.globalAlpha=lit*Math.max(0,1-(t-hit)/.7);c.strokeStyle='#a0c8ff';c.shadowColor='#63b0ff';c.shadowBlur=9;c.lineWidth=1.5;c.strokeRect(66,87,48,53);c.restore();
  if(t-hit<.32){c.save();c.globalAlpha=1-(t-hit)/.32;c.strokeStyle='#e5f8ff';for(let i=0;i<5;i++){let dx=(i-2)*7,dy=(t-hit)*20;c.beginPath();c.moveTo(90+dx,140);c.lineTo(90+dx*1.5,143+dy);c.stroke()}c.restore()}
 }
 if(t<exit)robot(x,y,t,front,running,air);
 if(t>=exit){let r=ease((t-exit)/.65)*a;rest(r);subtitle(r)}
}

function whirlwind(t){let a=ending(t,5.2,.7);if(t<1.8){let u=ease(t/1.8);c.save();c.translate(180,120);c.rotate((1-u)*-Math.PI*13);text('K',0,0,9+300*u,'#f2f7ff',u,'#80aaff');c.restore()}else if(t<2.65){let u=ease((t-1.8)/.85);letterK(mix(180,90,u),mix(120,114,u),mix(309,45,u));}else{letterK(90,114,45,'#f2f7ff','#80aaff',a);rest(ease((t-2.65)/.6)*a);subtitle(ease((t-2.65)/.8)*a)}}
const off=document.createElement('canvas');off.width=W;off.height=H;const ox=off.getContext('2d');ox.fillStyle='#eff6ff';ox.font='500 40px Arial';ox.textAlign='center';ox.textBaseline='middle';ox.fillText('K R O N O S',180,112);ox.font='10px Arial';ox.fillText('M O B I L E   G A M E   A R C A D E',180,148);
function mirage(t){let u=ease(t/4.6),scale=.08+.92*u,amp=(1-u)*20,opacity=(.13+.87*u)*ending(t,6,.65);c.save();c.globalAlpha=opacity;for(let row=0;row<240;row+=2){let w=W*scale,y=120+(row-120)*scale,offset=Math.sin(row*.175-t*5)*amp;c.drawImage(off,0,row,W,2,(W-w)/2+offset,y,w,Math.max(1,2*scale+.3))}c.restore()}

function thud(t){
 let a=ending(t,5.5,.65),offset;
 if(t<.45)offset=-235;
 else if(t<1.7){let p=(t-.45)/1.25;offset=mix(-235,0,p*p)}
 else if(t<2.15){let p=(t-1.7)/.45;offset=-25*Math.sin(p*Math.PI)}
 else if(t<2.45){let p=(t-2.15)/.3;offset=-7*Math.sin(p*Math.PI)}
 else offset=0;
 let shake=t>1.7&&t<2.02?Math.sin((t-1.7)*85)*4*(1-(t-1.7)/.32):0;
 c.save();c.translate(shake,offset);logo(a);c.restore();
 if(t>1.7&&t<2.4){c.save();c.globalAlpha=(1-(t-1.7)/.7)*.45;c.fillStyle='#d0d9e3';for(let j=0;j<18;j++){let v=(t-1.7)*55,dx=(j-9)*v*.27;c.fillRect(180+dx,164-Math.sin(j*2)*v*.16,2,2)}c.restore()}
}

function hash(n){let v=Math.sin(n*127.1+17.3)*43758.5453;return v-Math.floor(v)}
function signal(t){if(t<1.25){c.fillStyle='#121215';c.fillRect(0,0,W,H);const tick=Math.floor(t*10);for(let j=0;j<1500;j++){let x=hash(j*3+tick)*W,y=hash(j*3+1+tick)*H,g=40+Math.floor(hash(j*3+2+tick)*125);c.fillStyle='rgb('+g+','+g+','+g+')';c.fillRect(x,y,2+hash(j+7)*5,1)}text('NO SIGNAL',180,120,16,'#eee',1,null,'center','monospace','700')}
 else if(t<2.45){let colors=['#b6b6a8','#d2c449','#55c4c5','#55ac64','#aa62a3','#bc4d52','#4163af'];colors.forEach((v,i)=>{c.fillStyle=v;c.fillRect(i*W/7,30,W/7,145)});c.fillStyle='#181818';c.fillRect(0,175,W,65);for(let i=0;i<7;i++){c.fillStyle=i%2?'#111':'#999';c.fillRect(i*W/7,180,W/7,17)}text('SYNC…',180,217,11,'#eee',1,null,'center','monospace')}
 else if(t<3.45){let u=ease((t-2.45));c.save();c.translate(Math.sin(t*30)*11*(1-u),0);logo(u,'#f2f7ff','#caaaff');c.restore();c.save();c.globalAlpha=(1-u)*.35;c.fillStyle='#aaa';for(let i=0;i<5;i++)c.fillRect(0,hash(i+Math.floor(t*8))*H,W,2);c.restore()}
 else logo(ending(t,6.1,.8));c.save();c.globalAlpha=.1;c.fillStyle='#000';for(let y=0;y<H;y+=3)c.fillRect(0,y,W,1);c.restore()}
const seg={a:[.12,0,.88,0],b:[1,.12,1,.43],c:[1,.57,1,.88],d:[.12,1,.88,1],e:[0,.57,0,.88],f:[0,.12,0,.43],g:[.12,.5,.88,.5],h:[.07,.05,.46,.47],i:[.93,.05,.54,.47],j:[.07,.95,.46,.53],k:[.93,.95,.54,.53],l:[.5,.08,.5,.43],m:[.5,.57,.5,.92]};
const digits={3:'abcdg',2:'abdeg',1:'bc',0:'abcdef'},ledLetters={K:'efik',R:'abefgk',O:'abcdef',N:'bcefhk',S:'afgcd'};
function points(name,x,y,w,h){let q=seg[name];return [x+q[0]*w,y+q[1]*h,x+q[2]*w,y+q[3]*h]}
function led(p,thick,alpha=1,dim=false){c.save();c.globalAlpha=alpha;c.strokeStyle=dim?'#1b090b':'#ff353d';c.lineCap='square';c.lineWidth=thick;c.shadowColor=dim?'transparent':'#ff353d';c.shadowBlur=dim?0:thick*1.65;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(p[2],p[3]);c.stroke();if(!dim){c.shadowBlur=0;c.strokeStyle='#ff999a';c.lineWidth=Math.max(.7,thick*.22);c.globalAlpha=alpha*.66;c.stroke()}c.restore()}
const zero=[...digits[0]].map(s=>points(s,150,71,60,100)),targets=[];[...'KRONOS'].forEach((ch,i)=>[...ledLetters[ch]].forEach(s=>targets.push(points(s,59+i*43,85,33,48))));
function countdown(t){if(t<3.35){let n=t<1?3:t<2?2:t<3?1:0;for(let k of 'abcdefg')led(points(k,150,71,60,100),8,1,true);for(let k of digits[n])led(points(k,150,71,60,100),8)}else if(t<4.75){let s=ease((t-3.35)/1.4);targets.forEach((p,i)=>led(p.map((v,j)=>mix(zero[i%zero.length][j],v,s)),mix(8,4,s),Math.min(1,.42+s*1.1)))}else{let a=ending(t,7.4,.85);targets.forEach(p=>led(p,4,a));text('M O B I L E   G A M E   A R C A D E',180,155,10,'#f88185',ease((t-4.75)/.7)*a,'#ff353d','center','monospace')}}
const outline=[[-25,-42],[-13,-42],[-13,-9],[17,-42],[32,-42],[-1,0],[34,42],[17,42],[-13,10],[-13,42],[-25,42]];

function wireframe(t){
 let a=ending(t,6.5,.7);
 if(t<3.7){
  let u=ease(t/3.7);
  c.save();c.globalAlpha=(1-ease((t-2.7)/1))*.34;c.strokeStyle='#279e83';c.lineWidth=.7;
  for(let i=0;i<12;i++){let y=160+Math.pow(i/11,2)*90;c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
  for(let i=-8;i<=8;i++){c.beginPath();c.moveTo(180+i*6,160);c.lineTo(180+i*50,H);c.stroke()}c.restore();
  const theta=mix(-.82,0,u),scale=mix(1.35,.49,u),cx=mix(180,90,u),cy=mix(101,114,u),depth=mix(12,0,u);
  function project(p,z){let x=p[0]*Math.cos(theta)+z*Math.sin(theta),zd=-p[0]*Math.sin(theta)+z*Math.cos(theta),pers=1+zd*.006;return [cx+x*scale*pers,cy+p[1]*scale*pers]}
  const front=outline.map(p=>project(p,-depth)),back=outline.map(p=>project(p,depth));
  c.save();c.strokeStyle='#65f4c8';c.shadowColor='#21c999';c.shadowBlur=6;c.lineWidth=1.5;
  [front,back].forEach(vertices=>{c.beginPath();vertices.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.stroke()});
  front.forEach((p,i)=>{c.beginPath();c.moveTo(...p);c.lineTo(...back[i]);c.stroke()});c.restore();
 }else{
  let lit=ease((t-3.7)/.33);
  letterK(90,114,45,'#d4fff0','#34eeb8',lit*a);
  rest(ease((t-4.03)/.75)*a,'#d4fff0','#34eeb8');subtitle(ease((t-4.35)/.65)*a,'#d4fff0','#34eeb8');
 }
}
// Each letter is a separate constellation made out of actual star vertices.
const constellations={
 K:[[[0,0],[0,.5],[0,1]],[[1,0],[0,.5],[1,1]]],
 R:[[[0,1],[0,0],[.75,0],[1,.18],[1,.38],[.75,.5],[0,.5]],[[.38,.5],[1,1]]],
 O:[[[.25,0],[.75,0],[1,.25],[1,.75],[.75,1],[.25,1],[0,.75],[0,.25],[.25,0]]],
 N:[[[0,1],[0,0],[1,1],[1,0]]],
 S:[[[1,0],[.22,0],[0,.23],[.22,.46],[.78,.54],[1,.77],[.78,1],[0,1]]]
};
const csLines=[],csStars=[];[...'KRONOS'].forEach((ch,i)=>{
 const base=55+i*43;
 constellations[ch].forEach(poly=>{const points=poly.map(p=>[base+p[0]*31,91+p[1]*47]);points.forEach(p=>{if(!csStars.some(q=>q[0]===p[0]&&q[1]===p[1]))csStars.push(p)});for(let z=1;z<points.length;z++)csLines.push([points[z-1],points[z]]);});
});
function stars(t){
 let a=ending(t,6.8,.8);
 for(let i=0;i<86;i++){let x=hash(i*4)*W,y=hash(i*4+1)*H,s=hash(i*4+2);c.save();c.globalAlpha=(.13+.5*s)*a;c.fillStyle='#d8e7ff';c.fillRect(x,y,s>.88?2:1,s>.88?2:1);c.restore()}
 // All stars are visible right from the first frame; only their connections reveal the letters.
 csStars.forEach((p,i)=>{c.save();c.globalAlpha=(.67+.2*Math.sin(t*2+i))*a;c.fillStyle='#fff';c.shadowColor='#83b9ff';c.shadowBlur=5;c.beginPath();c.arc(...p,1.3,0,Math.PI*2);c.fill();c.restore()});
 let n=clamp((t-1.0)/3.35)*csLines.length;
 c.save();c.strokeStyle='#b8dcff';c.shadowColor='#78adff';c.shadowBlur=5;c.lineWidth=1.25;c.globalAlpha=a;
 csLines.forEach(([p,q],i)=>{let u=clamp(n-i);if(u<=0)return;c.beginPath();c.moveTo(...p);c.lineTo(mix(p[0],q[0],u),mix(p[1],q[1],u));c.stroke()});c.restore();
 // Let the completed word sit fully connected before any subtitle appears.
 if(n>=csLines.length && t>=4.9)subtitle(ease((t-4.9)/.7)*a,'#c6dbff','#7db2ff');
}
// Original angular, hand-cut letterforms rather than an existing band's logo.
const jagged={
 K:[[0,-.09],[.26,.06],[.23,.41],[.82,-.08],[1,.06],[.51,.51],[1.09,1.13],[.65,.92],[.23,.61],[.18,1.1],[0,.89]],
 R:[[0,-.07],[.72,.02],[1,.19],[.88,.43],[.53,.57],[1.08,1.11],[.67,.93],[.24,.64],[.2,1.09],[0,.88]],
 O:[[.14,-.09],[.67,.03],[1.02,.21],[.88,.74],[.71,1.11],[.18,.91],[-.03,.66],[.02,.23]],
 N:[[0,-.1],[.27,.02],[.78,.66],[.73,.14],[1.03,-.12],[.95,1.12],[.7,.94],[.2,.31],[.26,.85],[-.04,1.13]],
 S:[[1.08,-.13],[.13,.02],[-.06,.34],[.16,.52],[.75,.64],[.66,.75],[-.08,1.11],[.83,.96],[1.05,.68],[.83,.46],[.29,.34],[.37,.24],[.86,.19]]
};
const holes={R:[[.25,.23],[.66,.23],[.75,.29],[.61,.4],[.25,.4]],O:[[.35,.19],[.72,.27],[.68,.61],[.53,.79],[.32,.65],[.24,.48]]};
function jaggedWord(alpha,glow){
 c.save();c.globalAlpha=clamp(alpha);c.fillStyle='#f6f8ff';c.shadowColor='#92bfff';c.shadowBlur=glow;
 [...'KRONOS'].forEach((ch,i)=>{let x=52+i*43,y=94,w=34,h=48;function polygon(poly){poly.forEach((p,j)=>j?c.lineTo(x+p[0]*w,y+p[1]*h):c.moveTo(x+p[0]*w,y+p[1]*h));c.closePath()}c.beginPath();polygon(jagged[ch]);if(holes[ch])polygon(holes[ch]);c.fill('evenodd')});c.restore();
}
function softLightning(t){
 const flashes=[.65,1.63,2.52];let intensity=0;
 flashes.forEach(f=>{let u=t-f;if(u>=0&&u<.56)intensity+=Math.exp(-u*12)*.32});
 if(intensity>0){c.save();c.globalAlpha=intensity;let g=c.createRadialGradient(180,12,0,180,30,180);g.addColorStop(0,'#9baac2');g.addColorStop(.48,'#3b465b');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,W,150);
 for(let i=0;i<12;i++){let x=hash(i*7)*W,y=hash(i*7+1)*75;c.fillStyle='#161b26';c.beginPath();c.ellipse(x,y,35+hash(i)*43,9+hash(i+2)*25,0,0,Math.PI*2);c.fill()}c.restore()}
}
const lightning=[[125,-6],[133,20],[107,37],[118,49],[72,69],[84,75],[69,96]];
function thunder(t){
 softLightning(t);if(t<3.45)return;
 let j=t-3.45,a=ending(t,9.8,.9),reveal=ease(j/.10)*a,glow=mix(27,7,ease(j/.95));
 // A single strike lands on the first letter; the electrical arcs travel down the title.
 if(j<.68){let o=Math.max(0,1-j/.68);c.save();c.globalAlpha=o*.24;let g=c.createRadialGradient(79,91,0,79,91,165);g.addColorStop(0,'#b8d6ff');g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,W,H);c.restore()}
 jaggedWord(reveal,glow);
 if(j<1.05){let o=Math.exp(-j*3.1);c.save();c.globalAlpha=o;c.strokeStyle='#bcdcff';c.shadowColor='#8ebdff';c.shadowBlur=16;c.lineWidth=2.3;c.lineJoin='miter';c.beginPath();lightning.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();
 c.strokeStyle='#e9f6ff';c.lineWidth=1;c.stroke();
 c.beginPath();c.moveTo(107,37);c.lineTo(135,48);c.lineTo(144,65);c.stroke();c.beginPath();c.moveTo(72,69);c.lineTo(52,78);c.lineTo(47,92);c.stroke();
 for(let i=0;i<6;i++){let x=63+i*43,y=102;let v=Math.floor(j*12)+i;c.beginPath();c.moveTo(x-8,y-7);c.lineTo(x+hash(v)*13,y+hash(v+6)*13);c.lineTo(x+14,y-4);c.lineTo(x+26,y+hash(v+2)*20);c.stroke()}c.restore();}
 subtitle(ease((j-1.25)/.9)*a,'#d5e2ff','#91bbff');
}

const render={crt,little,spin:whirlwind,mirage,thud,signal,countdown,wireframe,stars,thunder};

return function(id,t,d){black();const fn=render[id];if(fn)fn(t);else neon(t,id,d)};
}

function wild(c,W,H){
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const hash=n=>{let x=Math.sin(n*124.7+6.3)*43758.51;return x-Math.floor(x)};
const faceCache=new Map;const suits=['♠','♥','♣','♦'],ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
function roundrect(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function faceTexture(rank,suit,hero=false){const key=rank+suit+(hero?'hero':'');if(faceCache.has(key))return faceCache.get(key);let o=document.createElement('canvas');o.width=180;o.height=252;let a=o.getContext('2d');a.fillStyle='#f1eddf';roundrect(a,1,1,178,250,12);a.fill();a.strokeStyle='#cfc5b3';a.lineWidth=1.6;a.stroke();const red=suit==='♥'||suit==='♦',ink=red?'#8f282d':'#17232d';a.fillStyle=ink;
 function corner(){a.textAlign='center';a.font='bold 22px Georgia';a.fillText(rank,19,30);a.font='21px Georgia';a.fillText(suit,19,49)}
 corner();a.save();a.translate(180,252);a.rotate(Math.PI);corner();a.restore();
 if(hero){a.strokeStyle='#b79a62';a.lineWidth=1.2;roundrect(a,38,49,104,154,7);a.stroke();a.fillStyle='#9d7c44';a.textAlign='center';a.font='25px Georgia';a.fillText('♛',90,83);a.strokeStyle='#b79a62';a.beginPath();a.moveTo(55,91);a.lineTo(125,91);a.stroke();a.fillStyle='#17232d';a.font='bold 22px Georgia';a.fillText('KRONOS',90,120);a.font='11px Georgia';a.fillText('MOBILE GAME',90,140);a.fillText('ARCADE',90,155);a.strokeStyle='#b79a62';a.beginPath();a.moveTo(55,168);a.lineTo(125,168);a.stroke();a.fillStyle='#9d7c44';a.font='22px Georgia';a.fillText('♠',90,191)}
 else{a.textAlign='center';a.font='45px Georgia';if(rank==='A')a.fillText(suit,90,139);else if('JQK'.includes(rank)){a.font='bold 66px Georgia';a.fillText(rank,90,143);a.font='25px Georgia';a.fillText(suit,90,172)}else{a.font='27px Georgia';let n=Number(rank),rows=Math.ceil(n/2);for(let i=0;i<n;i++){let col=i%2,row=Math.floor(i/2),x=n%2&&i===n-1?90:col?115:65,y=66+row*(114/Math.max(1,rows-1));a.fillText(suit,x,y)}}}
 faceCache.set(key,o);return o}
function backTexture(){let o=document.createElement('canvas');o.width=180;o.height=252;let a=o.getContext('2d');a.fillStyle='#e6dfd0';roundrect(a,1,1,178,250,12);a.fill();a.fillStyle='#762331';roundrect(a,9,9,162,234,8);a.fill();a.save();roundrect(a,12,12,156,228,6);a.clip();a.strokeStyle='#c98184';a.lineWidth=.9;for(let x=-260;x<250;x+=15){a.beginPath();a.moveTo(x,0);a.lineTo(x+252,252);a.stroke();a.beginPath();a.moveTo(x+252,0);a.lineTo(x,252);a.stroke()}a.restore();a.strokeStyle='#eedbd3';a.lineWidth=1.5;roundrect(a,20,20,140,212,5);a.stroke();a.fillStyle='#e8d4b7';a.beginPath();a.moveTo(90,78);a.lineTo(128,126);a.lineTo(90,174);a.lineTo(52,126);a.closePath();a.fill();a.fillStyle='#762331';a.beginPath();a.moveTo(90,86);a.lineTo(120,126);a.lineTo(90,166);a.lineTo(60,126);a.closePath();a.fill();a.textAlign='center';a.fillStyle='#f0dfc9';a.font='bold 25px Georgia';a.fillText('K',90,135);return o}
const back=backTexture(),heroFace=faceTexture('K','♠',true),cards=Array.from({length:100},(_,i)=>({x:-25+hash(i*9)*410,start:hash(i*9+1)*3.05,fall:.55+hash(i*9+2)*.65,size:i%7===0?108+hash(i*9+3)*36:i%3===0?67+hash(i*9+3)*29:31+hash(i*9+3)*32,roll:(hash(i*9+4)-.5)*2.2,yaw:(hash(i*9+5)<.5?0:Math.PI)+(hash(i*9+6)-.5)*2.7,pitch:.38+hash(i*9+7)*.8,phase:hash(i*9+8)*6.28,front:faceTexture(ranks[i%13],suits[Math.floor(i/3)%4])}));
function card(x,y,w,roll,yaw,pitch,front,z=1){
 const cos=Math.cos(yaw),sx=Math.abs(cos),sy=Math.max(.12,Math.abs(Math.cos(pitch))),h=w*1.4;
 c.save();c.translate(x,y);c.rotate(roll);c.transform(Math.max(.025,sx),0,Math.sin(yaw)*.22,sy,0,0);c.globalAlpha=clamp(z);
 c.shadowColor='#000';c.shadowBlur=9;c.shadowOffsetY=4;c.drawImage(cos>=0?front:back,-w/2,-h/2,w,h);c.shadowBlur=0;c.shadowOffsetY=0;
 c.strokeStyle='#e2d8c0';c.lineWidth=.35;roundrect(c,-w/2,-h/2,w,h,Math.max(1,w*.05));c.stroke();c.restore();
}
function draw(t){
 c.fillStyle='#020304';c.fillRect(0,0,W,H);
 const fade=1-clamp((t-6.8)/.85);
 for(const p of [...cards].sort((a,b)=>a.size-b.size)){
  let u=(t-p.start)/p.fall;if(u<0||u>1.15)continue;
  let y=mix(-p.size*1.1,H+p.size*1.1,u*u*.63+u*.37),x=p.x+Math.sin(u*6+p.phase)*22;
  let yaw=p.yaw+Math.sin(t*5+p.phase)*1.15,roll=p.roll+Math.sin(u*10+p.phase)*.65;
  card(x,y,p.size,roll,yaw,p.pitch+Math.sin(p.phase+t*2)*.13,p.front,fade)
 }
 // One card drops among the others, abruptly arrests its descent, then turns face-on.
 let heroT=t-1.58;
 if(heroT>=0){
   let y,w,roll,yaw,pitch;
   if(t<2.53){let u=clamp(heroT/.95);y=mix(-80,H/2,u*u*.7+u*.3);w=mix(54,88,u);roll=mix(-.48,-.24,u);yaw=Math.PI-.42+Math.sin(u*4)*.13;pitch=.73}
   else if(t<3.78){let u=ease((t-2.53)/1.25);y=H/2;w=mix(88,132,u);roll=mix(-.24,0,u);yaw=mix(Math.PI-.42,0,u);pitch=mix(.73,0,u)}
   else{y=H/2;w=132;roll=0;yaw=0;pitch=0}
   card(180+Math.sin(heroT*2)*Math.max(0,2.53-t)*4,y,w,roll,yaw,pitch,heroFace,fade);
 }
}

return draw;
}

function inferno(c,W,H){
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const rw=180,rh=Math.ceil(H/2),fire=document.createElement('canvas');fire.width=rw;fire.height=rh;const fc=fire.getContext('2d'),image=fc.createImageData(rw,rh),data=image.data;
function rand(n){let v=Math.sin(n*127.1+21.3)*43758.5453;return v-Math.floor(v)}
function hsh(x,y){let n=Math.imul(x,374761393)+Math.imul(y,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295}
function noise(x,y){let ix=Math.floor(x),iy=Math.floor(y),a=x-ix,b=y-iy;a=a*a*(3-2*a);b=b*b*(3-2*b);return mix(mix(hsh(ix,iy),hsh(ix+1,iy),a),mix(hsh(ix,iy+1),hsh(ix+1,iy+1),a),b)}
function fbm(x,y){return .57*noise(x,y)+.28*noise(x*2.08+12,y*2.08+7)+.15*noise(x*4.1-7,y*4.1+20)}
const name='KRONOS',centers=[73,116,159,202,245,288],base=H/2-4,mask=document.createElement('canvas');
mask.width=rw;mask.height=rh;let mc=mask.getContext('2d');mc.fillStyle='white';mc.font='900 24px Arial, Helvetica, sans-serif';mc.textAlign='center';mc.textBaseline='middle';[...name].forEach((ch,i)=>mc.fillText(ch,centers[i]/2,base/2));
const bits=mc.getImageData(0,0,rw,rh).data,top=new Int16Array(rw),bottom=new Int16Array(rw);top.fill(200);bottom.fill(-1);
for(let x=0;x<rw;x++)for(let y=0;y<rh;y++){if(bits[(y*rw+x)*4+3]>80){top[x]=Math.min(top[x],y);bottom[x]=Math.max(bottom[x],y)}}
// A flame source exists only at the uppermost contour of each individual letter.
const crown=new Float32Array(rw),crownY=new Float32Array(rw);crownY.fill(200);
centers.forEach(center=>{
 const mid=center/2,lo=Math.max(0,Math.floor(mid-11)),hi=Math.min(rw-1,Math.ceil(mid+11));let highest=200;
 for(let x=lo;x<=hi;x++)highest=Math.min(highest,top[x]);
 for(let x=lo;x<=hi;x++)if(top[x]<highest+4.8){
  crown[x]=Math.max(crown[x],1-clamp((top[x]-highest)/5.5)*.68);
  crownY[x]=top[x];
 }
});
const palette=[[0,0,0],[30,1,0],[112,9,0],[209,33,2],[255,85,4],[255,159,22],[255,216,94],[255,247,202]];
function fireColor(v,alpha,idx){
 const u=clamp(v)*7,k=Math.min(6,Math.floor(u)),p=u-k,a=palette[k],b=palette[k+1];
 data[idx]=mix(a[0],b[0],p);data[idx+1]=mix(a[1],b[1],p);data[idx+2]=mix(a[2],b[2],p);data[idx+3]=255*clamp(alpha);
}
function volume(t,height,power,lift,letterPower){
 for(let y=0;y<rh;y++){
  const z=rh-y,adv=y*.069+t*3.3;
  for(let x=0;x<rw;x++){
   let i=(y*rw+x)*4,warp=(noise(x*.043+t*.33,y*.072+t*1.6)-.5)*5.5;
   let n=fbm(x*.09+warp*.13,adv),detail=noise(x*.25+warp,y*.27+t*6.2);
   let bottomFire=0,letterFire=0;
   if(power>.001&&height>0){
     let turbulence=.52+noise(x*.047+t*.21,t*.9)*.87;
     let envelope=1-z/(height*turbulence+1);
     let base=clamp((envelope*1.25+(n-.53)*.9)*1.05);
     let hole=clamp((n-.18)*3.8),edge=clamp((z-lift)/12);
     bottomFire=base*hole*edge*power;
   }
   if(letterPower>.001){
     // Only rise from the crown. No source is emitted by a crossbar, lower edge, or interior cutout.
     let px=Math.round(x+warp*.65),best=0;
     for(let d=-3;d<=3;d++){
       let q=px+d;if(q<0||q>=rw||crown[q]===0)continue;
       let dist=crownY[q]-y;
       let reach=8+noise(q*.096+t*.38,t*1.62)*13;
       if(dist>=-1.4&&dist<reach){
         let body=clamp(1-Math.max(0,dist)/reach);
         let root=clamp((dist+1.4)/2.1);
         let lateral=1-Math.abs(d)*.18;
         best=Math.max(best,Math.pow(body,.75)*root*lateral*crown[q]);
       }
     }
     let curl=noise(x*.13+warp*.24,y*.12+t*4.5);
     letterFire=clamp(best*(.5+n*.96+(curl-.5)*.44))*letterPower;
   }
   let f=Math.max(bottomFire,letterFire),v=clamp(f*(1.6+detail*.65));let a=clamp(f*4.1);
   if(f<.018){data[i]=data[i+1]=data[i+2]=data[i+3]=0}else fireColor(v,a,i);
  }
 }
 fc.putImageData(image,0,0);
 c.save();c.imageSmoothingEnabled=true;c.globalCompositeOperation='lighter';c.globalAlpha=.16;c.filter='blur(8px)';c.drawImage(fire,0,0,W,H);c.globalAlpha=.29;c.filter='blur(1.6px)';c.drawImage(fire,0,0,W,H);c.globalAlpha=.97;c.filter='none';c.drawImage(fire,0,0,W,H);c.restore();
}
const particles=Array.from({length:110},(_,i)=>({x:rand(i*9)*W,r:rand(i*9+1),dx:rand(i*9+2)*2-1,v:.4+rand(i*9+3)*.8,s:.4+rand(i*9+4)*1.2}));
function sparks(t,wall,letter,ember){
 c.save();c.globalCompositeOperation='lighter';
 particles.forEach((p,i)=>{let u=(t*p.v+p.r)%1,x=p.x+p.dx*u*40+Math.sin(u*7+i)*9,y=H-u*(40+wall*210),a=(1-u)*wall*(.15+p.r*.75);
 if(i%2===0&&letter+ember>0){let j=i%6;x=centers[j]+(p.r-.5)*26+p.dx*u*30;y=base-17-u*(23+letter*52);a=(1-u)*(letter*.75+ember*.65)}
 if(a<=.01)return;c.globalAlpha=clamp(a);c.fillStyle=i%3?'#ff8e22':'#ffe9a4';c.shadowColor='#fc4400';c.shadowBlur=6;c.fillRect(x,y,p.s,p.s*(1+u*1.9));});
 c.restore();
}

function title(t,visible,burn,ember){
 if(visible<=0)return;
 c.save();c.textAlign='center';c.textBaseline='middle';c.font='900 45px Arial, Helvetica, sans-serif';
 const hollow=ease((t-5.7)/1.18),fillOpacity=1-hollow;
 for(let k=0;k<name.length;k++){
  let x=centers[k],ch=name[k],heat=clamp(burn*(.83+.17*Math.sin(t*7+k*1.7)));
  // Solid, hot letter faces gradually vanish, leaving a dark interior and a glowing coal outline.
  if(fillOpacity>.01){
   c.globalAlpha=visible*fillOpacity;for(let depth=4;depth>=1;depth--){c.fillStyle=depth>2?'#5d1c05':'#9b3509';c.fillText(ch,x+depth*.48,base+depth*.7)}
   c.shadowColor='#ff5a08';c.shadowBlur=8+heat*10;
   let g=c.createLinearGradient(0,base-23,0,base+24);
   let variation=.5+.5*Math.sin(t*6+k*2.4);
   g.addColorStop(0,'#fff1a1');g.addColorStop(.12,'#ffe080');g.addColorStop(.35,variation>.55?'#ffa22c':'#ffc044');g.addColorStop(.66,'#e75a0b');g.addColorStop(.85,'#e87a1b');g.addColorStop(1,'#8c2305');
   c.fillStyle=g;c.fillText(ch,x,base);c.shadowBlur=3;c.strokeStyle='#ffc975';c.lineWidth=.85;c.strokeText(ch,x,base);
  }
  if(hollow>.001){
   // No fill: only the remaining orange-hot outline, with a slightly irregular glowing edge.
   let flicker=.73+.27*Math.sin(t*4.4+k*2.2),opacity=visible*hollow;
   c.globalAlpha=opacity*.9;c.strokeStyle='#772305';c.shadowColor='#ff4407';c.shadowBlur=10;c.lineWidth=3.3;c.strokeText(ch,x,base);
   c.globalAlpha=opacity*flicker;c.shadowBlur=5;c.strokeStyle='#ff7922';c.lineWidth=1.45;c.strokeText(ch,x,base);
   c.shadowBlur=0;c.globalAlpha=opacity*.52;c.strokeStyle='#ffc16d';c.lineWidth=.4;c.strokeText(ch,x,base);
  }
 }
 c.shadowColor='#bd3b0a';c.shadowBlur=5;c.globalAlpha=visible*ease((t-4.73)/.7);c.fillStyle='#e5a370';c.font='600 10px Arial';c.fillText('M O B I L E   G A M E   A R C A D E',180,base+38);c.restore();
}
function draw(t){
 c.fillStyle='#020101';c.fillRect(0,0,W,H);let ignite=ease(t/.58),burst=ease((t-1.7)/.76),clear=ease((t-3.05)/1.45),height=mix(14,rh*1.46,burst),wall=ignite*(1-clear),lift=clear*rh*.85;
 let shown=ease((t-3.2)/.8),fade=1-ease((t-8.05)/1.1),burn=shown*(1-ease((t-5.7)/1.2)),ember=shown*ease((t-5.65)/1.15)*fade;
 // Warm scattering behind the flame gives the fire some apparent internal volume.
 if(wall>.01){let g=c.createRadialGradient(180,H-7,0,180,H-45,140+burst*130);g.addColorStop(0,'rgba(130,28,0,'+(.48*wall)+')');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}
 if(t<4.35){title(t,shown*fade,burn,ember);volume(t,height,wall,lift,burn*.93)}else{volume(t,height,wall,lift,burn*.93);title(t,shown*fade,burn,ember)}sparks(t,wall,burn,ember);
}

return draw;
}

function ancient(c,W,H){
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
function rnd(n){let x=Math.sin(n*127.1+73.3)*43758.5453;return x-Math.floor(x)}
const stoneLetters=[...'KRONOS'].map((ch,i)=>{
 const o=document.createElement('canvas');o.width=100;o.height=114;const a=o.getContext('2d');
 a.font='900 88px Arial Black, Arial, sans-serif';a.textAlign='center';a.textBaseline='middle';
 // Sandstone block face, shaded in several rock strata.
 const g=a.createLinearGradient(8,18,92,100);g.addColorStop(0,'#ffe2ad');g.addColorStop(.33,'#d0a16a');g.addColorStop(.67,'#c39a65');g.addColorStop(1,'#785032');
 a.fillStyle=g;a.fillRect(0,0,100,114);
 for(let j=0;j<2200;j++){let x=rnd(i*555+j*3)*100,y=rnd(i*555+j*3+1)*114,z=rnd(i*555+j*3+2);a.globalAlpha=.035+z*.13;a.fillStyle=z>.53?'#fff0cc':'#5f452c';a.fillRect(x,y,.5+z*2,.4+z*1.5)}
 a.globalAlpha=1;
 // Small irregular cracks and occasional subdued lichen patches.
 for(let j=0;j<4;j++){let x=10+rnd(i*19+j*4)*75,y=14+rnd(i*19+j*4+1)*86,dir=rnd(i*19+j*4+2)>.5?1:-1;
 a.strokeStyle='#725333';a.lineWidth=1.15;a.beginPath();a.moveTo(x,y);a.lineTo(x+dir*4,y+4);a.lineTo(x+dir*2,y+10);a.lineTo(x+dir*10,y+15);a.stroke();a.strokeStyle='#edce9c';a.lineWidth=.45;a.beginPath();a.moveTo(x+1,y);a.lineTo(x+dir*4+1,y+4);a.lineTo(x+dir*2+1,y+10);a.stroke()}
 for(let j=0;j<15;j++){let x=(i%2?73:20)+rnd(i*143+j*5)*14-7,y=79+rnd(i*143+j*5+1)*23;a.fillStyle=['#6f7850','#8a8853','#8c9363'][j%3];a.globalAlpha=.2+rnd(j+9)*.32;a.beginPath();a.ellipse(x,y,1+rnd(j*4)*3,.6+rnd(j*5)*2,0,0,Math.PI*2);a.fill()}
 a.globalAlpha=1;a.globalCompositeOperation='destination-in';a.fillStyle='#fff';a.fillText(ch,50,59);a.globalCompositeOperation='source-over';return o;
});
const angles=[-.20,.145,-.13,.19,-.165,.12],heights=[4,-4,3,-5,4,-1];
function block(ch,i){
 const x=56+i*49,y=128+heights[i];c.save();c.translate(x,y);c.rotate(angles[i]);c.font='900 49px Arial Black, Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';
 // Shadow and cut-stone extrusion on each separately positioned letter.
 c.shadowColor='#130e08';c.shadowBlur=9;c.fillStyle='#160e08';c.fillText(ch,7,8);c.shadowBlur=0;
 for(let z=9;z>=1;z--){c.fillStyle=z>5?'#63462d':'#a47d4c';c.fillText(ch,z*.7,z*.55)}
 c.lineWidth=1;c.strokeStyle='#8c653f';c.strokeText(ch,0,0);
 c.drawImage(stoneLetters[i],-27.8,-31.7,55.6,63.4);
 c.strokeStyle='#dfb987';c.lineWidth=.5;c.globalAlpha=.7;c.strokeText(ch,-.3,-.2);c.restore();
}
const dust=Array.from({length:46},(_,i)=>({x:rnd(i*4)*W,y:rnd(i*4+1)*H,r:.3+rnd(i*4+2)*.9,a:.06+rnd(i*4+3)*.17}));
function environment(t){
 let glow=c.createRadialGradient(160,116,6,180,130,185);glow.addColorStop(0,'#54402a');glow.addColorStop(.5,'#21190f');glow.addColorStop(1,'#030201');c.fillStyle=glow;c.fillRect(-350,-260,1060,780);
 // Weathered fragments in the distance, softly obscured by the shadow of the ruin.
 c.save();c.globalAlpha=.38;c.fillStyle='#342a1b';
 for(let j=0;j<8;j++){let x=-20+j*54,y=174+rnd(j+25)*12;c.beginPath();c.moveTo(x,y);c.lineTo(x+44,y-3);c.lineTo(x+49,y+19);c.lineTo(x+4,y+22);c.closePath();c.fill()}
 c.globalAlpha=.14;c.strokeStyle='#8b704a';c.lineWidth=.6;for(let j=0;j<8;j++){let x=-20+j*54;c.beginPath();c.moveTo(x,176);c.lineTo(x+44,172);c.stroke()}c.restore();
 c.save();for(let p of dust){c.globalAlpha=p.a;c.fillStyle='#efcc92';c.fillRect(p.x+Math.sin(t*.5+p.x)*3,p.y-t*.6,p.r,p.r)}c.restore();
}
function draw(t){
 c.fillStyle='#020201';c.fillRect(0,0,W,H);
 let zoom,radius,lookX,lookY;
 if(t<.85){zoom=.115;radius=63;lookX=180;lookY=126}
 else if(t<1.72){let u=ease((t-.85)/.87);zoom=mix(.115,7.25,u);radius=mix(63,235,u);lookX=mix(180,104,u);lookY=mix(126,111,u)}
 else if(t<2.04){let u=ease((t-1.72)/.32);zoom=mix(7.25,6.7,u);radius=235;lookX=mix(104,111,u);lookY=mix(111,119,u)}
 else if(t<2.94){let u=ease((t-2.04)/.9);zoom=mix(6.7,.83,u);radius=mix(235,217,u);lookX=mix(111,180,u);lookY=mix(119,126,u)}
 else if(t<3.39){let u=ease((t-2.94)/.45);zoom=mix(.83,1,u);radius=217;lookX=180;lookY=126}
 else{zoom=1;radius=217;lookX=180;lookY=126}
 let globalA=1-ease((t-6.5)/.85);
 c.save();c.globalAlpha=globalA;c.beginPath();c.arc(W/2,H/2,radius,0,Math.PI*2);c.clip();
 c.save();c.translate(W/2,H/2);c.scale(zoom,zoom);c.translate(-lookX,-lookY);c.fillStyle='#0c0805';c.fillRect(-2400,-1800,4800,3600);environment(t);[...'KRONOS'].forEach(block);c.restore();
 if(t>=3.7){let a=ease((t-3.7)/.9)*globalA;c.save();c.globalAlpha=a;c.textAlign='center';c.font='600 10px Arial, sans-serif';c.fillStyle='#dac5a3';c.shadowColor='#080503';c.shadowBlur=4;c.fillText('M O B I L E   G A M E   A R C A D E',180,H/2+39);c.restore()}
 // A subtle sight-lens vignette, with the brass edge receding as the view expands.
 let v=c.createRadialGradient(180,H/2,Math.max(1,radius*.45),180,H/2,radius);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(.82,'rgba(0,0,0,.05)');v.addColorStop(1,'rgba(0,0,0,.65)');c.fillStyle=v;c.fillRect(0,0,W,H);c.restore();
 if(radius<190){c.save();c.globalAlpha=globalA*(1-ease((radius-90)/100));c.strokeStyle='#8d7855';c.lineWidth=2.2;c.beginPath();c.arc(180,H/2,radius-1,0,Math.PI*2);c.stroke();c.strokeStyle='#302b24';c.lineWidth=5;c.beginPath();c.arc(180,H/2,radius+3,0,Math.PI*2);c.stroke();c.restore()}
}

return draw;
}


const byId=id=>styles.find(s=>s.id===id)||styles[0];
function choose(id,random=Math.random){
 const selected=byId(id);
 if(selected.neon&&Math.floor(random()*1000)===0){
  const alternatives=styles.filter(s=>!s.neon);
  return alternatives[Math.min(alternatives.length-1,Math.floor(random()*alternatives.length))];
 }
 return selected;
}
function makeRenderer(canvas,id,{height=240}={}){
 const style=byId(id),H=Math.max(240,Math.min(900,Math.round(height))),W=360;
 canvas.width=W;canvas.height=H;
 const c=canvas.getContext('2d');if(!c)return null;
 let draw;
 if(id==='wild')draw=wild(c,W,H);
 else if(id==='inferno')draw=inferno(c,W,H);
 else if(id==='ancient')draw=ancient(c,W,H);
 else {
  const drawGallery=gallery(c);draw=t=>{
   c.setTransform(1,0,0,1,0,0);c.fillStyle='#030304';c.fillRect(0,0,W,H);
   c.save();c.translate(0,(H-240)/2);drawGallery(id,t,style.duration);c.restore();
  };
 }
 return {draw,style,H};
}
window.KronosBoot={styles,byId,choose,makeRenderer};
})();
