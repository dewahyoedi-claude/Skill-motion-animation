/* Jungle walk episode template (LifeToonDaily, 25 s, 9:16), the first episode rebuilt on ToonRig.
 * Five shots with parallax camera moves (tracking, push-in, pull-back reveal, low angle, wide exit),
 * leaf-wipe transitions, animals that sniff on a shared event timeline (EV), light rays, motes, vignette.
 * Change CAST / OUTFIT to put another crew member in the forest; edit EV + cam()/charX() for new beats.
 * Matching sound: soundscape.py with beds ["jungle"], steps period EV.walkPeriod over EV.walking,
 * one "sniff" event per EV.sniffs entry (size "big" for boars), "toucan" at EV.toucanCall, "whoosh" at EV.wipes.
 */
const R = window.ToonRig;
const CAST = 'jake', OUTFIT = 'jake_explorer';
window.DURATION = 25;
window.EXTRA_DEFS = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#F6F2C8"/><stop offset=".55" stop-color="#D3E8B0"/><stop offset="1" stop-color="#A9CF8E"/>
</linearGradient>
<radialGradient id="sun" cx=".78" cy=".04" r=".7">
  <stop offset="0" stop-color="#FFF8D8" stop-opacity=".95"/><stop offset="1" stop-color="#FFF8D8" stop-opacity="0"/>
</radialGradient>
<radialGradient id="vig" cx=".5" cy=".5" r=".75">
  <stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0B1A0E" stop-opacity=".45"/>
</radialGradient>`;

const EV = {"sniffs": [{"t": 0.4, "who": "deer1", "pan": 0.5}, {"t": 0.6, "who": "deer1", "pan": 0.5}, {"t": 0.8, "who": "deer1", "pan": 0.5}, {"t": 1.6, "who": "deer1", "pan": 0.4}, {"t": 1.8, "who": "deer1", "pan": 0.4}, {"t": 2.6, "who": "deer1", "pan": 0.3}, {"t": 2.75, "who": "deer1", "pan": 0.3}, {"t": 2.9, "who": "deer1", "pan": 0.3}, {"t": 4.6, "who": "deer1", "pan": -0.2}, {"t": 4.8, "who": "deer1", "pan": -0.2}, {"t": 5.6, "who": "boar1", "pan": 0.5}, {"t": 5.75, "who": "boar1", "pan": 0.5}, {"t": 5.9, "who": "boar1", "pan": 0.5}, {"t": 6.6, "who": "boar1", "pan": 0.4}, {"t": 6.75, "who": "boar1", "pan": 0.4}, {"t": 7.4, "who": "boar1", "pan": 0.2}, {"t": 7.55, "who": "boar1", "pan": 0.2}, {"t": 7.7, "who": "boar1", "pan": 0.2}, {"t": 8.5, "who": "boar1", "pan": 0.0}, {"t": 8.65, "who": "boar1", "pan": 0.0}, {"t": 11.0, "who": "monkey", "pan": 0.4}, {"t": 11.15, "who": "monkey", "pan": 0.4}, {"t": 11.3, "who": "monkey", "pan": 0.4}, {"t": 11.9, "who": "monkey", "pan": 0.4}, {"t": 12.05, "who": "monkey", "pan": 0.4}, {"t": 13.4, "who": "monkey", "pan": 0.4}, {"t": 13.55, "who": "monkey", "pan": 0.4}, {"t": 13.7, "who": "monkey", "pan": 0.4}, {"t": 14.3, "who": "monkey", "pan": 0.4}, {"t": 14.45, "who": "monkey", "pan": 0.4}, {"t": 15.6, "who": "boar2", "pan": -0.1}, {"t": 15.75, "who": "boar2", "pan": -0.1}, {"t": 16.4, "who": "boar2", "pan": -0.2}, {"t": 16.55, "who": "boar2", "pan": -0.2}, {"t": 16.7, "who": "boar2", "pan": -0.2}, {"t": 17.3, "who": "deer2", "pan": 0.5}, {"t": 17.45, "who": "deer2", "pan": 0.5}, {"t": 18.0, "who": "boar2", "pan": -0.4}, {"t": 18.15, "who": "boar2", "pan": -0.4}, {"t": 18.3, "who": "boar2", "pan": -0.4}, {"t": 18.9, "who": "deer2", "pan": 0.3}, {"t": 19.05, "who": "deer2", "pan": 0.3}, {"t": 19.5, "who": "boar2", "pan": -0.6}, {"t": 19.65, "who": "boar2", "pan": -0.6}, {"t": 20.4, "who": "deer3", "pan": 0.2}, {"t": 20.55, "who": "deer3", "pan": 0.2}, {"t": 20.7, "who": "deer3", "pan": 0.2}, {"t": 21.3, "who": "deer3", "pan": 0.2}, {"t": 21.45, "who": "deer3", "pan": 0.2}, {"t": 24.0, "who": "deer3", "pan": 0.2}, {"t": 24.15, "who": "deer3", "pan": 0.2}], "toucanCall": 12.45, "wipes": [5, 10, 15, 20], "walkPeriod": 1.1, "walking": [[0, 10], [15, 25]]};
const W=1080,H=1920,CX=540,CY=960;
const OUT='#2B2118';
const D2R=Math.PI/180;
const rnd=(i,k)=>{const x=Math.sin(i*127.1+k*311.7+13.3)*43758.5453;return x-Math.floor(x);};
const lerp=(a,b,u)=>a+(b-a)*u;
const clamp=(u,a=0,b=1)=>Math.max(a,Math.min(b,u));
const ease=u=>{u=clamp(u);return u*u*(3-2*u);};
const f=n=>Math.round(n*10)/10;

/* ---------- keyframe helper ---------- */
function kf(t,keys){ // keys [[t,v],...]
  if(t<=keys[0][0])return keys[0][1];
  for(let i=0;i<keys.length-1;i++){const[a,va]=keys[i],[b,vb]=keys[i+1];
    if(t<=b)return lerp(va,vb,ease((t-a)/(b-a)));}
  return keys[keys.length-1][1];
}
function sniffAmt(t,who){ // 0..1 pulse right after a sniff event
  let m=0;for(const e of EV.sniffs){if(e.who!==who)continue;const d=t-e.t;if(d>=0&&d<0.14)m=Math.max(m,Math.sin(d/0.14*Math.PI));}
  return m;
}
function sniffMarks(t,who){ // opacity of sniff marks
  let m=0;for(const e of EV.sniffs){if(e.who!==who)continue;const d=t-e.t;if(d>=0&&d<0.45)m=Math.max(m,1-d/0.45);}
  return m;
}
function marks(x,y,op,rot=0){
  if(op<=0.01)return '';
  return `<g transform="translate(${f(x)},${f(y)}) rotate(${rot})" opacity="${f(op*10)/10}" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round">
   <path d="M10,-8 Q16,0 10,8"/><path d="M20,-14 Q30,0 20,14"/><path d="M30,-20 Q44,0 30,20"/></g>`;
}

/* ---------- camera / character path ---------- */
const WALK=EV.walkPeriod;
function shotOf(t){return Math.min(4,Math.floor(t/5));}
function charX(t){
  const s=shotOf(t),lt=t-s*5;
  if(s<=1)return 240*t;
  if(s===2)return 2500;
  if(s===3)return 3200+240*lt;
  return 5200+240*lt;
}
function cam(t){
  const s=shotOf(t),lt=t-s*5;
  if(s===0)return{x:charX(t)+130+8*Math.sin(1.3*t),y:-490+6*Math.sin(2.1*t),z:1.0};
  if(s===1){const e=ease(lt/5);return{x:charX(t)+30*(1-e),y:lerp(-490,-330,e),z:lerp(0.95,1.45,e)};}
  if(s===2){const e=ease(lt/5);return{x:2500,y:lerp(-430,-560,e),z:lerp(1.9,0.82,e)};}
  if(s===3){const e=ease(lt/5);return{x:3539+104*lt,y:lerp(-643,-700,e),z:1.15};}
  const e=ease(lt/5);return{x:5500+40*lt,y:lerp(-675,-760,e),z:0.8};
}
// place a thing at screen offset dx (from centre) at time tm on layer with parallax p
function placeX(tm,dx,p){const c=cam(tm);return c.x*p+dx/c.z;}

/* ---------- generic shapes ---------- */
function leafPath(L,Wd){return `M0,0 C${f(Wd)},${f(-L*0.2)} ${f(Wd*0.85)},${f(-L*0.8)} 0,${f(-L)} C${f(-Wd*0.85)},${f(-L*0.8)} ${f(-Wd)},${f(-L*0.2)} 0,0 Z`;}
function leaf(L,Wd,fill,stroke,sw,rib=true){
  return `<path d="${leafPath(L,Wd)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`+
   (rib?`<path d="M0,-4 L0,${f(-L*0.92)}" stroke="${stroke}" stroke-width="${sw*0.6}" fill="none" stroke-linecap="round" opacity=".7"/>`:'');
}
function fern(x,y,s,fill,stroke,t,i){
  let g=`<g transform="translate(${f(x)},${f(y)}) scale(${s})">`;
  for(let k=-3;k<=3;k++){const sw=2.5*Math.sin(t*1.6+i+k);g+=`<g transform="rotate(${k*24+sw})">${leaf(170-Math.abs(k)*18,34,fill,stroke,4)}</g>`;}
  return g+'</g>';
}
function bush(x,y,s,fill,i){
  let g=`<g transform="translate(${f(x)},${f(y)}) scale(${s})">`;
  const pts=[[-70,-50,60],[0,-80,75],[70,-48,58],[-30,-20,50],[40,-18,52]];
  for(const[a,b,r]of pts)g+=`<circle cx="${a}" cy="${b}" r="${r}" fill="${fill}" stroke="${OUT}" stroke-width="4"/>`;
  for(const[a,b,r]of pts)g+=`<circle cx="${a-r*0.25}" cy="${b-r*0.3}" r="${r*0.35}" fill="#ffffff" opacity=".10"/>`;
  return g+'</g>';
}
function heliconia(x,y,s,t,i){
  let g=`<g transform="translate(${f(x)},${f(y)}) scale(${s}) rotate(${2*Math.sin(t*1.2+i)})">`;
  g+=`<path d="M0,0 L0,-260" stroke="#3F7A3A" stroke-width="10" stroke-linecap="round"/>`;
  g+=`<g transform="rotate(-35)">${leaf(220,40,'#4E9A48',OUT,4)}</g><g transform="rotate(30)">${leaf(200,38,'#58A64F',OUT,4)}</g>`;
  for(let k=0;k<5;k++){const yy=-150-k*26,sd=k%2?1:-1;
    g+=`<path d="M0,${yy} L${sd*46},${yy-12} L0,${yy-22} Z" fill="${k%2?'#F2C230':'#E0452F'}" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>`;}
  return g+'</g>';
}
function monsteraPlant(x,y,s,t,i,fill='#3F8E4A'){
  let g=`<g transform="translate(${f(x)},${f(y)}) scale(${s})">`;
  const ang=[-50,-15,20,52];
  for(let k=0;k<4;k++){const a=ang[k]+3*Math.sin(t*1.3+i+k);
    g+=`<g transform="rotate(${a})"><path d="M0,0 L0,-150" stroke="#2F6B36" stroke-width="7"/><g transform="translate(0,-130)">${leaf(170,95,fill,OUT,4)}
      <path d="M-40,-60 L-12,-70 M40,-60 L12,-70 M-46,-110 L-14,-112 M46,-110 L14,-112" stroke="#C6E0A0" stroke-width="5" stroke-linecap="round" opacity=".55"/></g></g>`;}
  return g+'</g>';
}
function rock(x,y,s){return `<path transform="translate(${f(x)},${f(y)}) scale(${s})" d="M-50,0 Q-56,-34 -18,-44 Q20,-58 46,-30 Q60,-10 52,0 Z" fill="#8E8A7A" stroke="${OUT}" stroke-width="4"/>`;}
function tuft(x,y,s,fill,t,i){
  const sw=4*Math.sin(t*2+i);
  return `<path transform="translate(${f(x)},${f(y)}) scale(${s})" d="M-24,0 Q-26,-30 ${-34+sw},-52 Q-12,-30 -8,-6 Q${-2+sw},-48 ${4+sw},-66 Q10,-30 8,-4 Q20,-30 ${34+sw},-50 Q26,-20 24,0 Z" fill="${fill}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>`;
}

/* ---------- layers ---------- */
function range(p,c,spacing,extra=700){const lo=Math.floor((c.x*p-(CX+extra)/c.z)/spacing),hi=Math.ceil((c.x*p+(CX+extra)/c.z)/spacing);const a=[];for(let i=lo;i<=hi;i++)a.push(i);return a;}
function layer(p,c,inner){return `<g transform="translate(${CX},${CY}) scale(${f(c.z*1000)/1000}) translate(${f(-c.x*p)},${f(-c.y*p)})">${inner}</g>`;}
function haze(op,col='#E4F2CF'){return `<rect x="0" y="0" width="${W}" height="${H}" fill="${col}" opacity="${op}"/>`;}

function farLayer(c,t){
  const p=0.25,gy=-200;let g=`<rect x="${f(c.x*p-4000)}" y="${gy-40}" width="8000" height="4000" fill="#8FBA86"/>`;
  for(const i of range(p,c,230)){
    const x=i*230+rnd(i,1)*120,h=850+rnd(i,2)*500,col=rnd(i,3)>.5?'#9DC694':'#91BE89';
    g+=`<rect x="${f(x-14)}" y="${f(gy-h)}" width="28" height="${f(h)}" fill="#86AF7F"/>`;
    g+=`<ellipse cx="${f(x)}" cy="${f(gy-h)}" rx="${f(130+rnd(i,4)*60)}" ry="95" fill="${col}"/>`;
    g+=`<ellipse cx="${f(x-80)}" cy="${f(gy-h+70)}" rx="110" ry="80" fill="${col}"/><ellipse cx="${f(x+85)}" cy="${f(gy-h+60)}" rx="110" ry="80" fill="${col}"/>`;
  }
  return layer(p,c,g);
}
function midTree(x,i,t,gy){
  const r=rnd(i,5);let g='';
  if(r<0.55){
    const w=56+rnd(i,6)*40,tc=rnd(i,7)>.5?'#7A5A3E':'#6C4F37',top=-1900;
    g+=`<path d="M${f(x-w/2)},${gy} C${f(x-w/2-50)},${gy} ${f(x-w/2-8)},${gy-90} ${f(x-w/2)},${gy-220} L${f(x-w/2+12)},${top} L${f(x+w/2-12)},${top} L${f(x+w/2)},${gy-220} C${f(x+w/2+8)},${gy-90} ${f(x+w/2+50)},${gy} ${f(x+w/2)},${gy} Z" fill="${tc}" stroke="${OUT}" stroke-width="4"/>`;
    g+=`<path d="M${f(x-6)},${gy-60} L${f(x-2)},${gy-500} M${f(x+12)},${gy-300} L${f(x+14)},${gy-900}" stroke="#4A3524" stroke-width="4" fill="none" opacity=".6"/>`;
    const by=gy-700-rnd(i,8)*300,sd=rnd(i,9)>.5?1:-1;
    g+=`<path d="M${f(x)},${f(by)} Q${f(x+sd*120)},${f(by-40)} ${f(x+sd*230)},${f(by-110)}" stroke="${tc}" stroke-width="22" fill="none" stroke-linecap="round"/>`;
    for(const[a,b,rr]of[[sd*230,-130,80],[sd*170,-170,62],[sd*290,-150,64]])
      g+=`<circle cx="${f(x+a)}" cy="${f(by+b)}" r="${rr}" fill="#3E8A4E" stroke="${OUT}" stroke-width="4"/>`;
    for(let k=0;k<2;k++){const vx=x+sd*(170+k*90),vy=by-120,len=320+rnd(i,10+k)*300,sw=14*Math.sin(t*0.9+i+k);
      g+=`<path d="M${f(vx)},${f(vy)} Q${f(vx+sw)},${f(vy+len*0.5)} ${f(vx+sw*1.6)},${f(vy+len)}" stroke="#3B7A3A" stroke-width="5" fill="none"/>`;
      for(let q=1;q<5;q++){const u=q/5,lx=vx+sw*1.6*u*u,ly=vy+len*u;g+=`<g transform="translate(${f(lx)},${f(ly)}) rotate(${q%2?60:-60})">${leaf(34,12,'#4F9C4A',OUT,2.5,false)}</g>`;}}
  }else if(r<0.85){
    const h=950+rnd(i,11)*350,bend=(rnd(i,12)-.5)*260,tx=x+bend,ty=gy-h;
    g+=`<path d="M${f(x)},${gy} Q${f(x+bend*0.2)},${f(gy-h*0.6)} ${f(tx)},${f(ty)}" stroke="${OUT}" stroke-width="34" fill="none" stroke-linecap="round"/>`;
    g+=`<path d="M${f(x)},${gy} Q${f(x+bend*0.2)},${f(gy-h*0.6)} ${f(tx)},${f(ty)}" stroke="#9A7A55" stroke-width="26" fill="none" stroke-linecap="round" stroke-dasharray="26 8"/>`;
    for(let k=0;k<8;k++){const a=-160+k*40+5*Math.sin(t*1.1+i+k);
      g+=`<g transform="translate(${f(tx)},${f(ty)}) rotate(${a+90})">${leaf(300,40,k%2?'#4E9A4A':'#45904A',OUT,4)}</g>`;}
    g+=`<circle cx="${f(tx-10)}" cy="${f(ty+14)}" r="14" fill="#8B5A2B" stroke="${OUT}" stroke-width="3"/><circle cx="${f(tx+12)}" cy="${f(ty+18)}" r="14" fill="#8B5A2B" stroke="${OUT}" stroke-width="3"/>`;
  }else{
    g+=monsteraPlant(x,gy,1.05,t,i,'#3E8848');
  }
  return g;
}
function midLayer(c,t){
  const p=0.5,gy=-120;let g=`<rect x="${f(c.x*p-4000)}" y="${gy-10}" width="8000" height="4000" fill="#77A959"/>`;
  for(const i of range(p,c,360))g+=midTree(i*360+rnd(i,0)*160,i,t,gy);
  return layer(p,c,g);
}
function vineLayer(c,t){
  const p=0.9;let g='';
  for(const i of range(p,c,520)){
    const x=i*520+rnd(i,20)*200,top=-2400,len=1200+rnd(i,21)*700,sw=22*Math.sin(t*0.8+i*1.7);
    g+=`<path d="M${f(x)},${top} Q${f(x+sw)},${f(top+len*0.55)} ${f(x+sw*1.8)},${f(top+len)}" stroke="#2F6230" stroke-width="7" fill="none"/>`;
    for(let q=2;q<10;q++){const u=q/10,lx=x+sw*1.8*u*u,ly=top+len*u;g+=`<g transform="translate(${f(lx)},${f(ly)}) rotate(${q%2?55:-55})">${leaf(46,16,'#3F8B45',OUT,3,false)}</g>`;}
  }
  return layer(p,c,g);
}
function backGround(c,t,animals){
  const p=0.75,gy=-60;
  let g=`<rect x="${f(c.x*p-4000)}" y="${gy-6}" width="8000" height="4000" fill="#69A04C"/>`;
  g+=`<path d="M${f(c.x*p-4000)},${gy} L${f(c.x*p+4000)},${gy}" stroke="#4E8238" stroke-width="6"/>`;
  for(const i of range(p,c,170)){
    const x=i*170+rnd(i,30)*90,k=rnd(i,31),s=0.7+rnd(i,32)*0.5;
    if(k<0.3)g+=fern(x,gy+6,s,'#4F9B45',OUT,t,i);
    else if(k<0.5)g+=bush(x,gy+10,s*0.9,rnd(i,33)>.5?'#4C9443':'#5AA54D',i);
    else if(k<0.62)g+=heliconia(x,gy+6,s,t,i);
    else if(k<0.78)g+=monsteraPlant(x,gy+6,s*0.9,t,i,'#4A9849');
    else if(k<0.86)g+=rock(x,gy+4,s*0.8);
    else g+=tuft(x,gy+4,s*1.4,'#5FAE4F',t,i);
  }
  g+=animals;
  return layer(p,c,g);
}
function mainGroundBack(c,t){
  const p=1;let g=`<rect x="${f(c.x-4000)}" y="-30" width="8000" height="4000" fill="#5E9A44"/>`;
  g+=`<path d="M${f(c.x-4000)},-6 L${f(c.x+4000)},-6 L${f(c.x+4000)},250 L${f(c.x-4000)},250 Z" fill="#C9A46C"/>`;
  g+=`<path d="M${f(c.x-4000)},40 L${f(c.x+4000)},40" stroke="#B8915A" stroke-width="5" stroke-dasharray="60 90" />`;
  for(const i of range(p,c,140)){const x=i*140+rnd(i,40)*80;
    g+=`<ellipse cx="${f(x)}" cy="${f(60+rnd(i,41)*150)}" rx="${f(8+rnd(i,42)*10)}" ry="6" fill="#A98456"/>`;
    if(rnd(i,43)<.35)g+=`<path transform="translate(${f(x+40)},${f(90+rnd(i,44)*120)}) rotate(${rnd(i,45)*180})" d="${leafPath(30,12)}" fill="#C98A3A" stroke="${OUT}" stroke-width="2"/>`;}
  for(const i of range(p,c,70))g+=tuft(i*70+rnd(i,46)*40,-2,0.8+rnd(i,47)*0.5,rnd(i,48)>.5?'#5FA84B':'#6BB455',t,i);
  return g;
}
function mainGroundFront(c,t){
  let g=`<path d="M${f(c.x-4000)},250 L${f(c.x+4000)},250 L${f(c.x+4000)},3000 L${f(c.x-4000)},3000 Z" fill="#4F8D3B"/>`;
  for(const i of range(1,c,60))g+=tuft(i*60+rnd(i,50)*30,256,1.1+rnd(i,51)*0.6,rnd(i,52)>.5?'#4E9A40':'#5BA84A',t,i+7);
  return g;
}
function fgLayer(c,t){
  const p=1.35;let g='';
  for(const i of range(p,c,1050)){
    if(rnd(i,60)<0.55)continue;
    const x=i*1050+rnd(i,61)*400,s=1.3+rnd(i,62)*0.6;
    let pl=`<g transform="translate(${f(x)},200) scale(${f(s*100)/100})">`;
    for(let k=-2;k<=2;k++){const a=k*20+3*Math.sin(t*1.4+i+k);pl+=`<g transform="rotate(${f(a)})">${leaf(330-Math.abs(k)*40,62,'#1F5232','#0E2616',5)}</g>`;}
    g+=pl+'</g>';
  }
  return layer(p,c,g);
}

/* ---------- animals ---------- */
function deer(x,y,s,face,neckA,t,who){
  const tw=sniffAmt(t,who)*4, tail=10*Math.sin(t*5);
  const legs=(xs,col)=>xs.map(lx=>`<path d="M${lx-8},-150 L${lx+8},-150 L${lx+5},-12 L${lx-5},-12 Z" fill="${col}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/><rect x="${lx-7}" y="-15" width="14" height="15" rx="3" fill="#3B2614"/>`).join('');
  let g=`<g transform="translate(${f(x)},${f(y)}) scale(${face*s},${s})">`;
  g+=legs([-36,68],'#9C6234');
  g+=`<g transform="translate(-92,-182) rotate(${f(tail)})"><ellipse cx="0" cy="-6" rx="12" ry="17" fill="#fff" stroke="${OUT}" stroke-width="4"/></g>`;
  g+=`<ellipse cx="0" cy="-168" rx="98" ry="50" fill="#B9773F" stroke="${OUT}" stroke-width="5"/>`;
  g+=`<path d="M-62,-138 Q0,-112 62,-138 Q0,-126 -62,-138 Z" fill="#EBD3AC"/>`;
  for(const[a,b]of[[-40,-190],[-15,-200],[10,-190],[-28,-174],[32,-198],[-58,-176]])g+=`<circle cx="${a}" cy="${b}" r="5" fill="#F5E6C8"/>`;
  g+=legs([-58,48],'#B9773F');
  g+=`<g transform="translate(62,-180) rotate(${f(neckA)})">
    <path d="M-22,8 L18,4 L24,-122 L-6,-126 Z" fill="#B9773F" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>
    <g transform="translate(8,-124) rotate(${f(tw)})">
      <ellipse cx="-6" cy="-20" rx="9" ry="21" transform="rotate(-30 -6 -20)" fill="#B9773F" stroke="${OUT}" stroke-width="4"/>
      <ellipse cx="-6" cy="-20" rx="4" ry="12" transform="rotate(-30 -6 -20)" fill="#E9A88E"/>
      <ellipse cx="20" cy="-2" rx="34" ry="21" fill="#B9773F" stroke="${OUT}" stroke-width="5"/>
      <path d="M36,-14 Q64,-10 66,2 Q62,14 36,14 Z" fill="#C98A52" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
      <ellipse cx="${f(64+tw*0.5)}" cy="0" rx="6.5" ry="7.5" fill="#2B2118"/>
      <circle cx="22" cy="-8" r="5.5" fill="#2B2118"/><circle cx="23.5" cy="-10" r="2" fill="#fff"/>
      ${marks(72,4,sniffMarks(t,who),20)}
    </g></g>`;
  return g+'</g>';
}
function boar(x,y,s,face,headA,t,who){
  const tw=sniffAmt(t,who);
  const legs=(xs,col)=>xs.map(lx=>`<rect x="${lx-9}" y="-62" width="18" height="56" rx="5" fill="${col}" stroke="${OUT}" stroke-width="4"/><rect x="${lx-9}" y="-10" width="18" height="10" rx="3" fill="#2A1F18"/>`).join('');
  let g=`<g transform="translate(${f(x)},${f(y)}) scale(${face*s},${s})">`;
  g+=legs([-30,55],'#544036');
  g+=`<path d="M-84,-100 q-22,-6 -18,-24 q4,-14 16,-4" fill="none" stroke="${OUT}" stroke-width="5" stroke-linecap="round"/>`;
  g+=`<ellipse cx="-5" cy="-88" rx="84" ry="52" fill="#6E5546" stroke="${OUT}" stroke-width="5"/>`;
  g+=`<path d="M-70,-122 l10,-16 l8,12 l10,-16 l9,13 l10,-16 l9,13 l10,-15 l9,14 l10,-14 l8,14" fill="#4A372D" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>`;
  g+=`<path d="M-50,-50 Q0,-38 50,-50" stroke="#8A6E5E" stroke-width="8" fill="none" stroke-linecap="round"/>`;
  g+=legs([-50,35],'#6E5546');
  g+=`<g transform="translate(55,-96) rotate(${f(headA+tw*6)})">
     <path d="M-14,-36 Q40,-46 70,-8 L80,24 Q40,32 -8,26 Z" fill="#6E5546" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/>
     <path d="M2,-34 L16,-62 L28,-30 Z" fill="#5A4438" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
     <circle cx="38" cy="-12" r="5" fill="#1A120E"/><circle cx="39.5" cy="-14" r="1.8" fill="#fff"/>
     <g transform="translate(${f(tw*3)},0)"><ellipse cx="82" cy="14" rx="11" ry="15" fill="#D69C8C" stroke="${OUT}" stroke-width="4"/>
     <circle cx="83" cy="8" r="2.6" fill="#5A2E26"/><circle cx="83" cy="19" r="2.6" fill="#5A2E26"/></g>
     <path d="M60,24 Q72,20 70,6" stroke="#FFF7E6" stroke-width="6" fill="none" stroke-linecap="round"/>
     ${marks(96,16,sniffMarks(t,who),30)}
  </g>`;
  return g+'</g>';
}
function branch(x,y,len,dir){ // horizontal branch from a trunk
  let g=`<path d="M${f(x)},${f(y)} Q${f(x+dir*len*0.5)},${f(y-26)} ${f(x+dir*len)},${f(y-10)}" stroke="${OUT}" stroke-width="30" fill="none" stroke-linecap="round"/>`;
  g+=`<path d="M${f(x)},${f(y)} Q${f(x+dir*len*0.5)},${f(y-26)} ${f(x+dir*len)},${f(y-10)}" stroke="#7A5A3E" stroke-width="22" fill="none" stroke-linecap="round"/>`;
  for(let k=1;k<5;k++){const lx=x+dir*len*k/4.4;g+=`<g transform="translate(${f(lx)},${f(y-20)}) rotate(${k%2?-30:30})">${leaf(70,22,'#4A9A48',OUT,3)}</g>`;}
  return g;
}
function trunk(x,gy,topY,w){return `<path d="M${f(x-w/2)},${gy} C${f(x-w/2-40)},${gy} ${f(x-w/2-6)},${gy-80} ${f(x-w/2)},${gy-200} L${f(x-w/2+8)},${topY} L${f(x+w/2-8)},${topY} L${f(x+w/2)},${gy-200} C${f(x+w/2+6)},${gy-80} ${f(x+w/2+40)},${gy} ${f(x+w/2)},${gy} Z" fill="#6C4F37" stroke="${OUT}" stroke-width="4"/>`;}
function monkey(x,y,s,lean,t,who){
  const tw=sniffAmt(t,who),tailSw=8*Math.sin(t*1.7);
  let g=`<g transform="translate(${f(x)},${f(y)}) scale(${s})">`;
  g+=`<path d="M-26,-14 C${-60+tailSw},40 ${-70+tailSw},120 -34,150 C-14,166 -6,140 -20,134" stroke="${OUT}" stroke-width="14" fill="none" stroke-linecap="round"/>`;
  g+=`<path d="M-26,-14 C${-60+tailSw},40 ${-70+tailSw},120 -34,150 C-14,166 -6,140 -20,134" stroke="#7A4E32" stroke-width="8" fill="none" stroke-linecap="round"/>`;
  g+=`<ellipse cx="0" cy="-46" rx="34" ry="46" fill="#8A5A3C" stroke="${OUT}" stroke-width="5"/>`;
  g+=`<ellipse cx="8" cy="-38" rx="20" ry="30" fill="#DDB98E"/>`;
  g+=`<ellipse cx="20" cy="-6" rx="24" ry="12" fill="#8A5A3C" stroke="${OUT}" stroke-width="4"/>`;
  g+=`<ellipse cx="62" cy="-22" rx="13" ry="20" transform="rotate(-25 62 -22)" fill="#F2B33D" stroke="${OUT}" stroke-width="4"/><path d="M60,-42 l4,-10" stroke="#3F7A3A" stroke-width="4"/>`;
  g+=`<path d="M14,-60 Q40,-50 52,-30" stroke="${OUT}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M14,-60 Q40,-50 52,-30" stroke="#8A5A3C" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  g+=`<g transform="translate(6,-86) rotate(${f(lean+tw*4)})">
    <circle cx="-20" cy="-30" r="11" fill="#8A5A3C" stroke="${OUT}" stroke-width="4"/><circle cx="-20" cy="-30" r="5" fill="#DDB98E"/>
    <circle cx="8" cy="-26" r="31" fill="#8A5A3C" stroke="${OUT}" stroke-width="5"/>
    <ellipse cx="20" cy="-20" rx="21" ry="19" fill="#EBCFA5"/>
    <circle cx="13" cy="-28" r="4.5" fill="#1A120E"/><circle cx="28" cy="-28" r="4.5" fill="#1A120E"/>
    <circle cx="14" cy="-30" r="1.6" fill="#fff"/><circle cx="29" cy="-30" r="1.6" fill="#fff"/>
    <g transform="translate(${f(tw*2)},0)"><circle cx="24" cy="-17" r="2.2" fill="#3A2418"/><circle cx="30" cy="-17" r="2.2" fill="#3A2418"/></g>
    <path d="M18,-8 Q25,-4 32,-9" stroke="#3A2418" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${marks(42,-14,sniffMarks(t,who),35)}
  </g>`;
  return g+'</g>';
}
function toucan(x,y,s,face,tilt,open,t){
  let g=`<g transform="translate(${f(x)},${f(y)}) scale(${face*s},${s})">`;
  g+=`<path d="M-18,-22 L-44,46 L-22,40 Z" fill="#1E1E22" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>`;
  g+=`<ellipse cx="0" cy="-40" rx="25" ry="40" transform="rotate(12 0 -40)" fill="#1E1E22" stroke="${OUT}" stroke-width="4"/>`;
  g+=`<ellipse cx="13" cy="-58" rx="15" ry="15" fill="#FFE07A"/><path d="M-6,-2 L-8,8 M8,-2 L10,8" stroke="#5B8FD0" stroke-width="5" stroke-linecap="round"/>`;
  g+=`<g transform="translate(8,-72) rotate(${f(tilt)})">
    <circle cx="4" cy="-12" r="21" fill="#1E1E22" stroke="${OUT}" stroke-width="4"/>
    <g transform="translate(20,-4) rotate(${f(open)})"><path d="M0,0 Q36,4 60,-2 Q40,10 0,8 Z" fill="#E86A1F" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/></g>
    <path d="M18,-24 Q60,-30 84,-8 Q62,-2 20,-4 Z" fill="#F59A2B" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M24,-22 Q56,-27 74,-16" stroke="#FFD34A" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M76,-12 Q84,-10 84,-8 Q80,-6 74,-6 Z" fill="#C8102E"/>
    <circle cx="10" cy="-15" r="8" fill="#6CC6EE" stroke="${OUT}" stroke-width="2.5"/><circle cx="11" cy="-15" r="3.5" fill="#111"/><circle cx="12" cy="-16.5" r="1.2" fill="#fff"/>
  </g>`;
  return g+'</g>';
}
function butterfly(x,y,s,t,i){
  const fl=0.25+0.75*Math.abs(Math.sin(t*14+i));
  return `<g transform="translate(${f(x)},${f(y)}) scale(${s}) rotate(${f(10*Math.sin(t*3+i))})">
   <g transform="scale(${f(fl*100)/100},1)"><path d="M0,0 C-30,-34 -46,-6 -30,8 C-44,24 -20,34 0,6 Z" fill="#3A7BD5" stroke="${OUT}" stroke-width="3"/>
   <path d="M0,0 C30,-34 46,-6 30,8 C44,24 20,34 0,6 Z" fill="#3A7BD5" stroke="${OUT}" stroke-width="3"/>
   <circle cx="-26" cy="-8" r="5" fill="#9ED0FF"/><circle cx="26" cy="-8" r="5" fill="#9ED0FF"/></g>
   <ellipse cx="0" cy="4" rx="3" ry="11" fill="${OUT}"/></g>`;
}

/* ---------- animals per shot ---------- */
const P3=0.75, G3=-60;
const A={
  deer1:{x:placeX(2.5,300,P3)},
  boar1:{x:placeX(7.0,170,P3)},
  monkeyX:2500*P3+260/0.82, toucanX:2500*P3-300/0.82,
  boar2:{x:placeX(17.5,-250,P3)},
  deer2:{x:placeX(17.5,300,P3)},
  deer3:{x:placeX(22.5,170,P3)},
};
function animalsFor(t){
  const s=shotOf(t);let g='';
  if(s===0){const a=kf(t,[[0,120],[3.1,120],[3.5,8],[4.2,8],[4.6,120],[5,120]]);
    g+=fern(A.deer1.x-170,G3+8,0.7,'#4F9B45',OUT,t,3);
    g+=deer(A.deer1.x,G3+4,1.1,-1,a+3*Math.sin(t*2),t,'deer1');}
  if(s===1){const a=22+6*Math.sin(t*2.2);
    g+=boar(A.boar1.x,G3+4,1.15,-1,a,t,'boar1');
    g+=bush(A.boar1.x-150,G3+12,0.5,'#4C9443',2);}
  if(s===2){
    const tx=A.toucanX,mx=A.monkeyX;
    g+=trunk(mx+190,G3,-1800,70)+branch(mx+170,-640,300,-1);
    g+=trunk(tx-200,G3,-1800,64)+branch(tx-180,-760,280,1);
    const lean=kf(t,[[10,0],[10.8,26],[12.2,26],[12.5,-6],[13.2,-6],[13.3,26],[15,26]]);
    g+=monkey(mx,-650,1.25,lean,t,'monkey');
    const call=EV.toucanCall,dc=t-call;
    const open=(dc>0&&dc<0.5)?18*Math.sin(dc/0.5*Math.PI*3)**2:0;
    const tilt=(dc>0&&dc<0.5)?-12:6*Math.sin(t*2.4)+(Math.sin(t*0.9)>0.6?10:0);
    g+=toucan(tx,-772,1.35,1,tilt,open,t);
    if(dc>0&&dc<0.6)g+=marks(tx+100,-860,1-dc/0.6,-20);
  }
  if(s===3){const a=24+7*Math.sin(t*2.6);
    g+=boar(A.boar2.x,G3+4,1.15,1,a,t,'boar2');
    const d=kf(t,[[15,8],[16.6,8],[17.0,120],[19.4,120],[19.8,15],[20,15]]);
    g+=heliconia(A.deer2.x-175,G3+8,0.6,t,4);
    g+=deer(A.deer2.x,G3+4,1.1,-1,d+3*Math.sin(t*2),t,'deer2');}
  if(s===4){const d=kf(t,[[20,120],[21.8,120],[22.2,0],[23.6,0],[23.9,120],[25,120]]);
    g+=fern(A.deer3.x-180,G3+8,0.7,'#4F9B45',OUT,t,9);
    g+=deer(A.deer3.x,G3+4,1.15,-1,d+2*Math.sin(t*2),t,'deer3');}
  return g;
}

/* ---------- overlays ---------- */
function rays(t){
  let g='';const base=[[700,0.13],[880,0.10],[1040,0.12],[540,0.08]];
  base.forEach(([x,o],k)=>{const op=o*(0.75+0.25*Math.sin(t*0.7+k*1.9));
    g+=`<path d="M${x},-40 L${x+120},-40 L${x-520},${H+40} L${x-760},${H+40} Z" fill="#FFF6D2" opacity="${f(op*100)/100}"/>`;});
  return g;
}
function motes(t,c){
  let g='';for(let i=0;i<46;i++){
    const x=((rnd(i,70)*1300 - c.x*0.9*0.2 + 18*Math.sin(t*0.6+i)) % 1300 + 1300)%1300-110;
    const y=((rnd(i,71)*2000 - t*(14+rnd(i,72)*16)) % 2000 + 2000)%2000-40;
    const o=0.35+0.45*Math.abs(Math.sin(t*1.1+i));
    g+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(2+rnd(i,73)*3)}" fill="#FFF3B8" opacity="${f(o*100)/100}"/>`;}
  return g;
}
function leafWipe(t){
  for(const tc of EV.wipes){const u=(t-(tc-0.3))/0.6;if(u<0||u>1)continue;
    const x=lerp(540+1750,540-1750,u);
    let g=`<g transform="translate(${f(x)},0)">`;
    g+=`<rect x="-640" y="-50" width="1280" height="${H+100}" fill="#1E5A30"/>`;
    const L=[[-160,320,-100,'#2E7A3E'],[120,760,80,'#25683A'],[-120,1200,-80,'#2F8040'],[140,1640,100,'#286E3B'],[0,40,-120,'#2A723C'],[0,1950,110,'#2E7A3E']];
    for(const[dx,yy,rot,col]of L)g+=`<g transform="translate(${dx},${yy}) rotate(${rot}) translate(0,520)">${leaf(1100,560,col,'#10301A',10)}</g>`;
    return g+'</g>';}
  return '';
}

/* ---------- frame ---------- */
function frame(t){
  const c=cam(t),s=shotOf(t),lt=t-s*5;
  const phase=2*Math.PI*t/WALK;
  let g=`<rect width="${W}" height="${H}" fill="url(#sky)"/><rect width="${W}" height="${H}" fill="url(#sun)"/>`;
  g+=farLayer(c,t)+haze(0.35);
  g+=midLayer(c,t)+haze(0.16);
  g+=backGround(c,t,animalsFor(t));
  // butterflies in back plane (screen space)
  g+=butterfly(540+380*Math.sin(t*0.45),700+120*Math.sin(t*0.9),1.0,t,1);
  g+=butterfly(540-330*Math.sin(t*0.37+1),1050+90*Math.cos(t*0.8),0.8,t,2);
  // main ground + character
  let main=mainGroundBack(c,t);
  if(s===2){
    const face = lt<1.6?'happy':lt<2.45?'curious':lt<3.1?'surprised':'laugh';
    const tilt = kf(t,[[10,0],[11.4,0],[11.8,7],[12.4,7],[12.6,-3],[13.2,-3],[13.6,0],[15,0]]);
    const blink=(lt>0.9&&lt<1.04)||(lt>3.9&&lt<4.04);
    main+=R.draw(CAST,{x:charX(t),y:0,scale:1.0,pose:R.pose({head:tilt},R.MOVES.idleFront(t)),expr:face,blink,t,outfit:OUTFIT});
  }else{
    main+=R.draw(CAST,{x:charX(t),y:0,scale:1.0,pose:R.MOVES.walk(t,WALK),expr:'happy',blink:(t%3.3)<0.12,t,outfit:OUTFIT});
  }
  main+=mainGroundFront(c,t);
  g+=layer(1,c,main);
  g+=vineLayer(c,t);
  g+=fgLayer(c,t);
  g+=rays(t)+motes(t,c);
  g+=`<rect width="${W}" height="${H}" fill="url(#vig)"/>`;
  g+=leafWipe(t);
  // fades
  let blk=0; if(t<0.5)blk=1-t/0.5; if(t>23.9)blk=clamp((t-23.9)/1.0);
  if(blk>0)g+=`<rect width="${W}" height="${H}" fill="#000" opacity="${f(blk*100)/100}"/>`;
  document.getElementById('root').innerHTML=g;
}
window.frame=frame;
