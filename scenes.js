/* Step 2: Scenes — read a pasted scene, build its 3D background, plan cameras, keep locations consistent */
{
const $=id=>document.getElementById(id);
const clamp=(v,a,b,d)=>{v=Number(v);return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d};
const txt=(v,n)=>typeof v==='string'?v.slice(0,n):'';
const isHexS=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
const slugS=s=>(String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'scene').slice(0,40);

/* ---------- catalog ---------- */
const ACTS=['eat','write','type','sweep','phone','sleep','wait','read','sell','pray','lie'];
/* bright, eye-catching clothes for background people — never the same colour as a main character */
const BRIGHT=['#ff3d6e','#ff9f1c','#2ec4b6','#3a86ff','#8338ec','#ffbe0b','#06d6a0','#ef476f','#00b4d8','#fb5607','#c77dff','#43aa8b','#f72585','#4cc9f0','#ffd166','#e76f51','#9b5de5','#00bbf9','#f15bb5','#80ed99'];
const BOTS=['#f4f4ee','#1d3557','#2b2d42','#3d5a80','#264653','#ffffff','#5c4033','#14213d'];
const hexRGB=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function bgTop(rnd){const heroes=(window.studioChars||[]).map(c=>c.look&&c.look.topColor).filter(x=>typeof x==='string'&&x[0]==='#');let c='#3a86ff';
  for(let t=0;t<8;t++){c=BRIGHT[(rnd()*BRIGHT.length)|0];const a=hexRGB(c);if(!heroes.some(h=>{const b=hexRGB(h);return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<110}))break}return c}
const CAT={
 door:'wall item, 3.5 wide, 7.5 tall',window:'wall item, 4 wide, 3.5 tall',photo_frame:'wall item',clock:'wall item',calendar:'wall item',
 tube_light:'wall item, light source',curtain:'wall item, 4 wide',mirror:'wall item',blackboard:'wall item, 10 wide (label = chalk text)',pooja_shelf:'wall item with oil lamp',
 bed:'7 x 4.5',sofa:'6 x 2.4',chair:'1.8 x 1.8',plastic_chair:'1.8 x 1.8',table:'3.2 x 2.2',dining_table:'6 x 3.6',desk:'4.6 x 2.2',
 cupboard:'3.6 x 1.8, steel almirah',shelf:'4 x 1.2 bookshelf',fridge:'2.6 x 2.4',kitchen_counter:'6 x 2.2 with gas stove',tv:'5 x 1.6 on a stand',
 ceiling_fan:'hangs from ceiling',lamp:'floor lamp, light source',rug:'6 x 4',plant_pot:'1.2 x 1.2',bucket:'small',matka:'clay water pot',
 toilet:'2 x 3',toilet_cubicle:'5 x 5 small toilet room: walls on 3 sides, toilet inside, own door at the front (+z); people can hide inside',sink:'2 x 1.5',school_bench:'5 x 2.5',computer:'put on a desk at the same x,z',
 tree:'5 x 5, 12 tall',palm_tree:'coconut tree, 14 tall',bush:'2.4 x 2.4',rock:'2 x 1.6',hills:'40 wide backdrop, place far back',
 house:'12 x 9 village house',building:'12 x 10, 4 floors city building',shop:'7 x 4 tea stall / kirana shop (label = shop name)',temple:'10 x 10 with gopuram',
 road:'120 long, 8 wide, runs left-right (rot 90 = runs front-back)',footpath:'120 long, 3 wide',lamp_post:'street light, light source',electric_pole:'12 tall',
 compound_wall:'10 x 0.6',gate:'7 wide',fence:'8 wide',car:'8.5 x 3.8',auto_rickshaw:'5.5 x 3.2',bike:'5 x 1',cart:'vegetable cart 4.5 x 2.6',
 hospital_bed:'7 x 3.5',drip_stand:'1 x 1',jail_bars:'10 wide cell front',flag_pole:'14 tall Indian flag',bus:'16 x 4.5 RTC bus',train_coach:'30 x 5 on its own track',railway_track:'120 long left-right',platform:'60 x 6 railway platform',
 office_cubicle:'6 x 6 with desk and computer',cinema_screen:'wall item, 20 wide',cinema_seats:'12 wide row of seats',wedding_stage:'14 x 8 mandapam',pandal:'16 x 12 tent canopy',market_stall:'5 x 3 with umbrella',atm:'3 x 3 booth',counter:'8 x 2 reception/shop counter',
 ambulance:'9 x 4',traffic_light:'pole',tractor:'7 x 4',dustbin:'1 x 1',dj_setup:'6 x 2 console with speakers',puddle:'rain puddle',bonfire:'2 x 2 camp fire with flickering light',pond:'10 x 7 pond with gentle waves',river:'60 long x 8 wide river (rot 90 = runs front-back)',
 inner_wall:'10 long wall that splits rooms (rot 90 = runs front-back)',doorway_wall:'10 long wall with a door opening in the middle',crowd:'group of background people (count 2-14, walking true/false)',
 steel_vessels:'steel pots and tumblers on the floor (kitchen corner)',gas_cylinder:'red LPG cylinder 1.3 x 1.3',charpai:'6 x 3 rope cot',clothes_line:'10 wide drying line with clothes',scooter:'3.8 x 1.4 scooty (runs left-right)',water_cooler:'2.4 x 1.6',
 switchboard:'wall item, small switch board',poster:'wall item (label = poster text)',
 stairs:'3 x 8 steps rising toward the back (-z) up to height 6; put a balcony right behind the top step',balcony:'10 x 5 raised floor at height 6 with railing (upstairs, mezzanine, terrace); characters can stand on it',
 extra:'a person who belongs to the place, doing its activity; set activity = eat|write|type|sweep|phone|sleep|wait|read|sell|pray|lie and sit:true to sit (or to lie on a bed); 1.4 x 1.4; face them with rot',
 dog:'street dog that wanders around',crow:'crow that hops and pecks',
 well:'4 x 4',haystack:'4 x 4',cow:'5 x 2',bench:'5 x 1.8',signboard:'board on posts (label = text)',water_tank:'3 x 3 tank on a stand',field:'20 x 10 crop rows',bus_stop:'8 x 3.5 shelter'
};
const TYPES=Object.keys(CAT);
const WALLITEMS=['cinema_screen','door','window','photo_frame','clock','calendar','tube_light','curtain','mirror','blackboard','pooja_shelf','switchboard','poster'];
const TIMES=['morning','noon','evening','night'],WEATHERS=['clear','cloudy','rain','fog'],MOODS=['happy','funny','calm','romantic','sad','tense','scary'];
const SHOTS=['wide','medium','close','low','high','over_shoulder'];
const SOUNDS=['rain','wind','traffic','birds','crickets','crowd','fan','temple_bells','sea'];
const ROOMS={small:{hw:10,bz:-8,fz:6},medium:{hw:14,bz:-12,fz:8},large:{hw:20,bz:-16,fz:12}};let RM=ROOMS.medium;
const MOVES=['static','zoom_in','zoom_out','pan_left','pan_right','orbit'];
const PRESETS=['none','golden_hour','power_cut','tv_light','festival_lights','horror'];
const FLOORS=['tiles','marble','wood','cement','carpet','mosaic','granite','checker','red_oxide'],GROUNDS=['grass','dirt','road','sand','stone','cement'];

/* ---------- 3D setup ---------- */
let st=$('sStage');const st0=st;
const R=new THREE.WebGLRenderer({antialias:true});
R.setPixelRatio(Math.min(window.devicePixelRatio||1,2.5));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;
/* ---------- colour grade: done inside every material's shader (free, stays sharp, is in the recorded video too) ---------- */
const GRADES={natural:null,
  bright:{sat:1.18,vib:0.22,con:1.1,pivot:0.42,sh:[-0.012,0.004,0.03],hi:[0.03,0.012,-0.02],lift:0.0,gam:1.02},
  warm:{sat:1.1,vib:0.15,con:1.07,pivot:0.45,sh:[0.0,-0.006,0.02],hi:[0.07,0.03,-0.045],lift:0.0,gam:0.98},
  cool:{sat:1.06,vib:0.12,con:1.06,pivot:0.45,sh:[-0.025,0.01,0.05],hi:[-0.01,0.015,0.035],lift:0.0,gam:1.0},
  cartoon:{sat:1.3,vib:0.3,con:1.12,pivot:0.42,sh:[-0.01,0.0,0.03],hi:[0.03,0.02,-0.01],lift:0.0,gam:1.0},
  vintage:{sat:0.8,vib:0.0,con:0.94,pivot:0.5,sh:[0.03,0.015,0.035],hi:[0.05,0.035,0.0],lift:0.045,gam:1.0}};
const FOG0=THREE.ShaderChunk.fog_fragment;let gradeKey='',gradeCur=null;
const f3=a=>'vec3('+a.map(x=>x.toFixed(4)).join(',')+')';
function gradeJS(c){const G=gradeCur;if(!G)return c.clone();let r=c.r,g=c.g,b=c.b;r=Math.pow(r,G.gam);g=Math.pow(g,G.gam);b=Math.pow(b,G.gam);const l=0.2126*r+0.7152*g+0.0722*b,mx=Math.max(r,g,b),mn=Math.min(r,g,b),k=G.sat+G.vib*(1-(mx-mn));
  let o=[l+(r-l)*k,l+(g-l)*k,l+(b-l)*k].map(v=>(v-G.pivot)*G.con+G.pivot);const L=Math.max(0,Math.min(1,l));o=o.map((v,q)=>v+G.sh[q]*(1-L)*(1-L)+G.hi[q]*L*L).map(v=>v>0.72?0.72+(v-0.72)*0.42:v).map(v=>Math.max(0,Math.min(1,G.lift+v*(1-G.lift))));return new THREE.Color(o[0],o[1],o[2])}
function setGrade(name){const G=GRADES[name]===undefined?GRADES.bright:GRADES[name];gradeCur=G;gradeKey='g_'+(G?name:'off');
  THREE.ShaderChunk.fog_fragment=FOG0+(G?`
#if defined( TONE_MAPPING )
{vec3 c=pow(clamp(gl_FragColor.rgb,0.0,1.0),vec3(${G.gam.toFixed(3)}));float l=dot(c,vec3(0.2126,0.7152,0.0722));float s=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
c=mix(vec3(l),c,${G.sat.toFixed(3)}+${G.vib.toFixed(3)}*(1.0-s));c=(c-${G.pivot.toFixed(3)})*${G.con.toFixed(3)}+${G.pivot.toFixed(3)};float L=clamp(l,0.0,1.0);
c+=${f3(G.sh)}*(1.0-L)*(1.0-L)+${f3(G.hi)}*L*L;c=mix(c,0.72+(c-0.72)*0.42,step(0.72,c));c=${G.lift.toFixed(3)}+c*(1.0-${G.lift.toFixed(3)});gl_FragColor.rgb=clamp(c,0.0,1.0);}
#endif
`:'');THREE.Material.prototype.customProgramCacheKey=function(){return gradeKey};
  if(sceneReady)S.traverse(o=>{const M=o.material;(Array.isArray(M)?M:M?[M]:[]).forEach(m=>m.needsUpdate=true)});bgSrc=null;if(sceneReady&&bgG&&S.background===bgG)S.background=bgOrig}
let bgSrc=null,bgG=null,bgOrig=null,sceneReady=false;setGrade('bright');
function gradeBg(){const B=S.background;if(!B||!B.isColor)return;if(B===bgG)return;bgOrig=B;bgG=gradeJS(B);S.background=bgG}
st.insertBefore(R.domElement,st.firstChild);
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(40,1,0.1,700);sceneReady=true;
const hemi=new THREE.HemisphereLight(0xffffff,0x555555,1);S.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-0.0004;
Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:1,far:300});sun.shadow.normalBias=0.03;S.add(sun);S.add(sun.target);
const glassMat=new THREE.MeshStandardMaterial({color:'#cfefff',emissive:'#cfefff',emissiveIntensity:.5,roughness:.1,metalness:.2});
const winMat=new THREE.MeshStandardMaterial({color:'#2b3a4a',emissive:'#ffd27a',emissiveIntensity:0,roughness:.3});
const shaftMat=new THREE.MeshBasicMaterial({color:'#fff3d0',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,240,200,1)');g.addColorStop(1,'rgba(255,240,200,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const screenMat=new THREE.MeshStandardMaterial({color:'#1b2a4a',emissive:'#4a7bd0',emissiveIntensity:.35});

let crowdRigs=[],thunderT=4,flashT=0,leaves=null,fansOn=true,lightsSaved=null,nightG=null,fxTv=[];
let fx=[],fxGroup=null,birds=null,glows=[],puddles=null,curWallColor='#e8dcc4',world=null,walls=[],anims=[],sources=[],pLights=[],rain=null,clouds=null,cur=null,charRigs=[];
function B(g,w,h,d,c,x,y,z,m){const me=new THREE.Mesh(rgeo(w,h,d),m||(typeof c==='string'?mat(c):c));me.position.set(x,y,z);me.castShadow=true;me.receiveShadow=true;g.add(me);return me}
function cyl(g,rt,rb,h,c,x,y,z,axis){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,24),typeof c==='string'?mat(c):c);m.position.set(x,y,z);if(axis==='z')m.rotation.x=Math.PI/2;if(axis==='x')m.rotation.z=Math.PI/2;m.castShadow=true;m.receiveShadow=true;g.add(m);return m}
function labelMat(text,bg,fg,font){const c=document.createElement('canvas');c.width=512;c.height=200;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,512,200);
  x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';let size=86;x.font=font.replace('%',size);
  while(x.measureText(text).width>480&&size>20){size-=4;x.font=font.replace('%',size)}x.fillText(text,256,104);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return new THREE.MeshStandardMaterial({map:t,roughness:.8})}
function plane(g,w,h,m,x,y,z){const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);p.position.set(x,y,z);g.add(p);return p}
const src=(g,x,y,z,c)=>sources.push({g,v:new THREE.Vector3(x,y,z),c:c||0xffd9a0});

/* ---------- props ---------- */
let customs={};
window.studioObjLib={CAT,WALLITEMS,get customs(){return customs},cleanCustom:d=>cleanCustom(d),slugS,refresh:()=>{try{fillTypes();renderCustoms()}catch(e){}}};
function validType(t){return typeof t==='string'&&(TYPES.includes(t)||(t.startsWith('c_')&&!!customs[t.slice(2)]))}
function buildCustom(g,o){const c=customs[o.type.slice(2)];if(!c)return;c.parts.forEach(p=>{const m=B(g,p.w,p.h,p.d,p.glow?null:(o.color&&p===c.parts[0]?o.color:p.color),p.x,p.y,p.z,p.glow?emat(p.color,1.2):null);m.rotation.y=p.ry*Math.PI/180;if(p.glow)src(g,p.x,p.y,p.z)})}
const P={
door:(g,o)=>{B(g,3.9,7.9,0.3,'#3a220f',0,3.95,-0.02);B(g,3.4,7.5,0.1,'#cdb994',0,3.75,0.12);B(g,3.4,0.6,0.12,'#8a7a62',0,0.3,0.13);const h=new THREE.Group();h.position.set(-1.65,0,0.2);g.add(h);B(h,3.3,7.4,0.3,o.color||'#7b4a2a',1.65,3.7,0);B(h,0.25,0.25,0.3,'#d4af37',2.8,3.6,0.2);
  let a=0;const wp=new THREE.Vector3();anims.push(dt=>{g.getWorldPosition(wp);const DP=window.studioDoorPts,list=[...charRigs.map(r=>r.g.position),...(SV.actors?SV.actors():[]),...(DP&&performance.now()-DP.t<500?DP.pts:[])];let near=!!o.open;if(!near)for(const p of list)if(Math.hypot(p.x-wp.x,p.z-wp.z)<4.2){near=true;break}
    a+=((near?1.35:0)-a)*Math.min(1,dt*3*((window.studioDoorPts&&performance.now()-window.studioDoorPts.t<500&&window.studioDoorPts.slow)||1));h.rotation.y=-a})},
window:g=>{const sh=new THREE.Mesh(new THREE.BoxGeometry(3.6,3,10),shaftMat);sh.position.set(0,3.2,4.8);sh.rotation.x=-0.42;g.add(sh);B(g,4.4,3.8,0.3,'#f1f1f1',0,4.8,0);B(g,3.9,3.3,0.34,null,0,4.8,0,glassMat);[-1.2,0,1.2].forEach(x=>B(g,0.12,3.3,0.42,'#555b63',x,4.8,0));B(g,4.8,0.25,0.7,'#e0e0e0',0,2.85,0.25)},
photo_frame:(g,o)=>{B(g,1.8,2.2,0.15,'#6d4c41',0,6.2,0);B(g,1.4,1.8,0.2,o.color||'#9fc5e8',0,6.2,0)},
clock:g=>{B(g,1.4,1.4,0.15,'#333',0,8,0);B(g,1.1,1.1,0.2,'#fafafa',0,8,0);B(g,0.08,0.45,0.25,'#111',0,8.18,0);B(g,0.35,0.08,0.25,'#111',0.15,8,0)},
steel_vessels:g=>{cyl(g,0.5,0.45,0.7,'#cfd8dc',0,0.35,0);cyl(g,0.42,0.36,0.55,'#b0bec5',0.95,0.28,0.25);cyl(g,0.17,0.14,0.45,'#eceff1',-0.75,0.23,0.35);cyl(g,0.17,0.14,0.45,'#eceff1',-0.35,0.23,0.65);cyl(g,0.55,0.5,0.12,'#e0e0e0',0,0.76,0)},
gas_cylinder:g=>{cyl(g,0.6,0.6,2.2,'#d32f2f',0,1.35,0);cyl(g,0.62,0.62,0.25,'#b71c1c',0,0.13,0);cyl(g,0.22,0.3,0.35,'#9e9e9e',0,2.6,0);B(g,0.5,0.12,0.12,'#616161',0.25,2.75,0)},
charpai:g=>{[-1.4,1.4].forEach(z=>B(g,6,0.25,0.25,'#6d4c41',0,1.5,z));[-2.9,2.9].forEach(x=>B(g,0.25,0.25,3,'#6d4c41',x,1.5,0));B(g,5.6,0.06,2.6,'#d9c08c',0,1.5,0);
  for(let i=-2;i<=2;i++)B(g,0.05,0.07,2.6,'#b89a62',i*1.1,1.53,0);[-2.85,2.85].forEach(x=>[-1.35,1.35].forEach(z=>B(g,0.3,1.5,0.3,'#5d4037',x,0.75,z)))},
clothes_line:g=>{[-5,5].forEach(x=>B(g,0.18,6.2,0.18,'#8d6e63',x,3.1,0));B(g,10,0.05,0.05,'#eeeeee',0,6,0);
  ['#e53935','#1e88e5','#fdd835','#f5f5f5','#43a047'].forEach((c,i)=>{const p=new THREE.Group();p.position.set(-3.6+i*1.8,6,0);g.add(p);B(p,1.3,i%2?1.9:1.4,0.05,c,0,i%2?-0.95:-0.7,0);const ph=i*1.3;anims.push(()=>{p.rotation.x=Math.sin(performance.now()/650+ph)*0.12})})},
scooter:(g,o)=>{const c=o.color||'#1e88e5';B(g,3.2,0.9,1.0,c,0,1.15,0);B(g,1.7,0.3,0.9,'#212121',-0.5,1.75,0);B(g,0.45,2.1,1.0,c,1.35,1.75,0);B(g,0.2,0.2,2.0,'#424242',1.5,2.95,0);
  cyl(g,0.25,0.25,0.12,'#fff8c4',1.62,2.55,0,'x');[-1.25,1.35].forEach(x=>{cyl(g,0.55,0.55,0.35,'#212121',x,0.55,0,'z');cyl(g,0.28,0.28,0.38,'#9e9e9e',x,0.55,0,'z')})},
water_cooler:g=>{B(g,2.4,3.4,1.6,'#b0bec5',0,1.7,0);B(g,2.0,1.2,0.1,'#78909c',0,2.4,0.8);[-0.5,0.5].forEach(x=>B(g,0.18,0.3,0.4,'#eceff1',x,1.3,0.9));B(g,1.6,0.15,0.6,'#90a4ae',0,0.8,1)},
switchboard:g=>{B(g,1.3,0.85,0.12,'#fafafa',0,4.6,0.02);[-0.4,-0.13,0.13,0.4].forEach(x=>B(g,0.14,0.26,0.16,'#e0e0e0',x,4.68,0.04));B(g,0.3,0.2,0.16,'#bdbdbd',0,4.35,0.04)},
poster:(g,o)=>{B(g,2.8,3.8,0.06,'#fafafa',0,6.2,0);plane(g,2.6,3.6,labelMat(o.label||'',o.color||'#c62828','#fff8e1','bold %px Nunito, sans-serif'),0,6.2,0.05)},
stairs:(g,o)=>{const c=o.color||'#a1887f';for(let k=0;k<12;k++){const h=(k+1)*0.5;B(g,3,h,0.67,c,0,h/2,4-0.335-k*0.667)}[-1.55,1.55].forEach(x=>{for(let k=0;k<4;k++)B(g,0.12,2.4,0.12,'#5d4037',x,1.2+k*1.5+1.2,3.4-k*2.2);const rl=B(g,0.15,0.15,8.6,'#5d4037',x,4.4,0);rl.rotation.x=Math.atan2(6,8)})},
balcony:(g,o)=>{const c=o.color||'#bdbdbd';B(g,10,0.5,5,c,0,5.75,0);[-4.6,4.6].forEach(x=>[-2.1,2.1].forEach(z=>B(g,0.5,5.5,0.5,shade(c,.8),x,2.75,z)));
  B(g,10,0.2,0.2,'#6d4c41',0,7.9,2.45);for(let k=0;k<11;k++){if(k===0||k===10)continue;B(g,0.12,1.9,0.12,'#8d6e63',-5+k,6.95,2.45)}[-4.95,4.95].forEach(x=>B(g,0.2,0.2,5,'#6d4c41',x,7.9,0))},
calendar:(g,o)=>{B(g,1.3,1.8,0.08,'#fafafa',0,5.8,0);B(g,1.3,0.5,0.12,o.color||'#d32f2f',0,6.5,0)},
tube_light:g=>{B(g,4,0.3,0.3,'#dddddd',0,9.2,0);B(g,3.6,0.18,0.38,null,0,9.2,0.02,emat('#fffbe8',1.3));src(g,0,8.8,1,0xfff6e0)},
curtain:(g,o)=>{B(g,4.6,0.15,0.4,'#8d6e63',0,8.3,0.2);B(g,2,7,0.25,o.color||'#8e24aa',-1.2,4.7,0.25);B(g,2,7,0.25,o.color||'#8e24aa',1.2,4.7,0.25)},
mirror:g=>{B(g,2.6,3.2,0.15,'#8d6e63',0,6,0);B(g,2.2,2.8,0.2,null,0,6,0,new THREE.MeshStandardMaterial({color:'#dfeff5',metalness:.9,roughness:.05}))},
blackboard:(g,o)=>{B(g,10.4,4.9,0.3,'#6d4c41',0,5.8,0);plane(g,10,4.5,labelMat(o.label||'',"#1f3b2c",'#f4f4ee','bold %px Nunito, sans-serif'),0,5.8,0.17);B(g,10,0.2,0.6,'#6d4c41',0,3.4,0.3)},
pooja_shelf:g=>{B(g,3,0.3,1.2,'#8d6e63',0,4,0.45);B(g,0.6,1,0.4,'#d4af37',-0.8,4.65,0.45);B(g,0.6,1.2,0.4,'#d4af37',0,4.75,0.45);B(g,0.6,1,0.4,'#d4af37',0.8,4.65,0.45);B(g,0.25,0.3,0.25,null,1.2,4.3,0.7,emat('#ffb74d',2));B(g,2.6,1.8,0.1,'#ffcc80',0,5.2,0.05);src(g,1.2,4.6,1,0xffb060)},
bed:(g,o)=>{B(g,7.2,1.2,4.8,'#6d4c41',0,0.9,0);B(g,7,0.8,4.6,o.color||'#90caf9',0,1.9,0);B(g,0.4,3.4,4.8,'#5d4037',-3.6,1.7,0);B(g,1.3,0.5,3.6,'#fafafa',-2.6,2.5,0);B(g,3.6,0.15,4.65,shade(o.color||'#90caf9',.8),1.2,2.35,0)},
sofa:(g,o)=>{const c=o.color||'#6d4c41';B(g,6,1.4,2.4,c,0,0.9,0);[-1,1].forEach(s0=>{B(g,2.8,0.35,1.9,shade(c,1.08),s0*1.45,1.75,0.15)});B(g,6,2.2,0.6,shade(c,.85),0,2.3,-0.9);[-1,1].forEach(s=>B(g,0.6,1.9,2.4,shade(c,.85),s*2.7,1.4,0));[-1.25,1.25].forEach(x=>B(g,2.3,0.4,1.8,shade(c,1.15),x,1.8,0.15))},
chair:(g,o)=>{const c=o.color||'#8d6e63';B(g,1.8,0.25,1.8,c,0,1.7,0);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>B(g,0.18,1.6,0.18,c,a*0.75,0.8,b*0.75));B(g,1.8,2,0.2,c,0,2.8,-0.8)},
plastic_chair:(g,o)=>{const c=o.color||'#e53935';B(g,1.9,0.22,1.9,c,0,1.7,0);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>B(g,0.22,1.7,0.22,c,a*0.8,0.85,b*0.8));B(g,1.9,2.3,0.2,c,0,2.95,-0.85);[-1,1].forEach(s=>B(g,0.2,0.2,1.8,c,s*0.9,2.4,0))},
table:(g,o)=>{const c=o.color||'#8d6e63';B(g,3.2,0.25,2.2,c,0,2.5,0);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>B(g,0.22,2.4,0.22,c,a*1.4,1.2,b*0.9))},
dining_table:(g,o)=>{const c=o.color||'#8d6e63';B(g,6,0.3,3.6,c,0,2.6,0);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>B(g,0.3,2.5,0.3,c,a*2.7,1.25,b*1.5))},
desk:(g,o)=>{const c=o.color||'#8d6e63';B(g,4.6,0.25,2.2,c,0,2.6,0);B(g,1.4,2.45,2,shade(c,.85),1.5,1.25,0);B(g,0.2,2.45,2,c,-2.15,1.25,0);B(g,1,0.12,0.1,'#d4af37',1.5,2,1.02)},
cupboard:(g,o)=>{const c=o.color||'#8a9aa6';B(g,3.6,7,1.8,c,0,3.5,0);B(g,0.06,6.6,0.1,'#555',0,3.5,0.92);[-0.3,0.3].forEach(x=>B(g,0.12,0.8,0.15,'#ccc',x,3.6,0.95))},
shelf:(g,o)=>{const c=o.color||'#795548';B(g,4,6,0.3,c,0,3,-0.45);[-1.9,1.9].forEach(x=>B(g,0.2,6,1.2,c,x,3,0));[0.2,2,3.8,5.6].forEach(y=>B(g,4,0.2,1.2,c,0,y,0));
  const bc=['#c62828','#1565c0','#2e7d32','#f9a825','#6a1b9a'];[1.0,2.8,4.6].forEach((y,j)=>{for(let i=0;i<6;i++)B(g,0.4,1.3-((i+j)%3)*0.15,0.9,bc[(i+j)%5],-1.4+i*0.55,y,0)})},
fridge:(g,o)=>{B(g,2.6,5.6,2.4,o.color||'#eceff1',0,2.8,0);B(g,2.5,0.05,0.1,'#999',0,3.9,1.21);B(g,0.12,1.2,0.2,'#999',0.95,4.6,1.25);B(g,0.12,1.2,0.2,'#999',0.95,3.1,1.25)},
kitchen_counter:g=>{B(g,6,2.8,2.2,'#a1887f',0,1.4,0);B(g,6.2,0.2,2.4,'#424242',0,2.9,0);B(g,2.4,0.25,1.4,'#222',-1.4,3.12,0);[-2,-0.8].forEach(x=>B(g,0.6,0.1,0.6,'#ff7043',x,3.28,0));cyl(g,0.6,0.5,0.9,'#b0bec5',1.6,3.45,0)},
tv:(g,o)=>{B(g,5,2,1.6,o.color||'#5d4037',0,1,0);B(g,4.6,2.8,0.25,'#111',0,3.6,0);plane(g,4.3,2.5,screenMat,0,3.6,0.14)},
ceiling_fan:g=>{B(g,0.15,1.5,0.15,'#dddddd',0,11.2,0);B(g,0.7,0.35,0.7,'#dddddd',0,10.4,0);const r=new THREE.Group();r.position.y=10.35;g.add(r);[0,1,2].forEach(i=>{const b=B(r,3.2,0.08,0.6,'#e6e6e6',1.8,0,0);const p=new THREE.Group();p.add(b);p.rotation.y=i*Math.PI*2/3;r.add(p)});let sp=1;anims.push(dt=>{sp+=((fansOn?1:0)-sp)*Math.min(1,dt*0.9);r.rotation.y+=dt*5*sp})},
lamp:g=>{B(g,0.9,0.2,0.9,'#555',0,0.1,0);B(g,0.14,4,0.14,'#555',0,2.1,0);B(g,1.3,1.1,1.3,null,0,4.5,0,emat('#fff3c4',.9));src(g,0,4.4,0)},
rug:(g,o)=>{B(g,6,0.06,4,o.color||'#b71c1c',0,0.03,0);B(g,5.2,0.08,3.2,shade(o.color||'#b71c1c',1.3),0,0.04,0)},
plant_pot:g=>{B(g,1.1,1.1,1.1,'#a1563a',0,0.55,0);B(g,1.5,1.4,1.5,'#388e3c',0,1.8,0);B(g,0.9,0.9,0.9,'#43a047',0,2.8,0)},
bucket:(g,o)=>{cyl(g,0.75,0.6,1.3,o.color||'#2f7de1',0,0.65,0);cyl(g,0.68,0.68,0.05,'#8fd3ff',0,1.22,0)},
matka:g=>{cyl(g,0.5,0.9,0.9,'#b5562f',0,1.05,0);cyl(g,0.9,0.6,0.7,'#b5562f',0,0.35,0);cyl(g,0.45,0.45,0.25,'#9c4826',0,1.6,0)},
toilet_cubicle:(g,o)=>{const wc=o.color||'#dfe9ee',T=0.18,H=7.6,pw=0.8;B(g,5,H,T,wc,0,H/2,-2.5);B(g,T,H,5,wc,-2.5,H/2,0);B(g,T,H,5,wc,2.5,H/2,0);B(g,pw,H,T,wc,-2.5+pw/2,H/2,2.5);B(g,pw,H,T,wc,2.5-pw/2,H/2,2.5);B(g,3.4,0.5,T,wc,0,H-0.25,2.5);
  const t=new THREE.Group();t.position.set(0,0,-1.2);g.add(t);P.toilet(t,o);const h=new THREE.Group();h.position.set(-1.7,0,2.5);g.add(h);h.visible=!o.nodoor;B(h,3.4,7,0.14,'#8a5a3a',1.7,3.55,0);B(h,0.22,0.22,0.3,'#d4af37',3,3.6,0.15);const mk2=new THREE.Object3D();mk2.position.set(0,0,2.5);g.add(mk2);
  let a=0;const wp=new THREE.Vector3();anims.push(dt=>{mk2.getWorldPosition(wp);let near=!!o.open;if(!near&&!o.shut){const DP=window.studioDoorPts,list=[...charRigs.map(r=>r.g.position),...(SV.actors?SV.actors():[]),...(DP&&performance.now()-DP.t<500?DP.pts:[])];for(const p of list)if(Math.hypot(p.x-wp.x,p.z-wp.z)<3){near=true;break}}a+=((near?1.35:0)-a)*Math.min(1,dt*3*((window.studioDoorPts&&performance.now()-window.studioDoorPts.t<500&&window.studioDoorPts.slow)||1));h.rotation.y=a*0.9})},
toilet:g=>{B(g,1.2,1.3,1.4,'#fafafa',0,0.65,0.3);B(g,1.8,0.35,2,'#fafafa',0,1.45,0.4);B(g,2,1.6,0.7,'#fafafa',0,2.2,-0.8)},
sink:g=>{B(g,0.6,2.6,0.6,'#fafafa',0,1.3,-0.3);B(g,2.2,0.6,1.5,'#fafafa',0,2.9,0);B(g,0.15,0.6,0.15,'#b0b6bf',0,3.4,-0.5)},
school_bench:(g,o)=>{const c=o.color||'#8d6e63';B(g,5,0.2,1.2,c,0,2.8,-0.6);B(g,5,0.2,1,c,0,1.6,0.7);[-2.3,2.3].forEach(x=>{B(g,0.2,2.8,0.2,'#555',x,1.4,-0.6);B(g,0.2,1.6,0.2,'#555',x,0.8,0.7)})},
computer:g=>{B(g,2.2,1.5,0.15,'#222',0,3.9,-0.3);plane(g,2,1.3,screenMat,0,3.9,-0.21);B(g,0.2,0.6,0.2,'#333',0,3,-0.35);B(g,1.8,0.1,0.6,'#333',0,2.8,0.5)},
tree:(g,o)=>{B(g,0.8,5,0.8,'#6d4c41',0,2.5,0);B(g,0.35,2,0.35,'#6d4c41',0.8,5.4,0.2).rotation.z=-0.6;B(g,0.35,2,0.35,'#6d4c41',-0.7,5.6,-0.3).rotation.z=0.6;const c0=o.color||'#2e7d32',r=rng(Math.abs(Math.round((o.x||0)*9+(o.z||0)*4))+2);
  [[0,7,0,2.6],[1.7,6.4,0.6,1.9],[-1.6,6.5,-0.4,2],[0.4,6.3,-1.6,1.8],[-0.3,6.6,1.7,1.8],[0.5,9,0.3,2],[-0.8,8.6,-0.5,1.6]].forEach(([x,y,z,rr],i)=>{const m=new THREE.Mesh(new THREE.IcosahedronGeometry(rr*(0.9+r()*0.2),1),new THREE.MeshStandardMaterial({color:shade(c0,i>4?1.18:0.92+r()*0.16),roughness:0.85,flatShading:true}));m.position.set(x,y,z);m.rotation.set(r()*3,r()*3,0);m.castShadow=true;m.receiveShadow=true;g.add(m)})},
palm_tree:g=>{for(let i=0;i<6;i++)B(g,0.65,2.2,0.65,'#8d6e63',i*0.18,1.1+i*2.1,0);const t=new THREE.Group();t.position.set(1.1,13,0);g.add(t);
  for(let i=0;i<6;i++){const f=new THREE.Group();f.rotation.y=i*Math.PI/3;t.add(f);const b=B(f,4.2,0.2,1,'#43a047',2,-0.6,0);b.rotation.z=-0.35}B(t,1,1,1,'#6d8f3a',0,-0.3,0)},
bush:g=>{B(g,2.4,1.6,2.4,'#388e3c',0,0.8,0);B(g,1.5,1,1.5,'#43a047',0.3,1.8,0.2)},
rock:g=>{const r=B(g,2,1.2,1.6,'#8d8d8d',0,0.6,0);r.rotation.y=0.5},
hills:g=>{[[-14,22,'#7a9a5a'],[4,30,'#6b8b4e'],[20,20,'#86a565']].forEach(([x,h,c])=>{const m=B(g,24,h,24,c,x,h/2-2,0);m.rotation.y=Math.PI/4})},
house:(g,o)=>{const c=o.color||'#f3e5ab';B(g,12,7,9,c,0,3.5,0);cyl(g,0.9,0.9,1.4,'#212121',4,9.6,0);[-1,1].forEach(s=>{const r=B(g,13,0.5,5.6,'#b5543a',0,8.1,s*2.3);r.rotation.x=s*0.45});
  B(g,2.6,5,0.2,'#6d4c41',-2.5,2.5,4.55);[1,4].forEach(x=>B(g,2,1.8,0.2,null,x,4,4.55,winMat));B(g,12.4,0.4,9.4,shade(c,.85),0,0.2,0)},
building:(g,o)=>{const BC=['#e3a865','#d9876a','#7fae9c','#b58fc9','#e6c05a','#8fa9d6'],c=o.color||BC[Math.abs(Math.round((o.x||0)*7+(o.z||0)*3))%BC.length];B(g,12,16,10,c,0,8,0);B(g,12.4,0.6,10.4,shade(c,.8),0,16.2,0);for(let f=0;f<4;f++)for(let i=0;i<3;i++)B(g,2.2,1.8,0.2,null,-3.8+i*3.8,2.6+f*3.8,5.05,winMat);B(g,3,3.4,0.2,'#37474f',0,1.7,5.05);
  const r=rng(Math.abs(Math.round((o.x||0)*11+(o.z||0)*5))+9);
  for(let f=1;f<4;f++){if(r()<0.75){const i=Math.floor(r()*3),x=-3.8+i*3.8,y=2.6+f*3.8-1.15;B(g,3.2,0.25,1.4,shade(c,.85),x,y,5.7);B(g,3.2,0.9,0.1,'#5f6670',x,y+0.55,6.35);[-1.5,1.5].forEach(dx=>B(g,0.1,0.9,1.4,'#5f6670',x+dx,y+0.55,5.7))}
    if(r()<0.7){const i=Math.floor(r()*3);B(g,1.3,0.8,0.6,'#eceff1',-3.8+i*3.8+1.6,2.6+f*3.8-0.3,5.4)}}
  cyl(g,1.1,1.1,1.8,'#212121',-3,17.4,-2);B(g,0.12,1.6,0.12,'#9e9e9e',3.5,17.2,2.5);{const d=new THREE.Mesh(new THREE.CircleGeometry(0.7,16),mat('#e0e0e0'));d.position.set(3.5,18,2.6);d.rotation.x=-0.4;g.add(d)}
  [-1,1].forEach(sd=>{const x=sd*4.2;B(g,2.6,2.2,0.2,'#90a4ae',x,1.4,5.06);for(let k=0;k<6;k++)B(g,2.6,0.06,0.24,'#607d8b',x,0.5+k*0.36,5.08)});B(g,11,1,0.3,['#c62828','#1565c0','#2e7d32','#ef6c00'][Math.floor(r()*4)],0,3.9,5.2)},
shop:(g,o)=>{B(g,7,3,3,'#8d6e63',0,1.5,0);B(g,7,7,0.5,'#a1887f',0,3.5,-2.3);[-1,1].forEach(s=>B(g,0.3,6.2,0.3,'#6d4c41',s*3.4,3.1,1.5));
  for(let i=0;i<5;i++){const a=B(g,1.42,0.2,3.6,i%2?'#fafafa':'#e53935',-2.85+i*1.42,6.3,0);a.rotation.x=0.25}
  plane(g,7,1.6,labelMat(o.label||'TEA STALL','#ffcf33','#3a1a00','800 %px Nunito, sans-serif'),0,7.6,1.6);
  [-2,-1,0].forEach(x=>B(g,0.7,0.9,0.7,'#cfe8f5',x,3.45,0.6));cyl(g,0.5,0.5,1,'#b0bec5',2,3.5,0.5);src(g,0,5.6,1.5)},
temple:g=>{B(g,10,1.5,10,'#e0c9a6',0,0.75,0);B(g,8,5,8,'#f5deb3',0,4,0);for(let i=0;i<5;i++)B(g,6-i*1.1,1.6,6-i*1.1,i%2?'#e9c46a':'#f4a261',0,7.3+i*1.6,0);
  B(g,0.7,1.2,0.7,'#d4af37',0,15.5,0);B(g,3,4,0.2,'#5d4037',0,3.5,4.05);B(g,5,0.5,1.5,'#e0c9a6',0,0.25,5.6);src(g,0,4,5.5,0xffb060)},
road:(g,o)=>{const rd=B(g,120,0.1,8,'#4a4d55',0,0.05,0);rd.material=new THREE.MeshStandardMaterial({color:'#ffffff',map:asphaltTex(),roughness:.95});for(let x=-58;x<60;x+=7)B(g,3.2,0.06,0.3,'#f2f2f2',x,0.12,0);[-3.9,3.9].forEach(z=>B(g,120,0.06,0.2,'#e0e0e0',0,0.12,z));
  const r=rng(Math.abs(Math.round((o&&o.x||0)*13+(o&&o.z||0)*7))+5);const fl=(geo,col,x,z,ry)=>{const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:col,roughness:1,polygonOffset:true,polygonOffsetFactor:-1}));m.rotation.set(-Math.PI/2,0,ry||0);m.position.set(x,0.115,z);m.receiveShadow=true;g.add(m);return m};
  for(let i=0;i<7;i++){const x=-50+r()*100,z=(r()-0.5)*6;const geo=new THREE.CircleGeometry(0.5+r()*0.6,9),p=geo.attributes.position;for(let k=1;k<p.count;k++){const f=0.75+r()*0.45;p.setXY(k,p.getX(k)*f*1.4,p.getY(k)*f)}fl(geo,'#2c2d31',x,z,r()*3)}
  for(let i=0;i<5;i++)fl(new THREE.PlaneGeometry(2+r()*3,1.2+r()*1.5),r()<0.5?'#3b3e45':'#5a5c62',-50+r()*100,(r()-0.5)*5,(r()-0.5)*0.3);
  [-4.6,4.6].forEach(z=>{const d=new THREE.Mesh(new THREE.PlaneGeometry(120,1.6),new THREE.MeshBasicMaterial({map:gradTex,color:'#b48a5c',transparent:true,opacity:0.5,depthWrite:false}));d.rotation.set(-Math.PI/2,0,z>0?Math.PI:0);d.position.set(0,0.1,z);g.add(d)})},
footpath:g=>{B(g,120,0.4,3,'#a39d90',0,0.2,0);for(let x=-59;x<60;x+=2)B(g,2,0.45,0.32,(Math.round(x+59)/2)%2?'#e0c341':'#222428',x+1,0.22,1.4)},
lamp_post:g=>{B(g,0.35,9,0.35,'#7b8288',0,4.5,0);B(g,2.2,0.22,0.22,'#7b8288',1,9,0);B(g,0.9,0.3,0.7,null,1.9,8.8,0,emat('#fff6c2',1.4));src(g,1.9,8.4,0)},
electric_pole:g=>{B(g,0.45,12,0.45,'#9e9e9e',0,6,0);B(g,3.2,0.3,0.3,'#555',0,11,0);[-1.3,0,1.3].forEach(x=>B(g,0.15,0.4,0.15,'#ddd',x,11.35,0))},
compound_wall:(g,o)=>{B(g,10,3,0.6,o.color||'#e0d6c3',0,1.5,0);B(g,10.2,0.3,0.8,shade(o.color||'#e0d6c3',.85),0,3.1,0)},
gate:g=>{[-3.5,3.5].forEach(x=>B(g,0.9,5,0.9,'#bfa98a',x,2.5,0));for(let i=0;i<9;i++)B(g,0.15,4,0.15,'#37474f',-2.6+i*0.65,2.2,0);[0.6,3.9].forEach(y=>B(g,6,0.2,0.2,'#37474f',0,y,0))},
fence:g=>{for(let i=0;i<5;i++)B(g,0.3,2.2,0.3,'#8d6e63',-4+i*2,1.1,0);[0.8,1.7].forEach(y=>B(g,8.4,0.2,0.15,'#a1887f',0,y,0))},
car:(g,o)=>{const c=o.color||'#1e88e5';B(g,8.5,2,3.8,c,0,1.6,0);[-1.3,1.3].forEach(z=>{B(g,0.12,0.45,0.8,null,4.27,1.9,z,emat('#fff8e1',0.9));B(g,0.12,0.4,0.7,null,-4.27,1.9,z,emat('#e53935',0.7))});B(g,0.1,0.35,1.6,'#f5f5f5',4.28,1.2,0);B(g,4.6,1.7,3.4,shade(c,.9),-0.3,3.4,0);B(g,4.4,1.2,3.5,'#263238',-0.3,3.45,0);[[-2.8,-1.9],[2.8,-1.9],[-2.8,1.9],[2.8,1.9]].forEach(([x,z])=>cyl(g,0.8,0.8,0.5,'#1a1a1f',x,0.8,z,'z'));[-1.2,1.2].forEach(z=>B(g,0.15,0.5,0.8,null,4.25,1.9,z,emat('#fff6c2',.8)))},
auto_rickshaw:(g,o)=>{const c=o.color||'#2e7d32';B(g,5,1.8,3.2,c,0,1.6,0);B(g,0.12,0.45,0.6,null,2.55,2.4,0,emat('#fff8e1',0.9));B(g,4.2,2.6,3.4,'#fdd835',-0.3,3.6,0);B(g,4.3,0.25,3.5,'#212121',-0.3,4.95,0);B(g,0.2,1.6,3,'#90a4ae',1.8,3.3,0);cyl(g,0.6,0.6,0.4,'#1a1a1f',2.3,0.6,0,'z');[-1.4,1.4].forEach(z=>cyl(g,0.6,0.6,0.4,'#1a1a1f',-1.7,0.6,z,'z'))},
bike:(g,o)=>{const c=o.color||'#d62828';[-1.8,1.8].forEach(x=>{cyl(g,0.75,0.75,0.3,'#1a1a1f',x,0.75,0,'z');cyl(g,0.4,0.4,0.32,'#b0b6bf',x,0.75,0,'z')});B(g,2.2,0.9,0.7,c,0.2,1.7,0);B(g,1.8,0.3,0.75,'#222',-0.8,2.15,0);B(g,0.7,0.8,0.6,'#4b4f58',0,1,0);B(g,0.2,1.6,0.2,'#a8aeb6',1.6,1.9,0).rotation.z=-0.3;B(g,0.2,0.2,1.8,'#2b2b33',1.4,2.7,0)},
cart:g=>{B(g,4.5,0.4,2.6,'#8d6e63',0,2.2,0);const vc=['#e53935','#7cb342','#fb8c00','#fdd835'];for(let i=0;i<8;i++)B(g,0.8,0.6,0.8,vc[i%4],-1.6+(i%4)*1.05,2.7,i<4?-0.6:0.6);[-1.4,1.4].forEach(z=>cyl(g,1.1,1.1,0.25,'#5d4037',0,1.1,z,'z'));B(g,2,0.2,0.2,'#5d4037',-3,2.2,0.8);B(g,2,0.2,0.2,'#5d4037',-3,2.2,-0.8)},
well:g=>{cyl(g,2,2,2.2,'#9e9e9e',0,1.1,0);cyl(g,1.6,1.6,2.3,'#263238',0,1.15,0);[-1.9,1.9].forEach(x=>B(g,0.3,4.5,0.3,'#6d4c41',x,3.2,0));B(g,4.2,0.3,0.3,'#6d4c41',0,5.4,0)},
haystack:g=>{[[4,1.4],[3.2,1.2],[2.2,1],[1.2,0.8]].reduce((y,[w,h])=>{B(g,w,h,w,'#e6c35c',0,y+h/2,0);return y+h},0)},
extra:(g,o)=>{let seed=(Math.abs(o.x*31+o.z*17)|0)+7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;const SK=['#8d5524','#c68642','#e0ac69','#b9774e','#6b3e26'],TC=['#e53935','#1e88e5','#fdd835','#43a047','#8e24aa','#90a4ae','#fb8c00','#00897b'];
  const fem=rnd()<0.4,L={...DEF,skin:SK[(rnd()*5)|0],hair:fem?'bun':['short','bald','spiky','curly'][(rnd()*4)|0],hairColor:rnd()<.2?'#bdbdbd':'#1c120c',top:fem?'saree':['shirt','tshirt','kurta'][(rnd()*3)|0],topColor:o.color||bgTop(rnd),
    bottom:['pants','jeans','panche'][(rnd()*3)|0],bottomColor:BOTS[(rnd()*BOTS.length)|0],facial:!fem&&rnd()<.4?'mustache':'none',body:['slim','normal','chubby'][(rnd()*3)|0],mouth:'flat',accessory:fem?'bindi':(rnd()<0.35?['cap','headphones','chain'][(rnd()*3)|0]:'none')};
  const r=buildChar(L);g.add(r.g);
  /* no activity given: pick one that fits the place, so background people look busy and real */
  let auto=null;if(!ACTS.includes(o.activity)){const nm=((cur&&cur.loc&&(cur.loc.name||''))+' '+(cur&&cur.t||'')).toLowerCase(),has=t=>((cur&&cur.loc&&cur.loc.objects)||[]).some(q=>q.type===t),P=a=>a[(rnd()*a.length)|0];
    auto=/tea|stall|hotel|restaurant|canteen|dhaba|cafe/.test(nm)||has('shop')?P(['eat','eat','phone','wait']):/bus|station|platform|stop/.test(nm)||has('bus_stop')?P(['phone','wait','read','phone']):/temple|church|mosque/.test(nm)||has('temple')?P(['pray','pray','wait']):/class|college|school/.test(nm)?P(['read','write','wait']):/office/.test(nm)?P(['type','phone','wait']):/market|bazaar/.test(nm)||has('market_stall')?P(['sell','wait','phone']):/hospital|clinic/.test(nm)?P(['wait','phone','read']):P(['wait','phone','wait'])}
  const A=auto||(ACTS.includes(o.activity)?o.activity:'wait');r.activity=A==='lie'?'':A;
  /* now and then look up from what they are doing, then go back to it */
  if(['phone','read','eat','sell'].includes(A)&&!o.sit){let tt=4+rnd()*6,looking=false;anims.push(dt=>{if(r.reactT>0)return;tt-=dt;if(tt>0)return;looking=!looking;r.activity=looking?'wait':A;tt=looking?2.5+rnd()*2:6+rnd()*6})}
  if(A==='lie'){setPose(r,'fall');r.fallK=1;if(o.sit)r.g.position.y=2.1}else if(o.sit||['write','type','eat','sleep','read'].includes(A)&&o.sit!==false)setPose(r,o.sit===false?'stand':'sit');
  if(A==='sleep')setExpr(r,'sleepy');const pr={sweep:'stick',phone:'phone',read:rnd()<.5?'newspaper':'book',eat:'tea_glass'}[A];if(pr)setProp(r,pr);
  crowdRigs.push(r);r.cw=false;anims.push(()=>{if(!(r.reactT>0)&&!(r.reactDelay>0))animRig(r,performance.now()/1000,false)})},
dog:(g,o)=>{const c=o.color||'#b5793f',d=new THREE.Group();g.add(d);B(d,2,0.9,0.8,c,0,1.3,0);B(d,0.8,0.8,0.7,c,1.25,1.85,0);B(d,0.4,0.3,0.4,'#3e2723',1.75,1.75,0);[-0.2,0.2].forEach(z=>B(d,0.15,0.35,0.15,shade(c,.7),1.1,2.35,z));
  const legs=[[-0.75,-0.3],[-0.75,0.3],[0.75,-0.3],[0.75,0.3]].map(([x,z])=>{const p=new THREE.Group();p.position.set(x,1,z);d.add(p);B(p,0.22,1,0.22,shade(c,.85),0,-0.5,0);return p});const tl=new THREE.Group();tl.position.set(-1,1.6,0);d.add(tl);B(tl,0.15,0.7,0.15,c,0,0.3,0).rotation.z=0.6;
  let x=0,dir=1,ph=Math.random()*6,stop=0;anims.push(dt=>{ph+=dt;tl.rotation.x=Math.sin(ph*12)*0.5;if(stop>0){stop-=dt;legs.forEach(l=>l.rotation.z=0);d.position.y=0;return}x+=dir*dt*1.6;if(Math.abs(x)>3.5){dir*=-1;stop=1.5+Math.random()*2}d.position.x=x;d.rotation.y=dir>0?0:Math.PI;legs.forEach((l,k)=>l.rotation.z=Math.sin(ph*10+(k%2)*Math.PI)*0.5);d.position.y=Math.abs(Math.sin(ph*10))*0.08})},
crow:(g,o)=>{const d=new THREE.Group();g.add(d);B(d,0.9,0.55,0.5,'#212121',0,0.75,0);B(d,0.45,0.45,0.42,'#2b2b2b',0.5,1.05,0);B(d,0.35,0.1,0.12,'#424242',0.85,1.0,0);B(d,0.4,0.12,0.3,'#1a1a1a',-0.55,0.8,0);[-0.12,0.12].forEach(z=>B(d,0.06,0.45,0.06,'#555',0,0.25,z));
  let ph=Math.random()*6,hop=0,x=0;anims.push(dt=>{ph+=dt;const peck=Math.max(0,Math.sin(ph*3));d.rotation.z=-peck*0.5;if(hop<=0&&Math.random()<dt*0.4)hop=0.35;if(hop>0){hop-=dt;x+=dt*2*(Math.sin(ph)>0?1:-1);x=Math.max(-2,Math.min(2,x));d.position.y=Math.sin((0.35-hop)/0.35*Math.PI)*0.4}else d.position.y=0;d.position.x=x})},
cow:(g,o)=>{const c=o.color||'#f5f5f5';B(g,4,2.2,1.8,c,0,3,0);[[-1.4,-0.6],[1.4,-0.6],[-1.4,0.6],[1.4,0.6]].forEach(([x,z])=>B(g,0.5,2,0.5,c,x,1,z));B(g,1.4,1.4,1.2,c,2.5,3.7,0);B(g,0.6,0.5,1,'#f2a7a7',3.3,3.4,0);[-0.4,0.4].forEach(z=>B(g,0.15,0.6,0.15,'#d7ccc8',2.4,4.6,z));B(g,1.2,1,0.05,'#5d4037',-0.6,3.4,0.92);{const tl=new THREE.Group();tl.position.set(-2.05,3.6,0);g.add(tl);B(tl,0.2,1.6,0.2,c,0,-0.8,0);const ph=Math.random()*6;anims.push(()=>{tl.rotation.x=Math.sin(performance.now()/420+ph)*0.35})}},
bench:g=>{B(g,5,0.25,1.5,'#8d6e63',0,1.6,0);B(g,5,1,0.2,'#8d6e63',0,2.5,-0.7);[-2.2,2.2].forEach(x=>B(g,0.25,1.6,1.4,'#555',x,0.8,0))},
signboard:(g,o)=>{[-2,2].forEach(x=>B(g,0.25,5,0.25,'#7b8288',x,2.5,0));B(g,5,2,0.2,'#1565c0',0,5,0);plane(g,4.6,1.7,labelMat(o.label||'WELCOME','#1565c0','#ffffff','800 %px Nunito, sans-serif'),0,5,0.11)},
water_tank:g=>{[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>B(g,0.3,7,0.3,'#9e9e9e',a*1.2,3.5,b*1.2));B(g,3,0.3,3,'#9e9e9e',0,7,0);cyl(g,1.5,1.5,3,'#212121',0,8.7,0)},
field:g=>{B(g,21,0.2,11,'#8d6e63',0,0.1,0);for(let i=0;i<7;i++)B(g,20,0.8,0.8,'#7cb342',0,0.5,-4.8+i*1.6)},
hospital_bed:g=>{B(g,7,0.3,3.4,'#b0bec5',0,2,0);[[-3.2,-1.5],[3.2,-1.5],[-3.2,1.5],[3.2,1.5]].forEach(([x,z])=>B(g,0.2,2,0.2,'#90a4ae',x,1,z));B(g,6.8,0.6,3.2,'#fafafa',0.2,2.45,0);const h=B(g,2.2,0.5,3.2,'#e3f2fd',-2.6,3.1,0);h.rotation.z=-0.4;[-1.7,1.7].forEach(z=>B(g,4,0.15,0.15,'#90a4ae',0.5,3.4,z))},
drip_stand:g=>{B(g,1,0.15,1,'#90a4ae',0,0.1,0);B(g,0.12,6.5,0.12,'#90a4ae',0,3.3,0);B(g,0.6,0.9,0.25,null,0.3,6,0,new THREE.MeshStandardMaterial({color:'#e1f5fe',transparent:true,opacity:.7}))},
jail_bars:g=>{for(let i=0;i<16;i++)B(g,0.15,8,0.15,'#546e7a',-5+i*0.66,4,0);[0.3,4,7.8].forEach(y=>B(g,10.4,0.25,0.25,'#455a64',0,y,0))},
flag_pole:g=>{B(g,0.25,14,0.25,'#cfd8dc',0,7,0);[['#ff9933',13.2],['#ffffff',12.4],['#138808',11.6]].forEach(([c,y])=>B(g,3.2,0.8,0.08,c,1.75,y,0));B(g,0.4,0.4,0.1,'#000080',1.75,12.4,0.03);B(g,1.6,0.5,1.6,'#bdbdbd',0,0.25,0)},
bus:(g,o)=>{const c=o.color||'#c62828';B(g,16,4.2,4.6,c,0,3,0);[-1.7,1.7].forEach(z=>{B(g,0.12,0.55,0.9,null,8.03,1.6,z,emat('#fff8e1',0.9));B(g,0.12,0.5,0.6,null,-8.03,1.6,z,emat('#e53935',0.7))});B(g,0.08,2.0,4.1,'#263238',8.02,4.0,0);B(g,0.1,0.5,1.4,'#fdd835',8.04,0.95,0);B(g,16.1,0.6,4.7,'#fff3e0',0,3.6,0);for(let i=0;i<7;i++)B(g,1.8,1.4,4.7,'#263238',-6.4+i*2.1,4.3,0);B(g,0.2,2.6,4,'#263238',8,4.2,0);B(g,16,0.3,4.6,'#424242',0,5.2,0);[[-5,-2.2],[5,-2.2],[-5,2.2],[5,2.2]].forEach(([x,z])=>cyl(g,1,1,0.6,'#1a1a1f',x,1,z,'z'))},
train_coach:(g,o)=>{const c=o.color||'#1e5aa8';B(g,30,5.4,5,c,0,4.2,0);B(g,30.2,0.6,5.2,'#fbc02d',0,3,0);for(let i=0;i<12;i++)B(g,1.4,1.4,5.1,'#cfe8f5',-13+i*2.35,4.9,0);B(g,30,0.6,4.6,'#9e9e9e',0,7.2,0);[-11,-8,8,11].forEach(x=>cyl(g,0.7,0.7,4.4,'#333',x,0.8,0,'z'));[-1.2,1.2].forEach(z=>B(g,120,0.2,0.2,'#b0bec5',0,0.15,z))},
railway_track:g=>{for(let x=-58;x<60;x+=2)B(g,0.5,0.2,4,'#6d4c41',x,0.1,0);[-1.2,1.2].forEach(z=>B(g,120,0.25,0.25,'#b0bec5',0,0.3,z));B(g,120,0.08,5,'#8d8d8d',0,0.02,0)},
platform:g=>{B(g,60,1.6,6,'#bdbdb5',0,0.8,0);B(g,60,0.1,0.6,'#fdd835',0,1.62,2.7);[-20,0,20].forEach(x=>{B(g,0.4,7,0.4,'#78909c',x,4.5,-1.5);B(g,8,0.3,5,'#455a64',x,8,0)})},
office_cubicle:g=>{B(g,6,4,0.2,'#90a4ae',0,2,-3);B(g,0.2,4,6,'#90a4ae',-3,2,0);B(g,5,0.2,2.2,'#eceff1',0.2,2.6,-1.8);B(g,2,1.4,0.15,'#222',0.2,3.9,-2.4);plane(g,1.8,1.2,screenMat,0.2,3.9,-2.3);B(g,1.6,0.25,1.6,'#37474f',0.2,1.7,0.2);B(g,1.6,1.8,0.2,'#37474f',0.2,2.7,0.9)},
cinema_screen:g=>{B(g,21,9,0.3,'#212121',0,7,0);B(g,20,8,0.35,null,0,7,0,emat('#f5f5f5',.9));src(g,0,7,4,0xeef4ff)},
cinema_seats:(g,o)=>{const c=o.color||'#b71c1c';for(let i=0;i<6;i++){B(g,1.8,0.6,1.8,c,-5+i*2,1.4,0);B(g,1.8,2,0.4,c,-5+i*2,2.4,-0.8)}B(g,12.4,0.4,2,'#424242',0,0.9,0)},
wedding_stage:g=>{B(g,14,1.5,8,'#8d1c1c',0,0.75,0);[[-6,-3],[6,-3],[-6,3],[6,3]].forEach(([x,z])=>B(g,0.6,8,0.6,'#d4af37',x,5.5,z));B(g,13,0.5,7,'#ffb300',0,9.6,0);
  for(let i=0;i<12;i++)B(g,0.5,0.5,0.5,i%2?'#ff9800':'#fdd835',-5.5+i,9.1,3);B(g,13,7,0.3,'#c62828',0,5,-3.6);[-1.3,1.3].forEach(x=>{B(g,1.8,0.4,1.8,'#d4af37',x,2.6,-1);B(g,1.8,2.6,0.3,'#d4af37',x,3.9,-1.8)});src(g,0,6,2,0xffd27a)},
pandal:g=>{[[-7.5,-5.5],[7.5,-5.5],[-7.5,5.5],[7.5,5.5]].forEach(([x,z])=>B(g,0.4,9,0.4,'#8d6e63',x,4.5,z));for(let i=0;i<8;i++)B(g,2,0.25,12,i%2?'#ffffff':'#e65100',-7+i*2,9.2,0)},
market_stall:g=>{B(g,5,2.5,3,'#8d6e63',0,1.25,0);const vc=['#e53935','#7cb342','#fb8c00','#fdd835','#8e24aa'];for(let i=0;i<10;i++)B(g,0.8,0.6,0.8,vc[i%5],-1.8+(i%5)*0.9,2.8,i<5?-0.6:0.6);B(g,0.15,6,0.15,'#555',2.6,3,0);const u=B(g,5,0.3,5,'#1e88e5',2.6,6.1,0);u.rotation.z=0.08},
atm:g=>{B(g,3,7,3,'#1565c0',0,3.5,0);B(g,2,3,0.3,'#eceff1',0,3,1.5);plane(g,1.2,0.8,screenMat,0,3.8,1.67);plane(g,2.6,0.9,labelMat('ATM','#0d47a1','#ffffff','800 %px Nunito, sans-serif'),0,6.3,1.51)},
counter:(g,o)=>{const c=o.color||'#6d4c41';B(g,8,3,2,c,0,1.5,0);B(g,8.4,0.25,2.4,shade(c,1.25),0,3.1,0)},
ambulance:g=>{B(g,9,4,4,'#fafafa',0,2.6,0);B(g,9.05,0.6,4.05,'#d32f2f',0,2.6,0);B(g,2.2,1.4,3.6,'#263238',3.4,3.6,0);B(g,1.2,0.4,1.2,null,0,4.8,0,emat('#2962ff',1.2));[[-3,-2],[3,-2],[-3,2],[3,2]].forEach(([x,z])=>cyl(g,0.8,0.8,0.5,'#1a1a1f',x,0.8,z,'z'))},
traffic_light:g=>{B(g,0.3,7,0.3,'#424242',0,3.5,0);B(g,1,2.8,0.8,'#212121',0,8.2,0);[['#d32f2f',9.1,1],['#fbc02d',8.2,.15],['#388e3c',7.3,.15]].forEach(([c,y,i])=>B(g,0.6,0.6,0.2,null,0,y,0.45,emat(c,i)))},
tractor:(g,o)=>{const c=o.color||'#c62828';B(g,4.5,2,2.4,c,0.5,2.3,0);B(g,2,2.6,2.2,shade(c,.8),-1.4,3.8,0);B(g,0.2,1.8,0.2,'#333',2,4,0);[-1.6,1.6].forEach(z=>{cyl(g,1.6,1.6,0.8,'#1a1a1f',-1.5,1.6,z,'z');cyl(g,0.8,0.8,0.5,'#1a1a1f',2.3,0.8,z,'z')})},
dustbin:g=>{B(g,1.2,1.8,1.2,'#2e7d32',0,0.9,0);B(g,1.3,0.2,1.3,'#1b5e20',0,1.9,0)},
dj_setup:g=>{B(g,4,2.6,1.6,'#212121',0,1.3,0);[-0.9,0.9].forEach(x=>cyl(g,0.5,0.5,0.1,'#111',x,2.7,0));B(g,3.6,0.08,0.05,null,0,2,0.81,emat('#ff3d9a',1));[-3,3].forEach(x=>{B(g,1.6,3.2,1.4,'#2b2d42',x,1.6,0);cyl(g,0.5,0.5,0.1,'#111',x,1.4,0.72,'z')})},
bonfire:(g,o)=>{[0,1.05,2.1].forEach(a=>{const l=cyl(g,0.2,0.2,2.4,'#5d4037',0,0.3,0,'z');l.rotation.set(Math.PI/2,0,a)});for(let i=0;i<8;i++){const a=i/8*Math.PI*2;B(g,0.5,0.35,0.5,'#757575',Math.cos(a)*1.4,0.18,Math.sin(a)*1.4)}fireAt(g,0,0.9,0,1.6,0xff8a30,1.6,20,true)},
pond:(g,o)=>{waterBody(g,10,7,'#3b7fa8',true)},river:(g,o)=>{waterBody(g,60,8,'#3a7ca0',false)},
puddle:g=>{const p=new THREE.Mesh(new THREE.CircleGeometry(2,24),new THREE.MeshStandardMaterial({color:'#3b4a5a',metalness:.8,roughness:.08}));p.rotation.x=-Math.PI/2;p.position.y=0.04;p.scale.set(1.4,0.8,1);g.add(p)},
inner_wall:(g,o)=>{B(g,10,12,0.4,o.color||curWallColor,0,6,0)},
doorway_wall:(g,o)=>{const c=o.color||curWallColor;[-3.5,3.5].forEach(x=>B(g,3,12,0.4,c,x,6,0));B(g,4,4.2,0.4,c,0,9.9,0);B(g,4.2,0.3,0.6,'#5a3519',0,7.85,0);[-2.05,2.05].forEach(x=>B(g,0.3,7.7,0.6,'#5a3519',x,3.85,0))},
crowd:(g,o)=>{const n=clamp(o.count,2,14,6),walk=!!o.walking;let seed=(Math.abs(o.x*13+o.z*7)|0)+1;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const SK=['#8d5524','#c68642','#e0ac69','#b9774e','#6b3e26'],TC=['#e53935','#1e88e5','#fdd835','#43a047','#8e24aa','#fafafa','#fb8c00','#00897b'];
  for(let i=0;i<n;i++){const L={...DEF,skin:SK[i%5],hair:['short','bald','long','spiky','bun'][(rnd()*5)|0],hairColor:rnd()<.2?'#bdbdbd':'#1c120c',top:['shirt','tshirt','kurta','saree','shirt'][(rnd()*5)|0],topColor:bgTop(rnd),
      bottom:['pants','jeans','panche'][(rnd()*3)|0],bottomColor:BOTS[(rnd()*BOTS.length)|0],facial:rnd()<.4?'mustache':'none',body:['slim','normal','chubby'][(rnd()*3)|0],mouth:'flat'};
    if(L.top==='saree'){L.hair='bun';L.facial='none';L.accessory='bindi'}else if(rnd()<0.3)L.accessory=['cap','headphones','chain'][(rnd()*3)|0];
    const r=buildChar(L);crowdRigs.push(r);r.cw=walk;const sc=0.85+rnd()*0.15;r.g.scale.setScalar(sc);r.g.position.set((rnd()-0.5)*12,0,(rnd()-0.5)*7);r.g.rotation.y=(rnd()-0.5)*1.4;g.add(r.g);
    {let dir=rnd()<.5?1:-1;const sp=2+rnd()*2,ph=rnd()*6;if(walk){setPose(r,'walk');r.walkPhase=ph;r.g.rotation.y=dir*Math.PI/2}if(!walk)anims.push(()=>{if(!(r.reactT>0))animRig(r,performance.now()/1000,false)});const _wp=new THREE.Vector3();anims.push(dt=>{if(!walk||r.reactT>0)return;r.g.getWorldPosition(_wp);const sx=_wp.x+dir*Math.cos(g.rotation.y)*1.6,sz=_wp.z-dir*Math.sin(g.rotation.y)*1.6;const act=SV.actors?SV.actors():[];if(act.some(p=>Math.hypot(p.x-sx,p.z-sz)<1.7)){if(r.pose!=='stand')setPose(r,'stand');animRig(r,performance.now()/1000,false);return}if(r.pose!=='walk')setPose(r,'walk');if(r._turn!=null){const tgt=dir*Math.PI/2;let df=tgt-r.g.rotation.y;df=Math.atan2(Math.sin(df),Math.cos(df));const st=dt*5;r.g.rotation.y+=Math.abs(df)<st?df:Math.sign(df)*st;r.strideK=0.35;r.walkPhase+=dt*5;if(Math.abs(df)<0.02){r._turn=null;r.strideK=1}animRig(r,performance.now()/1000,false);return}
      r.g.position.x+=dir*sp*dt;if(dir*r.g.position.x>12){dir*=-1;r._turn=1}r.walkPhase+=sp*dt/stepLen(r)*Math.PI;animRig(r,performance.now()/1000,false)})}}},
bus_stop:g=>{B(g,8,0.3,3.5,'#1565c0',0,6.2,0);[-3.7,3.7].forEach(x=>B(g,0.25,6,0.25,'#90a4ae',x,3.1,-1.4));B(g,8,3.4,0.15,'#8fb3c4',0,3.5,-1.6);B(g,6,0.3,1.2,'#8d6e63',0,1.6,-0.8)}
};

/* ---------- textures ---------- */
const texCache={};
function floorTex(kind){if(texCache[kind])return texCache[kind];const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  const pal={tiles:['#c2b6a4','#9b8c78'],marble:['#d6cdbf','#b3a794'],wood:['#a9744a','#7d5434'],cement:['#9e988c','#958f83'],carpet:['#7b2d3b','#6e2733'],mosaic:['#cfc6b6','#a99f8f'],granite:['#4a4a4f','#3a3a3e'],checker:['#eeeae2','#2f2f33'],red_oxide:['#9c3b2e','#8a3328']}[kind]||['#ccc','#aaa'];
  x.fillStyle=pal[1];x.fillRect(0,0,256,256);const rr=rng(kind.length*97+7);
  if(kind==='wood'){for(let i=0;i<8;i++){x.fillStyle=i%2?pal[0]:shade(pal[0],0.92);x.fillRect(0,i*32+1,256,30)}}
  else if(kind==='tiles'||kind==='marble'){for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=pal[0];x.fillRect(i*64+2,j*64+2,60,60)}}
  else if(kind==='checker'){for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?pal[1]:pal[0];x.fillRect(i*64,j*64,64,64)}}
  else if(kind==='mosaic'){x.fillStyle=pal[0];x.fillRect(0,0,256,256);const cs=['#b9ad99','#d8cfbf','#8f8576','#c4a98a','#e3dccf','#9a8e80'];for(let i=0;i<500;i++){x.fillStyle=cs[(rr()*cs.length)|0];x.fillRect(rr()*256,rr()*256,4+rr()*9,4+rr()*9)}}
  else if(kind==='granite'){x.fillStyle=pal[0];x.fillRect(0,0,256,256);for(let i=0;i<1400;i++){x.fillStyle=rr()<0.5?'#7a7a80':rr()<0.5?'#1f1f22':'#a59d93';x.fillRect(rr()*256,rr()*256,1+rr()*3,1+rr()*3)}x.strokeStyle='rgba(0,0,0,0.5)';for(let i=0;i<=2;i++){x.strokeRect(i*128,0,128,256)}}
  else{x.fillStyle=pal[0];x.fillRect(0,0,256,256)}
  grain(x,256,256,rr,kind==='wood'?0.05:0.035,kind==='wood'?'h':'');
  if(kind==='tiles'||kind==='marble'){x.globalAlpha=kind==='marble'?0.18:0.08;x.strokeStyle='#6b6258';x.lineWidth=1;for(let i=0;i<10;i++){x.beginPath();let px=rr()*256,py=rr()*256;x.moveTo(px,py);for(let k=0;k<6;k++){px+=(rr()-0.5)*40;py+=(rr()-0.5)*40;x.lineTo(px,py)}x.stroke()}x.globalAlpha=1}
  if(kind==='cement'){x.globalAlpha=0.22;x.strokeStyle='#5a554c';x.lineWidth=1.2;for(let i=0;i<4;i++){x.beginPath();let px=rr()*256,py=rr()*256;x.moveTo(px,py);for(let k=0;k<7;k++){px+=(rr()-0.5)*50;py+=(rr()-0.5)*50;x.lineTo(px,py)}x.stroke()}x.globalAlpha=0.08;x.fillStyle='#3e3a33';for(let i=0;i<5;i++){x.beginPath();x.arc(rr()*256,rr()*256,6+rr()*18,0,7);x.fill()}x.globalAlpha=1}
  if(kind==='wood'){x.globalAlpha=0.12;x.fillStyle='#3e2a1a';for(let i=0;i<10;i++){x.fillRect(rr()*256,((rr()*8)|0)*32+1,1.5,30)}x.globalAlpha=1}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;return texCache[kind]=t}
function rng(seed){let a=seed>>>0||1;return()=>{a^=a<<13;a^=a>>>17;a^=a<<5;return((a>>>0)%100000)/100000}}
function grain(x,w,h,r,amt,dir){for(let i=0;i<w*h/30;i++){const v=r()<0.5?0:255;x.fillStyle='rgba('+v+','+v+','+v+','+(r()*amt).toFixed(3)+')';const px=r()*w,py=r()*h;if(dir==='h')x.fillRect(px,py,6+r()*30,1);else x.fillRect(px,py,1+r()*2,1+r()*2)}}
/* painted wall: roller marks, a few stains, damp near the floor, hairline cracks, old nail marks */
let curWallStyle='paint';
function wallTex(color,len,seed){const t=wallTex0(color,len,seed);if(curWallStyle==='paint')return t;const c=t.image,x=c.getContext('2d'),W=c.width,H=c.height,r=rng(seed+3);
  if(curWallStyle==='wallpaper'){x.globalAlpha=0.22;x.fillStyle=shade(color,0.6);for(let i=0;i<W;i+=32)for(let j=0;j<H;j+=32){const ox=(j/32)%2?16:0;x.beginPath();x.moveTo(i+ox+8,j);x.lineTo(i+ox+14,j+8);x.lineTo(i+ox+8,j+16);x.lineTo(i+ox+2,j+8);x.fill()}x.globalAlpha=0.12;for(let i=0;i<W;i+=64)x.fillRect(i,0,3,H);x.globalAlpha=1}
  if(curWallStyle==='brick'){x.fillStyle='#9b5a3c';x.fillRect(0,0,W,H);for(let j=0;j<H;j+=16)for(let i=-32;i<W;i+=48){const ox=(j/16)%2?24:0;x.fillStyle=['#a8613f','#94502f','#b36d4a','#8a4a2c'][(r()*4)|0];x.fillRect(i+ox+1,j+1,46,14)}x.fillStyle='rgba(230,220,200,0.25)';for(let k=0;k<6;k++){x.fillRect(r()*W,r()*H,40+r()*80,20+r()*40)}grain(x,W,H,r,0.05,'')}
  if(curWallStyle==='old'){for(let k=0;k<10;k++){const px=r()*W,w2=10+r()*30;const g=x.createLinearGradient(0,0,0,H*0.8);g.addColorStop(0,'rgba(60,50,35,0.35)');g.addColorStop(1,'rgba(60,50,35,0)');x.fillStyle=g;x.fillRect(px,0,w2,H*0.8)}for(let k=0;k<6;k++){x.fillStyle='rgba(215,205,190,0.8)';x.beginPath();x.ellipse(r()*W,r()*H,8+r()*20,5+r()*12,r()*3,0,7);x.fill()}}
  if(curWallStyle==='half_tiles'){const y0=H*0.62;for(let i=0;i<W;i+=24)for(let j=y0;j<H;j+=24){x.fillStyle=((i+j)/24)%2?'#e9f1f2':'#d4e4e8';x.fillRect(i+1,j+1,22,22)}x.fillStyle='#7fa8b5';x.fillRect(0,y0-4,W,4)}
  t.needsUpdate=true;return t}
function wallTex0(color,len,seed){const c=document.createElement('canvas'),W=512,H=256;c.width=W;c.height=H;const x=c.getContext('2d'),r=rng(seed);x.fillStyle=color;x.fillRect(0,0,W,H);
  for(let i=0;i<60;i++){x.fillStyle=r()<0.5?'rgba(255,255,255,0.035)':'rgba(0,0,0,0.035)';x.fillRect(r()*W,0,8+r()*24,H)}grain(x,W,H,r,0.04,'');
  const blot=(px,py,rad,col,a)=>{const g=x.createRadialGradient(px,py,0,px,py,rad);g.addColorStop(0,col.replace('A',a));g.addColorStop(1,col.replace('A',0));x.fillStyle=g;x.fillRect(px-rad,py-rad,rad*2,rad*2)};
  for(let i=0;i<2+((r()*3)|0);i++)blot(r()*W,H-10-r()*30,40+r()*60,'rgba(90,70,40,A)',0.16);
  for(let i=0;i<3;i++)blot(r()*W,r()*H*0.7,10+r()*25,'rgba(60,50,40,A)',0.08);
  x.strokeStyle='rgba(60,50,40,0.22)';x.lineWidth=1;for(let i=0;i<2;i++){x.beginPath();let px=r()*W,py=r()*H*0.5;x.moveTo(px,py);for(let k=0;k<7;k++){px+=(r()-0.5)*18;py+=6+r()*10;x.lineTo(px,py)}x.stroke()}
  for(let i=0;i<4;i++){x.fillStyle='rgba(40,30,20,0.35)';x.fillRect(r()*W,30+r()*80,2,2)}
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(0,0,0,0.10)');g.addColorStop(0.25,'rgba(0,0,0,0)');g.addColorStop(0.85,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,0.12)');x.fillStyle=g;x.fillRect(0,0,W,H);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
function groundTex(kind){const k='g_'+kind;if(texCache[k])return texCache[k];const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),r=rng(kind.length*31+3);x.fillStyle=GROUNDC[kind]||GROUNDC.grass;x.fillRect(0,0,256,256);
  const blot=(col)=>{for(let i=0;i<40;i++){const px=r()*256,py=r()*256,rad=6+r()*22,g=x.createRadialGradient(px,py,0,px,py,rad);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px-rad,py-rad,rad*2,rad*2)}};
  blot(kind==='grass'?'rgba(70,110,30,0.35)':'rgba(0,0,0,0.12)');blot('rgba(255,255,255,0.07)');grain(x,256,256,r,kind==='grass'?0.12:0.08,'');
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(50,50);t.encoding=THREE.sRGBEncoding;return texCache[k]=t}
/* soft contact shadow under objects */
const blobTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(0,0,0,0.55)');g.addColorStop(0.6,'rgba(0,0,0,0.25)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const blobMat=new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false,opacity:0.7});
const NOBLOB=['rug','road','footpath','field','puddle','railway_track','platform','hills','crowd','ceiling_fan','train_coach','clothes_line','inner_wall','doorway_wall','compound_wall','fence','gate','pandal'];
function addBlob(g,o){if(NOBLOB.includes(o.type))return;const b=new THREE.Box3().setFromObject(g);if(b.isEmpty()||b.min.y>0.6)return;const sz=b.getSize(new THREE.Vector3());if(sz.x>30||sz.z>30)return;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),blobMat);m.rotation.x=-Math.PI/2;m.scale.set(sz.x*1.25+0.6,sz.z*1.25+0.6,1);m.position.set((b.min.x+b.max.x)/2,0.03,(b.min.z+b.max.z)/2);m.renderOrder=1;g.add(m)}
const GROUNDC={grass:'#6fa83a',dirt:'#b98a5a',road:'#5a5d63',sand:'#d1b27a',stone:'#9a9a94',cement:'#a39d90'};

/* ---------- build a location ---------- */
function placeObj(o,interior){
  const g=new THREE.Group();if(o.type.startsWith('c_'))buildCustom(g,o);else(P[o.type]||(()=>{}))(g,o);if(!(interior&&WALLITEMS.includes(o.type)&&o.wall))addBlob(g,o);
  if(interior&&WALLITEMS.includes(o.type)&&o.wall){
    if(o.wall==='left'){g.position.set(-RM.hw+0.25,0,clamp(o.z,RM.bz+1,RM.fz-1,0));g.rotation.y=Math.PI/2}
    else if(o.wall==='right'){g.position.set(RM.hw-0.25,0,clamp(o.z,RM.bz+1,RM.fz-1,0));g.rotation.y=-Math.PI/2}
    else{g.position.set(clamp(o.x,-RM.hw+1,RM.hw-1,0),0,RM.bz+0.25)}
  }else{g.position.set(clamp(o.x,-80,80,0),0,clamp(o.z,-120,30,0));g.rotation.y=clamp(o.rot,-360,360,0)*Math.PI/180}
  if(VEHT.includes(o.type))setupWheels(g);
  if(o.moving&&['car','bus','auto_rickshaw','ambulance','bike','tractor','scooter'].includes(o.type))setupDriver(g,o);
  else if(o.moving&&['train_coach','cart','cow'].includes(o.type)){const sx=g.position.x,sz=g.position.z,a=g.rotation.y,sp=o.type==='cow'?1.5:o.type==='cart'?2.5:14;let d=0;
    anims.push(dt=>{d+=sp*dt;if(d>60){d-=120;g.visible=false}else g.visible=true;g.position.x=sx+Math.cos(a)*d;g.position.z=sz-Math.sin(a)*d})}
  if(o.type==='shop'||o.type==='kitchen_counter'){const px=o.type==='shop'?2:1.6,py=o.type==='shop'?4.1:4,pz=o.type==='shop'?0.5:0;const puffs=[];for(let i=0;i<6;i++){const m=new THREE.Mesh(rgeo(0.6,0.6,0.6),new THREE.MeshStandardMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false}));g.add(m);puffs.push({m,t:i/6})}
    anims.push(dt=>puffs.forEach(p=>{p.t=(p.t+dt*0.35)%1;p.m.position.set(px+Math.sin(p.t*6)*0.3,py+p.t*4,pz);p.m.scale.setScalar(0.6+p.t*1.6);p.m.material.opacity=0.45*(1-p.t)}))}
  if(o.type==='curtain'){const ph=Math.random()*6;anims.push(()=>{g.children.forEach((c,i)=>{if(i>0)c.rotation.x=Math.sin(performance.now()/700+ph+i)*0.05})})}
  return g}
/* ---------- 3D look upgrades ---------- */
function asphaltTex(){if(texCache.asph)return texCache.asph;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),r=rng(77);x.fillStyle='#4a4d55';x.fillRect(0,0,256,256);for(let i=0;i<2600;i++){const v=60+r()*60|0;x.fillStyle='rgba('+v+','+v+','+(v+6)+','+(0.25+r()*0.3)+')';x.fillRect(r()*256,r()*256,1+r()*2,1+r()*2)}
  x.globalAlpha=0.25;x.strokeStyle='#2c2e33';for(let i=0;i<3;i++){x.beginPath();let px=r()*256,py=r()*256;x.moveTo(px,py);for(let k=0;k<6;k++){px+=(r()-0.5)*60;py+=(r()-0.5)*30;x.lineTo(px,py)}x.stroke()}x.globalAlpha=1;
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(30,2);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return texCache.asph=t}
function fabricTex(){if(texCache.fab)return texCache.fab;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),r=rng(31);x.fillStyle='#ffffff';x.fillRect(0,0,128,128);for(let i=0;i<128;i+=2){x.fillStyle='rgba(0,0,0,'+(0.04+r()*0.04)+')';x.fillRect(0,i,128,1);x.fillRect(i,0,1,128)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);t.encoding=THREE.sRGBEncoding;return texCache.fab=t}
const gradTex=(()=>{const c=document.createElement('canvas');c.width=4;c.height=64;const x=c.getContext('2d'),gr=x.createLinearGradient(0,0,0,64);gr.addColorStop(0,'rgba(0,0,0,0.55)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,4,64);return new THREE.CanvasTexture(c)})();
const glowTex2=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),gr=x.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,0.9)');gr.addColorStop(0.25,'rgba(255,255,255,0.35)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
let envTex=null;function getEnv(){if(envTex)return envTex;try{const es=new THREE.Scene(),geo=new THREE.SphereGeometry(50,24,16),col=[],top=new THREE.Color('#9cc9f0'),hor=new THREE.Color('#f2efe8'),gnd=new THREE.Color('#6b5a48'),p=geo.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/50,c=y>0?hor.clone().lerp(top,Math.pow(y,0.6)):hor.clone().lerp(gnd,Math.min(1,-y*3));col.push(c.r,c.g,c.b)}
  geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));es.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));const pm=new THREE.PMREMGenerator(R);envTex=pm.fromScene(es,0.04).texture;pm.dispose()}catch(e){envTex=null}return envTex}
let skyDome=null,skyFar=null,stars=null,eGlows=[];
function waterBody(g,w,d,col,round){const geo=round?new THREE.CircleGeometry(1,40,0,Math.PI*2):new THREE.PlaneGeometry(1,1,30,6);if(round){/* make the circle a bit wobbly */const p=geo.attributes.position;for(let i=1;i<p.count;i++){const a=Math.atan2(p.getY(i),p.getX(i)),r=1+Math.sin(a*3)*0.06+Math.sin(a*5+1)*0.04;p.setXY(i,p.getX(i)*r,p.getY(i)*r)}}
  const env=getEnv();const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:col,roughness:0.08,metalness:0.25,envMap:env,envMapIntensity:0.9,transparent:true,opacity:0.92}));m.rotation.x=-Math.PI/2;m.scale.set(w/(round?2:1),d/(round?2:1),1);m.position.y=0.06;m.receiveShadow=true;g.add(m);
  const edge=new THREE.Mesh(round?new THREE.RingGeometry(1,1.12,40):new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({color:'#7a6a4f',roughness:1}));edge.rotation.x=-Math.PI/2;if(round)edge.scale.set(w/2,d/2,1);else edge.scale.set(w,d+1.4,1);edge.position.y=round?0.05:0.03;g.add(edge);
  const pos=geo.attributes.position,base=Float32Array.from(pos.array);const sp=[];for(let i=0;i<6;i++){const s2=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex2,color:'#ffffff',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0}));s2.position.set((Math.random()-0.5)*w*0.7,0.2,(Math.random()-0.5)*d*0.6);s2.scale.setScalar(0.7);g.add(s2);sp.push(s2)}
  let t=0;anims.push(dt=>{t+=dt;for(let i=0;i<pos.count;i++){const x=base[i*3],y=base[i*3+1];pos.setZ(i,Math.sin(x*(round?6:0.6)+t*1.6)*0.04+Math.cos(y*(round?5:3)+t*1.2)*0.03)}pos.needsUpdate=true;sp.forEach((s2,q)=>{s2.material.opacity=Math.max(0,Math.sin(t*2.2+q*1.7))*0.5*(cur&&cur.time!=='night'?1:0.2)})})}
/* 8: little things on outdoor ground: grass tufts that move in the wind, pebbles, leaves, paper */
const windU={value:0};function groundBits(loc){const kind=loc.ground||'grass';if(['water','snow'].includes(kind))return;const r=rng((loc.name||'g').length*29+11),objs=[...(loc.objects||[])];
  const blocked=(x,z)=>objs.some(o=>{if(o.type==='road'||o.type==='footpath'||o.type==='platform'){const a=(o.rot||0)%180!==0,hw=a?(o.type==='road'?4.5:2):60,hd=a?60:(o.type==='road'?4.5:2);return Math.abs(x-o.x)<hw&&Math.abs(z-o.z)<hd}const D=4;return Math.hypot(x-o.x,z-o.z)<D});
  const pts=[];for(let i=0;i<900&&pts.length<520;i++){const x=(r()-0.5)*80,z=-30+r()*33;if(Math.abs(x)<5&&z>-2&&z<8)continue;if(blocked(x,z))continue;pts.push([x,z])}
  const nG=kind==='grass'?Math.floor(pts.length*0.6):0;const gm=new THREE.MeshStandardMaterial({color:'#4f8f30',roughness:0.9});gm.onBeforeCompile=sh=>{sh.uniforms.uWind=windU;sh.vertexShader='uniform float uWind;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat hh=max(0.0,position.y+0.3);vec4 wp0=instanceMatrix*vec4(0.0,0.0,0.0,1.0);transformed.x+=sin(uWind*1.7+wp0.x*0.35+wp0.z*0.2)*0.18*hh;transformed.z+=cos(uWind*1.3+wp0.z*0.3)*0.08*hh;')};gm.customProgramCacheKey=()=>'grass|'+gradeKey;
  const gg=new THREE.InstancedMesh(new THREE.ConeGeometry(0.1,0.38,3),gm,nG),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),sc=new THREE.Vector3();
  for(let i=0;i<nG;i++){const[x,z]=pts[i];e.set((r()-0.5)*0.3,r()*6,(r()-0.5)*0.3);q.setFromEuler(e);const k2=0.6+r()*0.9;sc.set(k2,k2*(0.8+r()*0.8),k2);m4.compose(v.set(x,0.25*sc.y,z),q,sc);gg.setMatrixAt(i,m4)}gg.receiveShadow=true;world.add(gg);
  const rest=pts.slice(nG),nP=Math.floor(rest.length*0.55),pm=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.16,0),mat('#8d8a85'),nP);for(let i=0;i<nP;i++){const[x,z]=rest[i];const k2=0.4+r()*0.8;m4.compose(v.set(x,0.06,z),q.setFromEuler(e.set(r(),r(),r())),sc.set(k2,k2*0.6,k2));pm.setMatrixAt(i,m4)}pm.receiveShadow=true;world.add(pm);
  const rest2=rest.slice(nP),nL=rest2.length,lm=new THREE.InstancedMesh(new THREE.PlaneGeometry(0.35,0.22),new THREE.MeshStandardMaterial({color:'#a0702c',roughness:1,side:THREE.DoubleSide}),nL);for(let i=0;i<nL;i++){const[x,z]=rest2[i];m4.compose(v.set(x,0.05,z),q.setFromEuler(e.set(-Math.PI/2,0,r()*6)),sc.set(1,1,1));lm.setMatrixAt(i,m4);lm.setColorAt(i,new THREE.Color(r()<0.2?'#f2f2f2':r()<0.5?'#b5823a':'#7d5a2a'))}world.add(lm);
  anims.push(dt=>{windU.value+=dt})}
let fx2=null,fx2T=[],discTex=null;
function mkDisc(){if(discTex)return discTex;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,22,32,32,31);g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(32,32,31,0,7);x.fill();discTex=new THREE.CanvasTexture(c);return discTex}
let cloudTex=null;function mkCloud(){if(cloudTex)return cloudTex;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),r=rng(77);for(let i=0;i<14;i++){const cx=r()*256,cy=r()*256,rr=30+r()*50;for(const dx of[-256,0,256])for(const dy of[-256,0,256]){const g=x.createRadialGradient(cx+dx,cy+dy,0,cx+dx,cy+dy,rr);g.addColorStop(0,'rgba(0,0,0,0.9)');g.addColorStop(0.6,'rgba(0,0,0,0.5)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(cx+dx-rr,cy+dy-rr,rr*2,rr*2)}}cloudTex=new THREE.CanvasTexture(c);cloudTex.wrapS=cloudTex.wrapT=THREE.RepeatWrapping;cloudTex.repeat.set(1.6,1.6);return cloudTex}
/* small soft puffs: dust, steam, smoke */
function puffs(n){const P=[];for(let i=0;i<n;i++){const s2=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex2,transparent:true,depthWrite:false,opacity:0}));s2.visible=false;s2.userData={t:0,life:1};fx2.add(s2);P.push(s2)}let k=0;
  fx2T.push(dt=>{P.forEach(p=>{if(!p.visible)return;const u=p.userData;u.t+=dt;const f=u.t/u.life;if(f>=1){p.visible=false;return}p.position.x+=u.vx*dt;p.position.y+=u.vy*dt;p.position.z+=u.vz*dt;p.scale.setScalar(u.s0+(u.s1-u.s0)*f);p.material.opacity=u.op*(f<0.15?f/0.15:1-(f-0.15)/0.85)})});
  return(x,y,z,col,o)=>{const p=P[k++%n];p.visible=true;p.position.set(x,y,z);p.material.color.set(col);p.userData={t:0,life:o.life||1,vx:o.vx||0,vy:o.vy||0,vz:o.vz||0,s0:o.s0||0.4,s1:o.s1||1.4,op:o.op||0.4};p.scale.setScalar(p.userData.s0)}}
let viewTexC={};function viewTex(tm){if(viewTexC[tm])return viewTexC[tm];const c=document.createElement('canvas');c.width=256;c.height=192;const x=c.getContext('2d'),r=rng(5),night=tm==='night';const gr=x.createLinearGradient(0,0,0,192);
  if(night){gr.addColorStop(0,'#0a1230');gr.addColorStop(1,'#1d2a55')}else if(tm==='evening'){gr.addColorStop(0,'#6f7fd0');gr.addColorStop(0.6,'#f4a0b8');gr.addColorStop(1,'#ffb36b')}else{gr.addColorStop(0,'#5fa8e8');gr.addColorStop(1,'#cfe8fb')}x.fillStyle=gr;x.fillRect(0,0,256,192);
  if(!night){x.fillStyle='rgba(255,255,255,0.85)';for(let i=0;i<4;i++){const cx=r()*256,cy=20+r()*50;for(let k=0;k<4;k++){x.beginPath();x.arc(cx+k*14,cy+(k%2)*4,12+r()*6,0,7);x.fill()}}}else{x.fillStyle='#fff';for(let i=0;i<40;i++)x.fillRect(r()*256,r()*90,1,1)}
  for(let i=0;i<9;i++){const w=20+r()*30,h=50+r()*70,bx=i*30-10+r()*10;x.fillStyle=night?'#141a2e':tm==='evening'?'#8a6f86':'#9fb0c4';x.fillRect(bx,192-h-30,w,h+30);x.fillStyle=night?'#ffd27a':'rgba(40,60,80,0.4)';for(let k=0;k<8;k++)if(r()<(night?0.5:0.8))x.fillRect(bx+3+(k%2)*(w/2),192-h-24+Math.floor(k/2)*12,w/2-6,6)}
  x.fillStyle=night?'#0d1f12':'#3f8a3a';for(let i=0;i<7;i++){x.beginPath();x.arc(r()*256,180,18+r()*16,0,7);x.fill()}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return viewTexC[tm]=t}
function extra3d2(interior,night,tm,rainy){const v=new THREE.Vector3();
  /* 5: what you see through windows */
  if(interior)world.children.forEach(g=>{const o=g.userData&&g.userData.o;if(!o||o.type!=='window')return;const p=new THREE.Mesh(new THREE.PlaneGeometry(3.9,3.3),new THREE.MeshBasicMaterial({map:viewTex(rainy&&!night?'noon':tm),toneMapped:false,color:rainy?'#9aa3ad':'#ffffff'}));p.position.set(0,4.8,0.18);g.add(p);fx2.userData.rm=(fx2.userData.rm||[]).concat([p]);
    const gl=new THREE.Mesh(new THREE.PlaneGeometry(3.9,3.3),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0.08,blending:THREE.AdditiveBlending,depthWrite:false}));gl.position.set(0,4.8,0.19);g.add(gl);fx2.userData.rm.push(gl)});
  /* 2: real shadows from street lamps and tube lights after dark */
  if(night||tm==='evening'){const L=[];world.children.forEach(g=>{const o=g.userData&&g.userData.o;if(!o)return;if(!interior&&o.type==='lamp_post'){const p=new THREE.Vector3(1.9,8.6,0);g.localToWorld(p);L.push(p)}if(interior&&o.type==='tube_light'){const p=new THREE.Vector3(0,8.8,1.2);g.localToWorld(p);L.push(p)}});
    if(interior){L.length=0;L.push(new THREE.Vector3(0,9.6,RM.fz-0.5))}L.sort((a,b)=>Math.hypot(a.x,a.z+4)-Math.hypot(b.x,b.z+4)).slice(0,interior?1:2).forEach(p=>{const s2=new THREE.SpotLight(interior?0xfff6e0:0xffd9a0,interior?(night?1.1:0.6):(night?0.9:0.5),interior?26:24,interior?1.1:0.95,0.6,1.4);s2.position.copy(p);s2.target.position.set(p.x,0,interior?MZc()-1:p.z);s2.castShadow=true;s2.shadow.mapSize.set(512,512);s2.shadow.bias=-0.0006;s2.shadow.camera.near=0.5;fx2.add(s2);fx2.add(s2.target)})}
  /* 3: TV light also in the day */
  if(!(night||tm==='evening'))world.children.forEach(g=>{const o=g.userData&&g.userData.o;if(!o||o.type!=='tv')return;const l=new THREE.PointLight(0x7fb2ff,0.45,12,1.6);l.position.set(0,4,3.5);g.add(l);fx2.userData.rm=(fx2.userData.rm||[]).concat([l]);let t=0;fx2T.push(dt=>{t+=dt;l.intensity=0.45*(0.8+Math.sin(t*9)*0.12+Math.sin(t*17)*0.08);l.color.setHSL(0.6+Math.sin(t*0.7)*0.05,0.6,0.62)})});
  {let t=0;fx2T.push(dt=>{t+=dt;screenMat.emissive.setHSL(0.6+Math.sin(t*0.5)*0.06+Math.sin(t*1.7)*0.03,0.55,0.55)})}
}
const reflRT={rt:null,vc:new THREE.PerspectiveCamera(),tm:new THREE.Matrix4()};
function extra3d3(interior,night,tm,rainy,w,kind,objs){const v=new THREE.Vector3(),bx=new THREE.Box3();
  /* rig speeds, shared */
  const rs=new Map(),lp=new Map();fx2T.push(dt=>{world.children.forEach(o=>{if(!(o.userData&&o.userData.isRig))return;const l=lp.get(o);if(l)rs.set(o,o.position.distanceTo(l)/Math.max(dt,0.008)*0.3+(rs.get(o)||0)*0.7);lp.set(o,o.position.clone())})});
  /* 1: phone screens light the face */
  {const PL=[0,1].map(()=>{const l=new THREE.PointLight(0x9fd0ff,0,4.5,1.6);fx2.add(l);return l});let a=0;fx2T.push(dt=>{a+=dt;if(a<0.25)return;a=0;const ph=[];world.children.forEach(o=>{if(o.userData&&o.userData.isRig&&o.visible)o.traverse(m=>{if(m.userData.phone&&m.visible&&ph.length<2){m.updateMatrixWorld();const p=new THREE.Vector3(0,0,0.6);m.localToWorld(p);ph.push(p)}})});PL.forEach((l,i)=>{if(ph[i]){l.position.copy(ph[i]);l.intensity=night||interior?0.9:0.45}else l.intensity=0})})}
  if(!interior){
  /* 2: lightning */
  if(rainy){const fl=new THREE.DirectionalLight(0xdfe8ff,0);fl.position.set(10,60,20);fx2.add(fl);let t=0,next=5+Math.random()*7,base=null;fx2T.push(dt=>{t+=dt;const k=t-next;let on=0;if(k>0&&k<0.08)on=1;else if(k>0.16&&k<0.24)on=0.7;else if(k>0.9){t=0;next=6+Math.random()*9}fl.intensity=on*2.6;if(skyDome){skyDome.material.color.setScalar(1+on*1.6)}})}
  /* 3: rainbow on cloudy days */
  if(w==='cloudy'&&!night){const cols=['#ff4b4b','#ff9a3c','#ffe14d','#5bd45b','#4fa3ff','#5a5bd8','#9b59d6'];cols.forEach((c,i)=>{const m=new THREE.Mesh(new THREE.RingGeometry(150+i*3.2,153.2+i*3.2,64,1,0,Math.PI),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0.16,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:false}));m.position.set(60,-20,-360);m.renderOrder=-4;fx2.add(m)})}
  /* 7: sun rays through gaps in the morning and evening */
  if((tm==='morning'||tm==='evening')&&!rainy&&w!=='fog'){const sd=sun.position.clone().sub(sun.target.position).normalize(),col=tm==='evening'?'#ffb46b':'#fff0c8';let n=0;objs.forEach(([g,o])=>{if(n>=5||!['tree','palm_tree','building','house'].includes(o.type))return;bx.setFromObject(g);if(bx.isEmpty())return;const top=new THREE.Vector3((bx.min.x+bx.max.x)/2+(n%2?1:-1)*(bx.max.x-bx.min.x)*0.45,bx.max.y*0.85,(bx.min.z+bx.max.z)/2);const len=Math.min(40,top.y/Math.max(0.15,sd.y)*1.05);
    const geo=new THREE.CylinderGeometry(0.8,3.2,len,12,1,true);geo.translate(0,-len/2,0);const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0.07,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.position.copy(top);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),sd);fx2.add(m);n++;let t=Math.random()*9;fx2T.push(dt=>{t+=dt;m.material.opacity=0.06+Math.sin(t*0.6)*0.02})})}
  /* 8: puddles reflect characters and buildings */
  if(rainy&&puddles){if(!reflRT.rt)reflRT.rt=new THREE.WebGLRenderTarget(384,384);const flats=[];world.traverse(m=>{if(m.isMesh&&m.geometry){if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();bx.setFromObject(m);if(bx.max.y<0.25)flats.push(m)}});
    const pm=new THREE.MeshBasicMaterial({color:'#7d8b99'});pm.onBeforeCompile=sh=>{sh.uniforms.tRefl={value:reflRT.rt.texture};sh.uniforms.tMat={value:reflRT.tm};sh.vertexShader='uniform mat4 tMat;\nvarying vec4 vRu;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRu=tMat*modelMatrix*vec4(position,1.0);');sh.fragmentShader='uniform sampler2D tRefl;\nvarying vec4 vRu;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb*0.55,texture2DProj(tRefl,vRu).rgb,0.62);')};pm.customProgramCacheKey=()=>'refl|'+gradeKey;
    puddles.traverse(m=>{if(m.isMesh)m.material=pm});let f=0;const rp=new THREE.Vector3(),nrm=new THREE.Vector3(0,1,0),cp=new THREE.Vector3(),rm=new THREE.Matrix4(),la=new THREE.Vector3(),tg=new THREE.Vector3();
    fx2T.push(()=>{if(++f%2)return;C.updateMatrixWorld();cp.setFromMatrixPosition(C.matrixWorld);if(cp.y<=0.2)return;rm.extractRotation(C.matrixWorld);la.set(0,0,-1).applyMatrix4(rm).add(cp);const vc=reflRT.vc;vc.position.set(cp.x,-cp.y,cp.z);tg.set(la.x,-la.y,la.z);vc.up.set(0,1,0).applyMatrix4(rm).reflect(nrm);vc.lookAt(tg);vc.far=C.far;vc.updateMatrixWorld();vc.projectionMatrix.copy(C.projectionMatrix);
      reflRT.tm.set(0.5,0,0,0.5,0,0.5,0,0.5,0,0,0.5,0.5,0,0,0,1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);const hid=[];flats.forEach(m=>{if(m.visible){m.visible=false;hid.push(m)}});puddles.visible=false;const ss=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;const old=R.getRenderTarget();R.setRenderTarget(reflRT.rt);R.clear();R.render(S,vc);R.setRenderTarget(old);R.shadowMap.autoUpdate=ss;puddles.visible=true;hid.forEach(m=>m.visible=true)})}
  /* 9: footprints on sand and wet mud */
  if(kind==='sand'||(kind==='dirt'&&rainy)){const FP=[];const fm=new THREE.PlaneGeometry(0.32,0.6);for(let i=0;i<40;i++){const m=new THREE.Mesh(fm,new THREE.MeshBasicMaterial({color:kind==='sand'?'#8a6f46':'#3b2a1c',transparent:true,opacity:0,depthWrite:false}));m.rotation.x=-Math.PI/2;m.visible=false;m.userData.t=0;fx2.add(m);FP.push(m)}let k=0;const last=new Map();
    fx2T.push(dt=>{FP.forEach(m=>{if(!m.visible)return;m.userData.t+=dt;m.material.opacity=0.4*Math.max(0,1-m.userData.t/9);if(m.userData.t>9)m.visible=false});world.children.forEach(o=>{if(!(o.userData&&o.userData.isRig)||(rs.get(o)||0)<1.5||o.position.y>0.3)return;const l=last.get(o);if(l&&o.position.distanceTo(l.p)<0.9)return;const side=l?-l.s:1,dir=l?Math.atan2(o.position.x-l.p.x,o.position.z-l.p.z):o.rotation.y;last.set(o,{p:o.position.clone(),s:side});const m=FP[k++%FP.length];m.visible=true;m.userData.t=0;m.position.set(o.position.x+Math.cos(dir)*0.3*side,0.08,o.position.z-Math.sin(dir)*0.3*side);m.rotation.z=dir})})}
  /* 10: pigeons that fly away when someone comes running */
  if(!night&&!rainy&&w!=='fog'){let spot=null;for(const [x,z] of [[-7,-9],[8,-9],[-12,-6],[12,-6],[0,-12],[-4,-14]]){if(objs.every(([g,o])=>Math.hypot(g.position.x-x,g.position.z-z)>3.5)&&!world.children.some(o=>o.userData&&o.userData.isRig&&Math.hypot(o.position.x-x,o.position.z-z)<3)){spot=[x,z];break}}
    if(spot){const PG=[];for(let i=0;i<7;i++){const b=new THREE.Group();B(b,0.55,0.35,0.32,i%3?'#8e9aa6':'#6d7884',0,0.3,0);B(b,0.28,0.28,0.26,'#5f6a76',0.3,0.5,0);B(b,0.12,0.06,0.08,'#e0b080',0.47,0.46,0);const wl=B(b,0.5,0.05,0.3,'#7a8692',0,0.42,0.2),wr=B(b,0.5,0.05,0.3,'#7a8692',0,0.42,-0.2);b.scale.setScalar(0.9);const h={x:spot[0]+(Math.random()-0.5)*4,z:spot[1]+(Math.random()-0.5)*3};b.position.set(h.x,0,h.z);b.rotation.y=Math.random()*6;b.userData={h,ph:Math.random()*9,wl,wr};fx2.add(b);PG.push(b)}
      let st='sit',t=0,ang=0;fx2T.push(dt=>{t+=dt;if(st==='sit'){let scare=false;world.children.forEach(o=>{if(!(o.userData&&o.userData.isRig))return;const d=Math.hypot(o.position.x-spot[0],o.position.z-spot[1]);if(d<6&&(rs.get(o)||0)>3.2||d<2.2)scare=true});
          PG.forEach(b=>{const u=b.userData;u.ph+=dt;b.children[1].rotation.z=-Math.max(0,Math.sin(u.ph*3))*0.6;if(Math.random()<dt*0.3){b.rotation.y+=(Math.random()-0.5)*2}});if(scare){st='fly';t=0;ang=Math.random()*6}}
        else{PG.forEach((b,i)=>{const u=b.userData,f=Math.sin(t*28+i)*0.8;u.wl.rotation.x=f;u.wr.rotation.x=-f;const T=t;if(st==='fly'){b.position.x=u.h.x+Math.cos(ang+i*0.2)*T*9;b.position.z=u.h.z+Math.sin(ang+i*0.2)*T*4-T*3;b.position.y=T*T*2.2+T*3}});if(st==='fly'&&t>7){st='back';t=0}
          if(st==='back'){const f=Math.min(1,t/3);PG.forEach((b,i)=>{const u=b.userData;b.position.set(u.h.x+(1-f)*(30+i),(1-f)*18,u.h.z-(1-f)*10)});if(t>3){st='sit';PG.forEach(b=>{b.userData.wl.rotation.x=0;b.userData.wr.rotation.x=0})}}}})}}
  }
}
function extra3d(){try{const it=cur.loc.setting==='interior',w0=cur.weather||'clear';window.kitWX={rain:!it&&w0==='rain',sun:!it&&w0==='clear'&&(cur.time==='noon'||cur.time==='morning'),cold:!it&&cur.time==='night'&&w0!=='rain',hot:!it&&w0==='clear'&&cur.time==='noon',wind:it?0:w0==='rain'?1.4:w0==='cloudy'?1:0.6}}catch(e){}if(fx2&&fx2.userData.rm)fx2.userData.rm.forEach(m=>m.parent&&m.parent.remove(m));if(fx2&&fx2.parent)fx2.parent.remove(fx2);fx2=new THREE.Group();world.add(fx2);fx2T=[];
  const interior=cur.loc.setting==='interior',tm=cur.time,night=tm==='night',w=cur.weather||'clear',rainy=w==='rain',horror=cur.preset==='horror'||cur.mood==='scary',kind=cur.loc.ground||'grass';
  const puff=puffs(90),objs=[];world.traverse(o=>{const oo=o.userData&&o.userData.o;if(oo&&oo.type)objs.push([o,oo])});const bx=new THREE.Box3(),v=new THREE.Vector3();
  /* 1: cloud shadows sliding on the ground */
  if(!interior&&!night&&!rainy&&w!=='fog'){const t=mkCloud().clone();t.needsUpdate=true;const m=new THREE.Mesh(new THREE.PlaneGeometry(320,320),new THREE.MeshBasicMaterial({map:t,color:'#000000',transparent:true,depthWrite:false,opacity:w==='cloudy'?0.26:0.16,polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.x=-Math.PI/2;m.position.set(0,0.09,-40);m.renderOrder=1;fx2.add(m);fx2T.push(dt=>{t.offset.x+=dt*0.0035;t.offset.y+=dt*0.0012})}
  /* 3: dust from feet, splashes in rain */
  if(!interior){const last=new Map();let acc=0;const col=rainy?'#dfe9f2':kind==='dirt'?'#c9a77a':kind==='sand'?'#e0c896':null;if(col)fx2T.push(dt=>{acc+=dt;if(acc<0.18)return;const step=acc;acc=0;world.children.forEach(o=>{if(!(o.userData&&o.userData.isRig)||!o.visible)return;const lp=last.get(o);last.set(o,o.position.clone());if(!lp)return;const d=o.position.distanceTo(lp)/step;if(d>2.2&&o.position.y<0.4){const n=d>6?3:1;for(let i=0;i<n;i++)puff(o.position.x+(Math.random()-0.5)*0.8,0.25,o.position.z+(Math.random()-0.5)*0.8,col,rainy?{life:0.4,vy:1.5,s0:0.3,s1:0.9,op:0.5}:{life:0.9,vy:0.5,vx:(Math.random()-0.5)*0.6,s0:0.5,s1:1.8,op:0.35})}})})}
  /* 4: rain rings, wet shiny ground, drips from roofs */
  world.traverse(m=>{if(!m.isMesh||!m.material||m.material.type!=='MeshStandardMaterial')return;if(m.userData.dryMat&&!rainy){m.material=m.userData.dryMat;delete m.userData.dryMat;return}if(!rainy||interior||m.userData.dryMat)return;bx.setFromObject(m);const sz=bx.getSize(v);if(sz.y<0.6&&Math.max(sz.x,sz.z)>15){m.userData.dryMat=m.material;const n=m.material.clone();n.roughness=0.3;n.metalness=0.08;n.envMap=getEnv();n.envMapIntensity=0.7;n.color.multiplyScalar(0.85);m.material=n}});
  if(rainy&&!interior){const R0=[];for(let i=0;i<40;i++){const r=new THREE.Mesh(new THREE.RingGeometry(0.75,1,20),new THREE.MeshBasicMaterial({color:'#e6f0ff',transparent:true,opacity:0,depthWrite:false}));r.rotation.x=-Math.PI/2;r.userData.t=Math.random();fx2.add(r);R0.push(r)}
    fx2T.push(dt=>R0.forEach(r=>{r.userData.t+=dt*1.6;if(r.userData.t>1){r.userData.t=0;r.position.set((Math.random()-0.5)*50,0.1,-28+Math.random()*36)}const f=r.userData.t;r.scale.setScalar(0.1+f*0.6);r.material.opacity=0.45*(1-f)}));
    const dp=[],dsp=[];objs.forEach(([o,oo])=>{if(!['shop','house','building','bus_stop','market_stall'].includes(oo.type))return;bx.setFromObject(o);if(bx.isEmpty())return;const top=Math.min(bx.max.y,14);for(let i=0;i<6;i++){const x=bx.min.x+Math.random()*(bx.max.x-bx.min.x),z=bx.max.z+0.15;dp.push(x,Math.random()*top,z);dsp.push(top,8+Math.random()*6)}});
    if(dp.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(dp,3));const pts=new THREE.Points(g,new THREE.PointsMaterial({color:'#dbe8ff',size:0.14,transparent:true,opacity:0.8}));fx2.add(pts);const pa=g.attributes.position;fx2T.push(dt=>{for(let i=0;i<pa.count;i++){let y=pa.getY(i)-dsp[i*2+1]*dt;if(y<0.1)y=dsp[i*2];pa.setY(i,y)}pa.needsUpdate=true})}}
  /* 5: dust floating in the sunlight inside rooms */
  if(interior&&!night){const n=Math.round(Math.min(140,RM.hw*2*(RM.fz-RM.bz)/4)),p=[];for(let i=0;i<n;i++)p.push((Math.random()*2-1)*RM.hw*0.9,1+Math.random()*8,RM.bz+Math.random()*(RM.fz-RM.bz));const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const pts=new THREE.Points(g,new THREE.PointsMaterial({color:'#ffe8b8',size:0.05,transparent:true,opacity:0.35,blending:THREE.AdditiveBlending,depthWrite:false}));fx2.add(pts);const pa=g.attributes.position;let t=0;
    fx2T.push(dt=>{t+=dt;for(let i=0;i<n;i++){pa.setX(i,pa.getX(i)+Math.sin(t*0.4+i)*0.004);let y=pa.getY(i)+Math.sin(t*0.3+i*1.7)*0.003+0.0015;if(y>9.5)y=1;pa.setY(i,y)}pa.needsUpdate=true;pts.material.opacity=0.28+Math.sin(t*0.7)*0.1})}
  /* 6: night: lit windows far away, flickering tube light, fireflies */
  if((night||tm==='evening')&&skyFar){const p=[];skyFar.children.forEach(b=>{if(!b.geometry||b.geometry.type!=='BoxGeometry')return;const pr=b.geometry.parameters,d=b.position.clone().setY(0).normalize(),tg=new THREE.Vector3(-d.z,0,d.x);for(let i=0;i<7;i++){if(Math.random()<0.35)continue;const q=b.position.clone().addScaledVector(d,-pr.depth/2-0.3).addScaledVector(tg,(Math.random()-0.5)*pr.width*0.8);q.y=2+Math.random()*(pr.height-4);p.push(q.x,q.y,q.z)}});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));fx2.add(new THREE.Points(g,new THREE.PointsMaterial({color:'#ffd27a',size:night?2.2:1.6,sizeAttenuation:false,fog:false,transparent:true,opacity:night?0.95:0.6})))}
  if(interior&&(night||tm==='evening')){const tubes=[];world.traverse(m=>{if(m.isMesh&&m.material&&m.material.emissive&&m.material.emissive.getHexString()==='fffbe8'&&!tubes.includes(m.material))tubes.push(m.material)});if(tubes.length){const mt=tubes[0],base=mt.emissiveIntensity;let t=0,next=4+Math.random()*6;fx2T.push(dt=>{t+=dt;if(t>next&&t<next+0.35)mt.emissiveIntensity=base*(Math.random()<0.5?0.25:1);else{mt.emissiveIntensity=base;if(t>next+0.35){t=0;next=5+Math.random()*8}}})}}
  if(!interior&&night&&!rainy){const spots=[];objs.forEach(([o,oo])=>{if(['tree','bush','palm_tree'].includes(oo.type)){o.getWorldPosition(v);spots.push(v.clone())}});if(kind==='grass')for(let i=0;i<4;i++)spots.push(new THREE.Vector3((Math.random()-0.5)*40,0,-25+Math.random()*20));const F=[];spots.forEach(c=>{for(let i=0;i<6;i++){const s2=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex2,color:'#d9ff6b',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0}));s2.scale.setScalar(0.45);s2.userData={c,ph:Math.random()*9,r:1.5+Math.random()*3};fx2.add(s2);F.push(s2)}});let t=0;
    fx2T.push(dt=>{t+=dt;F.forEach(f=>{const u=f.userData;f.position.set(u.c.x+Math.sin(t*0.5+u.ph)*u.r,1+Math.abs(Math.sin(t*0.4+u.ph*2))*3,u.c.z+Math.cos(t*0.37+u.ph)*u.r);f.material.opacity=Math.max(0,Math.sin(t*2.3+u.ph*3))*0.9})})}
  /* 7: sunset colours, sun ball, moon */
  if(skyDome&&tm==='evening'&&!rainy){const p=skyDome.geometry.attributes.position,c=skyDome.geometry.attributes.color,lo=new THREE.Color(gradeJS(new THREE.Color('#ff9d5c'))),mid=new THREE.Color(gradeJS(new THREE.Color('#f29bb8'))),hi=new THREE.Color(gradeJS(new THREE.Color('#5d6fc4')));for(let i=0;i<p.count;i++){const y=Math.max(0,p.getY(i)/470);const cc=y<0.18?lo.clone().lerp(mid,y/0.18):mid.clone().lerp(hi,Math.min(1,(y-0.18)/0.5));c.setXYZ(i,cc.r,cc.g,cc.b)}c.needsUpdate=true}
  if(!interior&&!rainy&&w!=='fog'){if(tm==='evening'){const d=sun.position.clone().normalize(),sp=new THREE.Sprite(new THREE.SpriteMaterial({map:mkDisc(),color:'#ffb066',fog:false,toneMapped:false,depthWrite:false}));sp.position.copy(d).multiplyScalar(415);sp.scale.setScalar(26);sp.renderOrder=-5;fx2.add(sp)}
    if(night){const d=new THREE.Vector3(-0.45,0.5,-0.75).normalize(),mn=new THREE.Sprite(new THREE.SpriteMaterial({map:mkDisc(),color:'#f4f1e2',fog:false,toneMapped:false,depthWrite:false}));mn.position.copy(d).multiplyScalar(415);mn.scale.setScalar(20);mn.renderOrder=-5;fx2.add(mn);const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex2,color:'#9fb4ff',fog:false,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0.45}));gl.position.copy(mn.position);gl.scale.setScalar(90);fx2.add(gl)}}
  /* 8: soft haze on far things */
  if(!interior&&S.fog&&w==='clear'&&!horror){S.fog.near=95;S.fog.far=400}
  /* 9: tea steam and vehicle smoke */
  objs.forEach(([o,oo])=>{const tea=(oo.type==='shop'||oo.type==='market_stall')&&/tea|chai|coffee|hotel|dhaba|food|tiffin|biryani|idli|dosa/i.test(oo.label||'');if(tea){bx.setFromObject(o);const c=new THREE.Vector3((bx.min.x+bx.max.x)/2,Math.min(bx.max.y,4.2),bx.max.z-0.6);let a=0;fx2T.push(dt=>{a+=dt;if(a>0.3){a=0;puff(c.x+(Math.random()-0.5)*1.2,c.y,c.z,'#ffffff',{life:2.2,vy:1.1,vx:(Math.random()-0.5)*0.3,s0:0.4,s1:1.8,op:0.22})}})}
    if(VEHT.includes(oo.type)&&!['bike','cart'].includes(oo.type)){const sp=o.position.clone(),sr=o.rotation.clone();o.position.set(0,0,0);o.rotation.set(0,0,0);o.updateMatrixWorld(true);bx.setFromObject(o);o.position.copy(sp);o.rotation.copy(sr);o.updateMatrixWorld(true);if(bx.isEmpty())return;const em=new THREE.Object3D();em.position.set(bx.min.x-0.2,bx.min.y+0.55,(bx.min.z+bx.max.z)/2+0.4);o.add(em);let a=0;fx2T.push(dt=>{a+=dt;if(a<0.4||!o.visible)return;a=0;em.getWorldPosition(v);puff(v.x,v.y,v.z,'#8c8c8c',{life:1.6,vy:0.6,vx:(Math.random()-0.5)*0.4,s0:0.3,s1:1.4,op:night?0.12:0.2})})}});
  try{extra3d2(interior,night,tm,rainy)}catch(e){console.error(e)}
  try{extra3d3(interior,night,tm,rainy,w,kind,objs)}catch(e){console.error(e)}
  /* 10: kites over the roofs */
  if(!interior&&!night&&!rainy&&w!=='fog'&&!horror){const r=rng((cur.loc.name||'k').length*7+3),K=[];['#e53935','#fdd835','#1e88e5','#8e24aa'].slice(0,2+Math.floor(r()*2)).forEach((col,i)=>{const k=new THREE.Group(),dm=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.6),new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide,fog:true}));dm.rotation.z=Math.PI/4;k.add(dm);const tl=new THREE.Mesh(new THREE.PlaneGeometry(0.12,2.2),new THREE.MeshBasicMaterial({color:'#ffffff',side:THREE.DoubleSide}));tl.position.y=-1.9;k.add(tl);const base=new THREE.Vector3(-30+r()*60,26+r()*12,-45-r()*25);k.position.copy(base);k.scale.set(1.6,1.9,1.6);k.userData={base,ph:r()*9};fx2.add(k);
      const lg=new THREE.BufferGeometry().setFromPoints([base.clone(),base.clone().add(new THREE.Vector3(8,-base.y,14))]);fx2.add(new THREE.Line(lg,new THREE.LineBasicMaterial({color:'#e0e0e0',transparent:true,opacity:0.5})));K.push(k)});let t=0;
    fx2T.push(dt=>{t+=dt;K.forEach(k=>{const u=k.userData;k.position.set(u.base.x+Math.sin(t*0.5+u.ph)*2,u.base.y+Math.sin(t*0.8+u.ph)*1.2,u.base.z);k.rotation.z=Math.sin(t*1.1+u.ph)*0.25;k.children[1].rotation.z=Math.sin(t*3+u.ph)*0.3})})}
}
/* 2: trees and bushes sway, leaves fall */
function treeSway(){const T=[],L=[];world.traverse(o=>{const ty=o.userData&&o.userData.o&&o.userData.o.type;if(!['tree','bush','palm_tree'].includes(ty))return;o.children.forEach(c=>{if(c.position.y>(ty==='bush'?1.2:4)){c.userData.bx=c.position.x;c.userData.bz=c.position.z;c.userData.ph=Math.random()*9;c.userData.amp=ty==='bush'?0.06:0.18;T.push(c)}});
    if(ty==='tree')for(let i=0;i<2;i++){const l=new THREE.Mesh(new THREE.PlaneGeometry(0.3,0.2),new THREE.MeshStandardMaterial({color:i?'#c48a2c':'#6e9b2e',side:THREE.DoubleSide}));l.userData={y0:8.5,ph:Math.random()*9,sp:0.8+Math.random()*0.6};l.position.set(0,Math.random()*8,0);o.add(l);L.push(l)}});
  let t=0;anims.push(dt=>{t+=dt;const wk=cur&&cur.weather==='rain'?1.8:1;T.forEach(c=>{const u=c.userData;if(c.isGroup)c.rotation.z=Math.sin(t*1.1+u.ph)*0.05*wk;else{c.position.x=u.bx+Math.sin(t*1.3+u.ph)*u.amp*wk;c.position.z=u.bz+Math.cos(t*0.9+u.ph)*u.amp*0.4*wk}});
    L.forEach(l=>{const u=l.userData;let y=l.position.y-dt*u.sp;if(y<0.06){y=u.y0;u.ph=Math.random()*9}l.position.y=y;l.position.x=Math.sin(t*1.5+u.ph)*1.6+Math.sin(u.ph)*2;l.position.z=Math.cos(t*1.2+u.ph)*1.2+Math.cos(u.ph)*2;l.rotation.set(t*2+u.ph,t*1.3,0)})})}
/* flame: flickering sprites + light */
function fireAt(g,x,y,z,size,col,li,dist,sparks){const F=[['#ffb347',1],['#ffd36b',0.65],['#ff6a1a',1.25]].map(([c,k],i)=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex2,color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0.9}));sp.position.set(x,y+size*0.3*k,z);g.add(sp);return[sp,k,i]});
  const L=li?new THREE.PointLight(col,li,dist||8,1.6):null;if(L){L.position.set(x,y+size*0.6,z);g.add(L)}let sp2=null,sa=null;if(sparks){const p=new Float32Array(30*3);sa=new Float32Array(30);for(let i=0;i<30;i++){sa[i]=Math.random()*3;p[i*3+1]=sa[i]}const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(p,3));sp2=new THREE.Points(bg,new THREE.PointsMaterial({color:'#ffb347',size:0.12,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));sp2.position.set(x,y,z);g.add(sp2)}
  let t=Math.random()*9;anims.push(dt=>{t+=dt;F.forEach(([sp,k,i])=>{const f=0.85+Math.sin(t*13+i*2)*0.1+Math.sin(t*23+i)*0.06;sp.scale.set(size*0.7*k*f,size*1.3*k*f,1)});if(L)L.intensity=li*(0.8+Math.sin(t*11)*0.12+Math.sin(t*27)*0.08);
    if(sp2){const p=sp2.geometry.attributes.position;for(let i=0;i<30;i++){let yy=p.getY(i)+dt*(1.5+(i%5)*0.4);if(yy>4){yy=0;p.setX(i,(Math.random()-0.5)*0.8);p.setZ(i,(Math.random()-0.5)*0.8)}p.setY(i,yy);p.setX(i,p.getX(i)+Math.sin(t*3+i)*0.005)}p.needsUpdate=true}})}
const mirrors=[];
let posterC=[];function posterTex(i){if(posterC[i])return posterC[i];const c=document.createElement('canvas');c.width=64;c.height=90;const x=c.getContext('2d'),r=rng(i*31+7);const bg=['#ffe082','#ef9a9a','#90caf9','#fff59d','#ce93d8','#a5d6a7'][i%6];x.fillStyle=bg;x.fillRect(0,0,64,90);x.fillStyle=['#b71c1c','#1a237e','#004d40','#4a148c'][i%4];x.fillRect(4,6,56,14);x.fillStyle='rgba(0,0,0,0.6)';for(let k=0;k<5;k++)x.fillRect(6,28+k*8,20+r()*34,4);x.fillStyle='rgba(255,255,255,0.8)';x.fillRect(8,70,48,12);x.fillStyle='rgba(120,90,60,0.35)';x.fillRect(0,0,64,90*r()*0.3);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return posterC[i]=t}
function oldWalls(g,o){const spec=o.type==='building'?{fz:5.13,w:12,h:16,top:15.9}:o.type==='house'?{fz:4.53,w:12,h:7,top:6.9}:null;if(!spec)return;const r=rng(Math.abs(Math.round((o.x||0)*7+(o.z||0)*13))+1);
  const add=(geo,m,x,y)=>{const me=new THREE.Mesh(geo,m);me.position.set(x,y,spec.fz);g.add(me);return me};
  for(let i=0;i<5;i++){const w=0.8+r()*1.8,h=2+r()*(spec.h*0.35);add(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:gradTex,transparent:true,opacity:0.35+r()*0.25,depthWrite:false,color:'#3b3226'}),(r()-0.5)*(spec.w-2),spec.top-h/2)}
  for(let i=0;i<4;i++){const geo=new THREE.CircleGeometry(0.5+r()*0.6,8),p=geo.attributes.position;for(let k=1;k<p.count;k++){const f=0.6+r()*0.6;p.setXY(k,p.getX(k)*f*1.3,p.getY(k)*f)}add(geo,new THREE.MeshStandardMaterial({color:r()<0.5?'#d7ccc8':'#8d7b6a',roughness:1,transparent:true,opacity:0.75}),(r()-0.5)*(spec.w-2),0.8+r()*(spec.h-2))}
  const px=o.type==='building'?[-2.2,2.2]:[-4.6,4.6];px.forEach((x,i)=>{if(r()<0.25)return;const pm=add(new THREE.PlaneGeometry(1.1,1.5),new THREE.MeshStandardMaterial({map:posterTex(Math.floor(r()*12)),roughness:0.9}),x+(r()-0.5)*0.3,o.type==='building'?2.1:2.6);pm.rotation.z=(r()-0.5)*0.12})}
function build3d2(loc){const interior=loc.setting==='interior',objs=[];world.children.forEach(g=>{const o=g.userData&&g.userData.o;if(o)objs.push([g,o])});const v=new THREE.Vector3(),bx=new THREE.Box3();
  /* 1: mirrors that reflect, glass with soft reflections */
  mirrors.length=0;objs.filter(([g,o])=>o.type==='mirror').slice(0,2).forEach(([g])=>{const gl=g.children[1];if(!gl)return;const rt=new THREE.WebGLCubeRenderTarget(128,{generateMipmaps:false});const cc=new THREE.CubeCamera(0.3,200,rt);world.add(cc);gl.material=new THREE.MeshBasicMaterial({color:'#e3eef0',envMap:rt.texture});g.updateMatrixWorld(true);const p=new THREE.Vector3(0,6,0.6);g.localToWorld(p);cc.position.copy(p);mirrors.push({cc,gl,n:Math.floor(Math.random()*20)})});
  if(mirrors.length)anims.push(()=>{mirrors.forEach(m=>{if(++m.n%12)return;m.gl.visible=false;try{m.cc.update(R,S)}catch(e){}m.gl.visible=true})});
  {const env=getEnv();[winMat,glassMat].forEach(m=>{if(m.envMap!==env){m.envMap=env;m.envMapIntensity=0.55;m.needsUpdate=true}})}
  /* 3: screens of computers light the faces */
  objs.forEach(([g,o])=>{if(o.type!=='computer')return;const l=new THREE.PointLight(0x8fb8ff,0.5,6,1.6);l.position.set(0,3.9,1.2);g.add(l);let t=Math.random()*9;anims.push(dt=>{t+=dt;l.intensity=0.45+Math.sin(t*5)*0.06+(Math.sin(t*0.9)>0.95?0.2:0)})});
  /* 4: flames on pooja lamps and gas stoves */
  objs.forEach(([g,o])=>{if(o.type==='pooja_shelf')fireAt(g,1.2,4.5,0.7,0.45,0xffa040,0.6,7);if(o.type==='kitchen_counter'){[-2,-0.8].forEach(x=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex2,color:'#4f8cff',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0.8}));sp.position.set(x,3.45,0);sp.scale.set(0.8,0.35,1);g.add(sp);let t=Math.random()*9;anims.push(dt=>{t+=dt;sp.scale.set(0.8+Math.sin(t*15)*0.05,0.35+Math.sin(t*21)*0.05,1)})})}});
  /* 4: fan shadow on the floor, papers that move in the fan wind */
  if(interior){const fans=objs.filter(([g,o])=>o.type==='ceiling_fan');if(fans.length){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.translate(64,64);for(let i=0;i<3;i++){x.rotate(Math.PI*2/3);const gr=x.createLinearGradient(0,0,60,0);gr.addColorStop(0,'rgba(0,0,0,0.9)');gr.addColorStop(1,'rgba(0,0,0,0.1)');x.fillStyle=gr;x.fillRect(4,-7,58,14)}const ft=new THREE.CanvasTexture(c);
      fans.forEach(([g])=>{const rot=g.children.find(c=>c.isGroup&&Math.abs(c.position.y-10.35)<0.01);if(!rot)return;const p=new THREE.Vector3();g.getWorldPosition(p);const m=new THREE.Mesh(new THREE.PlaneGeometry(7,7),new THREE.MeshBasicMaterial({map:ft,transparent:true,opacity:0.1,depthWrite:false,color:'#000'}));m.rotation.x=-Math.PI/2;m.position.set(p.x+1.5,0.06,p.z+1.5);m.renderOrder=1;world.add(m);anims.push(()=>{m.rotation.z=-rot.rotation.y;m.material.opacity=0.1*(fansOn?1:0.6)})});
      objs.forEach(([g,o])=>{if(!['desk','table','office_cubicle','teacher_desk'].includes(o.type))return;bx.setFromObject(g);if(bx.isEmpty()||bx.max.y>6)return;for(let i=0;i<2;i++){const pg=new THREE.Group();pg.position.set((bx.min.x+bx.max.x)/2+(i?0.6:-0.5),bx.max.y+0.02,(bx.min.z+bx.max.z)/2+(i?0.2:-0.1));pg.rotation.y=(Math.random()-0.5)*0.6;const pp=new THREE.Mesh(new THREE.PlaneGeometry(0.85,1.1),new THREE.MeshStandardMaterial({color:'#fafafa',side:THREE.DoubleSide,roughness:0.9}));pp.rotation.x=-Math.PI/2;pp.position.z=-0.55;pg.add(pp);const hold=new THREE.Group();hold.add(pp);hold.position.z=0.55;pp.position.z=-0.55;pg.add(hold);world.add(pg);let t=Math.random()*9;anims.push(dt=>{t+=dt;hold.rotation.x=fansOn?Math.max(0,Math.sin(t*7)+Math.sin(t*3.1))*0.12:0})}})}}
  if(interior)return;
  objs.forEach(([g,o])=>{try{oldWalls(g,o)}catch(e){}});
  /* 6: electric wires between poles and to buildings, birds on them */
  const poles=objs.filter(([g,o])=>o.type==='electric_pole'||o.type==='lamp_post').map(([g,o])=>{const p=new THREE.Vector3(0,o.type==='electric_pole'?11.3:8.9,0);g.localToWorld(p);return{p,e:o.type==='electric_pole'}}).sort((a,b)=>a.p.x-b.p.x);
  const blds=objs.filter(([g,o])=>['building','house','shop'].includes(o.type)).map(([g,o])=>{bx.setFromObject(g);return new THREE.Vector3((bx.min.x+bx.max.x)/2,Math.min(bx.max.y-1,10),bx.max.z)});
  const wires=[],wm=new THREE.LineBasicMaterial({color:'#1d1d1f',transparent:true,opacity:0.85});const wire=(a,b,sag)=>{const pts=[];for(let i=0;i<=16;i++){const t=i/16,p=a.clone().lerp(b,t);p.y-=Math.sin(t*Math.PI)*sag;pts.push(p)}const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),wm);world.add(l);wires.push(pts)};
  for(let i=0;i+1<poles.length;i++){const a=poles[i],b=poles[i+1],d=a.p.distanceTo(b.p);if(d>45)continue;const offs=a.e&&b.e?[-1.3,0,1.3]:[0];offs.forEach(dz=>wire(a.p.clone().add(new THREE.Vector3(0,0,dz*0.3)),b.p.clone().add(new THREE.Vector3(0,0,dz*0.3)),d*0.05))}
  poles.forEach(pl=>{let best=null,bd=30;blds.forEach(b=>{const d=pl.p.distanceTo(b);if(d<bd){bd=d;best=b}});if(best)wire(pl.p,best,bd*0.06)});
  if(poles.length===1&&!wires.length){const a=poles[0].p;wire(a,a.clone().add(new THREE.Vector3(-40,0,-6)),2);wire(a,a.clone().add(new THREE.Vector3(40,0,-6)),2)}
  if(wires.length){const r=rng(41);for(let i=0;i<Math.min(5,wires.length*2);i++){const pts=wires[Math.floor(r()*wires.length)],p=pts[3+Math.floor(r()*10)],b=new THREE.Group();B(b,0.5,0.32,0.28,'#1f1f1f',0,0.18,0);B(b,0.26,0.26,0.24,'#262626',0.28,0.38,0);B(b,0.2,0.05,0.07,'#444',0.47,0.34,0);b.position.copy(p);b.rotation.y=r()*6;world.add(b);let t=r()*9;anims.push(dt=>{t+=dt;b.children[1].rotation.z=Math.max(0,Math.sin(t*1.3))*0.4})}}
  /* 7: flags and shop cloth flutter, paper and bags blow on the road */
  objs.forEach(([g,o])=>{if(o.type==='flag_pole'){const fl=g.children.filter(m=>m.position.x>1&&m.position.y>11);let t=0;fl.forEach(m=>{m.userData.y0=m.position.y});anims.push(dt=>{t+=dt;fl.forEach((m,i)=>{m.rotation.y=Math.sin(t*4+i*0.3)*0.25;m.rotation.x=Math.sin(t*6+i)*0.05})})}
    if(o.type==='shop'){const aw=g.children.filter(m=>Math.abs(m.position.y-6.3)<0.01);let t=Math.random()*9;anims.push(dt=>{t+=dt;aw.forEach((m,i)=>{m.rotation.x=0.25+Math.sin(t*3+i*0.8)*0.04})})}});
  const roads=objs.filter(([g,o])=>o.type==='road');if(roads.length){const rd=roads[0][1],ra=(rd.rot||0)%180!==0,B0=[];for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(i?0.5:0.7,i?0.4:0.6),new THREE.MeshStandardMaterial({color:['#f5f5f5','#e3f2fd','#ffe0b2'][i],side:THREE.DoubleSide,roughness:0.8}));m.userData={d:Math.random()*80-40,lane:(Math.random()-0.5)*6,ph:Math.random()*9};world.add(m);B0.push(m)}
    anims.push(dt=>{const windy=!(cur&&(cur.weather==='rain'));B0.forEach(m=>{m.visible=windy;const u=m.userData;u.ph+=dt;u.d+=dt*(2.5+Math.sin(u.ph*0.7)*1.5);if(u.d>45)u.d=-45;const h=0.12+Math.max(0,Math.sin(u.ph*2.2))*0.7;if(ra)m.position.set(rd.x+u.lane,h,rd.z+u.d);else m.position.set(rd.x+u.d,h,rd.z+u.lane);m.rotation.set(u.ph*3,u.ph*2,u.ph)})})}
  /* 8: street animals if the scene has none */
  if(!objs.some(([g,o])=>['dog','cow','crow','cat'].includes(o.type))&&(loc.objects||[]).length){const r=rng((loc.name||'a').length*17+3),free=(x,z)=>objs.every(([g,o])=>Math.hypot(g.position.x-x,g.position.z-z)>(['building','house','temple','bus','shop'].includes(o.type)?9:4));
    const villageish=['grass','dirt'].includes(loc.ground||'grass')&&objs.some(([g,o])=>o.type==='house'||o.type==='field');const want=['dog','crow'].concat(villageish?['cow']:[]);
    want.forEach(ty=>{for(let k=0;k<30;k++){const x=(r()-0.5)*36,z=-14-r()*10;if(!free(x,z))continue;const o={type:ty,x,z,rot:Math.floor(r()*360),auto:true};const g=placeObj(o,false);g.userData.auto=true;world.add(g);objs.push([g,o]);break}})}
}
function afterBuild(loc){const interior=loc.setting==='interior';fx2=null;fx2T=[];try{build3d2(loc)}catch(e){console.error(e)}anims.push(dt=>{for(const f of fx2T)f(dt)});try{treeSway()}catch(e){console.error(e)}
  /* soft dark at the foot of the walls */
  if(interior){const mkS=(w,x,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,2.4),new THREE.MeshBasicMaterial({map:gradTex,transparent:true,depthWrite:false,toneMapped:false}));m.rotation.set(-Math.PI/2,0,ry);m.position.set(x,0.03,z);m.renderOrder=1;world.add(m)};
    mkS(RM.hw*2,0,RM.bz+1.2,0);mkS(RM.fz-RM.bz,-RM.hw+1.2,(RM.fz+RM.bz)/2,-Math.PI/2);mkS(RM.fz-RM.bz,RM.hw-1.2,(RM.fz+RM.bz)/2,Math.PI/2)}
  if(!interior)try{groundBits(loc)}catch(e){console.error(e)}
  /* sharper textures at an angle */
  {const an=R.capabilities.getMaxAnisotropy?R.capabilities.getMaxAnisotropy():1;world.traverse(m=>{if(m.isMesh&&m.material&&m.material.map&&m.material.map.anisotropy<an){m.material.map.anisotropy=Math.min(8,an);m.material.map.needsUpdate=true}})}
  /* sofas and beds get a cloth texture */
  world.traverse(o=>{const ty=o.userData&&o.userData.o&&o.userData.o.type;if(['sofa','bed','hospital_bed','charpai'].includes(ty))o.traverse(m=>{if(m.isMesh&&m.material&&m.material.type==='MeshStandardMaterial'&&!m.material.map&&m.material!==blobMat){m.material=m.material.clone();m.material.map=fabricTex();m.material.needsUpdate=true}})});
  /* sky dome, far city and hills, clouds and stars (outside only) */
  if(!interior){const geo=new THREE.SphereGeometry(470,32,16);geo.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count*3),3));skyDome=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false}));skyDome.renderOrder=-10;world.add(skyDome);
    const hasHills=(loc.objects||[]).some(o=>o.type==='hills');if(!hasHills){skyFar=new THREE.Group();const r=rng((loc.name||'x').length*13+5);for(let i=0;i<44;i++){const a=i/44*Math.PI*2+r()*0.1,d=250+r()*70,h=14+r()*55,w=14+r()*26;const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,w*0.7),new THREE.MeshBasicMaterial({color:'#8aa0b8',fog:false,toneMapped:false}));b.position.set(Math.cos(a)*d,h/2-2,Math.sin(a)*d);b.rotation.y=-a;skyFar.add(b)}
      for(let i=0;i<10;i++){const a=i/10*Math.PI*2,h=40+r()*50;const m=new THREE.Mesh(new THREE.ConeGeometry(90+r()*40,h,5),new THREE.MeshBasicMaterial({color:'#93a7b8',fog:false,toneMapped:false}));m.position.set(Math.cos(a)*400,h/2-4,Math.sin(a)*400);skyFar.add(m)}world.add(skyFar)}

    const sp=[];for(let i=0;i<500;i++){const u=Math.random()*Math.PI*2,v=Math.random()*0.9+0.08;sp.push(Math.cos(u)*Math.cos(v)*440,Math.sin(v)*440,Math.sin(u)*Math.cos(v)*440)}const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));stars=new THREE.Points(sg,new THREE.PointsMaterial({color:'#ffffff',size:1.6,sizeAttenuation:false,fog:false,transparent:true,opacity:0.9}));stars.visible=false;world.add(stars)}
  else{skyDome=skyFar=stars=null}}
function afterAtmos(){if(!cur||!world)return;const interior=cur.loc.setting==='interior',night=cur.time==='night',bg=S.background&&S.background.isColor?gradeJS(S.background===bgG&&bgOrig?bgOrig:S.background):new THREE.Color('#8ecdf7');
  if(skyDome&&!interior){const top=bg.clone().multiplyScalar(night?0.55:0.9).lerp(new THREE.Color(night?'#050818':'#3a7fd4'),night?0.5:0.3),hor=bg.clone().lerp(new THREE.Color(cur.time==='evening'?'#ffb36b':night?'#1c2340':'#eaf4ff'),cur.time==='evening'?0.4:0.12);const p=skyDome.geometry.attributes.position,c=skyDome.geometry.attributes.color;
    for(let i=0;i<p.count;i++){const y=Math.max(0,p.getY(i)/470),k=Math.pow(y,0.55),cc=hor.clone().lerp(top,k);c.setXYZ(i,cc.r,cc.g,cc.b)}c.needsUpdate=true}
  if(skyFar)skyFar.children.forEach((m,k)=>{m.material.color.copy(bg).lerp(new THREE.Color(night?'#0b1020':'#55657a'),night?0.6:0.42).offsetHSL(0,0,(k%3)*0.015)});
  if(stars)stars.visible=night&&cur.weather!=='rain'&&cur.weather!=='cloudy';
  /* glowing lights */
  eGlows.forEach(g=>g.parent&&g.parent.remove(g));eGlows=[];world.updateMatrixWorld(true);const box=new THREE.Box3(),sz=new THREE.Vector3(),ctr=new THREE.Vector3();
  world.traverse(m=>{if(!m.isMesh||!m.material||m.material===glassMat||!m.material.emissive||m.material.emissiveIntensity<0.35||m.material.emissive.getHex()===0)return;box.setFromObject(m);box.getSize(sz);const big=Math.max(sz.x,sz.y,sz.z);if(big>7||big<0.05)return;box.getCenter(ctr);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex2,color:m.material.emissive,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:Math.min(0.6,m.material.emissiveIntensity*(night?0.45:cur.time==='evening'?0.4:0.22))}));sp.position.copy(ctr);sp.scale.setScalar(Math.max(1.2,big*2.6));world.add(sp);eGlows.push(sp)});
  if(!interior&&!night&&cur.weather!=='rain'){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex2,color:cur.time==='evening'?'#ffb070':'#fff3d6',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,opacity:0.85}));sp.position.copy(sun.position).normalize().multiplyScalar(420);sp.scale.setScalar(cur.time==='evening'?160:110);sp.userData.sun=1;world.add(sp);eGlows.push(sp)}
  /* 1: pools of lamp light and headlight beams after dark */
  const dark=night||cur.time==='evening';world.traverse(o=>{const ty=o.userData&&o.userData.o&&o.userData.o.type;if(ty==='lamp_post'&&dark&&!interior){o.updateMatrixWorld(true);const v=new THREE.Vector3(1.9,0,0);o.localToWorld(v);const p=new THREE.Mesh(new THREE.CircleGeometry(4.5,24),new THREE.MeshBasicMaterial({map:glowTex2,color:'#ffd27a',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:night?0.55:0.3}));p.rotation.x=-Math.PI/2;p.position.set(v.x,0.06,v.z);world.add(p);eGlows.push(p)}});
  if(dark&&!interior)world.traverse(m=>{if(m.isMesh&&m.material&&m.material.emissive&&m.material.emissive.getHexString()==='fff8e1'&&m.material.color.getHexString()==='fff8e1'){const c=new THREE.Mesh(new THREE.ConeGeometry(1.8,9,16,1,true),new THREE.MeshBasicMaterial({color:'#fff3c4',transparent:true,opacity:night?0.14:0.07,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));c.rotation.z=Math.PI/2;c.position.set(4.6,-0.2,0);m.add(c);eGlows.push(c);const pg=new THREE.Mesh(new THREE.CircleGeometry(3,20),new THREE.MeshBasicMaterial({map:glowTex2,color:'#fff3c4',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:night?0.4:0.2}));pg.rotation.set(0,0,0);pg.position.set(7,-1.7,0);pg.rotation.z=0;pg.quaternion.setFromEuler(new THREE.Euler(-Math.PI/2,0,0));m.add(pg);eGlows.push(pg)}});
  /* 2: sunlight patches from the windows on the floor */
  if(interior&&!night){world.traverse(o=>{const oo=o.userData&&o.userData.o;if(!oo||oo.type!=='window')return;o.updateMatrixWorld(true);const v=new THREE.Vector3(0,0,0);o.localToWorld(v);const n=new THREE.Vector3(0,0,1).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion()));const warm=cur.time==='evening'?'#ffb46b':cur.time==='morning'?'#ffe2a8':'#fff2d2';
      const p=new THREE.Mesh(new THREE.PlaneGeometry(3.8,4.6),new THREE.MeshBasicMaterial({map:glowTex2,color:warm,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:cur.time==='noon'?0.28:0.4}));p.rotation.x=-Math.PI/2;p.rotation.z=Math.atan2(n.x,n.z);p.position.set(v.x+n.x*4.2,0.05,v.z+n.z*4.2);p.scale.set(1.3,1.6,1);world.add(p);eGlows.push(p)})}
  /* 3: light bounces with the colour of the ground */
  {const gc=interior?null:(GROUNDC[cur.loc.ground||'grass']||GROUNDC.grass);if(gc)hemi.groundColor.copy(new THREE.Color(PRE[cur.time].hg).lerp(new THREE.Color(gc),0.55));if(night)hemi.color.lerp(new THREE.Color('#7f95d6'),0.35)}
  /* shiny floors and glass, puddles in the rain */
  const env=getEnv();if(env){glassMat.envMap=env;glassMat.envMapIntensity=0.6;glassMat.needsUpdate=true;if(interior)world.traverse(m=>{if(m.isMesh&&m.material&&m.material.map&&m.geometry&&m.geometry.type==='PlaneGeometry'&&m.rotation.x<-1.5&&m.geometry.parameters.width>8&&['marble','tiles'].includes(cur.loc.floor)){m.material.envMap=env;m.material.envMapIntensity=cur.loc.floor==='marble'?0.55:0.3;m.material.roughness=cur.loc.floor==='marble'?0.22:0.4;m.material.needsUpdate=true}})}
  if(puddles&&env)puddles.traverse(m=>{if(m.isMesh&&m.material){m.material=m.material.clone();m.material.envMap=env;m.material.envMapIntensity=0.9;m.material.roughness=0.06;m.material.needsUpdate=true}})}
{const _bl=buildLocation;buildLocation=function(loc,extra){const r=_bl(loc,extra);try{afterBuild(loc)}catch(e){console.error(e)}return r}}
/* shadows stay sharp: the sun's shadow box follows what the camera sees */
const _shc=new THREE.Vector3(),_shf=new THREE.Vector3();function shadowFollow(){if(!sun.castShadow)return;C.getWorldDirection(_shf);_shc.copy(C.position).addScaledVector(_shf,Math.max(8,Math.min(30,-C.position.y/Math.min(-0.05,_shf.y))));_shc.y=0;const d=sun.position.clone().sub(sun.target.position).normalize();sun.target.position.copy(_shc);sun.position.copy(_shc).addScaledVector(d,130);sun.target.updateMatrixWorld()}
/* auto speed: lighter graphics while editing on slow phones (never while recording) */
let perfT=0,perfN=0,perfLvl=2,prLocked=false,perfLast=performance.now();function perfTick(){const now=performance.now(),raw=now-perfLast;perfLast=now;if(prLocked)return;perfT+=raw;perfN++;if(perfT<2500)return;const fps=perfN*1000/perfT;perfT=0;perfN=0;
  let lv=perfLvl;if(fps<32&&lv>0)lv--;else if(fps>55&&lv<2)lv++;if(lv===perfLvl)return;perfLvl=lv;R.setPixelRatio([1,1.5,Math.min(window.devicePixelRatio||1,2.5)][lv]);sun.shadow.mapSize.set(lv===0?512:lv===1?1024:2048,lv===0?512:lv===1?1024:2048);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}size()}
/* movie camera grain (also in the video) */
const grainTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),d=x.createImageData(128,128);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255|0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(5,9);return t})();
const grainM=new THREE.MeshBasicMaterial({map:grainTex,transparent:true,opacity:0,depthTest:false,depthWrite:false,toneMapped:false});let movieLook=true,grainQ=null;
function buildLocation(loc,extra){
  if(world){S.remove(world)}world=new THREE.Group();S.add(world);walls=[];anims=[];sources=[];crowdRigs=[];drivers=[];
  const interior=loc.setting==='interior';curWallColor=loc.wallColor||'#e8dcc4';curWallStyle=loc.wallStyle||'paint';RM=ROOMS[loc.size]||ROOMS.medium;const W2=RM.hw*2,DZ=RM.fz-RM.bz,MZ=(RM.fz+RM.bz)/2;
  if(interior){
    const t=floorTex(loc.floor);t.repeat.set(W2/4,DZ/4);
    const fl=new THREE.Mesh(new THREE.PlaneGeometry(W2,DZ),new THREE.MeshStandardMaterial({map:t,roughness:.6}));fl.rotation.x=-Math.PI/2;fl.position.z=MZ;fl.receiveShadow=true;world.add(fl);
    const out=new THREE.Mesh(new THREE.PlaneGeometry(200,200),mat('#3a3a40'));out.rotation.x=-Math.PI/2;out.position.y=-0.05;out.receiveShadow=true;world.add(out);
    let wseed=(loc.name||'room').length*131+7;
    const mk=(w,h,d,x,z,test)=>{const wm=new THREE.MeshStandardMaterial({color:'#d6cfc4',map:wallTex(loc.wallColor||'#e8dcc4',Math.max(w,d),wseed++),roughness:.9});const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),wm);m.position.set(x,6,z);m.receiveShadow=true;m.castShadow=true;m.userData.isWall=true;world.add(m);walls.push({m,test});
      const sk=new THREE.Mesh(new THREE.BoxGeometry(w+0.02,0.5,d+0.12),mat(shade(loc.wallColor,.7)));sk.position.set(x,0.25,z);world.add(sk);walls.push({m:sk,test})};
    mk(W2+0.8,12,0.4,0,RM.bz-0.2,p=>p.z<RM.bz);mk(0.4,12,DZ+0.4,-RM.hw-0.2,MZ,p=>p.x<-RM.hw);mk(0.4,12,DZ+0.4,RM.hw+0.2,MZ,p=>p.x>RM.hw);
  }else{
    const gr=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.MeshStandardMaterial({map:groundTex(GROUNDC[loc.ground]?loc.ground:'grass'),roughness:1}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;world.add(gr);
  }
  loc.objects.forEach(o=>{const g=placeObj(o,interior);g.userData.o=o;g.userData.arr=loc.objects;world.add(g)});(extra||[]).forEach(o=>{const g=placeObj(o,interior);g.userData.o=o;g.userData.arr=extra;world.add(g)});
}

/* ---------- characters in the scene ---------- */
function nameSprite(name){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle='rgba(13,10,44,.8)';x.fillRect(0,0,256,64);x.fillStyle='#ffcf33';x.font='800 34px Nunito, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(name.slice(0,16),128,34);
  const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false}));s.scale.set(4,1,1);return s}
function sFloorY(x,z){if(!cur||!cur.loc)return 0;let y=0;[...(cur.loc.objects||[]),...(cur.extraObjects||[])].forEach(o=>{if(o.type!=='balcony'&&o.type!=='stairs')return;const a=(o.rot||0)*Math.PI/180,dx=x-o.x,dz=z-o.z,lx=dx*Math.cos(a)-dz*Math.sin(a),lz=dx*Math.sin(a)+dz*Math.cos(a);
  if(o.type==='balcony'&&Math.abs(lx)<5&&Math.abs(lz)<2.5)y=Math.max(y,6);if(o.type==='stairs'&&Math.abs(lx)<1.5&&Math.abs(lz)<4.2)y=Math.max(y,Math.min(6,Math.max(0,6*(4-lz)/8)))});return y}
const FREEFLAT=['extra','rug','crowd','road','footpath','field','puddle','railway_track','platform','hills','ceiling_fan','computer','train_coach','pandal','balcony','stairs','steel_vessels','inner_wall','doorway_wall','bus','tree','palm_tree','building','house','temple'];
/* move furniture apart when the AI puts two things in the same spot */
function solidBox(g){const b=new THREE.Box3(),t=new THREE.Box3();g.updateMatrixWorld(true);g.traverse(m=>{if(m.isMesh&&m.material!==blobMat&&m.geometry){if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();t.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);b.union(t)}});return b}
/* fix the usual AI layout mistakes: seats facing the wrong way, tall things hiding the actors, no path from the door */
const SEATTYPES=['sofa','chair','plastic_chair','bench'],TABLES=['table','dining_table','desk'];
const faceRot=(o,x,z)=>Math.round(Math.atan2(x-o.x,z-o.z)*180/Math.PI/15)*15;
function fixLayout(loc){const interior=loc.setting==='interior',rm=ROOMS[loc.size]||ROOMS.medium,O=loc.objects.filter(o=>!(interior&&o.wall));let n=0;
  const tv=O.find(o=>o.type==='tv'),seats=O.filter(o=>SEATTYPES.includes(o.type));
  seats.forEach(o=>{let tg=null;if(tv)tg=tv;else{const t=O.filter(q=>TABLES.includes(q.type)).sort((a,b)=>Math.hypot(a.x-o.x,a.z-o.z)-Math.hypot(b.x-o.x,b.z-o.z))[0];if(t&&Math.hypot(t.x-o.x,t.z-o.z)<5.5&&o.type!=='sofa')tg=t}
    let r=o.rot||0;if(tg)r=faceRot(o,tg.x,tg.z);else{const a=r*Math.PI/180;if(interior&&Math.cos(a)<-0.5&&o.z<rm.bz+4)r=r+180}
    if(r!==(o.rot||0)){o.rot=((r%360)+360)%360;n++}});
  if(tv&&seats.length){const cx=seats.reduce((a,q)=>a+q.x,0)/seats.length,cz=seats.reduce((a,q)=>a+q.z,0)/seats.length;const r=faceRot(tv,cx,cz);if(r!==(tv.rot||0)){tv.rot=((r%360)+360)%360;n++}}
  /* tall things between the camera and the actors go to the side */
  const na=anims.length,ns=sources.length,keep=RM;RM=rm;
  O.forEach(o=>{if(FREEFLAT.includes(o.type)||o.type==='crowd')return;const b=solidBox(placeObj(o,interior));const hgt=b.max.y-b.min.y,hx=(b.max.x-b.min.x)/2;
    const front=interior?rm.fz-5:3;if(hgt>4.5&&o.z>front&&Math.abs(o.x)<8){const sg=o.x<0?-1:1;o.x=interior?sg*(rm.hw-hx-0.4):sg*14;n++}});
  /* keep a walkway from the door to the middle of the room */
  if(interior){const d=O.find(o=>o.type==='door'||o.type==='doorway_wall')||loc.objects.find(o=>o.type==='door');let a=null;
    if(d){if(d.wall==='left')a={x:-rm.hw+1,z:d.z};else if(d.wall==='right')a={x:rm.hw-1,z:d.z};else if(d.wall)a={x:d.x,z:rm.bz+1};else a={x:d.x,z:d.z+1}}
    if(a){const B={x:0,z:(rm.fz+rm.bz)/2+1},L=Math.hypot(B.x-a.x,B.z-a.z),ux=(B.x-a.x)/L,uz=(B.z-a.z)/L;
      O.forEach(o=>{if(FREEFLAT.includes(o.type)||WALLITEMS.includes(o.type)||o.type==='rug')return;const b=solidBox(placeObj(o,interior));if(b.max.y-b.min.y<0.8)return;const cx=(b.min.x+b.max.x)/2,cz=(b.min.z+b.max.z)/2,hw=Math.max(b.max.x-b.min.x,b.max.z-b.min.z)/2;
        const t=Math.max(0,Math.min(L,(cx-a.x)*ux+(cz-a.z)*uz)),px=a.x+ux*t,pz=a.z+uz*t,dd=Math.hypot(cx-px,cz-pz);if(dd<hw+1.2&&t>0.5&&t<L-1){let nx=-uz,nz=ux;if((cx-px)*nx+(cz-pz)*nz<0){nx=-nx;nz=-nz}const m=hw+1.3-dd;o.x+=nx*m;o.z+=nz*m;n++}})}}
  anims.length=na;sources.length=ns;RM=keep;return n}
function unOverlap(loc){const interior=loc.setting==='interior',rm=ROOMS[loc.size]||ROOMS.medium,keep=RM,na=anims.length,ns=sources.length;RM=rm;
  const items=loc.objects.filter(o=>!(interior&&o.wall)&&!FREEFLAT.includes(o.type)&&!WALLITEMS.includes(o.type)).map(o=>{const b=solidBox(placeObj(o,interior));return{o,hx:(b.max.x-b.min.x)/2,hz:(b.max.z-b.min.z)/2,cx:(b.max.x+b.min.x)/2-o.x,cz:(b.max.z+b.min.z)/2-o.z}}).filter(q=>isFinite(q.hx)&&q.hx<15&&q.hz<15).sort((p,q)=>q.hx*q.hz-p.hx*p.hz);
  const placed=[];let moved=0;const hit=(q,x,z)=>placed.some(p=>Math.abs((x+q.cx)-(p.o.x+p.cx))<q.hx+p.hx+0.3&&Math.abs((z+q.cz)-(p.o.z+p.cz))<q.hz+p.hz+0.3);
  const inside=(q,x,z)=>!interior||(x+q.cx-q.hx>-rm.hw+0.2&&x+q.cx+q.hx<rm.hw-0.2&&z+q.cz-q.hz>rm.bz+0.2&&z+q.cz+q.hz<rm.fz);
  items.forEach(q=>{if(hit(q,q.o.x,q.o.z)){let best=null;for(let r=0.6;r<=14&&!best;r+=0.6){const n=Math.max(8,Math.round(r*6));for(let k=0;k<n;k++){const a=k/n*Math.PI*2,x=q.o.x+Math.cos(a)*r,z=q.o.z+Math.sin(a)*r;if(!hit(q,x,z)&&inside(q,x,z)){best={x,z};break}}}
      if(best){q.o.x=Math.round(best.x*10)/10;q.o.z=Math.round(best.z*10)/10;moved++}}placed.push(q)});
  anims.length=na;sources.length=ns;RM=keep;return moved}
/* ready-made places: start in one tap */
const QW=(type,wall,p,label)=>({type,wall,x:wall==='back'?p:0,z:wall==='back'?0:p,rot:0,label:label||''}),QF=(type,x,z,rot,extra)=>({type,x,z,rot:rot||0,...(extra||{})});
const QUICK={
 classroom:{t:'Classroom',time:'morning',loc:{name:'College classroom',setting:'interior',size:'medium',floor:'cement',wallColor:'#dbe7d3',objects:[QW('blackboard','back',0,'Maths'),QW('tube_light','back',-9),QW('tube_light','back',9),QW('poster','back',-11,'Study hard'),QW('clock','left',-7),QW('window','left',0),QW('window','right',-4),QW('door','right',3),QW('switchboard','right',-1),
   QF('desk',8,-8.5),QF('ceiling_fan',-5,-3),QF('ceiling_fan',5,-3),QF('school_bench',-6,-4),QF('school_bench',0,-4),QF('school_bench',6,-4),QF('school_bench',-6,1),QF('school_bench',0,1),QF('school_bench',6,1),QF('dustbin',12,-10),QF('extra',-6,-3.3,180,{activity:'write',sit:true}),QF('extra',6,-3.3,180,{activity:'write',sit:true}),QF('extra',0,1.7,180,{activity:'write',sit:true}),QF('extra',-6,1.7,180,{activity:'sleep',sit:true})]}},
 bathroom:{t:'Bathroom',time:'noon',loc:{name:'Bathroom',setting:'interior',size:'small',floor:'tiles',wallColor:'#cfe3ea',objects:[QF('toilet',-5,-5.6),QF('sink',3,-6.7),QW('mirror','back',3),QF('bucket',-1.5,-4),QW('tube_light','back',-5),QW('door','right',1),QW('window','left',-4),QW('switchboard','right',-2)]}},
 kitchen:{t:'Kitchen',time:'morning',loc:{name:'Kitchen',setting:'interior',size:'small',floor:'tiles',wallColor:'#f3e3c3',objects:[QF('kitchen_counter',-3,-6.6),QF('fridge',6.5,-6.4),QF('gas_cylinder',-7.6,-6.2),QF('steel_vessels',1.5,-6.3),QF('matka',8.4,-2),QF('plastic_chair',3,1,-30),QW('calendar','left',-2),QW('pooja_shelf','back',4),QW('tube_light','back',0),QW('door','right',1),QW('switchboard','right',-2)]}},
 office:{t:'Office',time:'noon',loc:{name:'Office',setting:'interior',size:'medium',floor:'tiles',wallColor:'#e6e9ee',objects:[QF('office_cubicle',-7,-7),QF('office_cubicle',0,-7),QF('office_cubicle',7,-7),QF('desk',7,1),QF('plastic_chair',7,3.2,180),QF('water_cooler',-11.5,2),QF('plant_pot',12,-10),QF('extra',-7,-5.2,180,{activity:'type',sit:true}),QF('extra',0,-5.2,180,{activity:'type',sit:true}),QF('extra',-10.5,3.5,90,{activity:'phone'}),QW('clock','back',11),QW('tube_light','back',-6),QW('tube_light','back',6),QW('door','right',4),QW('window','left',-4),QW('calendar','left',2),QW('switchboard','right',1)]}},
 hall:{t:'House hall',time:'evening',loc:{name:'House hall',setting:'interior',size:'medium',floor:'marble',wallColor:'#efe0c8',objects:[QF('sofa',-8,-4,90),QF('tv',10,-4,-90),QF('table',-3,-4),QF('rug',-2,-4),QF('plastic_chair',4,2,-45),QF('plant_pot',12,-10),QF('ceiling_fan',0,-3),QW('photo_frame','back',-4),QW('clock','back',4),QW('calendar','back',9),QW('pooja_shelf','back',-10),QW('tube_light','back',0),QW('door','right',4),QW('window','left',-6),QW('switchboard','left',2)]}},
 temple:{t:'Temple',time:'morning',loc:{name:'Temple',setting:'exterior',ground:'stone',objects:[QF('temple',0,-16),QF('palm_tree',-14,-12),QF('palm_tree',15,-14),QF('shop',-11,-4,30,{label:'Pooja Items'}),QF('bench',9,-2,-20),QF('lamp_post',7,-8),QF('signboard',-6,-9,0,{label:'Temple'}),QF('crowd',2,-7,0,{count:5,walking:true}),QF('flag_pole',12,-10),QF('extra',-2,-10.5,180,{activity:'pray'}),QF('extra',2.5,-10.5,180,{activity:'pray'}),QF('hills',0,-110)]}},
 hospital:{t:'Hospital room',time:'noon',loc:{name:'Hospital room',setting:'interior',size:'medium',floor:'tiles',wallColor:'#dfeff0',objects:[QF('hospital_bed',-6,-7.5),QF('hospital_bed',6,-7.5),QF('extra',-6,-7.5,0,{activity:'lie',sit:true}),QF('extra',-3.6,-6,-90,{activity:'sleep',sit:true}),QF('drip_stand',-2.6,-8),QF('drip_stand',9.4,-8),QF('plastic_chair',-3,-3,0),QF('water_cooler',-12,2),QW('tube_light','back',-6),QW('tube_light','back',6),QW('clock','back',0),QW('poster','left',-4,'Get well soon'),QW('window','left',2),QW('door','right',3),QW('switchboard','right',0)]}},
 busstop:{t:'Bus stop',time:'noon',loc:{name:'Bus stop',setting:'exterior',ground:'cement',objects:[QF('road',0,-6),QF('footpath',0,0),QF('bus_stop',0,-1.5),QF('bus',22,-4,180,{moving:true}),QF('auto_rickshaw',-14,-8,0),QF('signboard',8,-1,0,{label:'Bus Stop'}),QF('tree',-12,-2),QF('lamp_post',12,0),QF('dustbin',5,0.5),QF('extra',-10,1.4,25,{activity:'phone'}),QF('extra',2.6,-0.4,-15,{activity:'wait'}),QF('extra',6.8,1.6,-30,{activity:'read'}),QF('building',14,-24),QF('building',-16,-26),QF('hills',0,-110)]}},
 village:{t:'Village house',time:'evening',loc:{name:'Village house',setting:'exterior',ground:'dirt',objects:[QF('house',0,-14),QF('well',-10,-4),QF('haystack',13,-8),QF('cow',10,-2,-30),QF('tree',-16,-12),QF('palm_tree',17,-16),QF('charpai',4,-3,15),QF('clothes_line',-6,-9),QF('cart',-15,2,40),QF('fence',8,-12),QF('extra',-4,-6,30,{activity:'sweep'}),QF('hills',0,-110)]}},
 police:{t:'Police station',time:'noon',loc:{name:'Police station',setting:'interior',size:'medium',floor:'cement',wallColor:'#e3e0c8',objects:[QF('jail_bars',-7,-9),QF('desk',6,-6),QF('chair',6,-8.2,0),QF('plastic_chair',6,-3.5,180),QF('cupboard',11.5,-10),QF('ceiling_fan',4,-4),QF('extra',6,-8.2,0,{activity:'write',sit:true}),QW('poster','back',4,'Police Station'),QW('calendar','back',9),QW('clock','right',-4),QW('tube_light','back',0),QW('door','right',3),QW('window','left',2),QW('switchboard','right',0)]}},
 canteen:{t:'College canteen',time:'noon',loc:{name:'College canteen',setting:'interior',size:'large',floor:'mosaic',wallColor:'#f1e2b8',objects:[QF('counter',-10,-12.5),QF('steel_vessels',-12,-13.6),QF('water_cooler',17,-13),QF('dining_table',-6,-4),QF('dining_table',6,-4),QF('dining_table',0,5),QF('plastic_chair',-8.5,-4,90),QF('plastic_chair',-3.5,-4,-90),QF('plastic_chair',3.5,-4,90),QF('plastic_chair',8.5,-4,-90),QF('plastic_chair',-2.5,5,90),QF('plastic_chair',2.5,5,-90),QF('ceiling_fan',-6,-4),QF('ceiling_fan',6,-4),QF('dustbin',16,6),QF('extra',-10,-10.5,0,{activity:'sell'}),QF('extra',-8.5,-4,90,{activity:'eat',sit:true}),QF('extra',8.5,-4,-90,{activity:'eat',sit:true}),QW('poster','back',4,'Today Special: Biryani'),QW('poster','back',12,'Tea 10/- Samosa 15/-'),QW('tube_light','back',-8),QW('tube_light','back',8),QW('clock','left',-6),QW('window','left',2),QW('door','right',4),QW('switchboard','right',-2)]}},
 hostel:{t:'Hostel room',time:'night',loc:{name:'Hostel room',setting:'interior',size:'medium',floor:'red_oxide',wallColor:'#d9e3ea',wallStyle:'old',objects:[QF('bed',-9,-7,0),QF('bed',9,-7,0),QF('cupboard',-12.5,2,90),QF('table',2,-9.5),QF('chair',2,-7.5,180),QF('bucket',12,4),QF('clothes_line',0,2),QF('ceiling_fan',0,-3),QF('extra',-9,-7,0,{activity:'phone',sit:true}),QW('poster','back',-3,'Exams in 2 days!'),QW('calendar','back',5),QW('tube_light','back',0),QW('window','left',-3),QW('door','right',3),QW('switchboard','right',0)]}},
 railway:{t:'Railway station',time:'morning',loc:{name:'Railway station',setting:'exterior',ground:'cement',objects:[QF('platform',0,-4),QF('railway_track',0,-12),QF('train_coach',4,-12),QF('bench',-8,-2.5),QF('bench',8,-2.5),QF('market_stall',-16,-3,0,{label:'Tea Coffee'}),QF('signboard',0,-6.4,0,{label:'Vijayawada Jn'}),QF('lamp_post',-4,-5.5),QF('lamp_post',14,-5.5),QF('electric_pole',-22,-16),QF('crowd',6,-3,0,{count:6,walking:true}),QF('extra',-16,-1.4,180,{activity:'sell'}),QF('extra',-8,-2.5,0,{activity:'wait',sit:true}),QF('extra',10,-2,-40,{activity:'phone'}),QF('building',0,-34),QF('hills',0,-110)]}},
 cinema:{t:'Cinema hall',time:'night',loc:{name:'Cinema hall',setting:'interior',size:'large',floor:'carpet',wallColor:'#3b2a45',objects:[QW('cinema_screen','back',0),QF('cinema_seats',0,-4,180),QF('cinema_seats',0,0,180),QF('cinema_seats',0,4,180),QF('extra',-3,-4,180,{activity:'eat',sit:true}),QF('extra',4,0,180,{activity:'phone',sit:true}),QF('extra',-5,4,180,{activity:'sleep',sit:true}),QW('door','right',6),QW('tube_light','left',4)]}},
 pandal:{t:'Wedding pandal',time:'evening',loc:{name:'Wedding pandal',setting:'exterior',ground:'dirt',objects:[QF('pandal',0,-8),QF('wedding_stage',0,-12),QF('plastic_chair',-6,-2,180),QF('plastic_chair',-3,-2,180),QF('plastic_chair',3,-2,180),QF('plastic_chair',6,-2,180),QF('plastic_chair',-6,1,180),QF('plastic_chair',6,1,180),QF('dj_setup',14,-6,-60),QF('crowd',-14,-6,0,{count:6}),QF('lamp_post',-12,2),QF('lamp_post',12,2),QF('gate',0,8,0,{label:'Welcome'}),QF('extra',-3,-2,180,{activity:'eat',sit:true}),QF('extra',3,1,180,{activity:'phone',sit:true}),QF('palm_tree',-20,-16),QF('house',22,-22),QF('hills',0,-110)]}},
 autostand:{t:'Auto stand',time:'noon',loc:{name:'Auto stand',setting:'exterior',ground:'dirt',objects:[QF('road',0,-6),QF('footpath',0,-11),QF('auto_rickshaw',-8,-3,0),QF('auto_rickshaw',-2,-3,0),QF('auto_rickshaw',4,-3,0),QF('signboard',11,-1,0,{label:'Auto Stand'}),QF('market_stall',-14,-14,0,{label:'Chai'}),QF('tree',16,-13),QF('electric_pole',-4,-10.5),QF('lamp_post',8,-10.5),QF('building',12,-24),QF('building',-16,-26),QF('extra',-8,-1,0,{activity:'wait'}),QF('extra',-1,-0.5,20,{activity:'phone'}),QF('extra',-14,-12.3,0,{activity:'sell'}),QF('hills',0,-110)]}},
 irani:{t:'Irani cafe',time:'morning',loc:{name:'Irani cafe',setting:'interior',size:'medium',floor:'checker',wallColor:'#e9d7b0',wallStyle:'half_tiles',objects:[QF('counter',8,-10),QF('steel_vessels',10,-11),QF('table',-7,-5),QF('table',0,-2),QF('table',-7,3),QF('chair',-9.3,-5,90),QF('chair',-4.7,-5,-90),QF('chair',-2.3,-2,90),QF('chair',2.3,-2,-90),QF('chair',-9.3,3,90),QF('ceiling_fan',-3,-3),QF('extra',8,-8.5,180,{activity:'sell'}),QF('extra',-9.3,-5,90,{activity:'eat',sit:true}),QF('extra',2.3,-2,-90,{activity:'read',sit:true}),QW('poster','back',-6,'Irani Chai & Osmania Biscuit'),QW('clock','back',2),QW('photo_frame','left',-4),QW('tube_light','back',-1),QW('window','left',3),QW('door','right',3)]}},
 street:{t:'Street',time:'evening',loc:{name:'Street with tea stall',setting:'exterior',ground:'dirt',objects:[QF('road',0,-6),QF('footpath',0,-11),QF('shop',-10,-15,0,{label:'Tea Stall'}),QF('building',13,-24),QF('house',-24,-24),QF('tree',21,-13),QF('lamp_post',6,-10.5),QF('electric_pole',-5,-10.5),QF('bus_stop',16,-11),QF('signboard',-17,-11,0,{label:'Hyderabad'}),QF('dustbin',2,-10.5),QF('scooter',5,3.5),QF('extra',-10,-12.3,0,{activity:'sell'}),QF('extra',-7,-11,-60,{activity:'eat'}),QF('extra',-13,-11,60,{activity:'eat'}),QF('auto_rickshaw',-9,-8,0),QF('crowd',0,-17,0,{count:5,walking:true}),QF('hills',0,-110)]}}};
function quickPlace(k){const q=QUICK[k];if(!q)return;const lib=window.studioChars||[];const chars=lib.slice(0,2).map((c,i)=>({name:c.name,action:'',x:i?2.5:-2.5,z:q.loc.setting==='interior'?2:2,facing:i?-35:35}));
  const loc=cleanLoc(JSON.parse(JSON.stringify(q.loc)));fixLayout(loc);unOverlap(loc);const sc=cleanScene({title:q.t,summary:'Ready-made '+q.t.toLowerCase(),time:q.time,weather:'clear',mood:'funny',characters:chars,shots:[{name:'Wide',type:'wide',target:'center'},{name:'Two-shot',type:'medium',target:'center'}]});
  show({...sc,id:null,text:'',locationId:slugS(loc.name)+'-'+Date.now().toString(36),loc,isNewLoc:true});$('sceneMsg').textContent='Ready-made '+q.t+' loaded. Move things with Edit layout, then Save the scene. Paste a scene above to build your own instead.';$('sceneSave').textContent='Not saved yet'}
const VEHT=['car','bus','auto_rickshaw','ambulance','bike','tractor','scooter','cart'];
/* wheels roll exactly as far as the vehicle moves (no skidding), with a spoke so the turning shows */
function setupWheels(g){const W=[];g.children.forEach(m=>{if(!m.isMesh||!m.geometry||m.geometry.type!=='CylinderGeometry')return;const p=m.geometry.parameters;if(Math.abs(m.rotation.x-Math.PI/2)>0.01)return;if(Math.abs(m.position.y-p.radiusTop)>0.2||p.radiusTop<0.5)return;
    const sp=new THREE.Mesh(new THREE.BoxGeometry(p.radiusTop*1.5,0.04,0.2),new THREE.MeshStandardMaterial({color:'#b0b6bf',roughness:.6}));sp.position.y=p.height/2+0.02;m.add(sp);const sp2=sp.clone();sp2.position.y=-p.height/2-0.02;m.add(sp2);W.push({m,r:p.radiusTop})});
  if(!W.length)return;const last=new THREE.Vector3(),now=new THREE.Vector3();let init=false;
  anims.push(()=>{g.getWorldPosition(now);if(!init){last.copy(now);init=true;return}const a=g.rotation.y,fx=Math.cos(a),fz=-Math.sin(a),dist=(now.x-last.x)*fx+(now.z-last.z)*fz;last.copy(now);if(Math.abs(dist)>8)return;W.forEach(w=>w.m.rotation.y-=dist/w.r)})}
let drivers=[];
const VSPEC={bus:{v:7.5,len:16,acc:2.6,brk:3.5},car:{v:10,len:8.5,acc:3.5,brk:5},ambulance:{v:12,len:9,acc:4,brk:5},auto_rickshaw:{v:7,len:5,acc:3,brk:4.5},bike:{v:9,len:4,acc:4,brk:5},scooter:{v:8,len:3.6,acc:3.5,brk:5},tractor:{v:4,len:6,acc:1.5,brk:3}};
function setupDriver(g,o){const S=VSPEC[o.type]||VSPEC.car,start=g.position.clone(),va=g.rotation.y,vf=new THREE.Vector3(Math.cos(va),0,-Math.sin(va));
  const roads=[...(cur&&cur.loc&&cur.loc.objects||[]),...(cur&&cur.extraObjects||[])].filter(q=>q.type==='road');let best=null;
  roads.forEach(q=>{const ra=(q.rot||0)*Math.PI/180,u=new THREE.Vector3(Math.cos(ra),0,-Math.sin(ra)),c=new THREE.Vector3(q.x,0,q.z),off=start.clone().sub(c),lat=Math.abs(off.x*u.z-off.z*u.x);if(lat<10&&(!best||lat<best.lat))best={u,c,lat}});
  let dirv,origin,dMin,dMax;if(best){dirv=best.u.clone();if(dirv.dot(vf)<0)dirv.negate();const left=new THREE.Vector3(dirv.z,0,-dirv.x);origin=best.c.clone().add(left.multiplyScalar(2));dMin=-60;dMax=60}
  else{dirv=vf.clone();origin=start.clone();dMin=-40;dMax=40}
  let d=start.clone().sub(origin).dot(dirv);d=Math.max(dMin,Math.min(dMax,d));g.rotation.y=Math.atan2(-dirv.z,dirv.x);
  const stops=o.type==='bus'?[...(cur&&cur.loc&&cur.loc.objects||[]),...(cur&&cur.extraObjects||[])].filter(q=>q.type==='bus_stop').map(q=>{const off=new THREE.Vector3(q.x,0,q.z).sub(origin);return{d:off.dot(dirv),lat:Math.abs(off.x*dirv.z-off.z*dirv.x)}}).filter(q=>q.lat<12):[];
  const D={g,dirv,origin,get d(){return d},len:S.len,type:o.type,v:0};drivers.push(D);let v=S.v*0.6,aS=0,dwell=0,served=null,mode='auto';const tmp=new THREE.Vector3();
  /* Step 3 can tell the bus what to do: arrive and stop, wait, leave, go past, or be gone */
  const st0=stops[0];D.stopPos=()=>st0?origin.clone().add(dirv.clone().multiplyScalar(st0.d-0.4)):null;
  D.cmd=(m,instant)=>{aS=0;if(m==='auto'){mode='auto';g.visible=true;return}if(m==='gone'||(instant&&(m==='leave'||m==='pass'))){mode='gone';g.visible=false;return}
    if(!st0){if(m==='arrive'||m==='pass'){d=-30;v=S.v;mode='pass'}else if(m==='leave'){mode='pass'}else mode='auto';return}
    if(m==='hold'||(instant&&m==='arrive')){d=st0.d-0.4;v=0;mode='hold';served=st0;g.visible=true}
    else if(m==='arrive'){d=st0.d-32;v=S.v;served=null;mode='arrive';g.visible=true}
    else if(m==='leave'){if(mode==='gone')return;served=st0;dwell=0;mode='leave';g.visible=true}
    else if(m==='pass'){d=st0.d-40;v=S.v;mode='pass';g.visible=true}
    g.position.set(origin.x+dirv.x*d,start.y,origin.z+dirv.z*d)};
  /* braking = exactly the deceleration needed to stop at the gap (v*v/2gap), starting early and gently */
  anims.push(dt=>{dt=Math.min(dt,0.05);let need=0;const brakeFor=gap=>{gap=Math.max(gap,0.02);const n=v*v/(2*gap);if(n>S.brk*0.45)need=Math.max(need,n)};
    if(mode==='gone'){g.visible=false;D.v=0;return}if(mode==='hold')need=99;
    if(dwell>0){dwell-=dt;need=99}
    else if(mode==='auto'||mode==='arrive'){for(const st of stops){const gap=st.d-d;if(st!==served&&gap>-1&&gap<60){if(gap<0.4&&v<1.2){if(mode==='arrive'){mode='hold'}else dwell=4.5;served=st;v=0;aS=0;need=99}else brakeFor(gap)}}
      if(served&&d-served.d>30)served=null}
    /* people and other vehicles in our lane: slow down and stop behind them */
    const pos=g.position;const obs=[...charRigs.filter(r=>r.g.visible&&world.children.includes(r.g)).map(r=>r.g.position),...(SV.actors?SV.actors():[])];
    obs.forEach(p=>{tmp.set(p.x-pos.x,0,p.z-pos.z);const ah=tmp.dot(dirv),lat=Math.abs(tmp.x*dirv.z-tmp.z*dirv.x);if(ah>0&&ah<35&&lat<3.2){const gap=ah-S.len/2-2.2;if(gap<0.3)need=99;else brakeFor(gap)}});
    drivers.forEach(o2=>{if(o2===D||o2.dirv.dot(dirv)<0.9)return;tmp.copy(o2.g.position).sub(pos);const ah=tmp.dot(dirv),lat=Math.abs(tmp.x*dirv.z-tmp.z*dirv.x);if(ah>0&&ah<40&&lat<3){const gap=ah-(S.len+o2.len)/2-2.5+o2.v*0.8;if(gap<0.3&&o2.v<0.5)need=99;else brakeFor(gap)}});
    const want=need>=99?-S.brk*1.5:need>0?-Math.min(need,S.brk*1.6):Math.min(S.acc,(S.v-v)/0.8);aS+=(want-aS)*Math.min(1,dt*(want<aS?7:2.5));v=Math.max(0,v+aS*dt);if(v===0&&aS<0)aS=0;D.v=v;
    d+=v*dt;if(d>dMax){if(mode==='leave'||mode==='pass'){mode='gone';g.visible=false;return}d=dMin;g.visible=false}else g.visible=true;
    g.position.set(origin.x+dirv.x*d,start.y,origin.z+dirv.z*d);
    g.rotation.z=Math.max(-0.03,Math.min(0.03,aS*0.006))+(v<0.2&&(o.type==='bus'||o.type==='auto_rickshaw')?Math.sin(performance.now()/38)*0.0025:0)})}
function placeChars(list){charRigs.forEach(r=>world.remove(r.g));charRigs=[];
  const lib=window.studioChars||[];
  list.forEach(ch=>{const n=ch.name.toLowerCase();const hit=lib.find(c=>c.name.toLowerCase()===n)||lib.find(c=>n&&(c.name.toLowerCase().includes(n)||n.includes(c.name.toLowerCase())));
    const look=hit?hit.look:{...DEF,topColor:'#9e9e9e',bottomColor:'#616161',skin:'#bdbdbd',hair:'short',hairColor:'#757575'};
    const rig=buildChar(look);rig.g.userData.ch=ch;rig.g.position.set(ch.x,sFloorY(ch.x,ch.z),ch.z);rig.g.rotation.y=ch.facing*Math.PI/180;
    const sp=nameSprite(ch.name+(hit?'':' ?'));sp.position.set(0,7.6,0);rig.g.add(sp);world.add(rig.g);charRigs.push(rig)})}

/* ---------- atmosphere ---------- */
const PRE={
 morning:{sky:'#9fcdf2',sun:'#fff0d6',si:.95,pos:[-40,45,30],hs:'#dce9f7',hg:'#8a7a60',hi:.7,ex:0.98},
 noon:{sky:'#62aee8',sun:'#fff6e6',si:1.1,pos:[15,70,20],hs:'#eaf1fb',hg:'#7d7a6a',hi:.75,ex:0.98},
 evening:{sky:'#f4a46a',sun:'#ff9a4d',si:.95,pos:[60,16,12],hs:'#ffd0a8',hg:'#5a4030',hi:.55,ex:1.0},
 night:{sky:'#0b1230',sun:'#9db4ff',si:.22,pos:[-25,50,10],hs:'#4058a0',hg:'#101020',hi:.3,ex:1.0}};
const mixC=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),t);
function MZc(){return(RM.fz+RM.bz)/2-2}
function makeRain(){if(rain)return;const n=2500,pos=new Float32Array(n*6);for(let i=0;i<n;i++){const x=Math.random()*90-45,y=Math.random()*45,z=Math.random()*70-50;pos.set([x,y,z,x+0.15,y+1.2,z],i*6)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));rain=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#cfe3ff',transparent:true,opacity:.55}));S.add(rain)}
function applyAtmos(){_applyAtmos();try{afterAtmos()}catch(e){console.error(e)}try{if(cur&&world)extra3d()}catch(e){console.error(e)}}
function _applyAtmos(){if(!cur)return;lightsSaved=null;fansOn=true;const p=PRE[cur.time],w=cur.weather,m=cur.mood,interior=cur.loc.setting==='interior';
  let sky=new THREE.Color(p.sky),si=p.si,hi=p.hi,ex=p.ex,hs=new THREE.Color(p.hs);
  if(w==='cloudy'){sky=mixC(sky,'#9aa4ad',.6);si*=.5;hi*=1.1}
  if(w==='rain'){sky=mixC(sky,'#6f7a85',.7);si*=.35;hi*=.95}
  if(w==='fog'){sky=mixC(sky,'#c9cfd4',.6);si*=.6}
  if(m==='tense'||m==='scary'){ex*=.85;hs=mixC(hs,'#6a7bd0',.35)}
  if(m==='sad'){ex*=.92;hs=mixC(hs,'#8aa0c8',.3)}
  if(m==='romantic'){hs=mixC(hs,'#ff9fbf',.25)}
  if(m==='happy'||m==='funny'){ex*=1.06}
  if(interior){hi=cur.time==='night'?.45:Math.max(hi,.72);S.background=new THREE.Color(cur.time==='night'?'#0c0f1c':'#1e2230')}else S.background=sky;
  hemi.color.copy(hs);hemi.groundColor.set(p.hg);hemi.intensity=hi;sun.color.set(p.sun);sun.intensity=si;sun.position.set(...p.pos);R.toneMappingExposure=ex*(interior?0.8:0.86);
  S.fog=w==='fog'?new THREE.Fog(sky,8,70):w==='rain'?new THREE.Fog(sky,25,150):interior?null:new THREE.Fog(sky,120,420);
  const day=cur.time!=='night';
  glassMat.color.set(cur.time==='evening'?'#ffcf9a':day?'#cfefff':'#1a2540');glassMat.emissive.copy(glassMat.color);glassMat.emissiveIntensity=day?.55:.12;
  winMat.emissiveIntensity=cur.time==='night'?1:cur.time==='evening'?.4:0;screenMat.emissiveIntensity=cur.time==='night'?.8:.35;
  pLights.forEach(l=>S.remove(l));pLights=[];fxTv=[];if(world)world.updateMatrixWorld(true);
  const lit=cur.time==='night'||cur.time==='evening'||(interior&&w!=='clear');
  glows.forEach(x=>S.remove(x));glows=[];
  if(lit)sources.slice(0,24).forEach(s=>{const v=s.v.clone();s.g.localToWorld(v);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:s.c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:cur.time==='night'?.9:.5}));sp.position.copy(v);sp.scale.set(4,4,1);S.add(sp);glows.push(sp)});
  shaftMat.opacity=interior&&w==='clear'&&cur.time!=='night'?(cur.time==='evening'?.08:.045):0;shaftMat.color.set(cur.time==='evening'?'#ffb070':'#fff3d0');
  if(puddles){world&&world.remove(puddles);puddles=null}
  if(w==='rain'&&!interior&&world){puddles=new THREE.Group();[[-6,3],[5,4],[9,-3],[-10,-2],[1,-5],[-3,6]].forEach(([x,z])=>{const g=new THREE.Group();P.puddle(g);g.position.set(x,0,z);puddles.add(g)});world.add(puddles)}
  if(lit)sources.slice(0,8).forEach(s=>{const v=s.v.clone();s.g.localToWorld(v);const l=new THREE.PointLight(s.c,cur.time==='night'?1.4:.7,interior?30:28,1.6);l.position.copy(v);S.add(l);pLights.push(l)});
  if(nightG){S.remove(nightG);nightG=null}
  if((cur.time==='night'||cur.time==='evening')&&world){nightG=new THREE.Group();S.add(nightG);const night=cur.time==='night';
    world.children.forEach(g=>{const o=g.userData&&g.userData.o;if(!o)return;
      if(o.type==='window'&&interior&&night){const v=new THREE.Vector3(0,5.5,2.5);g.localToWorld(v);const l=new THREE.PointLight(0x9fb8ff,0.9,20,1.4);l.position.copy(v);nightG.add(l)}
      if(o.type==='tv'){const v=new THREE.Vector3(0,4,3.5);g.localToWorld(v);const l=new THREE.PointLight(0x7fb2ff,night?1.3:0.6,18,1.5);l.position.copy(v);S.add(l);pLights.push(l);const base=l.intensity;
        fxTv.push(t=>{if(l.intensity===0)return;l.intensity=base*(0.8+Math.sin(t*9)*0.12+Math.sin(t*17)*0.08);l.color.setHSL(0.6+Math.sin(t*0.7)*0.05,0.6,0.62)})}});
    if(!interior&&night){const m=new THREE.DirectionalLight(0x8fa8ff,0.35);m.position.set(-30,40,40);nightG.add(m)}}
  fx=[];if(fxGroup){S.remove(fxGroup);fxGroup=null}const pr=cur.preset||'none';
  if(pr!=='none'){fxGroup=new THREE.Group();S.add(fxGroup);const ctr=new THREE.Vector3(0,0,interior?MZc():-4);
    const addL=(c,i,d,x,y,z,flick)=>{const l=new THREE.PointLight(c,i,d,1.5);l.position.set(x,y,z);fxGroup.add(l);if(flick)fx.push(t=>l.intensity=i*(0.75+0.25*Math.sin(t*23)*Math.sin(t*7.3)));return l};
    if(pr==='golden_hour'){sun.color.set('#ffa040');sun.intensity=1.25;sun.position.set(70,12,30);hemi.color.set('#ffd0a0');R.toneMappingExposure=1.12}
    if(pr==='power_cut'||pr==='tv_light'||pr==='horror'){hemi.intensity=pr==='horror'?.12:.07;sun.intensity=.04;pLights.forEach(l=>l.intensity=0);glows.forEach(g=>g.visible=false);R.toneMappingExposure=.95;if(interior)S.background=new THREE.Color('#05060a')}
    if(pr==='power_cut'){const v=charRigs[0]?charRigs[0].g.position:ctr;addL(0xffa648,1.6,22,v.x+1.5,3,v.z+1.5,true);const cd=new THREE.Group();cd.position.set(v.x+1.5,0,v.z+1.5);B(cd,0.3,2.2,0.3,'#fafafa',0,1.1,0);B(cd,0.15,0.3,0.15,null,0,2.4,0,emat('#ffb74d',3));fxGroup.add(cd)}
    if(pr==='tv_light'){let tv=null;world.traverse(o=>{if(!tv&&o.userData.o&&o.userData.o.type==='tv')tv=o});const p=tv?tv.position:ctr;const l=addL(0x6fa8ff,2,26,p.x,4,p.z+3);fx.push(t=>{l.intensity=1.4+Math.sin(t*9)*0.4+Math.sin(t*17)*0.3;l.color.setHSL(0.6+Math.sin(t*0.7)*0.05,0.7,0.6)})}
    if(pr==='horror'){S.fog=new THREE.Fog('#0a1410',6,45);S.background=new THREE.Color('#050807');const l=addL(0x7dffb0,1.4,30,ctr.x,9,ctr.z,true);fx.push(t=>{l.visible=Math.sin(t*3.1)+Math.sin(t*7.7)>-1.2})}
    if(pr==='festival_lights'){const cols=['#ff1744','#ffea00','#00e5ff','#76ff03','#ff9100','#d500f9'];
      const line=(x1,z1,x2,z2,y)=>{const n=Math.max(6,Math.round(Math.hypot(x2-x1,z2-z1)/1.2));for(let i=0;i<=n;i++){const k=i/n,b=new THREE.Mesh(rgeo(0.28,0.28,0.28),emat(cols[i%6],2.2));b.position.set(x1+(x2-x1)*k,y-Math.sin(k*Math.PI)*0.8,z1+(z2-z1)*k);fxGroup.add(b)}};
      if(interior){line(-RM.hw+0.6,RM.bz+0.6,RM.hw-0.6,RM.bz+0.6,9.5);line(-RM.hw+0.6,RM.bz+0.6,-RM.hw+0.6,RM.fz-1,9.5);line(RM.hw-0.6,RM.bz+0.6,RM.hw-0.6,RM.fz-1,9.5)}else{line(-16,-8,16,-8,9);line(-16,2,16,2,9);line(-16,-8,-16,2,9);line(16,-8,16,2,9)}
      [[-8,'#ff1744'],[0,'#ffea00'],[8,'#00e5ff']].forEach(([x,c])=>addL(c,0.9,24,x,8,interior?RM.bz+3:-3));hemi.intensity=Math.min(hemi.intensity,.35)}}
  if(birds){S.remove(birds);birds=null}
  if(!interior&&cur.time!=='night'&&w!=='rain'&&pr!=='horror'){birds=new THREE.Group();for(let i=0;i<5;i++){const b=new THREE.Group();const l=B(b,0.9,0.08,0.3,'#222',-0.4,0,0);const r=B(b,0.9,0.08,0.3,'#222',0.4,0,0);b.position.set(-60+i*2.5,30+Math.random()*4,-30-i*1.5);b.userData.w=[l,r];birds.add(b)}S.add(birds)}
  if(rain){S.remove(rain);rain=null}
  if(w==='rain')makeRain();
  if(false){const n=2500,pos=new Float32Array(n*6);for(let i=0;i<n;i++){const x=Math.random()*90-45,y=Math.random()*45,z=Math.random()*70-50;pos.set([x,y,z,x+0.15,y+1.2,z],i*6)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));rain=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#cfe3ff',transparent:true,opacity:.55}));S.add(rain)}
  if(clouds){S.remove(clouds);clouds=null}
  if(!interior&&cur.time!=='night'&&w!=='fog'){clouds=new THREE.Group();const cc=w==='clear'?'#ffffff':'#cfd5da';
    for(let i=0;i<7;i++){const c=new THREE.Group();c.position.set(-90+i*30+Math.random()*10,40+Math.random()*12,-120-Math.random()*60);[[0,0,8],[5,1.5,6],[-5,1,6]].forEach(([x,y,s])=>B(c,s*1.6,s*0.7,s,cc,x,y,0));clouds.add(c)}S.add(clouds)}
}

/* ---------- camera ---------- */
const cam={t:new THREE.Vector3(0,3,-2),yaw:0,h:8,d:34},want={t:new THREE.Vector3(0,3,-2),yaw:0,h:8,d:34};
let mv=null,playTimer=null;
function shotTo(s,keepPlay){if(!keepPlay)stopPlay();const tgt=s.target&&s.target!=='center'?charRigs.find((r,i)=>cur.characters[i]&&cur.characters[i].name.toLowerCase()===s.target.toLowerCase()):null;
  const tp=tgt?new THREE.Vector3(tgt.g.position.x,0,tgt.g.position.z):new THREE.Vector3(0,0,cur&&cur.loc.setting==='interior'?-3:-6);
  const T={wide:[3.5,8,36],medium:[4,5,17],close:[5.6,5.8,8.5],low:[5,1.2,13],high:[2,20,20],over_shoulder:[5,5.4,9.5]}[s.type]||[4,6,20];
  want.t.set(tp.x,T[0],tp.z);want.h=T[1];want.d=T[2];want.yaw=s.yaw;
  if(s.type==='over_shoulder'){want.t.x+=Math.cos(s.yaw*Math.PI/180)*1.4}
  mv={s,t0:performance.now()/1000,base:{x:want.t.x,z:want.t.z,yaw:want.yaw,d:want.d}};
  document.querySelectorAll('#shots button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===s.key))}
function stopPlay(){if(playTimer){clearTimeout(playTimer);playTimer=null}const b=$('playShots');if(b){b.setAttribute('aria-pressed','false');b.textContent='\u25B6 Play all shots'}}
function playAll(){if(!cur||!cur.shots.length)return;stopPlay();let i=0;const b=$('playShots');b.setAttribute('aria-pressed','true');b.textContent='\u25A0 Stop';
  const next=()=>{if(i>=cur.shots.length){stopPlay();return}shotTo(cur.shots[i++],true);playTimer=setTimeout(next,4500)};next()}
function size(){const w=st.clientWidth,h=st.clientHeight;R.setSize(w,h,false);C.aspect=w/h;C.fov=w/h<0.9?58:40;C.updateProjectionMatrix()}
const ro=new ResizeObserver(()=>size());ro.observe(st);size();
let drag=null,grab=null,editing=false,sel=null,selBox=null;
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),floorPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0),hitP=new THREE.Vector3();
function setNdc(e){const r=st.getBoundingClientRect();ndc.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(ndc,C)}
function pick(e){if(!world)return null;setNdc(e);const hits=ray.intersectObjects(world.children,true);
  for(const h of hits){let o=h.object;while(o&&o!==world){if(o.userData&&(o.userData.o||o.userData.ch))return o;o=o.parent}}return null}
function select(g){sel=g;const mvB=$('moveObj');const od=g&&g.userData.o;mvB.hidden=!(od&&['car','bus','auto_rickshaw','ambulance','bike','tractor','train_coach','cart','cow'].includes(od.type));if(od)mvB.textContent='Drives past: '+(od.moving?'on':'off');if(selBox){S.remove(selBox);selBox=null}
  if(g){selBox=new THREE.BoxHelper(g,0xffcf33);S.add(selBox)}
  const d=g&&(g.userData.o||g.userData.ch);$('selName').textContent=d?(g.userData.ch?'Character: '+d.name:'Selected: '+d.type.replace(/_/g,' ')):'Tap an object or character to select it';
  $('rotBtn').disabled=$('delObj').disabled=!g}
function changed(){if(!cur)return;if(sel&&sel.userData.o&&sel.userData.arr===cur.loc.objects)cur.locDirty=true;$('sceneSave').textContent='Not saved yet';if(selBox)selBox.update()}
st.addEventListener('pointerdown',e=>{st.setPointerCapture(e.pointerId);
  if(editing&&cur){const g=pick(e);if(g){select(g);grab={g,start:{x:e.clientX,y:e.clientY}};return}}
  mv=null;stopPlay();drag={x:e.clientX,y:e.clientY,yaw:want.yaw,h:want.h}});
st.addEventListener('pointermove',e=>{
  if(grab){setNdc(e);if(!ray.ray.intersectPlane(floorPlane,hitP))return;const g=grab.g,o=g.userData.o,ch=g.userData.ch;
    if(ch){ch.x=clamp(hitP.x,-60,60,0);ch.z=clamp(hitP.z,-60,25,0);g.position.set(ch.x,0,ch.z)}
    else if(cur.loc.setting==='interior'&&WALLITEMS.includes(o.type)){if(o.wall==='back'){o.x=clamp(hitP.x,-RM.hw+1,RM.hw-1,0);g.position.x=o.x}else{o.z=clamp(hitP.z,RM.bz+1,RM.fz-1,0);g.position.z=o.z}}
    else{o.x=clamp(hitP.x,-80,80,0);o.z=clamp(hitP.z,-120,30,0);g.position.set(o.x,0,o.z)}
    grab.moved=true;if(selBox)selBox.update();return}
  if(!drag)return;want.yaw=drag.yaw-(e.clientX-drag.x)*0.3;want.h=clamp(drag.h+(e.clientY-drag.y)*0.05,0.8,40,8)});
const end=()=>{if(grab&&grab.moved)changed();drag=null;grab=null};st.addEventListener('pointerup',end);st.addEventListener('pointercancel',end);
st.addEventListener('wheel',e=>{e.preventDefault();want.d=clamp(want.d*(e.deltaY>0?1.1:0.9),4,90,30)},{passive:false});

let last=performance.now();
function frame(now){const dt=Math.min((now-last)/1000,0.05);last=now;const t=now/1000;
  const dirOn=!$('tabDirection').hidden;
  if((!$('tabScenes').hidden&&st===st0)||(dirOn&&st!==st0)){
    if(mv&&mv.s.move&&mv.s.move!=='static'){const p=Math.min(1,(t-mv.t0)/4),e2=p*p*(3-2*p),b=mv.base,a0=b.yaw*Math.PI/180;
      if(mv.s.move==='zoom_in')want.d=b.d*(1-0.4*e2);
      if(mv.s.move==='zoom_out')want.d=b.d*(0.65+0.45*e2);
      if(mv.s.move==='pan_left'||mv.s.move==='pan_right'){const off=(mv.s.move==='pan_left'?-1:1)*(e2-0.5)*10;want.t.x=b.x+Math.cos(a0)*off;want.t.z=b.z-Math.sin(a0)*off}
      if(mv.s.move==='orbit')want.yaw=b.yaw-25+50*e2}
    fx.forEach(f=>f(t));fxTv.forEach(f=>f(t));if(birds)birds.children.forEach((b,i)=>{b.position.x+=dt*6;if(b.position.x>70)b.position.x=-70;const f=Math.sin(t*9+i)*0.5;b.userData.w[0].rotation.z=f;b.userData.w[1].rotation.z=-f});
    const k=1-Math.pow(0.02,dt);
    if(dirOn&&SV.cam){SV.hooks.forEach(f=>f(dt,t));const kk=SV.cam.snap?1:1-Math.pow(0.03,dt);SV.cam.snap=false;dirPos.lerp(SV.cam.pos,kk);dirLook.lerp(SV.cam.look,kk);C.position.copy(dirPos);C.lookAt(dirLook);
      if(SV.cam.fov&&Math.abs(C.fov-SV.cam.fov)>0.01){C.fov=SV.cam.fov;C.updateProjectionMatrix()}if(SV.cam.roll)C.rotateZ(SV.cam.roll)}
    else if(typeof walkOn!=='undefined'&&walkOn){walkTick(dt)}
    else{cam.t.lerp(want.t,k);cam.yaw+=(want.yaw-cam.yaw)*k;cam.h+=(want.h-cam.h)*k;cam.d+=(want.d-cam.d)*k;
    const a=cam.yaw*Math.PI/180;C.position.set(cam.t.x+Math.sin(a)*cam.d,cam.h,cam.t.z+Math.cos(a)*cam.d);C.lookAt(cam.t)}
    walls.forEach(w=>w.m.visible=!w.test(C.position));
    anims.forEach(f=>f(dt));charRigs.forEach(r=>animRig(r,t,false));
    if(rain){const p=rain.geometry.attributes.position;for(let i=0;i<p.count;i+=2){let y=p.getY(i)-dt*40;if(y<0)y+=45;p.setY(i,y);p.setY(i+1,y+1.2)}p.needsUpdate=true}
    if(clouds)clouds.children.forEach(c=>{c.position.x+=dt*1.5;if(c.position.x>110)c.position.x=-110});
    sun.target.position.set(cam.t.x,0,cam.t.z);
    perfTick();if(dirOn&&SV.cam){const f=SV.cam.focus||null;if(f!==lastFoc){if(lastFoc&&f)rackT=0.28;lastFoc=f}if(rackT>0)rackT-=dt;const dd=C.position.distanceTo(lastCP),sp=dd/Math.max(dt,0.008);lastCP.copy(C.position);}flareTick(dirOn);grainTex.offset.set(Math.random(),Math.random());grainM.opacity=movieLook&&dirOn?0.035:0;grainQ.visible=grainM.opacity>0;if(SV.hitTick)SV.hitTick(dt);if(SV.cardTick)SV.cardTick(dt);gradeBg();if(dirOn&&SV.cam&&SV.cam.split)splitRender();else if(dirOn&&SV.cam&&(SV.cam.blur||mbOn))blurRender();else R.render(S,C);dustTick(dt,t);overlay(dirOn?(SV.fade||0):0)}
  requestAnimationFrame(frame)}
requestAnimationFrame(frame);

/* ---------- cleaning model output ---------- */
function cleanObjs(a){return(Array.isArray(a)?a:[]).filter(o=>o&&validType(o.type)).slice(0,90).map(o=>({type:o.type,x:clamp(o.x,-80,80,0),z:clamp(o.z,-120,30,0),rot:clamp(o.rot,-360,360,0),
  wall:['back','left','right'].includes(o.wall)?o.wall:(WALLITEMS.includes(o.type)?'back':''),color:isHexS(o.color)?o.color:'',label:txt(o.label,40),count:clamp(o.count,0,14,0),walking:!!o.walking,moving:!!o.moving,activity:ACTS.includes(o.activity)?o.activity:'',sit:!!o.sit,size:clamp(o.size,0.3,3,1)}))}
function cleanLoc(l){l=l||{};return{name:txt(l.name,60)||'Untitled place',summary:txt(l.summary,300),setting:l.setting==='interior'?'interior':'exterior',size:['small','medium','large'].includes(l.size)?l.size:'medium',
  floor:FLOORS.includes(l.floor)?l.floor:'tiles',wallColor:isHexS(l.wallColor)?l.wallColor:'#e8dcc4',wallStyle:['paint','wallpaper','brick','old','half_tiles'].includes(l.wallStyle)?l.wallStyle:'paint',ground:GROUNDS.includes(l.ground)?l.ground:'grass',objects:cleanObjs(l.objects)}}
function cleanScene(r){r=r||{};return{title:txt(r.title,80)||'Untitled scene',summary:txt(r.summary,400),
  time:TIMES.includes(r.time)?r.time:'noon',weather:WEATHERS.includes(r.weather)?r.weather:'clear',mood:MOODS.includes(r.mood)?r.mood:'calm',
  characters:(Array.isArray(r.characters)?r.characters:[]).slice(0,8).map(c=>({name:txt(c&&c.name,30)||'Someone',action:txt(c&&c.action,160),x:clamp(c&&c.x,-60,60,0),z:clamp(c&&c.z,-60,25,0),facing:clamp(c&&c.facing,-360,360,0)})),
  elements:(Array.isArray(r.elements)?r.elements:[]).filter(e=>typeof e==='string').slice(0,20).map(e=>e.slice(0,80)),
  shots:(Array.isArray(r.shots)?r.shots:[]).slice(0,8).map((s,i)=>({key:'s'+i,name:txt(s&&s.name,40)||('Shot '+(i+1)),type:SHOTS.includes(s&&s.type)?s.type:'medium',target:txt(s&&s.target,30)||'center',yaw:clamp(s&&s.yaw,-180,180,0),note:txt(s&&s.note,160),move:MOVES.includes(s&&s.move)?s.move:'static'})),
  preset:PRESETS.includes(r.preset)?r.preset:'none',extraObjects:cleanObjs(r.extraObjects),sounds:(Array.isArray(r.sounds)?r.sounds:[]).filter(x=>SOUNDS.includes(x)).slice(0,6)}}

/* ---------- data ---------- */
function tryAutoScene(){if(autoScene||!scenes.length)return;const last=scenes.slice().sort((a,b)=>b.updatedAt-a.updatedAt)[0];const l=locs[last.locationId];
  if(l){autoScene=true;const sc={...JSON.parse(JSON.stringify(last)),loc:l,isNewLoc:false};if(dirLoaded)step2Cur=sc;else if(!cur){$('sceneText').value=last.text;show(sc)}}}
let autoScene=false,locs={},scenes=[],db=null,sample=null;
const lc=$('locList');
function renderLocs(){lc.textContent='';const ids=Object.keys(locs);if(!ids.length){lc.textContent='No places saved yet.';return}
  ids.forEach(id=>{const l=locs[id],n=scenes.filter(s=>s.locationId===id).length;const b=document.createElement('button');b.className='chip';
    const t=document.createElement('span');const h=document.createElement('b');h.textContent=l.name;const sm=document.createElement('small');sm.textContent=(l.setting==='interior'?'Indoor':'Outdoor')+' · '+n+' scene'+(n===1?'':'s');t.append(h,sm);b.append(t);
    b.addEventListener('click',()=>{show({id:null,title:l.name,summary:l.summary,text:'',locationId:id,loc:l,time:'noon',weather:'clear',mood:'calm',characters:[],elements:[],shots:[{key:'s0',name:'Wide',type:'wide',target:'center',yaw:0,note:'Whole place'},{key:'s1',name:'Left side',type:'medium',target:'center',yaw:-45,note:''},{key:'s2',name:'Right side',type:'medium',target:'center',yaw:45,note:''}],extraObjects:[],isNewLoc:false,locOnly:true})});lc.appendChild(b)})}
function renderSceneShelf(){const sh=$('sceneShelf');sh.textContent='';const nb=document.createElement('button');nb.className='chip new';nb.textContent='+ New scene';nb.addEventListener('click',()=>{$('sceneText').value='';$('sceneText').focus()});sh.appendChild(nb);
  scenes.forEach(s=>{const b=document.createElement('button');b.className='chip';b.setAttribute('aria-pressed',!!(cur&&cur.id===s.id));const t=document.createElement('span');const h=document.createElement('b');h.textContent=s.title;const sm=document.createElement('small');h.textContent='Scene '+(scenes.indexOf(s)+1)+' · '+s.title;sm.textContent=(locs[s.locationId]?locs[s.locationId].name:'Unknown place')+' · '+s.time;t.append(h,sm);b.append(t);
    b.addEventListener('click',()=>{const l=locs[s.locationId];if(!l){$('sceneMsg').textContent='This scene’s place is missing.';return}$('sceneText').value=s.text;show({...JSON.parse(JSON.stringify(s)),loc:l,isNewLoc:false})});sh.appendChild(b)});
  renderStory();
  $('sceneState').textContent=scenes.length?scenes.length+' saved scene'+(scenes.length>1?'s':'')+'.':'No scenes saved yet. Paste your first scene below.'}
(async()=>{try{db=await claude.use('db')}catch(e){}
  if(!db){$('sceneState').textContent='Saving is not available here, but you can still build scenes.';renderLocs();return}
  const timer=setTimeout(()=>{$('sceneState').textContent='Saved scenes can’t be reached yet.'},10000);
  db.collection('objects').onSnapshot(sn=>{customs={};sn.docs.forEach(d=>{const c=cleanCustom(d.data());if(c)customs[d.id]=c});fillTypes();renderCustoms()},()=>{});
  db.collection('locations').onSnapshot(s=>{locs={};s.docs.forEach(d=>locs[d.id]=cleanLoc(d.data()));renderLocs();renderSceneShelf();tryAutoScene()},()=>{});
  db.collection('scenes').onSnapshot(s=>{if(!s.metadata.fromCache)clearTimeout(timer);scenes=s.docs.map(d=>{const v=d.data()||{};return{id:d.id,...cleanScene(v),text:txt(v.text,8000),locationId:txt(v.locationId,80),order:Number(v.order)||0,updatedAt:Number(v.updatedAt)||0}}).sort((a,b)=>(a.order||1e12)-(b.order||1e12)||a.updatedAt-b.updatedAt);renderSceneShelf();renderLocs();tryAutoScene()},
    ()=>{clearTimeout(timer);$('sceneState').textContent='Saved scenes are not available right now.'});
})();
(async()=>{try{sample=await claude.use('sample')}catch(e){}if(!sample){$('readScene').disabled=true;$('advScene').disabled=true;$('sceneMsg').textContent='Scene reading isn’t available in this view.'}})();

/* ---------- show a scene ---------- */
function dlRow(dl,k,v){const dt=document.createElement('dt');dt.textContent=k;const dd=document.createElement('dd');if(Array.isArray(v)){const ul=document.createElement('ul');v.forEach(x=>{const li=document.createElement('li');li.textContent=x;ul.appendChild(li)});dd.appendChild(ul)}else dd.textContent=v;dl.append(dt,dd)}
function show(sc){stopSounds();if(typeof select==='function'&&sel)select(null);if(!sc.sounds)sc.sounds=[];if(sc.weather==='rain'&&!sc.sounds.includes('rain'))sc.sounds.push('rain');cur=sc;buildLocation(sc.loc,sc.extraObjects);placeChars(sc.characters);
  if(!sc.preset)sc.preset='none';$('aTime').value=sc.time;$('aWeather').value=sc.weather;$('aMood').value=sc.mood;$('aPreset').value=sc.preset;applyAtmos();
  $('sTag').textContent=sc.title;
  const dl=$('anList');dl.textContent='';$('analysis').hidden=!!sc.locOnly;
  if(!sc.locOnly){dlRow(dl,'Scene',sc.summary||sc.title);dlRow(dl,'Location',sc.loc.name+(sc.isNewLoc?' (new place)':' (same place as before, same layout)'));
    dlRow(dl,'Setting',(sc.loc.setting==='interior'?'Indoor':'Outdoor')+' · '+sc.time+' · '+sc.weather);dlRow(dl,'Mood',sc.mood);
    dlRow(dl,'Characters and actions',sc.characters.length?sc.characters.map(c=>c.name+': '+(c.action||'in the scene')):['No characters named']);
    dlRow(dl,'Background elements',sc.elements.length?sc.elements:['—']);
    dlRow(dl,'Camera plan',sc.shots.map((s,i)=>(i+1)+'. '+s.name+' ('+s.type.replace('_',' ')+(s.move&&s.move!=='static'?', '+s.move.replace('_',' '):'')+')'+(s.note?' — '+s.note:'')))}
  const sb=$('shots');sb.textContent='';sc.shots.forEach(s=>{const b=document.createElement('button');b.textContent=s.name+({zoom_in:' \u2295',zoom_out:' \u2296',pan_left:' \u2190',pan_right:' \u2192',orbit:' \u21BB'}[s.move]||'');b.dataset.k=s.key;b.addEventListener('click',()=>shotTo(s));sb.appendChild(b)});
  if(sc.shots[0])shotTo(sc.shots[0]);
  try{window.dispatchEvent(new Event('studio-place-shown'))}catch(e){}
  $('placeTools').hidden=!sc.locOnly;if(sc.locOnly)$('placeName').value=sc.loc.name;renderSounds();$('saveScene').disabled=false;$('saveScene').textContent=sc.locOnly?'Save place layout':'Save scene';$('delScene').disabled=!sc.id;$('sceneSave').textContent=sc.locOnly?'Showing a saved place.':'';
  const missing=sc.characters.filter(c=>!(window.studioChars||[]).some(x=>x.name.toLowerCase()===c.name.toLowerCase()));
  $('missingChars').textContent=missing.length?'Grey figures marked "?" are not in your character list yet: '+missing.map(c=>c.name).join(', ')+'. Make them in the Characters tab to see them here.':'';
  renderSceneShelf()}
['aTime','aWeather','aMood','aPreset'].forEach(id=>$(id).addEventListener('input',()=>{if(!cur)return;cur.preset=$('aPreset').value;cur.time=$('aTime').value;cur.weather=$('aWeather').value;cur.mood=$('aMood').value;applyAtmos();if(!cur.locOnly)$('sceneSave').textContent='Not saved yet'}));

/* ---------- read a scene ---------- */
function bgWish(){const e=$('bgHow');return e?e.value.trim().slice(0,300):''}
try{const v=localStorage.getItem('cstudio-bghow');if(v&&$('bgHow'))$('bgHow').value=v}catch(e){}
if($('bgHow'))$('bgHow').addEventListener('change',()=>{try{localStorage.setItem('cstudio-bghow',$('bgHow').value)}catch(e){}});
function buildPrompt(text,photo,adv){
  const locList=Object.keys(locs).map(id=>({id,name:locs[id].name,setting:locs[id].setting,summary:locs[id].summary}));
  const people=(window.studioChars||[]).map(c=>c.name);
  return 'You are the art director and cinematographer for a Telugu comedy series made with simple blocky 3D characters. Read the scene below very carefully: its situation, location, time, weather, mood, characters and actions. Then design the 3D background it needs, using ONLY objects from the catalog.\n\n'+
  'SCENE:\n"""\n'+(text||'(no scene text)').slice(0,7000)+'\n"""\n\n'+(bgWish()?'THE DIRECTOR SAYS HOW THE BACKGROUND MUST BE (this has top priority; follow it exactly, even over your own ideas): "'+bgWish()+'"\n\n':'')+(photo?'A PHOTO OF THE PLACE IS ATTACHED. Rebuild that place as closely as the catalog allows: same kind of place, layout, wall and floor colours, furniture and objects in the same positions, same time of day and weather. If there is no scene text, invent a short title and plan general shots of the place.\n\n':'')+
  'SAVED LOCATIONS (reuse one when the scene happens in the same place, so the layout stays consistent): '+JSON.stringify(locList)+'\n'+
  'SAVED CHARACTER NAMES (use these exact names when they appear): '+JSON.stringify(people)+'\n\n'+
  'CATALOG (type: notes): '+JSON.stringify(Object.assign({},CAT,...Object.keys(customs).map(id=>({['c_'+id]:customs[id].name+' (custom object, '+customs[id].footprint+')'}))))+'\n\n'+
  'COORDINATES: a person is 5.5 units tall. x is left(-) to right(+) as seen by the audience, z is back(-) to front(+), audience/camera is at +z looking toward -z. '+
  'INDOOR rooms come in three sizes (pick location.size to fit the place): small = floor x -9..9, z -7..5, walls at z -8 and x ±10; medium = floor x -13..13, z -11..7, walls at z -12 and x ±14; large = floor x -19..19, z -15..11, walls at z -16 and x ±20. Front is open toward the camera. Wall items (door, window, photo_frame, clock, calendar, tube_light, curtain, mirror, blackboard, pooja_shelf, switchboard, poster) need "wall":"back"|"left"|"right" plus x (back wall) or z (side walls). Leave the middle (x -6..6, z -6..4) mostly free for the characters to act. '+
  'OUTDOOR: keep the acting area near x -10..10, z -8..6 free; place roads, buildings and trees around and behind it, far things at z -30 to -100, hills at about z -110. A road at z 0 with rot 0 runs left-right. rot is degrees around the vertical axis. '+
  'If the scene moves between rooms of one house or building, split the indoor space with inner_wall and doorway_wall so each room is visible. Use crowd (with count and walking) for markets, bus stops, weddings, offices or any busy place. Use 12 to 45 objects so the place feels full and believable, matching every important element the scene mentions plus normal everyday details for that kind of Telugu/Indian place. Add 2-5 \"extra\" people who belong to this place, each doing its activity (customers eating at a tea stall, students writing, clerks typing, patients lying, people waiting with phones), unless the scene says the place is empty. Keep them in the back half and the sides, never where the main characters stand or between them and the camera. Dress every indoor wall that the camera can see (at least 4 wall items in total, e.g. photo_frame, calendar, clock, switchboard, tube_light, poster, window) so close-ups never show a blank wall; also put something interesting near where the characters stand.\n\n'+
  (adv?advBlock(adv):'')+
  'Reply with JSON only, no other text, in this shape:\n'+
  '{"title":"short scene title","summary":"one or two sentences about what happens","location":{"reuseId":"id of a saved location if it is the same place, else empty","name":"short place name e.g. Madhu\'s house - hall","summary":"one sentence describing the place","setting":"interior|exterior","size":"small|medium|large (indoor only)","floor":"'+FLOORS.join('|')+'","wallColor":"#rrggbb","ground":"'+GROUNDS.join('|')+'","objects":[{"type":"catalog type","x":0,"z":0,"rot":0,"wall":"back|left|right (wall items only)","color":"#rrggbb optional","label":"text for blackboard/shop/signboard, optional","count":"crowd only","walking":"crowd only, true/false","moving":"true for vehicles/animals that pass by"}]},'+
  '"extraObjects":[only when reusing a location: scene-specific objects to add, same shape],'+
  '"time":"'+TIMES.join('|')+'","preset":"'+PRESETS.join('|')+' (special lighting only when the scene needs it, e.g. power cut, watching TV in the dark, festival, horror; else none)","weather":"'+WEATHERS.join('|')+'","mood":"'+MOODS.join('|')+'",'+
  '"characters":[{"name":"","action":"what they do in this scene, short","x":0,"z":0,"facing":0}],'+
  '"elements":["each important background element in simple words"],'+
  '"sounds":["background sounds that fit, from: '+SOUNDS.join('|')+'"],"shots":[{"name":"short shot name","type":"'+SHOTS.join('|')+'","target":"character name or center","yaw":0,"move":"'+MOVES.join('|')+'","note":"why this shot, short"}]}\n'+
  'facing and yaw are degrees: 0 faces/looks from the front (+z), 90 from the right side, -90 from the left side. Plan 3 to 6 shots in story order, starting with a wide establishing shot. When reusing a location, you may leave location.objects empty.';
}
let placeBlob=null;
$('placeFile').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(!f||!f.type.startsWith('image/'))return;const url=URL.createObjectURL(f),img=new Image();
  img.onload=()=>{const k=Math.min(1,1280/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    c.toBlob(b=>{placeBlob=b;$('photoBtn').disabled=!sample;$('sceneMsg').textContent='Photo ready. Tap "Build from photo".'},'image/jpeg',0.85);const t=$('placeThumb');t.textContent='';const im=document.createElement('img');im.alt='Place photo';im.src=c.toDataURL('image/jpeg',0.6);t.appendChild(im);URL.revokeObjectURL(url)};img.src=url});
$('photoBtn').addEventListener('click',()=>readScene(true));
$('readScene').addEventListener('click',()=>readScene(false));
/* ✨ advanced: better, more detailed; every tap gives a new, different version */
const ADVSTYLE=['the main fixtures along the LEFT wall','the main fixtures along the BACK wall','the main fixtures along the RIGHT wall','an L-shaped layout using the back and one side wall','a mirror image of a usual layout','the place seen from a new angle: the entrance on a side wall','fixtures split between both side walls with the middle open','a cramped, cluttered, lived-in version','a neat, freshly cleaned version with more decoration','a bigger version of the place with an extra area'];
let advN=0,advHist=[],advPrev=[];
function advBlock(a){return 'ADVANCED BUILD (version '+a.n+'): this is a premium, more detailed rebuild. Think step by step about the scene before placing anything. Follow the scene text very closely: every place, object, fixture and detail it mentions must be there (for a toilet/bathroom with cubicles or stalls use toilet_cubicle, one per stall, side by side; doors are toilet_cubicle doors or wall doors). '+
  'Use 25 to 60 objects: add realistic small details for this kind of Telugu/Indian place (posters, switchboards, tube lights, buckets, mugs, dustbins, plants, signboards, steel vessels, wall clocks, windows). Choose fitting wall colours and floor. Keep a clear walking and acting area for the characters, and keep objects from overlapping. '+
  'MAKE IT CLEARLY DIFFERENT from earlier versions: use '+a.style+'.'+(a.prev.length?' Earlier versions the user did NOT like (do not repeat these layouts): '+JSON.stringify(a.prev)+'.':'')+' Do not reuse a saved location: always set location.reuseId to empty and design location.objects fully.\n\n'}
function layoutSig(loc){if(!loc)return'';const O=(loc.objects||[]).slice(0,40).map(o=>o.type+(o.wall?'@'+o.wall:'@'+Math.round(o.x)+','+Math.round(o.z)));return (loc.size||'')+' '+(loc.floor||'')+' '+O.join(' ')}
$('advScene').addEventListener('click',()=>readScene(false,true));
$('prevScene').addEventListener('click',()=>{const p=advHist.pop();if(!p)return;show(p);$('sceneMsg').textContent='Back to the previous version.';$('sceneSave').textContent='Not saved yet';$('prevScene').hidden=!advHist.length});
async function readScene(usePhoto,adv){const text=$('sceneText').value.trim(),msg=$('sceneMsg');let A=null;if(adv){advN++;if(cur&&cur.loc){const sig=layoutSig(cur.loc);if(sig&&!advPrev.includes(sig))advPrev.push(sig);if(advPrev.length>4)advPrev.shift()}A={n:advN,style:ADVSTYLE[(advN-1+Math.floor(Math.random()*3))%ADVSTYLE.length],prev:advPrev.slice(-3).map(x=>x.slice(0,500))}}
  if(!usePhoto&&text.length<20){msg.textContent='Paste the full scene first (a few lines at least).';return}if(!sample)return;if(usePhoto&&!placeBlob){msg.textContent='Upload a photo of the place first.';return}
  const btn=$('readScene'),pb=$('photoBtn'),ab=$('advScene');btn.disabled=pb.disabled=ab.disabled=true;msg.textContent=adv?'\u2728 Building advanced version '+A.n+' (more detail, new layout)\u2026 this can take up to a minute.':usePhoto?'Studying the photo and rebuilding the place… this can take up to a minute.':'Reading the scene and designing the background… this can take up to a minute.';
  try{const r=await sample.json(buildPrompt(text,usePhoto,A),usePhoto?{modelTier:'complex',images:[placeBlob]}:{modelTier:'complex'});
    const sc=cleanScene(r);const L=r&&r.location||{};let locationId=adv?'':txt(L.reuseId,80),loc=locs[locationId],isNewLoc=false;
    if(!loc){loc=cleanLoc(L);fixLayout(loc);unOverlap(loc);isNewLoc=true;locationId=slugS(loc.name)+'-'+Date.now().toString(36);
      if(!loc.objects.length){msg.textContent='The place came back empty. Please try again.';btn.disabled=ab.disabled=false;pb.disabled=!placeBlob;return}}
    if(adv&&cur&&cur.loc){try{advHist.push(JSON.parse(JSON.stringify(cur)));if(advHist.length>8)advHist.shift()}catch(e){}}$('prevScene').hidden=!advHist.length;
    show({...sc,id:adv&&cur?cur.id||null:null,text:text||'Built from a photo of the place',locationId,loc,isNewLoc});
    msg.textContent=adv?'\u2728 Advanced version '+A.n+' is ready. Not good? Tap \u2728 Create advanced again for a new, different one, or \u21BA Previous version to go back. Save the scene when you like it.':'Done! Check the camera shots above the editor, adjust the atmosphere if needed, then save the scene.';$('sceneSave').textContent='Not saved yet'}
  catch(e){msg.textContent=e&&e.code==='not_granted'?'Scene reading was not allowed.':e&&e.code==='rate_limited'?'Too many tries. Wait a minute and try again.':'Could not read the scene. Please try again.'}
  btn.disabled=ab.disabled=false;pb.disabled=!placeBlob}

/* ---------- save / delete ---------- */
let saving=false;
$('saveScene').addEventListener('click',async()=>{if(!cur||saving)return;const m=$('sceneSave');if(!db){m.textContent='Saving is not available here.';return}
  saving=true;m.textContent='Saving…';
  const locData=()=>{const l=cur.loc;return{name:l.name,summary:l.summary,setting:l.setting,size:l.size,floor:l.floor,wallColor:l.wallColor,ground:l.ground,objects:l.objects,updatedAt:Date.now()}};
  if(cur.locOnly){try{await db.collection('locations').doc(cur.locationId).set(locData());cur.locDirty=false;m.textContent='Place saved \u2714 Every scene here uses this layout.'}catch(e){m.textContent='Could not save the place.'}saving=false;return}
  try{if(cur.locDirty&&!cur.isNewLoc){await db.collection('locations').doc(cur.locationId).set(locData());cur.locDirty=false}
    if(cur.isNewLoc){const l=cur.loc;await db.collection('locations').doc(cur.locationId).set({size:l.size,name:l.name,summary:l.summary,setting:l.setting,floor:l.floor,wallColor:l.wallColor,ground:l.ground,objects:l.objects,updatedAt:Date.now()});cur.isNewLoc=false}
    const id=cur.id||slugS(cur.title)+'-'+Date.now().toString(36);
    const order=cur.order||(Math.max(0,...scenes.map(x=>x.order||0))+1);cur.order=order;
    await db.collection('scenes').doc(id).set({order,preset:cur.preset||'none',sounds:cur.sounds,title:cur.title,summary:cur.summary,text:cur.text.slice(0,8000),locationId:cur.locationId,time:cur.time,weather:cur.weather,mood:cur.mood,characters:cur.characters,elements:cur.elements,shots:cur.shots,extraObjects:cur.extraObjects,updatedAt:Date.now()});
    cur.id=id;m.textContent='Saved ✔';$('delScene').disabled=false;renderSceneShelf()}
  catch(e){m.textContent=e&&e.code==='quota_exceeded'?'Storage is full. Delete something and try again.':'Could not save. Please try again.'}
  saving=false});
let delArm=false;
$('delScene').addEventListener('click',async()=>{const b=$('delScene');if(!cur||!cur.id||!db)return;
  if(!delArm){delArm=true;b.textContent='Tap again to delete';setTimeout(()=>{delArm=false;b.textContent='Delete scene'},3000);return}
  delArm=false;b.textContent='Delete scene';try{await db.collection('scenes').doc(cur.id).delete();cur.id=null;$('sceneSave').textContent='Scene deleted. The place is kept for other scenes.';$('delScene').disabled=true}catch(e){$('sceneSave').textContent='Could not delete.'}});

/* ---------- story order ---------- */
let moving=false;
function renderStory(){const ol=$('storyList');ol.textContent='';if(!scenes.length){const li=document.createElement('li');li.textContent='Saved scenes appear here in story order.';ol.appendChild(li);return}
  scenes.forEach((s,i)=>{const li=document.createElement('li');const t=document.createElement('span');t.textContent=s.title;t.className='st';
    const up=document.createElement('button');up.textContent='\u2191';up.setAttribute('aria-label','Move '+s.title+' earlier');up.disabled=i===0||moving;up.addEventListener('click',()=>moveScene(i,-1));
    const dn=document.createElement('button');dn.textContent='\u2193';dn.setAttribute('aria-label','Move '+s.title+' later');dn.disabled=i===scenes.length-1||moving;dn.addEventListener('click',()=>moveScene(i,1));
    li.append(t,up,dn);ol.appendChild(li)})}
async function moveScene(i,d){if(!db||moving)return;moving=true;const arr=scenes.slice();[arr[i],arr[i+d]]=[arr[i+d],arr[i]];renderStory();
  try{for(let k=0;k<arr.length;k++){if(arr[k].order!==k+1){await db.collection('scenes').doc(arr[k].id).update({order:k+1})}}}catch(e){$('sceneState').textContent='Could not change the order. Try again.'}
  moving=false;renderStory()}

/* ---------- sound mood ---------- */
let AC=null,NB=null,playing=null;
function mkNoise(){const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b}
function stopSounds(){if(playing){playing.timers.forEach(clearTimeout);playing.nodes.forEach(n=>{try{n.stop()}catch(e){}});try{playing.out.disconnect()}catch(e){}playing=null}
  const b=$('soundBtn');b.setAttribute('aria-pressed','false');b.textContent='\u25B6 Play sound mood'}
function startSounds(list){stopSounds();if(!list.length){$('soundMsg').textContent='Tick at least one sound.';return}
  try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume()}catch(e){$('soundMsg').textContent='Sound is not available in this browser.';return}
  NB=NB||mkNoise();const out=AC.createGain();out.gain.value=0.7;out.connect(AC.destination);const nodes=[],timers=[];
  const lfo=(param,rate,depth)=>{const o=AC.createOscillator();o.frequency.value=rate;const g=AC.createGain();g.gain.value=depth;o.connect(g);g.connect(param);o.start();nodes.push(o)};
  const noise=(type,f,q,vol)=>{const s=AC.createBufferSource();s.buffer=NB;s.loop=true;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=AC.createGain();g.gain.value=vol;s.connect(fl);fl.connect(g);g.connect(out);s.start();nodes.push(s);return{fl,g}};
  const tone=(fr,dur,vol,type,sweep)=>{const t=AC.currentTime;fr.forEach(f=>{const o=AC.createOscillator();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(sweep)o.frequency.exponentialRampToValueAtTime(f*sweep,t+dur);const g=AC.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+0.05)})};
  const every=(a,b,fn)=>{const tick=()=>{if(!playing)return;fn();timers.push(setTimeout(tick,a+Math.random()*(b-a)))};timers.push(setTimeout(tick,Math.random()*a))};
  playing={nodes,timers,out};
  list.forEach(k=>{
    if(k==='rain'){noise('highpass',1200,0.5,0.22);noise('lowpass',500,0.5,0.08)}
    if(k==='wind'){const n=noise('lowpass',400,1,0.12);lfo(n.fl.frequency,0.15,250)}
    if(k==='traffic'){noise('lowpass',220,0.7,0.25);every(3000,9000,()=>tone([420,520],0.35,0.05,'square'))}
    if(k==='birds')every(900,3500,()=>{const n=2+(Math.random()*3|0);for(let i=0;i<n;i++)timers.push(setTimeout(()=>tone([2600+Math.random()*1500],0.09,0.05,'sine',1.4),i*120))});
    if(k==='crickets')every(400,1400,()=>{for(let i=0;i<4;i++)timers.push(setTimeout(()=>tone([4400],0.04,0.025),i*55))});
    if(k==='crowd'){const n=noise('bandpass',650,0.8,0.16);lfo(n.g.gain,0.3,0.05)}
    if(k==='fan'){noise('lowpass',180,0.7,0.12);const o=AC.createOscillator();o.frequency.value=55;const g=AC.createGain();g.gain.value=0.02;o.connect(g);g.connect(out);o.start();nodes.push(o)}
    if(k==='temple_bells')every(5000,11000,()=>tone([880,1320,1760],2.5,0.04));
    if(k==='sea'){const n=noise('lowpass',600,0.7,0.12);lfo(n.g.gain,0.12,0.1)}
  });
  const b=$('soundBtn');b.setAttribute('aria-pressed','true');b.textContent='\u25A0 Stop sound';$('soundMsg').textContent=''}
const SLABEL={rain:'Rain',wind:'Wind',traffic:'Traffic',birds:'Birds',crickets:'Night crickets',crowd:'Crowd chatter',fan:'Fan hum',temple_bells:'Temple bells',sea:'Sea waves'};
function renderSounds(){const box=$('soundList');box.textContent='';SOUNDS.forEach(k=>{const l=document.createElement('label');l.className='tick';const c=document.createElement('input');c.type='checkbox';c.checked=!!(cur&&cur.sounds&&cur.sounds.includes(k));
  c.addEventListener('change',()=>{if(!cur)return;cur.sounds=SOUNDS.filter(x=>x===k?c.checked:cur.sounds.includes(x));if(!cur.locOnly)$('sceneSave').textContent='Not saved yet';if(playing)startSounds(cur.sounds)});l.append(c,document.createTextNode(' '+SLABEL[k]));box.appendChild(l)})}
$('soundBtn').addEventListener('click',()=>{if(playing){stopSounds();return}startSounds(cur&&cur.sounds||[])});
renderSounds();

/* ---------- edit layout ---------- */
const typeSel=$('addType');
function fillTypes(){const v=typeSel.value;typeSel.textContent='';TYPES.slice().sort().forEach(t=>{const op=document.createElement('option');op.value=t;op.textContent=t.replace(/_/g,' ');typeSel.appendChild(op)});
  const ids=Object.keys(customs);if(ids.length){const gr=document.createElement('optgroup');gr.label='Your objects';ids.forEach(id=>{const op=document.createElement('option');op.value='c_'+id;op.textContent=customs[id].name;gr.appendChild(op)});typeSel.appendChild(gr)}if(v)typeSel.value=v}
fillTypes();
$('editBtn').addEventListener('click',()=>{editing=!editing;$('editBtn').setAttribute('aria-pressed',editing);$('editBtn').textContent='Edit layout: '+(editing?'on':'off');$('editBar').hidden=!editing;if(!editing)select(null);else select(sel)});
$('rotBtn').addEventListener('click',()=>{if(!sel)return;const o=sel.userData.o,ch=sel.userData.ch;
  if(ch){ch.facing=((ch.facing+45+180)%360)-180;sel.rotation.y=ch.facing*Math.PI/180}
  else if(!(cur.loc.setting==='interior'&&WALLITEMS.includes(o.type))){o.rot=((o.rot+45+180)%360)-180;sel.rotation.y=o.rot*Math.PI/180}
  changed()});
$('delObj').addEventListener('click',()=>{if(!sel||!cur)return;const o=sel.userData.o,ch=sel.userData.ch;
  if(ch){const i=cur.characters.indexOf(ch);if(i>=0){cur.characters.splice(i,1);charRigs.splice(i,1)}}
  else{const a=sel.userData.arr,i=a.indexOf(o);if(i>=0)a.splice(i,1);if(a===cur.loc.objects)cur.locDirty=true}
  world.remove(sel);select(null);changed()});
$('addObj').addEventListener('click',()=>{if(!cur||!world){$('selName').textContent='Build or open a scene first.';return}
  const t=typeSel.value,o={type:t,x:Math.round(cam.t.x),z:Math.round(Math.min(cam.t.z,6)),rot:0,wall:WALLITEMS.includes(t)?'back':'',color:'',label:'',count:t==='crowd'?6:0,walking:false};
  cur.loc.objects.push(o);cur.locDirty=true;const g=placeObj(o,cur.loc.setting==='interior');g.userData.o=o;g.userData.arr=cur.loc.objects;world.add(g);
  if(!editing)$('editBtn').click();select(g);changed()});

$('moveObj').addEventListener('click',()=>{if(!sel||!sel.userData.o)return;const o=sel.userData.o,arr=sel.userData.arr;o.moving=!o.moving;
  world.remove(sel);const g=placeObj(o,cur.loc.setting==='interior');g.userData.o=o;g.userData.arr=arr;world.add(g);if(arr===cur.loc.objects)cur.locDirty=true;select(g);changed()});

/* ---------- custom objects ---------- */
function cleanCustom(d){if(!d||!Array.isArray(d.parts))return null;const parts=d.parts.slice(0,60).map(p=>({w:clamp(p.w,0.05,40,1),h:clamp(p.h,0.05,40,1),d:clamp(p.d,0.05,40,1),x:clamp(p.x,-40,40,0),y:clamp(p.y,0,40,0.5),z:clamp(p.z,-40,40,0),
  color:isHexS(p.color)?p.color:'#9e9e9e',glow:!!p.glow,ry:clamp(p.ry!==undefined?p.ry:p.rotY,-360,360,0)}));if(!parts.length)return null;return{name:txt(d.name,40)||'Object',desc:txt(d.desc,300),footprint:txt(d.footprint,30)||'',parts}}
function renderCustoms(){const box=$('customList');box.textContent='';const ids=Object.keys(customs);if(!ids.length){box.textContent='No objects made yet.';return}
  ids.forEach(id=>{const sp=document.createElement('span');sp.className='pill';sp.textContent=customs[id].name;box.appendChild(sp)})}
$('makeObj').addEventListener('click',async()=>{const d=$('objDesc').value.trim(),m=$('objMsg');if(d.length<3){m.textContent='Describe the object first.';return}
  if(!sample){m.textContent='Making objects isn\u2019t available in this view.';return}const btn=$('makeObj');btn.disabled=true;m.textContent='Designing the object…';
  try{const r=await sample.json('Design a simple blocky 3D model (like a toy made of rounded boxes) of: "'+d.slice(0,300)+'". It is for a Telugu comedy series. Scale: a person is 5.5 units tall, a door is 7.5 tall. Origin is the floor centre of the object, y is up, the front faces +z. '+
     'Use 3 to 40 boxes; give each box its full size (w,h,d), its CENTRE position (x,y,z, y measured from the floor), a colour and rotY in degrees if needed. Set glow true only for lights or screens. Reply with JSON only: {"name":"short name","footprint":"w x d","parts":[{"w":1,"h":1,"d":1,"x":0,"y":0.5,"z":0,"color":"#rrggbb","glow":false,"rotY":0}]}',{modelTier:'complex'});
    const c=cleanCustom({...r,desc:d});if(!c){m.textContent='The object came back empty. Try describing it differently.';btn.disabled=false;return}
    const id=slugS(c.name)+'-'+Date.now().toString(36);customs[id]=c;fillTypes();renderCustoms();
    if(db){try{await db.collection('objects').doc(id).set(c)}catch(e){m.textContent='Made it, but could not save it.'}}
    if(cur&&world){const o={type:'c_'+id,x:Math.round(cam.t.x),z:Math.round(Math.min(cam.t.z,5)),rot:0,wall:'',color:'',label:'',count:0,walking:false,moving:false};cur.loc.objects.push(o);cur.locDirty=true;const g=placeObj(o,cur.loc.setting==='interior');g.userData.o=o;g.userData.arr=cur.loc.objects;world.add(g);if(!editing)$('editBtn').click();select(g);changed()}
    m.textContent='"'+c.name+'" is ready. It\u2019s in the Add object list and scene reading can use it now.';$('objDesc').value=''}
  catch(e){m.textContent=e&&e.code==='rate_limited'?'Too many tries. Wait a minute.':'Could not make the object. Please try again.'}
  btn.disabled=false});

$('playShots').addEventListener('click',()=>{if(playTimer)stopPlay();else playAll()});
renderCustoms();

/* ---------- copy / rename place ---------- */
$('placeName').addEventListener('input',()=>{if(cur&&cur.locOnly){cur.loc.name=$('placeName').value.slice(0,60);cur.locDirty=true;$('sceneSave').textContent='Not saved yet'}});
$('copyPlace').addEventListener('click',async()=>{if(!cur||!cur.locOnly||!db)return;const l=JSON.parse(JSON.stringify(cur.loc));l.name=(l.name+' (copy)').slice(0,60);const id=slugS(l.name)+'-'+Date.now().toString(36);
  try{await db.collection('locations').doc(id).set({...l,updatedAt:Date.now()});$('sceneSave').textContent='Copied. Open "'+l.name+'" from Saved places to change it.'}catch(e){$('sceneSave').textContent='Could not copy the place.'}});

/* ---------- reel frame ---------- */
document.querySelectorAll('[data-quick]').forEach(b=>b.addEventListener('click',()=>quickPlace(b.dataset.quick)));
$('reelBtn').addEventListener('click',()=>{const f=$('reelFrame'),on=f.hidden;f.hidden=!on;$('reelBtn').setAttribute('aria-pressed',on);$('reelBtn').textContent='Reel frame 9:16: '+(on?'on':'off')});

/* empty stage */
cur=null;buildLocation({setting:'exterior',ground:'grass',objects:[{type:'tree',x:-12,z:-14},{type:'tree',x:12,z:-18},{type:'hills',x:0,z:-110},{type:'road',x:0,z:-4}]},[]);
cur={time:'morning',weather:'clear',mood:'calm',loc:{setting:'exterior'},characters:[]};applyAtmos();cur=null;

/* ---------- background blur for close-ups: soft background, sharp characters ---------- */
const rtA=new THREE.WebGLRenderTarget(4,4),rtB=new THREE.WebGLRenderTarget(2,2);[rtA,rtB].forEach(t=>{t.texture.encoding=THREE.sRGBEncoding;t.texture.minFilter=t.texture.magFilter=THREE.LinearFilter});
const qCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qMat=new THREE.MeshBasicMaterial({toneMapped:false,depthTest:false,depthWrite:false}),qS=new THREE.Scene();qS.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),qMat));
const C2=new THREE.PerspectiveCamera(30,1,0.1,700),divM=new THREE.MeshBasicMaterial({color:0xffffff,depthTest:false,depthWrite:false,toneMapped:false});
function splitRender(){const v=R.getSize(new THREE.Vector2()),w=v.x,h=v.y,sp=SV.cam.split;R.setScissorTest(true);
  C.aspect=(w/2)/h;C.updateProjectionMatrix();R.setViewport(0,0,w/2,h);R.setScissor(0,0,w/2,h);R.render(S,C);
  C2.position.copy(sp.pos);C2.fov=sp.fov||30;C2.aspect=(w/2)/h;C2.updateProjectionMatrix();C2.lookAt(sp.look);const wv=walls.map(x=>x.m.visible);walls.forEach(x=>x.m.visible=!x.test(C2.position));
  R.setViewport(w/2,0,w/2,h);R.setScissor(w/2,0,w/2,h);R.render(S,C2);walls.forEach((x,k)=>x.m.visible=wv[k]);
  R.setScissor(w/2-2,0,4,h);R.setViewport(0,0,w,h);const ac=R.autoClear;R.autoClear=false;R.render(divS,qCam);R.autoClear=ac;R.setScissorTest(false);C.aspect=w/h;C.updateProjectionMatrix()}
const divS=new THREE.Scene();divS.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),divM));
let mbOn=false,rackT=0,lastFoc=null,lastCP=new THREE.Vector3(),lastCL=new THREE.Vector3();
function blurRender(){const sz=R.getDrawingBufferSize(new THREE.Vector2());const w1=Math.max(8,sz.x/4|0),h1=Math.max(8,sz.y/4|0);if(rtA.width!==w1||rtA.height!==h1){rtA.setSize(w1,h1);rtB.setSize(Math.max(4,w1/3|0),Math.max(4,h1/3|0))}
  R.setRenderTarget(rtA);R.render(S,C);qMat.map=rtA.texture;qMat.needsUpdate=true;R.setRenderTarget(rtB);R.render(qS,qCam);
  R.setRenderTarget(null);qMat.map=rtB.texture;qMat.needsUpdate=true;R.render(qS,qCam);
  if(mbOn){mbOn=false;return}
  const foc=SV.cam&&SV.cam.focus,rack=rackT>0;const hid=[];S.children.forEach(o=>{if(o.visible&&!o.isLight&&o!==world){o.visible=false;hid.push(o)}});if(world)world.children.forEach(o=>{if(o.visible&&!o.isLight&&(!(o.userData&&o.userData.isRig)||(foc&&!rack&&o!==foc&&o.position.distanceTo(foc.position)>2.5&&SV.cam.focusOnly))){o.visible=false;hid.push(o)}});
  const bg=S.background,fog=S.fog;S.background=null;S.fog=null;R.autoClear=false;R.shadowMap.autoUpdate=false;R.clearDepth();R.render(S,C);R.autoClear=true;R.shadowMap.autoUpdate=true;S.background=bg;S.fog=fog;hid.forEach(o=>o.visible=true)}

/* ---------- film look: floating dust, dark corners, fade through black ---------- */
const dust=(()=>{const n=90,g=new THREE.BufferGeometry(),p=new Float32Array(n*3),seed=[];for(let i=0;i<n;i++){p[i*3]=(Math.random()-0.5)*30;p[i*3+1]=0.5+Math.random()*10;p[i*3+2]=-14+Math.random()*22;seed.push(Math.random()*6)}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');const gr=x.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,240,210,1)');gr.addColorStop(1,'rgba(255,240,210,0)');x.fillStyle=gr;x.fillRect(0,0,32,32);
  const m=new THREE.PointsMaterial({size:0.16,map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,opacity:0.5,blending:THREE.AdditiveBlending});const pts=new THREE.Points(g,m);pts.frustumCulled=false;S.add(pts);return{pts,p,seed,n}})();
function weatherTick(dt,t){crowdRigs.forEach(r=>{if(r.reactDelay>0){r.reactDelay-=dt;if(r.reactDelay<=0){const kind=r.reactKind,E={laugh:'laughing',shocked:'shocked',cheer:'happy'}[kind];r.reactT=2.4;r.nodT=0.3;r.prevExpr=r.prevExpr||r.expr;r.prevPose=r.prevPose||r.pose;setExpr(r,E);
      if(r.pose!=='sit'&&r.pose!=='fall')setPose(r,kind==='cheer'?'wave':kind==='shocked'?'hold_head':'clap');if(r.savedRot==null)r.savedRot=r.g.rotation.y;if(r.cw)r.g.rotation.y=0}}if(r.reactT>0){r.reactT-=dt;animRig(r,t,false);if(r.reactT<=0){setExpr(r,r.prevExpr||'neutral');setPose(r,r.cw?'walk':(r.prevPose||'stand'));r.prevExpr=null;r.prevPose=null;if(r.savedRot!=null)r.g.rotation.y=r.savedRot}}});
  if(rain&&cur&&cur.loc){thunderT-=dt;if(thunderT<=0){flashT=0.32;thunderT=6+Math.random()*8}}if(flashT>0){flashT-=dt;const on=(flashT>0.22||(flashT>0.05&&flashT<0.12));hemi.intensity=(hemi.userData.base||hemi.intensity)*(on?4:1);if(!hemi.userData.base)hemi.userData.base=hemi.intensity/(on?4:1)}else if(hemi.userData.base){hemi.intensity=hemi.userData.base;hemi.userData.base=0}
  const windy=cur&&cur.loc&&cur.loc.setting!=='interior'&&(rain||cur.weather==='cloudy'||(cur.sounds||[]).includes('wind'));if(windy&&!leaves){const n=60,g=new THREE.BufferGeometry(),p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(Math.random()-0.5)*50;p[i*3+1]=Math.random()*8;p[i*3+2]=-14+Math.random()*24}g.setAttribute('position',new THREE.BufferAttribute(p,3));
    leaves=new THREE.Points(g,new THREE.PointsMaterial({size:0.35,color:'#8d7a3a',transparent:true,opacity:0.85}));leaves.frustumCulled=false;S.add(leaves)}if(!windy&&leaves){S.remove(leaves);leaves=null}
  if(leaves){const p=leaves.geometry.attributes.position.array;for(let i=0;i<p.length;i+=3){p[i]+=dt*(7+Math.sin(i)*2);p[i+1]+=Math.sin(t*3+i)*dt*1.2-dt*0.6;if(p[i]>25||p[i+1]<0.1){p[i]=-25;p[i+1]=1+Math.random()*7}}leaves.geometry.attributes.position.needsUpdate=true}}
function dustTick(dt,t){weatherTick(dt,t);const{p,seed,n,pts}=dust;for(let i=0;i<n;i++){p[i*3]+=Math.sin(t*0.3+seed[i])*dt*0.15+dt*0.05;p[i*3+1]+=Math.sin(t*0.5+seed[i]*2)*dt*0.12;if(p[i*3]>15)p[i*3]=-15}
  pts.geometry.attributes.position.needsUpdate=true;pts.material.opacity=0.35+Math.sin(t*0.8)*0.12}
const ovS=new THREE.Scene(),vigTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const gr=x.createRadialGradient(128,128,60,128,128,182);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,0.6)');x.fillStyle=gr;x.fillRect(0,0,256,256);return new THREE.CanvasTexture(c)})();
const vigM=new THREE.MeshBasicMaterial({map:vigTex,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}),fadeM=new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0,depthTest:false,depthWrite:false,toneMapped:false});
[vigM,fadeM].forEach((m,k)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);q.renderOrder=k;ovS.add(q)});grainQ=new THREE.Mesh(new THREE.PlaneGeometry(2,2),grainM);grainQ.renderOrder=3;ovS.add(grainQ);
const flares=[[0.55,'#fff2cc',0.55],[0.18,'#ffd28a',0.3],[0.1,'#9fd3ff',0.25],[0.26,'#ffb36b',0.18],[0.06,'#ffffff',0.3]].map(([s0,c,o],k)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowTex2,color:c,transparent:true,blending:THREE.AdditiveBlending,depthTest:false,depthWrite:false,toneMapped:false,opacity:0}));m.userData={s0,o,k};m.renderOrder=2;ovS.add(m);return m});
function flareTick(on){const sv=SV;let vis=0,x=0,y=0;if(on&&movieLook&&cur&&cur.loc.setting!=='interior'&&cur.time!=='night'&&cur.weather!=='rain'&&cur.weather!=='fog'){const d=sun.position.clone().sub(sun.target.position).normalize(),p=C.position.clone().addScaledVector(d,200).project(C);if(p.z<1&&Math.abs(p.x)<1.25&&Math.abs(p.y)<1.25){x=p.x;y=p.y;vis=Math.max(0,1-Math.hypot(p.x,p.y)/1.5)}}
  const asp=R.domElement.clientWidth/Math.max(1,R.domElement.clientHeight);flares.forEach(m=>{const t=[0,0.35,0.7,1.1,1.5][m.userData.k];m.position.set(x*(1-t),y*(1-t),0);m.scale.set(m.userData.s0/asp*2,m.userData.s0*2,1);m.material.opacity=vis*m.userData.o})}
function overlay(f){fadeM.opacity=Math.max(0,Math.min(1,f));const ac=R.autoClear;R.autoClear=false;R.render(ovS,qCam);R.autoClear=ac}

/* ---------- viewer API for the Direction tab ---------- */
const dirPos=new THREE.Vector3(0,8,30),dirLook=new THREE.Vector3(0,3,0);
let step2Cur=null,dirLoaded=false;
const SV={cam:null,hooks:[],
  host(el){if(st===el)return;if(el===st0){st0.insertBefore(R.domElement,st0.firstChild)}else el.insertBefore(R.domElement,el.firstChild);st=el;ro.observe(el);size()},
  scenes:()=>scenes,locs:()=>locs,rm:()=>RM,
  current:()=>{const c=dirLoaded?step2Cur:cur;return c&&c.loc&&c.loc.objects&&c.loc.objects.length?c:null},
  load(sc){if(!dirLoaded){step2Cur=cur;dirLoaded=true}stopSounds();charRigs.forEach(r=>world&&world.remove(r.g));charRigs=[];
    const loc=sc.loc;cur={...sc,characters:[],shots:[],loc,sounds:[]};buildLocation(loc,sc.extraObjects||[]);applyAtmos();return world},
  add(o){if(world)world.add(o)},remove(o){if(world)world.remove(o)},
  fans(on){fansOn=!!on},
  setPR(n){prLocked=!!n;if(n){sun.shadow.mapSize.set(2048,2048);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}R.setPixelRatio(n||[1,1.5,Math.min(window.devicePixelRatio||1,2.5)][perfLvl]);size()},
  crowdReact(kind){const E={laugh:'laughing',shocked:'shocked',cheer:'happy'}[kind];if(!E)return;crowdRigs.forEach((r,k)=>{r.reactDelay=0.22+k*0.07+Math.random()*0.12;r.reactKind=kind})},
  crowdCalm(){crowdRigs.forEach(r=>{r.reactDelay=0;if(r.reactT>0){r.reactT=0;setExpr(r,r.prevExpr||'neutral');setPose(r,r.cw?'walk':(r.prevPose||'stand'));r.prevExpr=null;r.prevPose=null;if(r.savedRot!=null)r.g.rotation.y=r.savedRot}})},
  rain(on){if(on)makeRain();else if(rain){S.remove(rain);rain=null}},
  setTime(tm){if(cur&&TIMES.includes(tm)&&cur.time!==tm){cur.time=tm;applyAtmos()}},
  lights(on){if(!on&&!lightsSaved){lightsSaved={h:hemi.intensity,s:sun.intensity,p:pLights.map(l=>l.intensity),g:glows.map(g=>g.visible),bg:S.background,ex:R.toneMappingExposure};
      hemi.intensity=Math.max(0.1,lightsSaved.h*0.12);sun.intensity=lightsSaved.s*0.05;pLights.forEach(l=>l.intensity=0);glows.forEach(g=>g.visible=false);eGlows.forEach(g=>{if(!g.userData.sun)g.visible=false});if(cur&&cur.loc&&cur.loc.setting==='interior')S.background=new THREE.Color('#05060a')}
    else if(on&&lightsSaved){eGlows.forEach(g=>g.visible=true);const L=lightsSaved;hemi.intensity=L.h;sun.intensity=L.s;pLights.forEach((l,k)=>l.intensity=L.p[k]!=null?L.p[k]:l.intensity);glows.forEach((g,k)=>g.visible=L.g[k]!=null?L.g[k]:true);S.background=L.bg;R.toneMappingExposure=L.ex;lightsSaved=null}},
  snap(c,w){const cw=st.clientWidth||300,ch=st.clientHeight||300,h=Math.round(w*ch/cw);const tc=new THREE.PerspectiveCamera(c.fov||40,cw/ch,0.1,700);tc.position.copy(c.pos);tc.lookAt(c.look);if(c.roll)tc.rotateZ(c.roll);
    const wv=walls.map(x=>x.m.visible);walls.forEach(x=>x.m.visible=!x.test(tc.position));if(world)world.updateMatrixWorld(true);R.render(S,tc);
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d').drawImage(R.domElement,0,0,w,h);walls.forEach((x,k)=>x.m.visible=wv[k]);try{return cv.toDataURL('image/jpeg',0.7)}catch(e){return ''}},
  release(){SV.host(st0);SV.cam=null;if(dirLoaded){dirLoaded=false;if(step2Cur&&step2Cur.loc)show(step2Cur);else{cur=null}}}};
SV.drivers=()=>drivers;SV.movie=v=>{movieLook=!!v};SV.isRain=()=>!!rain;SV.nameSprite=nameSprite;
/* hit effect: dust puff + a comic star */
const hitFxs=[];const starTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.translate(64,64);x.beginPath();for(let i=0;i<20;i++){const r=i%2?26:58,a=i*Math.PI/10;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.fillStyle='#ffd23f';x.fill();x.lineWidth=6;x.strokeStyle='#e8501c';x.stroke();return new THREE.CanvasTexture(c)})();
SV.hit=(x,y,z,star)=>{const grp=new THREE.Group();grp.position.set(x,y,z);S.add(grp);const parts=[];for(let i=0;i<9;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(0.22,8,6),new THREE.MeshStandardMaterial({color:'#d8cbb0',transparent:true,opacity:0.8,roughness:1}));const a=i/9*Math.PI*2;m.userData.v=new THREE.Vector3(Math.cos(a)*2.4,0.6+Math.random()*0.8,Math.sin(a)*2.4);m.position.y=-1.8;grp.add(m);parts.push(m)}
  let sp=null;if(star){sp=new THREE.Sprite(new THREE.SpriteMaterial({map:starTex,transparent:true,depthTest:false}));sp.scale.set(0.1,0.1,1);sp.position.y=0.8;grp.add(sp)}hitFxs.push({grp,parts,sp,t:0})};
SV.spray=(x,y,z,dx,dz,col)=>{const grp=new THREE.Group();grp.position.set(x,y,z);S.add(grp);const parts=[];for(let i=0;i<18;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(0.09,6,5),new THREE.MeshStandardMaterial({color:col||'#c8a46e',transparent:true,opacity:0.9,roughness:0.3}));m.userData.v=dx||dz?new THREE.Vector3(dx*(4+Math.random()*3)+(Math.random()-0.5)*1.5,1+Math.random()*1.5,dz*(4+Math.random()*3)+(Math.random()-0.5)*1.5):new THREE.Vector3((Math.random()-0.5)*2.5,-2-Math.random()*3,(Math.random()-0.5)*2.5);m.userData.g=1;grp.add(m);parts.push(m)}hitFxs.push({grp,parts,sp:null,t:0,spray:true})};
SV.hitTick=dt=>{for(let k=hitFxs.length-1;k>=0;k--){const H=hitFxs[k];H.t+=dt;const p=H.t/0.6;H.parts.forEach(m=>{if(m.userData.g)m.userData.v.y-=dt*9;m.position.addScaledVector(m.userData.v,dt);m.scale.setScalar(1+p*1.6);m.material.opacity=0.8*(1-p)});if(H.sp){const s=p<0.25?p/0.25*1.8:1.8;H.sp.scale.set(s,s,1);H.sp.material.opacity=p<0.6?1:1-(p-0.6)/0.4;H.sp.material.rotation=p*0.6}
  if(p>=1){S.remove(H.grp);H.parts.forEach(m=>{m.geometry.dispose();m.material.dispose()});if(H.sp)H.sp.material.dispose();hitFxs.splice(k,1)}}};
/* title / end card drawn over the picture (also goes into the recorded video) */
let cardM=null,cardTarget=0;SV.card=(title,sub)=>{if(!title){cardTarget=0;return}const sz=R.getSize(new THREE.Vector2()),W=1024,H=Math.round(1024*sz.y/Math.max(1,sz.x));const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const gr=x.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#1a1440');gr.addColorStop(1,'#3a1c6e');x.fillStyle=gr;x.fillRect(0,0,W,H);x.textAlign='center';x.textBaseline='middle';
  let fs=Math.min(120,W*0.9/Math.max(4,title.length*0.55));x.font='900 '+fs+'px "Lilita One", "Arial Black", sans-serif';x.fillStyle='#ffcf33';x.strokeStyle='#1a1440';x.lineWidth=fs*0.14;
  const words=title.split(' '),lines=[];let cur='';words.forEach(w=>{const t=cur?cur+' '+w:w;if(x.measureText(t).width>W*0.86&&cur){lines.push(cur);cur=w}else cur=t});if(cur)lines.push(cur);
  lines.forEach((t,i)=>{const yy=H/2+(i-(lines.length-1)/2)*fs*1.15-(sub?fs*0.4:0);x.strokeText(t,W/2,yy);x.fillText(t,W/2,yy)});if(sub){x.font='700 '+Math.round(fs*0.42)+'px sans-serif';x.fillStyle='#ffffffdd';x.fillText(sub,W/2,H/2+lines.length*fs*0.6+fs*0.3)}
  const tex=new THREE.CanvasTexture(c);tex.encoding=THREE.sRGBEncoding;if(!cardM){cardM=new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:0,depthTest:false,depthWrite:false,toneMapped:false});const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),cardM);q.renderOrder=5;ovS.add(q)}else{if(cardM.map)cardM.map.dispose();cardM.map=tex;cardM.needsUpdate=true}cardTarget=1};
SV.cardTick=dt=>{if(cardM){cardM.opacity+=(cardTarget-cardM.opacity)*Math.min(1,dt*8)}};SV.setGrade=n=>{setGrade(n);[ovS,qS].forEach(sc=>sc.traverse(o=>{if(o.material)o.material.needsUpdate=true}))};SV.bus=(m,inst)=>drivers.filter(q=>q.type==='bus').forEach(q=>q.cmd(m,inst));SV.busInfo=()=>{const D=drivers.find(q=>q.type==='bus'&&q.stopPos&&q.stopPos());if(!D)return null;return{pos:D.stopPos(),dir:D.dirv.clone(),left:new THREE.Vector3(D.dirv.z,0,-D.dirv.x),len:D.len}};SV.crowdRigs=()=>crowdRigs;SV.reAtmos=()=>applyAtmos();window.studioSV=SV;
{const _po=placeObj;placeObj=function(o,i){const g=_po(o,i);if(o&&o.size&&o.size!==1)g.scale.setScalar(o.size);return g}}
/* ===== Step 2 place tools ===== */
const LABELABLE=Object.keys(P).filter(k=>String(P[k]).includes('o.label'));
let manyOn=false,many=[],manyBoxes=[],walkOn=false;const walker={x:0,z:4},TIMES4=['morning','noon','evening','night'];
function relook(){if(!cur)return;const keep=sel&&sel.userData.o;buildLocation(cur.loc,cur.extraObjects);placeChars(cur.characters);applyAtmos();cur.locDirty=true;$('sceneSave').textContent='Not saved yet';select(null);clearMany()}
function clearMany(){manyBoxes.forEach(b=>S.remove(b));manyBoxes=[];many=[];updMany()}
function updMany(){const n=many.length;const el=$('manyInfo');if(el)el.textContent=manyOn?(n?n+' selected. Drag one to move all.':'Tap things to add them to the group.'):'';['manyCopy','manyDel','setSave'].forEach(id=>{const b=$(id);if(b)b.disabled=!n});}
function objG(o){let f=null;world&&world.children.forEach(g=>{if(g.userData&&g.userData.o===o)f=g});return f}
function addObjG(o){const g=placeObj(o,cur.loc.setting==='interior');g.userData.o=o;g.userData.arr=cur.loc.objects;world.add(g);return g}
function overlapCheck(g){if(!g||!g.userData.o||WALLITEMS.includes(g.userData.o.type))return'';const b=new THREE.Box3().setFromObject(g);b.min.y=Math.max(b.min.y,0.05);b.expandByScalar(-0.15);let hit='';world.children.forEach(h=>{if(hit||h===g||!h.userData||!h.userData.o)return;const t=h.userData.o.type;if(['road','footpath','rug','hills','field','platform','railway_track','pandal','crowd','puddle','river','pond'].includes(t)||WALLITEMS.includes(t))return;const b2=new THREE.Box3().setFromObject(h);if(b.intersectsBox(b2))hit=t.replace(/_/g,' ')});return hit}
function snapObj(g){const o=g.userData.o;if(!o||WALLITEMS.includes(o.type))return;o.x=Math.round(o.x*2)/2;o.z=Math.round(o.z*2)/2;if(cur.loc.setting==='interior'){const b=new THREE.Box3().setFromObject(g),hw=(b.max.x-b.min.x)/2,hd=(b.max.z-b.min.z)/2;if(o.x-hw<-RM.hw+1.2)o.x=-RM.hw+hw+0.05;if(o.x+hw>RM.hw-1.2)o.x=RM.hw-hw-0.05;if(o.z-hd<RM.bz+1.2)o.z=RM.bz+hd+0.05}o.rot=Math.round((o.rot||0)/15)*15;g.position.set(o.x,0,o.z);g.rotation.y=o.rot*Math.PI/180}
function showSel(){const g=sel,o=g&&g.userData.o;const lb=$('lblRow');if(lb){lb.hidden=!(o&&LABELABLE.includes(o.type));if(o)$('lblIn').value=o.label||''}['bigObj','smallObj'].forEach(id=>{const b=$(id);if(b)b.disabled=!o});const w=overlapCheck(g);if(selBox)selBox.material.color.set(w?0xff4d4d:0xffcf33);const ov=$('ovWarn');if(ov)ov.textContent=w?'⚠ It goes through the '+w+'. Move it a little.':''}
{const _sel=select;select=function(g){_sel(g);try{showSel()}catch(e){}}}
st.addEventListener('pointerdown',e=>{if(!(editing&&manyOn&&cur))return;const g=pick(e);if(!g||!g.userData.o)return;e.stopImmediatePropagation();const k=many.indexOf(g);if(k>=0&&!e.detail){}
  if(k<0){many.push(g);const bh=new THREE.BoxHelper(g,0x2de2e6);S.add(bh);manyBoxes.push(bh)}setNdc(e);ray.ray.intersectPlane(floorPlane,hitP);grab=null;manyGrab={p:hitP.clone(),st:many.map(m=>m.position.clone()),moved:false};updMany()},true);
let manyGrab=null;
st.addEventListener('pointermove',e=>{if(!manyGrab)return;e.stopImmediatePropagation();setNdc(e);if(!ray.ray.intersectPlane(floorPlane,hitP))return;const dx=hitP.x-manyGrab.p.x,dz=hitP.z-manyGrab.p.z;many.forEach((g,i)=>{const o=g.userData.o;if(WALLITEMS.includes(o.type)&&cur.loc.setting==='interior')return;o.x=clamp(manyGrab.st[i].x+dx,-80,80,0);o.z=clamp(manyGrab.st[i].z+dz,-120,30,0);g.position.set(o.x,0,o.z)});manyBoxes.forEach(b=>b.update());manyGrab.moved=true},true);
const manyEnd=()=>{if(manyGrab){if(manyGrab.moved){many.forEach(g=>snapObj(g));manyBoxes.forEach(b=>b.update());cur.locDirty=true;$('sceneSave').textContent='Not saved yet'}manyGrab=null}};st.addEventListener('pointerup',manyEnd,true);st.addEventListener('pointercancel',manyEnd,true);
/* snap + overlap after dragging one thing; two-finger turn and pinch size */
st.addEventListener('pointerup',()=>{if(sel&&sel.userData.o&&editing&&!manyOn){snapObj(sel);if(selBox)selBox.update();showSel()}});
const tp=new Map();let pinch=null;
st.addEventListener('pointerdown',e=>{tp.set(e.pointerId,{x:e.clientX,y:e.clientY});if(tp.size===2&&editing&&sel&&sel.userData.o){const[a,b]=[...tp.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),ang:Math.atan2(b.y-a.y,b.x-a.x),size:sel.userData.o.size||1,rot:sel.userData.o.rot||0};grab=null;drag=null}});
st.addEventListener('pointermove',e=>{if(!tp.has(e.pointerId))return;tp.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pinch&&tp.size===2&&sel&&sel.userData.o){const[a,b]=[...tp.values()],o=sel.userData.o;const d=Math.hypot(a.x-b.x,a.y-b.y),ang=Math.atan2(b.y-a.y,b.x-a.x);o.size=+clamp(pinch.size*d/Math.max(20,pinch.d),0.3,3,1).toFixed(2);sel.scale.setScalar(o.size);if(!WALLITEMS.includes(o.type)){o.rot=Math.round(pinch.rot-(ang-pinch.ang)*180/Math.PI);sel.rotation.y=o.rot*Math.PI/180}if(selBox)selBox.update();grab=null;drag=null}});
const tpEnd=e=>{tp.delete(e.pointerId);if(tp.size<2&&pinch){pinch=null;changed();showSel()}};st.addEventListener('pointerup',tpEnd);st.addEventListener('pointercancel',tpEnd);
/* walking inside */
const wk={f:0,t:0};function walkTick(dt){if(!walkOn)return;want.yaw+=wk.t*dt*70;const a=want.yaw*Math.PI/180;walker.x-=Math.sin(a)*wk.f*dt*7;walker.z-=Math.cos(a)*wk.f*dt*7;if(cur&&cur.loc.setting==='interior'){walker.x=clamp(walker.x,-RM.hw+1,RM.hw-1,0);walker.z=clamp(walker.z,RM.bz+1,RM.fz-0.5,0)}else{walker.x=clamp(walker.x,-70,70,0);walker.z=clamp(walker.z,-100,25,0)}
  C.position.set(walker.x,5.2,walker.z);C.lookAt(walker.x-Math.sin(a)*10,4.6-(want.h-8)*0.15,walker.z-Math.cos(a)*10)}
SV.hooks2=SV.hooks2||[];
function wire2(){const q=id=>$(id);if(!q('plFloor'))return;
  FLOORS.forEach(f=>{const o=document.createElement('option');o.value=f;o.textContent=f.replace('_',' ');q('plFloor').appendChild(o)});GROUNDS.forEach(f=>{const o=document.createElement('option');o.value=f;o.textContent=f;q('plGround').appendChild(o)});
  const sync=()=>{if(!cur)return;const it=cur.loc.setting==='interior';q('plFloorL').hidden=!it;q('plWallRow').hidden=!it;q('plGroundL').hidden=it;q('plRoomRow').hidden=!it;q('plFloor').value=cur.loc.floor||'tiles';q('plGround').value=cur.loc.ground||'grass';q('plWallC').value=cur.loc.wallColor||'#e8dcc4';q('plWallS').value=cur.loc.wallStyle||'paint';const ti=Math.max(0,TIMES4.indexOf(cur.time));q('plTime').value=ti;q('plTimeL').textContent=['\u{1F305} Morning','☀️ Noon','\u{1F307} Evening','\u{1F319} Night'][ti];renderSets()};
  window.addEventListener('studio-place-shown',sync);setInterval(()=>{if(cur&&q('placeLook')&&q('placeLook').open&&q('plTime').dataset.cur!==cur.time+cur.loc.name){q('plTime').dataset.cur=cur.time+cur.loc.name;sync()}},800);
  q('plFloor').addEventListener('change',e=>{if(!cur)return;cur.loc.floor=e.target.value;relook()});q('plGround').addEventListener('change',e=>{if(!cur)return;cur.loc.ground=e.target.value;relook()});
  q('plWallC').addEventListener('change',e=>{if(!cur)return;cur.loc.wallColor=e.target.value;relook()});q('plWallS').addEventListener('change',e=>{if(!cur)return;cur.loc.wallStyle=e.target.value;relook()});
  q('plTime').addEventListener('input',e=>{if(!cur)return;cur.time=TIMES4[+e.target.value];if($('aTime'))$('aTime').value=cur.time;applyAtmos();sync();$('sceneSave').textContent='Not saved yet'});
  const addNew=(o)=>{cur.loc.objects.push(o);cur.locDirty=true;const g=addObjG(o);if(!editing)$('editBtn').click();select(g);changed()};
  q('plRoom2').addEventListener('click',()=>{if(!cur)return;addNew({type:'doorway_wall',x:0,z:(RM.bz+RM.fz)/2,rot:90,wall:'',color:'',label:'',count:0,walking:false,moving:false})});
  q('plRoomL').addEventListener('click',()=>{if(!cur)return;const x=RM.hw*0.45;addNew({type:'inner_wall',x,z:RM.bz+5,rot:90,wall:'',color:'',label:'',count:0,walking:false,moving:false});addNew({type:'inner_wall',x:x+5,z:RM.bz+10,rot:0,wall:'',color:'',label:'',count:0,walking:false,moving:false})});
  q('plStairs').addEventListener('click',()=>{if(!cur)return;addNew({type:'stairs',x:-RM.hw+3,z:RM.bz+6,rot:0,wall:'',color:'',label:'',count:0,walking:false,moving:false});addNew({type:'balcony',x:-RM.hw+3,z:RM.bz+1,rot:0,wall:'',color:'',label:'',count:0,walking:false,moving:false})});
  q('plWalk').addEventListener('click',()=>{walkOn=!walkOn;q('plWalk').setAttribute('aria-pressed',walkOn);q('plWalk').textContent=walkOn?'✕ Stop walking':'\u{1F6B6} Walk inside';q('plPad').hidden=!walkOn;if(walkOn){walker.x=cam.t.x;walker.z=Math.min(cam.t.z+4,cur&&cur.loc.setting==='interior'?RM.fz-1:20)}});
  q('plPad').querySelectorAll('button').forEach(b=>{const k=b.dataset.w;const on=v=>{if(k==='f')wk.f=v;if(k==='b')wk.f=-v;if(k==='l')wk.t=v;if(k==='r')wk.t=-v};b.addEventListener('pointerdown',e=>{e.preventDefault();on(1)});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>on(0)))});
  /* edit bar extras */
  q('lblIn').addEventListener('change',()=>{if(!sel||!sel.userData.o)return;const o=sel.userData.o;o.label=q('lblIn').value.slice(0,40);const arr=sel.userData.arr;world.remove(sel);const g=placeObj(o,cur.loc.setting==='interior');g.userData.o=o;g.userData.arr=arr;world.add(g);select(g);if(arr===cur.loc.objects)cur.locDirty=true;changed()});
  const resize=k=>{if(!sel||!sel.userData.o)return;const o=sel.userData.o;o.size=+clamp((o.size||1)*k,0.3,3,1).toFixed(2);sel.scale.setScalar(o.size);changed();showSel()};q('bigObj').addEventListener('click',()=>resize(1.15));q('smallObj').addEventListener('click',()=>resize(1/1.15));
  q('manyOn').addEventListener('click',()=>{manyOn=!manyOn;q('manyOn').setAttribute('aria-pressed',manyOn);q('manyOn').textContent=manyOn?'☑ Select many: on':'☐ Select many: off';if(!manyOn)clearMany();else select(null);updMany()});
  q('manyCopy').addEventListener('click',()=>{if(!many.length)return;const neu=many.map(g=>({...JSON.parse(JSON.stringify(g.userData.o)),x:g.userData.o.x+3,z:g.userData.o.z+2}));clearMany();neu.forEach(o=>{cur.loc.objects.push(o);const g=addObjG(o);many.push(g);const bh=new THREE.BoxHelper(g,0x2de2e6);S.add(bh);manyBoxes.push(bh)});cur.locDirty=true;changed();updMany()});
  q('manyDel').addEventListener('click',()=>{many.forEach(g=>{const a=g.userData.arr,i=a.indexOf(g.userData.o);if(i>=0)a.splice(i,1);world.remove(g)});cur.locDirty=true;clearMany();changed()});
  q('setSave').addEventListener('click',()=>{if(!many.length)return;const nm=(q('setName').value||'').trim()||'My set '+(loadSets().length+1);const os=many.map(g=>g.userData.o).filter(o=>!WALLITEMS.includes(o.type)||cur.loc.setting!=='interior');if(!os.length)return;const cx=os.reduce((a,o)=>a+o.x,0)/os.length,cz=os.reduce((a,o)=>a+o.z,0)/os.length;
    const sets=loadSets();sets.unshift({name:nm.slice(0,30),objs:os.map(o=>({...JSON.parse(JSON.stringify(o)),x:+(o.x-cx).toFixed(2),z:+(o.z-cz).toFixed(2)}))});try{localStorage.setItem('studio-sets',JSON.stringify(sets.slice(0,20)))}catch(e){}q('setName').value='';q('setMsg').textContent='Saved “'+nm+'”. Find it in ⭐ My sets.';renderSets()});
  sync()}
function loadSets(){try{return JSON.parse(localStorage.getItem('studio-sets')||'[]')}catch(e){return[]}}
function renderSets(){const box=$('plSets');if(!box)return;box.textContent='';const sets=loadSets();if(!sets.length){box.appendChild(Object.assign(document.createElement('p'),{className:'state small',textContent:'No sets yet.'}));return}
  sets.forEach((st2,i)=>{const b=document.createElement('button');b.type='button';b.textContent='➕ '+st2.name+' ('+st2.objs.length+')';b.addEventListener('click',()=>{if(!cur||!world)return;const bx=Math.round(cam.t.x),bz=Math.round(Math.min(cam.t.z,4));st2.objs.forEach(o0=>{const o={...o0,x:clamp(bx+o0.x,-80,80,0),z:clamp(bz+o0.z,-120,30,0)};if(!validType(o.type))return;cur.loc.objects.push(o);addObjG(o)});cur.locDirty=true;changed()});
    const d=document.createElement('button');d.type='button';d.className='warn';d.textContent='✕';d.setAttribute('aria-label','Delete set '+st2.name);d.addEventListener('click',()=>{const s2=loadSets();s2.splice(i,1);try{localStorage.setItem('studio-sets',JSON.stringify(s2))}catch(e){}renderSets()});const w=document.createElement('span');w.className='setchip';w.append(b,d);box.appendChild(w)})}
try{wire2()}catch(e){console.error(e)};
window.addEventListener('hashchange',()=>{if(location.hash==='#direction')return;if(st!==st0||dirLoaded)SV.release()});
}
