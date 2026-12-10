/* Shared kit: options, materials, rounded blocks, character builder */
/* ---------- options ---------- */
const OPT={
  style:['blocky','smooth'],
  hair:['bald','short','spiky','messy','swept','puff','ponytail','long','bun','curly','side_part','plait'],
  facial:['none','mustache','beard','stubble','curled_mustache','thin_mustache','goatee','sideburns'],
  brows:['normal','angry','raised'],
  eyes:['normal','glasses','sunglasses'],
  mouth:['smile','grin','flat'],
  top:['shirt','tshirt','hoodie','kurta','saree'],
  bottom:['pants','jeans','shorts','panche','dhoti'],
  accessory:['none','headphones','chain','cap','pens','bindi','watch','tilak','earrings','towel','school_bag','bangles'],
  pattern:['plain','checks','stripes','print','border'],
  body:['slim','normal','chubby','thin','potbelly','muscular'],
  nose:['normal','small','big','round'],ears:['normal','small','big'],feet:['auto','shoes','chappals','sports','barefoot'],sleeves:['auto','half','full','rolled'],fit:['tucked','untucked'],age:['adult','old'],headwear:['none','gandhi_cap','turban','head_towel','flower','jasmine'],
  eyeShape:['round','sleepy','sharp','small'],eyeColor:['brown','black','blue','green','grey'],lashes:['no','yes'],lips:['normal','full','red'],freckles:['no','yes'],dimples:['no','yes'],headSize:['normal','small','big','huge'],armLen:['normal','short','long'],belly:['normal','flat','big'],cute:['no','yes'],
  faceStyle:['3d','drawn'],inkColor:['black','brown','blue'],inkWeight:['normal','thin','bold'],drawEye:['normal','small','big'],
  species:['human','monkey','dog','cat']
};
const COLORS=['skin','hairColor','topColor','bottomColor'];
const DEF={style:'blocky',faceStyle:'3d',inkColor:'black',inkWeight:'normal',drawEye:'normal',eyeShape:'round',eyeColor:'brown',lashes:'no',lips:'normal',freckles:'no',dimples:'no',headSize:'normal',armLen:'normal',belly:'normal',cute:'no',species:'human',skin:'#c68a5e',hair:'short',hairColor:'#1c120c',facial:'none',brows:'normal',eyes:'normal',mouth:'smile',top:'tshirt',topColor:'#f2c230',bottom:'pants',bottomColor:'#2d3a5e',accessory:'none',body:'normal',pattern:'plain',nose:'normal',ears:'normal',feet:'auto',sleeves:'auto',fit:'tucked',age:'adult',headwear:'none'};
const FIELDS=[['style','Style (blocky or smooth cartoon)'],['faceStyle','Face: 3D or drawn ink face'],['inkColor','Ink colour (drawn face)'],['inkWeight','Ink lines (drawn face)'],['drawEye','Eye size (drawn face)'],['eyeShape','Eye shape (smooth)'],['eyeColor','Eye colour (smooth)'],['lashes','Eyelashes (smooth)'],['lips','Lips (smooth)'],['freckles','Freckles (smooth)'],['dimples','Dimples (smooth)'],['headSize','Head size (smooth)'],['armLen','Arm length (smooth)'],['belly','Belly (smooth)'],['cute','Cute mode: big head (smooth)'],['species','Type'],['skin','Skin / fur colour'],['body','Body'],['hair','Hair'],['hairColor','Hair colour'],['brows','Eyebrows'],['eyes','Eyes'],['mouth','Mouth'],['facial','Mustache / beard'],['nose','Nose'],['ears','Ears'],['age','Age look'],['headwear','On the head'],['top','Top'],['topColor','Top colour'],['pattern','Cloth pattern'],['bottom','Bottom'],['bottomColor','Bottom colour'],['sleeves','Sleeves'],['fit','Shirt'],['feet','Footwear'],['accessory','Extra']];
const isHex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
function cleanLook(l){const o={};l=l&&typeof l==='object'?l:{};
  for(const k in DEF){const v=l[k];o[k]=COLORS.includes(k)?(isHex(v)?v.toLowerCase():DEF[k]):(OPT[k]&&OPT[k].includes(v)?v:DEF[k])}return o}
const str=(v,n)=>typeof v==='string'?v.slice(0,n):'';
function cleanChar(id,d){d=d||{};return{id,name:str(d.name,40)||'Unnamed',role:str(d.role,60),about:str(d.about,600),
  lines:Array.isArray(d.lines)?d.lines.filter(x=>typeof x==='string').slice(0,30).map(x=>x.slice(0,200)):[],
  look:cleanLook(d.look),photo:typeof d.photo==='string'&&d.photo.startsWith('data:image/')?d.photo:'',updatedAt:typeof d.updatedAt==='number'?d.updatedAt:0}}

const mats={},GEO={};
let KBLOB=null;
/* small things a character can hold in the right hand */
const PROPS={phone:'Phone',tea_glass:'Tea glass',book:'Book',bag:'Bag',stick:'Stick',newspaper:'Newspaper',umbrella:'Umbrella',cricket_bat:'Cricket bat',plate:'Plate of food',rose:'Rose',gift:'Gift box',mirror:'Mirror',bucket:'Bucket',slipper:'Slipper',paper_ball:'Paper ball'};
function setProp(rig,type){if(rig.prop&&rig.prop.type===type)return;if(rig.prop){rig.armR.remove(rig.prop.g);rig.prop=null}if(!type||!PROPS[type])return;const g=new THREE.Group();g.position.set(0,-1.95,0.25);
  if(type==='phone'){box(0.42,0.75,0.08,'#212121',0,0,0.05,g);const sc=box(0.36,0.62,0.02,'#64b5f6',0,0,0.1,g);sc.material=new THREE.MeshStandardMaterial({color:'#64b5f6',emissive:'#8fc8ff',emissiveIntensity:0.9,roughness:0.3});sc.userData.phone=1}
  if(type==='tea_glass'){box(0.32,0.45,0.32,'#fff3e0',0,0.15,0.1,g);box(0.3,0.3,0.3,'#a1662f',0,0.05,0.1,g)}
  if(type==='book'){box(0.9,1.1,0.22,'#c62828',0,0,0.12,g);box(0.84,1.04,0.2,'#fafafa',0.04,0,0.13,g)}
  if(type==='bag'){box(1.2,1.0,0.45,'#5d4037',0,-0.6,0.05,g);box(0.1,0.6,0.1,'#3e2723',0,0.05,0.05,g)}
  if(type==='stick'){const s=box(0.12,3.0,0.12,'#8d6e63',0,-0.6,0.15,g);s.rotation.x=0.35}
  if(type==='newspaper'){box(1.2,0.9,0.05,'#eeeeee',0,0.1,0.15,g);box(1.0,0.12,0.06,'#424242',0,0.35,0.16,g)}
  if(type==='umbrella'){box(0.1,2.6,0.1,'#212121',0,0.9,0.15,g);box(3.0,0.25,3.0,'#1e88e5',0,2.2,0.15,g)}
  propMesh(type,g);rig.armR.add(g);rig.prop={type,g}}
function propMesh(type,g){
  if(type==='cricket_bat'){box(0.12,0.9,0.12,'#5d4037',0,0.1,0.15,g);box(0.4,2.0,0.14,'#e0c097',0,-1.4,0.15,g)}
  if(type==='plate'){box(1.1,0.08,1.1,'#eceff1',0,0.1,0.35,g);box(0.6,0.18,0.6,'#ffb300',0.1,0.2,0.35,g);box(0.3,0.15,0.3,'#7cb342',-0.25,0.2,0.2,g)}
  if(type==='rose'){box(0.06,1.0,0.06,'#2e7d32',0,0.4,0.15,g);box(0.3,0.3,0.3,'#d81b60',0,0.95,0.15,g)}
  if(type==='gift'){box(0.8,0.7,0.8,'#8e24aa',0,0.2,0.3,g);box(0.84,0.12,0.84,'#ffd54f',0,0.2,0.3,g);box(0.12,0.74,0.84,'#ffd54f',0,0.2,0.3,g)}
  if(type==='mirror'){box(0.12,0.5,0.12,'#6d4c41',0,-0.1,0.15,g);box(0.7,0.8,0.08,'#8d6e63',0,0.55,0.15,g);box(0.58,0.68,0.02,'#b3e5fc',0,0.55,0.2,g)}
  if(type==='bucket'){box(0.9,0.9,0.9,'#1e88e5',0,-0.8,0.15,g);box(0.06,0.6,0.06,'#90a4ae',0,-0.15,0.15,g)}
  if(type==='slipper'){box(0.5,0.12,1.0,'#6b3e1f',0,0,0.3,g);box(0.14,0.12,0.4,'#4e2c15',0,0.1,0.45,g)}
  if(type==='paper_ball')box(0.4,0.4,0.4,'#f5f5f5',0,0,0.25,g);return g}
function aoMat(m){m.onBeforeCompile=sh=>{sh.vertexShader='attribute float aoK;\nvarying float vAo;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAo=aoK;');sh.fragmentShader='varying float vAo;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=1.0-vAo;')};m.customProgramCacheKey=()=>'ao|'+(typeof gradeKey!=='undefined'?gradeKey:'');return m}
function mat(c){return mats[c]||(mats[c]=aoMat(new THREE.MeshStandardMaterial({color:c,roughness:.7})))}
function emat(c,i){const k=c+'|e'+i;return mats[k]||(mats[k]=new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i,roughness:.5}))}
let RR=0.12,SEG=4,LIM=0.3;
function rgeo(w,h,d){const k=[w,h,d,RR,SEG,LIM].join();if(GEO[k])return GEO[k];
  const r0=Math.min(RR,Math.min(w,h,d)*LIM),e=0.00001,r=r0-e,sh=new THREE.Shape();
  sh.absarc(e,e,e,-Math.PI/2,-Math.PI,true);sh.absarc(e,h-r*2,e,Math.PI,Math.PI/2,true);
  sh.absarc(w-r*2,h-r*2,e,Math.PI/2,0,true);sh.absarc(w-r*2,e,e,0,-Math.PI/2,true);
  const g=new THREE.ExtrudeGeometry(sh,{depth:Math.max(d-r0*2,0.0001),bevelEnabled:true,bevelSegments:SEG,steps:1,bevelSize:r,bevelThickness:r0,curveSegments:SEG>4?6:3});
  g.center();g.computeVertexNormals();{const p=g.attributes.position,ao=new Float32Array(p.count);for(let i=0;i<p.count;i++){const t=(p.getY(i)+h/2)/Math.max(0.0001,h),s=Math.min(1,Math.max(0,t/0.5));ao[i]=h>0.3?0.15*(1-s*s*(3-2*s)):0}g.setAttribute('aoK',new THREE.BufferAttribute(ao,1))}return GEO[k]=g}
function box(w,h,d,c,x,y,z,p){const m=new THREE.Mesh(rgeo(w,h,d),mat(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m}
function shade(hex,f){const c=new THREE.Color(hex);c.multiplyScalar(f);return '#'+c.getHexString()}
function mix(a,b,t){const c=new THREE.Color(a).lerp(new THREE.Color(b),t);return '#'+c.getHexString()}

/* crisp cartoon edges: a thin dark outline around every body part (not the small face details) */
const OUTM=new THREE.MeshBasicMaterial({color:0x17121f,side:THREE.BackSide});const _v1=new THREE.Vector3(),_v2=new THREE.Vector3();
function addOutline(g){const list=[];g.traverse(m=>{if(m.isMesh&&m.geometry&&m.material!==OUTM)list.push(m)});
  list.forEach(m=>{const gm=m.geometry;if(!gm.boundingBox)gm.computeBoundingBox();const s=gm.boundingBox.getSize(_v1),c=gm.boundingBox.getCenter(_v2);if(Math.min(s.x,s.y,s.z)<0.15)return;
    const t=0.055,o=new THREE.Mesh(gm,OUTM),kx=(s.x+t)/s.x,ky=(s.y+t)/s.y,kz=(s.z+t)/s.z;o.scale.set(kx,ky,kz);o.position.set(c.x*(1-kx),c.y*(1-ky),c.z*(1-kz));o.castShadow=false;o.receiveShadow=false;o.userData.outline=true;m.add(o)})}
function buildChar(L,opt){const SM=L.style==='smooth';RR=SM?0.36:0.16;SEG=SM?7:4;let r;try{r=buildChar0(L,opt);if(SM)smoothify(r,L);if(L.faceStyle==='drawn'&&L.species==='human')drawnFace(r,L)}finally{RR=0.12;SEG=4}
  try{const hd=r.head,pick=f=>hd.children.filter(m=>m.isMesh&&f(m.position));let back=[],py=0,pz=0;
    if(L.hair==='long'){back=pick(p=>Math.abs(p.y-0.6)<0.01&&Math.abs(p.z+0.66)<0.01);py=1.55;pz=-0.66}
    if(L.hair==='plait'){back=pick(p=>Math.abs(p.z+0.95)<0.01);py=0.95;pz=-0.95}
    const piv=(ms,key)=>{if(!ms||!ms.length)return;const pv=new THREE.Group();hd.add(pv);ms.forEach(m=>{hd.remove(m);pv.add(m)});r[key]=pv};piv(r.g.userData.capMs,'capG');piv(r.g.userData.glassMs,'glassG');r.L=L;
    if(back.length){const pv=new THREE.Group();pv.position.set(0,py,pz);hd.add(pv);back.forEach(m=>{hd.remove(m);m.position.y-=py;m.position.z-=pz;pv.add(m)});r.hairSw=pv}}catch(e){}
  const sk=new THREE.Color(L.skin||'#c68a5e');r.skinMs=[];r.g.traverse(m=>{if(!m.isMesh||!m.material||!m.material.color||m.material.type!=='MeshStandardMaterial')return;const c=m.material.color,dd=Math.abs(c.r-sk.r)+Math.abs(c.g-sk.g)+Math.abs(c.b-sk.b);if(dd<0.22){m.material=m.material.clone();r.skinMs.push({m,base:m.material.color.clone()})}});return r}
/* ===== smooth extras: joints, hair styles, face choices, cloth looks, soft light, body sliders ===== */
let denimTex=null,cottonTex=null;function clothTex(kind){if(kind==='denim'&&denimTex)return denimTex;if(kind==='cotton'&&cottonTex)return cottonTex;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#ffffff';x.fillRect(0,0,128,128);
  if(kind==='denim'){for(let i=-128;i<256;i+=3){x.strokeStyle='rgba(0,0,0,'+(0.06+Math.random()*0.05)+')';x.beginPath();x.moveTo(i,0);x.lineTo(i+128,128);x.stroke()}for(let i=0;i<600;i++){x.fillStyle='rgba(255,255,255,0.18)';x.fillRect(Math.random()*128,Math.random()*128,1,1)}}
  else{for(let i=0;i<1600;i++){const v=Math.random()<0.5?0:255;x.fillStyle='rgba('+v+','+v+','+v+',0.05)';x.fillRect(Math.random()*128,Math.random()*128,1.5,1.5)}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);if(kind==='denim')denimTex=t;else cottonTex=t;return t}
function rimify(m,k){if(m.userData.rim)return m;const n=m.clone();n.userData.rim=true;n.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float fr=pow(1.0-abs(dot(normalize(vNormal),normalize(vViewPosition))),3.0);diffuseColor.rgb+=vec3(1.0,0.95,0.85)*fr*'+k.toFixed(2)+';}')};n.customProgramCacheKey=()=>'rim'+k+'|'+(typeof gradeKey!=='undefined'?gradeKey:'');return n}
function smoothExtras(r,L){const g=r.g,hd=r.head,animal=L.species!=='human',sz=new THREE.Vector3();const size=m=>{m.geometry.computeBoundingBox();const b=m.geometry.boundingBox;b.getSize(sz);return{s:sz.clone(),y0:b.min.y+m.position.y,y1:b.max.y+m.position.y}};
  const tc=L.topColor,bc=L.bottomColor,sk=L.skin;
  /* 1: elbows and knees that bend, soft joints, neck */
  r.elbows=[];[r.armL,r.armR].forEach(a=>{if(!a)return;const EY=-0.66,piv=new THREE.Group();piv.position.y=EY;const mv=a.children.filter(c=>c!==piv&&c.position.y<EY-0.02);mv.forEach(c=>{a.remove(c);c.position.y-=EY;piv.add(c)});a.add(piv);r.elbows.push(piv);
    const sl=L.sleeves&&L.sleeves!=='auto'?L.sleeves:((L.top==='tshirt'||L.top==='saree')?'half':'full');const j=new THREE.Mesh(new THREE.SphereGeometry(0.25,16,12),mat(sl==='full'?tc:sk));j.scale.set(1,0.9,1.1);a.add(j);j.position.y=EY;
    const sh=new THREE.Mesh(new THREE.SphereGeometry(0.31,18,14),mat(tc));sh.position.y=-0.05;a.add(sh)});
  r.knees=[];const skirtish=!!r.skirt;(r.legs||[]).forEach(l=>{if(skirtish)return;const KY=-0.74,piv=new THREE.Group();piv.position.y=KY;
    l.children.slice().forEach(c=>{if(!c.isMesh)return;const b=size(c);if(b.y0<KY-0.05&&b.y1>KY+0.05&&c.geometry.type==='ExtrudeGeometry'){const top=b.y1-KY,bot=KY-b.y0,mn=Math.min(b.s.x,b.s.z);const t=new THREE.Mesh(rgeoR(b.s.x,top,b.s.z,mn*0.46,8,0.48),c.material);t.position.set(c.position.x,KY+top/2,c.position.z);t.castShadow=true;l.add(t);const bm=new THREE.Mesh(rgeoR(b.s.x*0.97,bot,b.s.z*0.97,mn*0.45,8,0.48),c.material);bm.position.set(c.position.x,-bot/2,c.position.z);bm.castShadow=true;piv.add(bm);l.remove(c)}
      else if(c.position.y<KY){l.remove(c);c.position.y-=KY;piv.add(c)}});l.add(piv);const kn=new THREE.Mesh(new THREE.SphereGeometry(0.27,14,10),mat(L.bottom==='shorts'?sk:bc));kn.position.y=KY;l.add(kn);r.knees.push(piv)});
  if(!animal){const nk=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.34,0.45,18),mat(sk));nk.position.y=3.55;r.body.add(nk)}
  /* 2: more hair styles */
  const HGx=r.hairClumps;const R=i=>((Math.sin(i*7.123+(String(L.hairColor).charCodeAt(4)||5))*9301.13)%1+1)%1,up=new THREE.Vector3(0,1,0),A=0.94,Bh=0.9,Cd=0.84,HY=1.0;
  const blob=(p,x,y,z,sx,sy,sz2,c)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(0.5,16,12),mat(c||L.hairColor));m.position.set(x,y,z);m.scale.set(sx,sy,sz2);m.castShadow=true;p.add(m);return m};
  if(!animal&&['swept','curly','ponytail','puff'].includes(L.hair)){if(HGx)HGx.children.slice(2).forEach(c=>HGx.remove(c));const HG=HGx||new THREE.Group();if(!HGx){hd.add(HG);const hh=new THREE.Color(L.hairColor).getHexString();hd.children.forEach(m=>{if(m.isMesh&&m.material&&m.material.color&&m.position.y>1.15&&!(r.brows||[]).some(b=>b.m===m)&&m.material.color.getHexString()===hh)m.visible=false});const cap=new THREE.Mesh(new THREE.SphereGeometry(1,32,20,0,Math.PI*2,0,1.3),mat(L.hairColor));cap.scale.set(A*1.07,Bh*0.97,Cd*1.08);cap.position.set(0,HY+0.12,-0.03);HG.add(cap)}
    if(L.hair==='swept')for(let i=0;i<40;i++){const x=(R(i)-0.5)*1.7,zf=0.7-R(i+20)*1.4;const m=new THREE.Mesh(new THREE.SphereGeometry(0.5,14,10),mat(shade(L.hairColor,0.75+R(i+40)*0.3)));m.scale.set(0.3,0.75,0.22);m.position.set(x,HY+0.78+Math.cos(zf)*0.2,zf*0.9);m.quaternion.setFromUnitVectors(up,new THREE.Vector3(x*0.2,0.35,-1).normalize());HG.add(m)}
    if(L.hair==='curly')for(let i=0;i<70;i++){const th=R(i)*Math.PI*2,el=0.15+R(i+70)*1.3,dx=Math.sin(th)*Math.cos(el),dy=Math.sin(el),dz=Math.cos(th)*Math.cos(el);if(dz>0.6&&dy<0.5)continue;blob(HG,dx*A*1.02,HY+0.15+dy*Bh*0.95,dz*Cd*1.02-0.03,0.32,0.32,0.32,shade(L.hairColor,0.75+R(i+5)*0.3))}
    if(L.hair==='puff'){blob(HG,0.15,HY+0.95,0.45,1.1,0.55,0.75,shade(L.hairColor,0.95));blob(HG,-0.35,HY+0.98,0.2,0.8,0.5,0.7)}
    if(L.hair==='ponytail'){const pv=new THREE.Group();pv.position.set(0,HY+0.65,-0.82);HG.add(pv);blob(pv,0,0,0,0.3,0.3,0.3,'#e53935');for(let i=0;i<5;i++)blob(pv,0,-0.25-i*0.26,-0.08-i*0.03,0.42-i*0.05,0.42,0.38-i*0.04);r.hairSw=pv}}
  if(!animal&&L.hair==='bald'){const hh=new THREE.Color(L.hairColor).getHexString();hd.children.forEach(m=>{if(!m.isMesh||!m.material||!m.material.color)return;if(m.position.y>1.8&&m.scale.y<1.01&&m!==hd.children.find(z=>z.geometry&&z.geometry.type==='ExtrudeGeometry'&&z.position.y===1))m.visible=m.geometry&&m.geometry.type==='SphereGeometry';if(m.material.color.getHexString()===hh&&m.position.y>0.8&&!(r.brows||[]).some(b=>b.m===m))m.visible=false});const shn=blob(hd,-0.25,HY+0.82,0.25,0.35,0.1,0.25,'#ffffff');shn.material=new THREE.MeshStandardMaterial({color:mix(sk,'#ffffff',0.55),roughness:0.3,transparent:true,opacity:0.55})}
  /* 3: face choices */
  if(!animal&&r.eyes){const ey=r.eyes.position.y;const whites=r.eyes.children.filter(m=>m.isMesh&&m.geometry.type==='SphereGeometry'&&m.geometry.parameters.radius>0.3),pup=r.eyes.children.filter(m=>m.isMesh&&m.geometry.type==='SphereGeometry'&&Math.abs(m.geometry.parameters.radius-0.11)<0.01);
    const EC={brown:'#3e2414',black:'#111111',blue:'#2f6fd0',green:'#3f8f4a',grey:'#6d7780'}[L.eyeColor]||null;if(EC)pup.forEach(m=>{m.material=mat(EC)});
    if(L.eyeShape==='small'){whites.forEach(m=>m.scale.multiplyScalar(0.78));pup.forEach(m=>m.scale.multiplyScalar(0.85))}
    if(L.eyeShape==='sharp'){whites.forEach(m=>{m.scale.y*=0.72;m.rotation.z=(m.position.x>0?-1:1)*0.18})}
    if(L.eyeShape==='sleepy'){whites.forEach(m=>{const lid=new THREE.Mesh(new THREE.SphereGeometry(0.34,24,12,0,Math.PI*2,0,Math.PI*0.42),mat(shade(sk,0.95)));lid.position.copy(m.position);lid.scale.set(0.95,1.13,0.55);lid.rotation.x=-0.25;r.eyes.add(lid)})}
    if(L.lashes==='yes')whites.forEach(m=>{const s=m.position.x>0?1:-1;for(let q=0;q<3;q++){const l=new THREE.Mesh(rgeoR(0.05,0.16,0.03,0.02,4),mat('#111111'));l.position.set(m.position.x+s*(0.12+q*0.07),0.33-q*0.05,m.position.z+0.09);l.rotation.z=-s*(0.5+q*0.35);r.eyes.add(l)}})}
  if(!animal&&r.smoothM){const rim=r.mouth.children.find(c=>c.geometry&&c.geometry.type==='RingGeometry');if(rim&&L.lips==='full'){rim.geometry=new THREE.RingGeometry(0.5,0.66,32);rim.material=mat(mix(sk,'#9c2f3a',0.6))}if(rim&&L.lips==='red'){rim.geometry=new THREE.RingGeometry(0.5,0.64,32);rim.material=mat('#c2185b')}}
  if(!animal&&(L.freckles==='yes'||L.dimples==='yes')){const fzA=(x,y)=>{const RH=0.8,dx=Math.max(0,Math.abs(x)-(0.94-RH)),dy=Math.max(0,Math.abs(y-1)-(0.9-RH)),q=RH*RH-dx*dx-dy*dy;return(0.84-RH)+(q>0?Math.sqrt(q):0)};
    if(L.freckles==='yes')[-1,1].forEach(s=>{for(let q=0;q<5;q++){const x=s*(0.45+(q%3)*0.1),y=0.72+Math.floor(q/3)*0.08+(q%2)*0.03;blob(hd,x,y,fzA(x,y)+0.005,0.05,0.05,0.02,shade(sk,0.6))}});
    if(L.dimples==='yes')[-1,1].forEach(s=>{const x=s*0.42,y=0.38;r.dimples=(r.dimples||[]).concat([blob(hd,x,y,fzA(x,y)+0.004,0.07,0.09,0.02,shade(sk,0.72))])})}
  /* 4: curved eyebrows and puffy cheeks */
  if(!animal)(r.brows||[]).forEach(b=>{const arc=new THREE.Mesh(new THREE.TorusGeometry(0.32,0.065,10,20,Math.PI*0.75),b.m.material);arc.rotation.z=Math.PI*0.125;arc.scale.set(1,0.55,0.8);arc.position.y=-0.2;b.m.geometry=new THREE.BoxGeometry(0.001,0.001,0.001);b.m.add(arc)});
  if(!animal){const fzB=(x,y)=>{const RH=0.8,dx=Math.max(0,Math.abs(x)-0.14),dy=Math.max(0,Math.abs(y-1)-0.1),q=RH*RH-dx*dx-dy*dy;return 0.04+(q>0?Math.sqrt(q):0)};r.cheekPuff=[-1,1].map(s=>{const m=blob(hd,s*0.52,0.58,fzB(s*0.52,0.58)-0.1,0.42,0.32,0.25,sk);return m})}
  /* 5: clothes details and cloth looks */
  {const mats=new Map();g.traverse(m=>{if(!m.isMesh||!m.material||!m.material.color)return;const hx='#'+m.material.color.getHexString();let kind=null;if(hx===new THREE.Color(bc).getHexString()&&L.bottom==='jeans')kind='denim';else if(hx==='#'+new THREE.Color(tc).getHexString().replace('#',''))kind=['saree','kurta'].includes(L.top)?'silk':'cotton';if(!kind)return;const key=hx+kind;if(!mats.has(key)){const n=m.material.clone();if(kind==='silk'){n.roughness=0.32;n.metalness=0.12}else{n.map=clothTex(kind==='denim'?'denim':'cotton');n.roughness=kind==='denim'?0.85:0.8}n.needsUpdate=true;mats.set(key,n)}m.material=mats.get(key)})}
  if(!animal&&['shoes','sports'].includes(L.feet&&L.feet!=='auto'?L.feet:(['panche','dhoti','saree'].includes(L.bottom)?'chappals':'sports')))(r.knees||[]).forEach(k=>{for(let q=0;q<3;q++){const s=new THREE.Mesh(rgeoR(0.36,0.04,0.05,0.015,4),mat('#fafafa'));s.position.set(0,-0.62+q*0.06,0.38-q*0.08);s.rotation.x=0.3;k.add(s)}});
  if(!animal&&['shirt','kurta'].includes(L.top)&&r.elbows)r.elbows.forEach(e=>{const cf=new THREE.Mesh(new THREE.TorusGeometry(0.25,0.05,8,18),mat(shade(tc,0.85)));cf.rotation.x=Math.PI/2;cf.position.y=-0.85;e.add(cf)});
  if(!animal&&L.top==='hoodie'){const front=L.body==='chubby'||L.body==='potbelly'?0.64:0.51;[-1,1].forEach(s=>{const pk=new THREE.Mesh(rgeoR(0.5,0.35,0.06,0.05,6),mat(shade(tc,0.88)));pk.position.set(s*0.38,2.05,front+0.04);r.body.add(pk)})}
  /* 7: body sliders */
  const HS={small:0.92,normal:1,big:1.12,huge:1.25}[L.headSize]||1;hd.scale.multiplyScalar(HS*(L.cute==='yes'?1.3:1));
  const AL={short:0.9,normal:1,long:1.12}[L.armLen]||1;[r.armL,r.armR].forEach(a=>a&&a.scale.set(1,AL*(L.cute==='yes'?0.9:1),1));
  if(L.belly==='big'){const bl=new THREE.Mesh(new THREE.SphereGeometry(0.7,24,16),mat(tc));bl.scale.set(1.1,0.95,0.7);bl.position.set(0,2.3,0.45);r.body.add(bl)}else if(L.belly==='flat'){r.body.children.forEach(m=>{if(m.isMesh&&m.position.z>0.5&&m.position.y<2.5&&m.scale)m.scale.z*=0.8})}
  /* 6: softer, warmer skin, glossy eyes and a soft edge light */
  {const cache=new Map();g.traverse(m=>{if(!m.isMesh||!m.material||m.material.type!=='MeshStandardMaterial'||m.material.userData.rim)return;const isSkin=m.material.color&&m.material.color.getHexString()===new THREE.Color(sk).getHexString();let n=cache.get(m.material);if(!n){n=rimify(m.material,isSkin?0.09:0.05);if(isSkin){n.roughness=0.55;n.emissive=new THREE.Color(sk).multiplyScalar(0.06)}cache.set(m.material,n)}m.material=n});
    if(r.eyes)r.eyes.children.forEach(m=>{if(m.isMesh&&m.material&&m.material.type==='MeshStandardMaterial'){m.material=m.material.clone();m.material.roughness=0.12}})}}
/* character sheet: front, side, back and six faces in one picture */
let FS_R=null;const FS_C={};
function faceShots(L,size,cb){const key=JSON.stringify(L)+'|'+size;if(FS_C[key]&&FS_C[key].done){cb(FS_C[key].pics,true);return}
  if(!FS_R){FS_R={r:new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true}),s:new THREE.Scene()};const R2=FS_R.r;R2.outputEncoding=THREE.sRGBEncoding;R2.toneMapping=THREE.ACESFilmicToneMapping;R2.toneMappingExposure=1.05;FS_R.s.background=new THREE.Color('#2c2378');FS_R.s.add(new THREE.HemisphereLight('#ffffff','#5a4f6a',0.62));const dl=new THREE.DirectionalLight('#ffffff',0.75);dl.position.set(3,8,12);FS_R.s.add(dl)}
  const job=FS_C[key]={pics:{},done:false};const list=window.FACE20.map(f=>f[1]);let n=0;const L2={...L,faceStyle:'drawn'};
  const step=()=>{const end=Math.min(list.length,n+4);for(;n<end;n++){const e=list[n];try{const R2=FS_R.r;R2.setSize(size,size);const rg=buildChar(L2,{});FS_R.s.add(rg.g);rg.g.updateMatrixWorld(true);const hp=new THREE.Vector3();rg.head.getWorldPosition(hp);const c2=new THREE.PerspectiveCamera(30,1,0.1,100);c2.position.set(hp.x,hp.y+1.0,hp.z+4.6);c2.lookAt(hp.x,hp.y+1.0,hp.z);
        setExpr(rg,e);for(let f=0;f<14;f++)animRig(rg,f/30,false);rg.ex=0;rg.ey=0;if(rg.drawn)drawnTick(rg,e,'stand',1,false,2);R2.render(FS_R.s,c2);job.pics[e]=R2.domElement.toDataURL('image/jpeg',0.85);FS_R.s.remove(rg.g)}catch(err){console.error(err)}}
    cb(job.pics,n>=list.length);if(n<list.length)setTimeout(step,0);else job.done=true};setTimeout(step,0)}
window.faceShots=faceShots;
function charSheet(L,name){const W=1600,H=760,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');const gr=x.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#1a1440');gr.addColorStop(1,'#3a1c6e');x.fillStyle=gr;x.fillRect(0,0,W,H);
  const r2=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});r2.outputEncoding=THREE.sRGBEncoding;r2.toneMapping=THREE.ACESFilmicToneMapping;r2.toneMappingExposure=1.1;const s2=new THREE.Scene();s2.background=new THREE.Color('#2c2378');s2.add(new THREE.HemisphereLight('#ffffff','#5a4f6a',0.6));const dl=new THREE.DirectionalLight('#ffffff',0.8);dl.position.set(4,10,12);s2.add(dl);
  const shot=(w,h,cpos,look,rot,expr,pose)=>{r2.setSize(w,h);const c2=new THREE.PerspectiveCamera(30,w/h,0.1,100);c2.position.copy(cpos);c2.lookAt(look);const rg=buildChar(L,{});rg.g.rotation.y=rot;s2.add(rg.g);try{setExpr(rg,expr||'happy');if(pose)setPose(rg,pose);for(let f=0;f<24;f++)animRig(rg,f/30,false)}catch(e){}r2.render(s2,c2);s2.remove(rg.g);const im=document.createElement('canvas');im.width=w;im.height=h;im.getContext('2d').drawImage(r2.domElement,0,0);return im};
  x.fillStyle='#ffcf33';x.font='bold 54px Nunito, sans-serif';x.fillText(name||'My character',40,74);x.fillStyle='#ffffffcc';x.font='24px Nunito, sans-serif';x.fillText('Comedy Studio · character sheet',42,108);
  const body=new THREE.Vector3(0,3.6,0);[['Front',0],['Side',Math.PI/2],['Back',Math.PI]].forEach(([t,a],i)=>{const im=shot(300,520,new THREE.Vector3(0,4,16),body,a);x.drawImage(im,40+i*320,140);x.fillStyle='#fff';x.font='bold 26px Nunito, sans-serif';x.fillText(t,40+i*320+110,690)});
  const face=new THREE.Vector3(0,5.0,0);[['Happy','happy'],['Sad','sad'],['Angry','angry'],['Shocked','shocked'],['Laughing','laughing'],['Confused','confused']].forEach(([t,e],i)=>{const im=shot(200,200,new THREE.Vector3(0,5.0,8.4),new THREE.Vector3(0,5.05,0),0,e);const cx=1020+(i%3)*190,cy=140+Math.floor(i/3)*250;x.drawImage(im,cx,cy,180,180);x.fillStyle='#fff';x.font='bold 22px Nunito, sans-serif';x.textAlign='center';x.fillText(t,cx+90,cy+212);x.textAlign='left'});
  r2.dispose();return cv}

/* ===== drawn ink face: flat hand-drawn expressions painted on the head ===== */
function drawnFace(r,L){const hd=r.head;let best=null,bv=0;hd.children.forEach(m=>{if(!m.isMesh||!m.geometry)return;m.geometry.computeBoundingBox();const s=m.geometry.boundingBox.getSize(new THREE.Vector3());const v=s.x*s.y*s.z*m.scale.x*m.scale.y*m.scale.z;if(v>bv&&s.x>1.5){bv=v;best=m}});if(!best)return;
  const geo=best.geometry.clone();geo.computeBoundingBox();const bb=geo.boundingBox,W=bb.max.x-bb.min.x,H=bb.max.y-bb.min.y;geo.computeVertexNormals();const P=geo.attributes.position,N=geo.attributes.normal,uv=new Float32Array(P.count*2);
  for(let i=0;i<P.count;i++){if(N.getZ(i)>0.15&&P.getZ(i)>0){uv[i*2]=(P.getX(i)-bb.min.x)/W;uv[i*2+1]=(P.getY(i)-bb.min.y)/H}else{uv[i*2]=0.002;uv[i*2+1]=0.002}}geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  const cv=document.createElement('canvas');cv.width=cv.height=512;const tex=new THREE.CanvasTexture(cv);tex.encoding=THREE.sRGBEncoding;tex.anisotropy=4;
  const shell=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:tex,transparent:true,depthWrite:false,roughness:0.75,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));shell.position.copy(best.position);shell.scale.copy(best.scale).multiplyScalar(1.004);shell.rotation.copy(best.rotation);shell.renderOrder=2;hd.add(shell);
  const cy=best.position.y,toC=(x,y)=>[((x-best.position.x)/best.scale.x-bb.min.x)/W*512,(1-((y-cy)/best.scale.y-bb.min.y)/H)*512];
  if(r.eyes)r.eyes.visible=false;if(r.mouth)r.mouth.visible=false;(r.brows||[]).forEach(b=>b.m.visible=false);r.tears=[];r.drops=[];if(r.blush)r.blush=[];if(r.sweat){r.sweat.visible=false;r.sweat=new THREE.Object3D()}
  hd.children.forEach(m=>{if(m===shell||m===best||!m.isMesh)return;const p=m.position;if((p.z>0.55&&p.y<1.5&&p.y>0.2)||(Math.abs(Math.abs(p.x)-0.95)<0.12&&Math.abs(p.y-1.0)<0.05&&m.scale.y>0.3))m.visible=false});
  (r.cheekPuff||[]).forEach(c=>c.visible=false);(r.dimples||[]).forEach(c=>c.visible=false);
  r.noSym=true;r.drawn={cv,ctx:cv.getContext('2d'),tex,key:'',toC,ink:{black:'#111111',brown:'#3b2214',blue:'#12306b'}[L.inkColor]||'#111111',wk:{thin:0.7,normal:1,bold:1.4}[L.inkWeight]||1,es:{small:0.82,normal:1,big:1.2}[L.drawEye]||1,hairy:L.hair!=='bald',old:L.age==='old'};r.L=r.L||L;try{drawnTick(r,'neutral','stand',1,false,0)}catch(e){}}
const INK={neutral:['n','calm','small'],happy:['n','up','smile'],proud:['n','up','smirk'],love:['n','up','smile'],smirk:['n','raise1','smirk'],excited:['wide','up','grin'],laughing:['happy','up','grin'],angry:['narrow','angry','teeth'],evil:['narrow','angry','smirk'],
  shocked:['blank','tilde','frownblob'],surprised:['wide','up','o'],eyes_pop:['blank','tilde','open'],jaw_drop:['blank','up','open'],scared:['wide','sad','wobble'],nervous:['stress','crease','teethline'],worried:['stress','crease','wobble'],
  sad:['droop','droop','wobble'],crying:['droop','droop','frown'],tired:['droop','droop','wobble'],bored:['droop','calm','flat'],
  confused:['n','raise1','small'],side_eye:['half','calm','flat'],thinking:['n','raise1','slant'],sleepy:['half','calm','small'],disgusted:['narrow','crease','wavy'],sick:['droop','droop','wavy'],teasing:['wink','up','tongue'],wink:['wink','up','smile'],greedy:['n','up','grin'],embarrassed:['n','sad','small'],puff:['n','calm','puff'],eye_roll:['up','calm','flat'],smiling:['happy','calm','smile'],disappointed:['droop','sad','wobble'],frustrated:['narrow','crease','teethline'],serious:['n','angry','flat'],suspicious:['odd','tildeS','slant'],deadpan:['blank','calm','flat']};
function drawnTick(rig,E,P,bl,talking,t){let D=rig.drawn,spec=INK[E]||INK.neutral,mo=rig.mouth?rig.mouth.scale.y:1,open=talking?Math.min(3,Math.round(Math.max(0,mo-0.6)*2)):0,blink=bl<0.35&&!['happy','blank','odd'].includes(spec[0]),gx=Math.round((rig.ex||0)*2),gy=Math.round((rig.ey||0)*2);
  const boil=Math.floor(t*7)%3;if(D.lastE!==E){D.popT=t;D.lastE=E}const pf=D.popT!=null?(t-D.popT)/0.38:1,pop=pf<1?Math.sin(pf*Math.PI)*(1-pf):0;
  let viseme=talking&&open>0?(rig.mClosed?'m':rig.mFV?'f':rig.mRound?'o':rig.mWide?'e':'a'):'';if(talking){const ms=open+viseme;if(ms!==D.mS){if(D.mT!=null&&t-D.mT<0.15){open=D.mO;viseme=D.mV}else{D.mT=t;D.mS=ms;D.mO=open;D.mV=viseme}}}const FK=rig.faceK||1;const cd=rig.camD||10,lod=cd<7?2:cd>17?0:1;const P_=P||'';const dizzy=['faint','blasted','newspaper_hit'].includes(P_)||(P_==='fall'&&(rig.fallK||0)>0.8);
  const key=E+'|'+FK+'|'+blink+'|'+open+'|'+viseme+'|'+gx+'|'+gy+'|'+boil+'|'+lod+'|'+dizzy+'|'+Math.round(pop*12)+'|'+(P_==='sleep'?Math.floor(t*2)%2:0)+'|'+(E==='crying'?Math.floor(t*6)%3:0);if(key===D.key)return;D.key=key;const x=D.ctx,C=D.toC,S2=512/1.86,skin=rig.L&&rig.L.skin||'#e8b48a',PAPER='#ece7dc';
  x.clearRect(0,0,512,512);x.save();{const c0=C(0,0.98);x.translate(c0[0],c0[1]);x.scale(1.32*(1+0.14*pop),1.32*(1+0.24*pop));x.translate(-c0[0],-c0[1])}x.lineCap='round';x.lineJoin='round';x.strokeStyle=D.ink;x.fillStyle=D.ink;const WK=(D.wk||1)*(lod===0?1.35:1),ES=(D.es||1)*(1+(FK-1)*0.22);
  const jit=(v,i)=>v+Math.sin(boil*2.1+i*1.7)*0.006;
  /* smooth curve through control points, drawn as a tapered brush stroke */
  const brush=(pts,w,taper)=>{const P0=pts.map((p,i)=>C(jit(p[0],i),jit(p[1],i+3)));const S=[];for(let i=0;i<P0.length-1;i++){const p0=P0[Math.max(0,i-1)],p1=P0[i],p2=P0[i+1],p3=P0[Math.min(P0.length-1,i+2)];for(let k=0;k<10;k++){const u=k/10,u2=u*u,u3=u2*u;S.push([0.5*((2*p1[0])+(-p0[0]+p2[0])*u+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*u2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*u3),0.5*((2*p1[1])+(-p0[1]+p2[1])*u+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*u2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*u3)])}}S.push(P0[P0.length-1]);
    for(let i=0;i<S.length-1;i++){const f=i/(S.length-1),wf=taper===false?1:0.25+0.75*Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,f))),0.55);x.lineWidth=w*WK*wf;x.beginPath();x.moveTo(S[i][0],S[i][1]);x.lineTo(S[i+1][0],S[i+1][1]);x.stroke()}};
  const ell=(cx,cy,rx,ry,fill,w,rot)=>{const c=C(cx,cy);x.beginPath();x.ellipse(c[0],c[1],rx*S2,ry*S2,rot||0,0,Math.PI*2);if(fill){x.fillStyle=fill;x.fill();x.fillStyle=D.ink}if(w){x.lineWidth=w*WK;x.stroke()}};const thin=(f)=>{if(lod>0)f()};
  const blob=(pts,fill)=>{const P0=pts.map((p,i)=>C(jit(p[0],i),jit(p[1],i+5)));x.beginPath();x.moveTo(P0[0][0],P0[0][1]);for(let i=1;i<P0.length;i+=2){const b=P0[(i+1)%P0.length];x.quadraticCurveTo(P0[i][0],P0[i][1],b[0],b[1])}x.closePath();x.fillStyle=fill||D.ink;x.fill();x.fillStyle=D.ink};
  const EY=1.12,EX=0.4;
  /* eyes */
  const ellE=(a,b,rx,ry,f,w,r)=>ell(a,b,rx*ES,ry*ES,f,w,r);
  [-1,1].forEach(s=>{const cx=s*EX,cy=EY,px=cx+gx*0.04,py=cy-gy*0.03;let k=spec[0];if(k==='wink'&&s>0)k='closedline';if(blink)k='closedline';if(dizzy)k='spiral';if(E==='love')k='heart';
    if(k==='spiral'){x.lineWidth=6*WK;x.beginPath();for(let a=0;a<14;a+=0.25){const rr=0.012*a*ES,c=C(cx+Math.cos(a+t*8)*rr,cy+Math.sin(a+t*8)*rr);a?x.lineTo(c[0],c[1]):x.moveTo(c[0],c[1])}x.stroke();return}
    if(k==='heart'){const c=C(cx,cy),s3=0.2*ES*S2*(1+0.15*Math.sin(t*9));x.fillStyle='#e53935';x.beginPath();x.moveTo(c[0],c[1]+s3*0.8);x.bezierCurveTo(c[0]-s3*1.3,c[1]-s3*0.1,c[0]-s3*0.6,c[1]-s3*1.1,c[0],c[1]-s3*0.35);x.bezierCurveTo(c[0]+s3*0.6,c[1]-s3*1.1,c[0]+s3*1.3,c[1]-s3*0.1,c[0],c[1]+s3*0.8);x.fill();x.fillStyle=D.ink;return}
    if(k==='happy'){brush([[cx-0.17,cy-0.02],[cx,cy+0.14],[cx+0.17,cy-0.02]],14)}
    else if(k==='closedline'){brush([[cx-0.17,cy],[cx,cy-0.03],[cx+0.17,cy]],12)}
    else if(k==='blank'){ellE(cx,cy,0.2,0.18,PAPER,16,s*0.12);brush([[cx-s*0.16,cy-0.2],[cx-s*0.02,cy-0.27],[cx+s*0.15,cy-0.24]],5)}
    else if(k==='stress'){ellE(cx,cy,0.19,0.17,PAPER,7);thin(()=>ellE(cx,cy,0.205,0.185,null,3));ell(px,py,0.025,0.025,D.ink,0);for(let q=0;q<3;q++)brush([[cx-0.14+q*0.12,cy+0.23],[cx-0.11+q*0.12,cy+0.27]],4,false);brush([[cx-s*0.2,cy-0.2],[cx,cy-0.27],[cx+s*0.2,cy-0.21]],4);brush([[cx-s*0.18,cy-0.25],[cx-s*0.02,cy-0.31]],3)}
    else if(k==='odd'){ellE(cx+(s>0?0:-0.04),cy+(s>0?0.02:-0.06),s>0?0.075:0.13,s>0?0.19:0.07,D.ink,0)}
    else if(k==='droop'){const c=C(cx,cy);x.save();x.beginPath();x.ellipse(c[0],c[1],0.19*S2,0.15*S2,0,0,7);x.fillStyle=PAPER;x.fill();x.clip();ell(cx+0.09,cy+0.0,0.075,0.075,D.ink,0);ell(cx+0.115,cy+0.02,0.02,0.02,'#ffffff',0);x.fillStyle=skin;x.fillRect(c[0]-0.25*S2,c[1]-0.25*S2,0.5*S2,0.24*S2);x.restore();x.fillStyle=D.ink;x.lineWidth=5;x.beginPath();x.ellipse(c[0],c[1],0.19*S2,0.15*S2,0,0.05,Math.PI-0.05);x.stroke();brush([[cx-0.21,cy+0.02],[cx,cy+0.015],[cx+0.21,cy+0.01]],10,false)}
    else if(k==='half'){ell(cx,cy,0.17,0.15,PAPER,11);x.fillStyle=skin;const c=C(cx,cy+0.16);x.fillRect(c[0]-0.2*S2,c[1],0.4*S2,0.16*S2);x.fillStyle=D.ink;brush([[cx-0.18,cy+0.01],[cx,cy+0.02],[cx+0.18,cy+0.01]],12,false);ell(px,py-0.06,0.035,0.035,D.ink,0)}
    else{const big=k==='wide',nar=k==='narrow',rx=big?0.2:0.17,ry=nar?0.1:big?0.21:0.16;ellE(cx,cy,rx,ry,PAPER,big?13:11);if(lod===2&&!big)ellE(px+0.03,py+0.04,0.018,0.018,'#ffffff',0);const pr=big?0.03:0.06;ell(px,py,pr,pr*1.1,D.ink,0);if(big){brush([[cx-0.2,cy-0.25],[cx,cy-0.31],[cx+0.2,cy-0.25]],5)}}
    /* under-eye bags */
    if(['blank'].includes(k))brush([[cx-s*0.18,cy-0.2],[cx-s*0.02,cy-0.27]],0.1);
    if(['stress','droop','blank'].includes(k)){brush([[cx-s*0.2,cy-0.16],[cx-s*0.06,cy-0.25],[cx+s*0.12,cy-0.24]],k==='blank'?7:5);if(k!=='blank')brush([[cx-s*0.12,cy-0.27],[cx+s*0.06,cy-0.3]],3)}});
  /* eyebrows */
  const B=spec[1],by=(D.hairy?1.33:1.4)+(FK-1)*(['angry','crease'].includes(spec[1])?-0.05:0.06);[-1,1].forEach(s=>{const cx=s*0.42;let p,w=15;
    if(B==='up')p=[[cx-0.2,by],[cx,by+0.1],[cx+0.2,by]];else if(B==='angry')p=[[cx-s*0.22,by+0.08],[cx,by+0.02],[cx+s*0.2,by-0.08]];else if(B==='sad')p=[[cx-s*0.22,by-0.05],[cx,by+0.02],[cx+s*0.2,by+0.09]];
    else if(B==='wavy')p=[[cx-s*0.24,by+0.02],[cx-s*0.08,by+0.18],[cx+s*0.06,by+0.05],[cx+s*0.14,by-0.1],[cx+s*0.22,by-0.02]];
    else if(B==='tilde'){p=s<0?[[cx-0.28,by-0.02],[cx-0.12,by+0.2],[cx+0.05,by+0.02],[cx+0.15,by-0.16],[cx+0.2,by-0.04]]:[[cx-0.14,by-0.18],[cx-0.1,by-0.05],[cx+0.02,by+0.14],[cx+0.18,by+0.12]];w=18}
    else if(B==='crease'){p=[[cx+s*0.26,by+0.06],[cx+s*0.08,by+0.02],[cx-s*0.12,by-0.07]];w=16}
    else if(B==='tildeS'){p=s<0?[[cx-0.24,by-0.08],[cx-0.14,by+0.04],[cx-0.02,by-0.04],[cx+0.12,by-0.12],[cx+0.18,by-0.02]]:[[cx-0.12,by-0.02],[cx-0.06,by+0.12],[cx+0.0,by+0.3],[cx+0.12,by+0.38],[cx+0.2,by+0.3]];w=17}
    else if(B==='droop'){p=[[cx+s*0.24,by-0.06],[cx+s*0.06,by],[cx-s*0.12,by+0.08]];w=9}
    else if(B==='raise1')p=s>0?[[cx-0.12,by-0.02],[cx+0.02,by+0.32],[cx+0.18,by+0.24]]:[[cx-0.22,by-0.08],[cx-0.05,by+0.02],[cx+0.18,by-0.1]];else p=[[cx-0.2,by],[cx,by+0.04],[cx+0.2,by]];
    if(B==='tilde'||B==='tildeS')p=p.map(q=>[q[0],q[1]-0.07]);brush(p,B==='calm'?12:w)});
  if(B==='angry'||B==='crease'){[-1,1].forEach(s=>{brush([[s*0.13,by-0.06],[s*0.11,by+0.04],[s*0.07,by+0.08]],5);brush([[s*0.2,by+0.1],[s*0.17,by+0.16]],3)})}
  if(B==='droop'){[-1,1].forEach(s=>{brush([[s*0.09,by+0.02],[s*0.07,by+0.12]],4);brush([[s*0.14,by+0.0],[s*0.12,by+0.08]],3)})}
  /* mouth */
  let M=spec[2];const my=0.58;x.save();{const c=C(0,my);x.translate(c[0],c[1]);x.scale(1+(FK-1)*0.25,1+(FK-1)*0.4);x.translate(-c[0],-c[1])}
  if(viseme){const lv=open;if(viseme==='m'){brush([[-0.16,my],[0,my+0.01],[0.16,my]],10);M='done'}else if(viseme==='f'){blob([[-0.14,my+0.01],[0,my+0.04],[0.14,my+0.01],[0.13,my-0.03],[0,my-0.04],[-0.13,my-0.03]]);x.fillStyle='#f5f5f5';const c=C(0,my+0.02);x.fillRect(c[0]-0.1*S2,c[1]-0.012*S2,0.2*S2,0.03*S2);x.fillStyle=D.ink;M='done'}
    else if(viseme==='o'){ell(0,my,0.07+lv*0.01,0.09+lv*0.025,D.ink,0);M='done'}else if(viseme==='e'){blob([[-0.22,my+0.02],[0,my+0.05+lv*0.01],[0.22,my+0.02],[0.2,my-0.04-lv*0.02],[0,my-0.06-lv*0.03],[-0.2,my-0.04-lv*0.02]]);x.fillStyle='#f5f5f5';const c=C(0,my+0.03);x.fillRect(c[0]-0.15*S2,c[1]-0.01*S2,0.3*S2,0.025*S2);x.fillStyle=D.ink;M='done'}
    else if(!['frownblob','grin','teeth'].includes(M)){M=lv>=3?'open':lv>=2?'open':'o'}}
  if(M==='done'){}else
  if(M==='open'||M==='teeth'){const h=M==='teeth'?0.12:0.16+open*0.03;const c=C(0,my);x.beginPath();x.moveTo(c[0]-0.3*S2,c[1]-h*0.3*S2);x.quadraticCurveTo(c[0],c[1]-h*1.1*S2,c[0]+0.3*S2,c[1]-h*0.3*S2);x.quadraticCurveTo(c[0]+0.34*S2,c[1]+h*0.9*S2,c[0],c[1]+h*0.7*S2);x.quadraticCurveTo(c[0]-0.34*S2,c[1]+h*0.9*S2,c[0]-0.3*S2,c[1]-h*0.3*S2);x.fill();
    if(M==='teeth'){x.fillStyle='#f5f5f5';x.fillRect(c[0]-0.22*S2,c[1]-h*0.45*S2,0.44*S2,h*0.45*S2);x.fillStyle=D.ink}}
  else if(M==='frownblob'){const h=0.1+open*0.02;blob([[-0.3,my-0.04],[-0.18,my+h+0.03],[0,my+h],[0.18,my+h+0.04],[0.32,my+0.0],[0.34,my-0.08],[0.2,my-0.1],[0,my-0.07],[-0.22,my-0.12],[-0.34,my-0.1]]);brush([[-0.08,my-0.13],[0.12,my-0.12],[0.26,my-0.15]],3)}
  else if(M==='teethline'){blob([[-0.14,my+0.02],[0,my+0.05],[0.14,my+0.02],[0.15,my-0.02],[0,my-0.03],[-0.15,my-0.02]]);brush([[-0.1,my+0.005],[0.1,my+0.005]],3,false);x.strokeStyle='#f5f5f5';brush([[-0.09,my+0.01],[0.09,my+0.01]],4,false);x.strokeStyle=D.ink}
  else if(M==='wobble'){brush([[-0.13,my-0.02],[-0.06,my+0.02],[0.02,my-0.005],[0.08,my+0.02],[0.14,my-0.02]],7);brush([[-0.04,my-0.06],[0.04,my-0.065]],3,false)}
  else if(M==='grin'){const c=C(0,my+0.04);x.beginPath();x.moveTo(c[0]-0.3*S2,c[1]);x.quadraticCurveTo(c[0],c[1]+0.04*S2,c[0]+0.3*S2,c[1]);x.quadraticCurveTo(c[0],c[1]+0.42*S2,c[0]-0.3*S2,c[1]);x.fill();x.fillStyle='#e0566e';x.beginPath();x.ellipse(c[0],c[1]+0.22*S2,0.12*S2,0.06*S2,0,0,7);x.fill();x.fillStyle=D.ink}
  else if(M==='o')ell(0,my,0.08+open*0.01,0.11+open*0.02,D.ink,0);
  else if(M==='smile')brush([[-0.2,my+0.05],[0,my-0.08],[0.2,my+0.05]],10);
  else if(M==='smirk')brush([[-0.16,my],[0.05,my-0.04],[0.2,my+0.08]],10);
  else if(M==='frown')brush([[-0.18,my-0.06],[0,my+0.06],[0.18,my-0.06]],10);
  else if(M==='slant'){blob([[-0.12,my+0.02],[0.02,my],[0.15,my-0.05],[0.14,my-0.09],[0.02,my-0.05],[-0.13,my-0.02]]);x.strokeStyle='#ffffffcc';brush([[-0.06,my-0.005],[0.02,my-0.015],[0.08,my-0.035]],3,false);x.strokeStyle=D.ink}
  else if(M==='wavy')brush([[-0.2,my],[-0.1,my+0.05],[0,my],[0.1,my-0.05],[0.2,my]],8);
  else if(M==='tongue'){brush([[-0.16,my+0.03],[0,my-0.05],[0.16,my+0.03]],9);x.fillStyle='#e0566e';const c=C(0.05,my-0.08);x.beginPath();x.ellipse(c[0],c[1],0.07*S2,0.06*S2,0,0,7);x.fill();x.fillStyle=D.ink}
  else if(M==='puff'){ell(0,my,0.05,0.04,D.ink,0)}
  else if(M==='flat')brush([[-0.12,my],[0,my],[0.12,my]],9);
  else{if(open===1)ell(0,my,0.12,0.05,D.ink,0);else brush([[-0.1,my+0.02],[0,my-0.02],[0.1,my+0.02]],9)}
  /* extras */
  if(E==='crying'){x.strokeStyle='#4fc3f7';const ph=(Math.floor(t*6)%3)*0.04;[-1,1].forEach(s=>brush([[s*0.42,1.0],[s*0.44,0.8-ph],[s*0.42,0.55-ph]],10,false));x.strokeStyle=D.ink}
  if(['nervous','scared','worried'].includes(E)){x.fillStyle='#4fc3f7';const c=C(0.72,1.38);x.beginPath();x.moveTo(c[0],c[1]-0.09*S2);x.quadraticCurveTo(c[0]+0.06*S2,c[1],c[0],c[1]+0.04*S2);x.quadraticCurveTo(c[0]-0.06*S2,c[1],c[0],c[1]-0.09*S2);x.fill();x.fillStyle=D.ink}
  x.restore();
  /* ink effects drawn on the face */
  if(['angry','evil'].includes(E)){const c=C(0.46,1.5),s3=S2*0.07;x.strokeStyle='#d32f2f';x.lineWidth=7*WK;[[1,1],[-1,1],[1,-1],[-1,-1]].forEach(([a,b])=>{x.beginPath();x.moveTo(c[0]+a*s3*0.35,c[1]+b*s3*1.1);x.quadraticCurveTo(c[0]+a*s3*0.35,c[1]+b*s3*0.35,c[0]+a*s3*1.1,c[1]+b*s3*0.35);x.stroke()});x.strokeStyle=D.ink}
  if(['embarrassed','love','shy'].includes(E)||(E==='happy'&&lod===2)){x.strokeStyle='#e57373';[-1,1].forEach(s=>{for(let q=0;q<3;q++)brush([[s*0.5-0.08+q*0.07,0.78],[s*0.5-0.11+q*0.07,0.7]],4,false)});x.strokeStyle=D.ink}
  if(['nervous','scared','worried'].includes(E))thin(()=>[[0.72,1.2],[0.78,1.08]].forEach(([a,b],q)=>brush([[a,b],[a+0.03,b-0.1]],4,false)));
  if(['shocked','scared','sad','eyes_pop'].includes(E)&&lod>0){x.strokeStyle=D.ink;x.globalAlpha=0.55;for(let q=0;q<7;q++){const xx=-0.45+q*0.15;brush([[xx,1.78],[xx,1.6-(q%2)*0.06]],3,false)}x.globalAlpha=1}
  if(P_==='sleep'||E==='sleepy'){x.font='bold '+Math.round(46*WK)+'px sans-serif';x.fillStyle=D.ink;const c=C(0.6,1.62);x.fillText('z',c[0],c[1]);if(Math.floor(t*2)%2){x.font='bold '+Math.round(32*WK)+'px sans-serif';x.fillText('z',c[0]+28,c[1]-30)}}
  if(D.old&&lod>0){[1.62,1.68].forEach(y=>brush([[-0.3,y],[0,y+0.02],[0.3,y]],3,false));[-1,1].forEach(s=>{brush([[s*0.62,1.17],[s*0.7,1.12]],3,false);brush([[s*0.62,1.08],[s*0.7,1.06]],3,false)})}
  if(lod===2&&['stress','blank','wide'].includes(spec[0]))[-1,1].forEach(s=>thin(()=>brush([[s*0.22,1.36],[s*0.16,1.3]],3,false)));
  x.restore();D.tex.needsUpdate=true}
/* smooth cartoon style: round head, big round eyes, open mouth with teeth and tongue, hands with bending fingers */
function rgeoR(w,h,d,r,s,lim){const a=RR,b=SEG,c=LIM;RR=r;SEG=s;LIM=lim||0.3;try{return rgeo(w,h,d)}finally{RR=a;SEG=b;LIM=c}}
function smoothify(r,L){const hd=r.head,g=r.g,animal=L.species!=='human',sz=new THREE.Vector3();const size=m=>{m.geometry.computeBoundingBox();m.geometry.boundingBox.getSize(sz);return sz.clone()};const hc=new THREE.Color(L.hairColor||'#1c120c');
  const sameC=(m,c)=>m.material&&m.material.color&&Math.abs(m.material.color.r-c.r)+Math.abs(m.material.color.g-c.g)+Math.abs(m.material.color.b-c.b)<0.03;
  /* 1: every block becomes a soft rounded shape */
  const headBox=[],browMs=(r.brows||[]).map(b=>b.m);g.traverse(m=>{if(!m.isMesh||!m.geometry||m.geometry.type!=='ExtrudeGeometry')return;const s=size(m),mn=Math.min(s.x,s.y,s.z);if(m.parent===hd&&Math.abs(s.x-1.72)<0.02&&Math.abs(s.y-1.6)<0.02){headBox.push(m);return}if(mn<0.09||browMs.includes(m))return;m.geometry=rgeoR(s.x,s.y,s.z,mn*0.46,8,0.48)});
  /* 2: round head and face parts sitting on its surface */
  const A=0.94,Bh=0.9,Cd=0.84,RH=0.8,HY=1.0;headBox.forEach(m=>{m.geometry=rgeoR(A*2,Bh*2,Cd*2,RH,12,0.48);m.position.set(0,HY,0)});
  const fz=(x,y)=>{const dx=Math.max(0,Math.abs(x)-(A-RH)),dy=Math.max(0,Math.abs(y-HY)-(Bh-RH)),q=RH*RH-dx*dx-dy*dy;return(Cd-RH)+(q>0?Math.sqrt(q):0)};
  hd.scale.setScalar(1.12);
  hd.children.forEach(m=>{if(!m.isMesh)return;const s=size(m),p=m.position;const sph=(sx,sy,sz2)=>{m.geometry=new THREE.SphereGeometry(0.5,24,16);m.scale.set(sx,sy,sz2)};
    if(!animal&&Math.abs(p.y-0.8)<0.01&&Math.abs(p.x)<0.01&&p.z>0.8&&s.x<0.5){sph(s.x*1.15,s.y*1.05,s.z*1.6);p.z=fz(0,0.8)+0.08}
    else if(!animal&&Math.abs(Math.abs(p.x)-0.6)<0.01&&Math.abs(p.y-0.62)<0.01){sph(0.36,0.2,0.05);p.z=fz(p.x*0.95,0.62)+0.01;p.x*=0.95;m.material=m.material.clone();m.material.transparent=true;m.material.opacity=0.7}
    else if(!animal&&Math.abs(Math.abs(p.x)-0.92)<0.1&&Math.abs(p.y-1.0)<0.01&&s.y>0.3){sph(0.26,0.5,0.36);p.x=Math.sign(p.x)*0.95}
    else if(p.z>0.5&&!browMs.includes(m)){p.z=fz(p.x,p.y)+s.z*0.5+0.005}});
  (r.brows||[]).forEach(b=>{b.m.geometry=rgeoR(0.5,0.13,0.09,0.06,8,0.48);b.m.material=mat(shade(L.hairColor||'#1c120c',0.55));b.m.position.y-=0.02;b.m.position.x*=1.02;b.m.position.z=fz(b.m.position.x,b.m.position.y)+0.06;b.y0=b.m.position.y});
  if(r.eyes&&!animal){const ey=r.eyes.position.y;r.eyes.children.forEach(m=>{if(!m.isMesh)return;const s=size(m),x=m.position.x;
      if(Math.abs(s.x-0.44)<0.02&&Math.abs(s.y-0.44)<0.02){m.geometry=new THREE.SphereGeometry(0.33,28,20);m.scale.set(0.92,1.12,0.5);m.position.x=x*1.02;m.position.z=fz(m.position.x,ey)-0.05}
      else if(Math.abs(s.x-0.22)<0.02){m.geometry=new THREE.SphereGeometry(0.11,20,14);m.scale.set(1,1.2,0.5);m.position.z=fz(x,ey)+0.115}
      else if(Math.abs(s.x-0.1)<0.02){m.geometry=new THREE.SphereGeometry(0.045,12,10);m.position.z=fz(x,ey)+0.15}
      else if(Math.abs(s.x-0.05)<0.02){m.geometry=new THREE.SphereGeometry(0.024,10,8);m.position.z=fz(x,ey)+0.15}});
    (r.pupils||[]).forEach(p=>{p.x0=p.m.position.x;p.y0=p.m.position.y});(g.userData.arcs||[]).forEach(a=>{a.position.z=fz(a.position.x,ey)+0.12})}
  (r.tears||[]).forEach(t=>{t.position.z=fz(t.position.x,t.position.y)+0.03});
  /* 3: open cartoon mouth */
  if(r.mouth&&!animal){const M=r.mouth;M.children.slice().forEach(c=>M.remove(c));M.position.z=fz(0,M.position.y)+0.005;const o=new THREE.Mesh(new THREE.CircleGeometry(0.5,32),new THREE.MeshStandardMaterial({color:'#3a0a12',roughness:0.6}));o.scale.set(0.62,0.2,1);M.add(o);
    const rim=new THREE.Mesh(new THREE.RingGeometry(0.5,0.57,32),new THREE.MeshStandardMaterial({color:mix(L.skin,'#7a2a2a',0.45),roughness:0.7}));rim.scale.set(0.62,0.2,1);rim.position.z=0.003;M.add(rim);
    const tg=new THREE.Mesh(new THREE.CircleGeometry(0.5,24),new THREE.MeshStandardMaterial({color:'#e0566e',roughness:0.5}));tg.scale.set(0.38,0.11,1);tg.position.set(0,-0.05,0.006);M.add(tg);
    const te=new THREE.Mesh(rgeoR(0.5,0.07,0.02,0.02,4),mat('#ffffff'));te.position.set(0,0.065,0.01);M.add(te);g.userData.teeth=te;g.userData.tongue=tg;r.teeth=te;r.tongue=tg;r.smoothM={tg,te,o}}
  /* 4: real messy hair made of soft clumps */
  if(!animal&&['bun','long','plait'].includes(L.hair)){hd.children.forEach(m=>{if(m.isMesh&&!browMs.includes(m)&&sameC(m,hc)&&m.position.y>1.15)m.visible=false});const HG=new THREE.Group();hd.add(HG);
    const cap=new THREE.Mesh(new THREE.SphereGeometry(1,32,20,0,Math.PI*2,0,1.3),mat(L.hairColor));cap.scale.set(A*1.06,Bh*0.97,Cd*1.07);cap.position.set(0,HY+0.1,-0.03);cap.castShadow=true;HG.add(cap);
    const back=new THREE.Mesh(new THREE.SphereGeometry(1,24,16,0,Math.PI*2,0,Math.PI*0.62),mat(L.hairColor));back.rotation.x=-Math.PI/2*1.05;back.scale.set(A*1.06,Bh*1.0,Cd*0.9);back.position.set(0,HY+0.02,-0.1);HG.add(back);
    if(L.hair==='bun'){const bn=new THREE.Mesh(new THREE.SphereGeometry(0.42,20,14),mat(L.hairColor));bn.position.set(0,HY+0.95,-0.85);bn.castShadow=true;HG.add(bn)}}
  if(!animal&&['short','spiky','messy','curly','side_part'].includes(L.hair)){hd.children.forEach(m=>{if(m.isMesh&&!browMs.includes(m)&&sameC(m,hc)&&m.position.y>1.15)m.visible=false});
    const R=i=>((Math.sin(i*12.9898+(String(L.hairColor).charCodeAt(3)||7))*43758.5453)%1+1)%1,up=new THREE.Vector3(0,1,0),HG=new THREE.Group();hd.add(HG);
    const cap=new THREE.Mesh(new THREE.SphereGeometry(1,32,20,0,Math.PI*2,0,1.32),mat(L.hairColor));cap.scale.set(A*1.07,Bh*0.95,Cd*1.08);cap.position.set(0,HY+0.12,-0.03);cap.castShadow=true;HG.add(cap);
    const back=new THREE.Mesh(new THREE.SphereGeometry(1,24,16,0,Math.PI*2,0,Math.PI*0.62),mat(L.hairColor));back.rotation.x=-Math.PI/2*1.05;back.scale.set(A*1.06,Bh*1.0,Cd*0.9);back.position.set(0,HY+0.05,-0.08);HG.add(back);
    const clump=(x,y,z,dx,dy,dz,w,len,c)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(0.5,14,10),mat(c));const dv=new THREE.Vector3(dx,dy,dz).normalize();m.quaternion.setFromUnitVectors(up,dv);m.scale.set(w,len,w*0.85);m.position.set(x+dv.x*len*0.3,y+dv.y*len*0.3,z+dv.z*len*0.3);m.castShadow=true;HG.add(m)};
    const N=L.hair==='short'||L.hair==='side_part'?44:64,sp=L.hair==='short'||L.hair==='side_part'?0.6:1;
    for(let i=0;i<N;i++){const th=R(i)*Math.PI*2,el=0.2+R(i+50)*1.2,dx=Math.sin(th)*Math.cos(el),dy=Math.sin(el),dz=Math.cos(th)*Math.cos(el);if(dz>0.45&&dy<0.75)continue;
      const px=dx*A*1.0,py=HY+0.15+dy*Bh*0.9,pz=dz*Cd*1.0-0.03;clump(px,py,pz,dx*1.0+(R(i+9)-0.5)*0.7,dy+0.3*sp+(R(i+29)-0.5)*0.3-0.1,dz*1.0+(R(i+19)-0.5)*0.7,0.22+R(i+3)*0.12,(0.42+R(i+7)*0.38)*(0.75+0.25*sp),shade(L.hairColor,0.72+R(i+11)*0.3))}
    for(let i=0;i<7;i++){const x=-0.7+i*0.233+(R(i+90)-0.5)*0.08;clump(x,HY+0.9,fz(x,HY+0.9)-0.03,x*0.35+(R(i+95)-0.5)*0.6,-0.5,0.75,0.2+R(i+70)*0.06,0.34+R(i+80)*0.16,shade(L.hairColor,0.88+R(i+60)*0.3))}
    r.hairClumps=HG}
  /* 5: bigger hands with bending fingers */
  r.fhands=[];[r.armL,r.armR].forEach((a,ix)=>{if(!a)return;const s=ix?1:-1;a.children.forEach(m=>{if(!m.isMesh)return;const p=m.position;if(p.y<-1.6&&p.y>-2.2){const z=size(m);if(z.x<0.5&&z.y<0.45)m.visible=false}});
    (g.userData.hands||[]).filter(h=>h.s===s).forEach(h=>{[h.th,h.f1,h.f2,...h.ok].forEach(m=>{m.visible=false;m.userData.noShow=true})});
    const col=animal?L.skin:shade(L.skin,0.97),H=new THREE.Group();H.position.set(0,-1.7,0.03);H.scale.setScalar(1.35);a.add(H);const pm=new THREE.Mesh(rgeoR(0.24,0.4,0.46,0.11,8,0.48),mat(col));pm.position.y=-0.02;pm.castShadow=true;H.add(pm);
    const seg=(w,h,d,y,p)=>{const m=new THREE.Mesh(rgeoR(w,h,d,Math.min(w,d)*0.48,8,0.49),mat(col));m.position.y=y;m.castShadow=true;p.add(m);return m};
    const fingers=[0.165,0.055,-0.055,-0.16].map((z,q)=>{const p=new THREE.Group();p.position.set(0,-0.19,z);H.add(p);const L1=q===3?0.17:0.21;seg(0.12,L1+0.05,0.105,-L1/2,p);const j=new THREE.Group();j.position.y=-L1;p.add(j);seg(0.11,L1*0.9,0.1,-L1*0.4,j);return{p,j,q}});
    const tp=new THREE.Group();tp.position.set(-s*0.04,-0.04,0.22);H.add(tp);seg(0.13,0.24,0.12,-0.1,tp);const tj=new THREE.Group();tj.position.y=-0.2;tp.add(tj);seg(0.12,0.2,0.11,-0.08,tj);
    r.fhands.push({s,fingers,tp,tj,H,c:[0.4,0.4,0.4,0.4],t:0})});
  try{smoothExtras(r,L)}catch(e){console.error(e)}
  /* 6: hoodie zip */
  if(L.top==='hoodie'){const fr=L.body==='chubby'||L.body==='potbelly'?0.64:0.51;const zp=new THREE.Mesh(rgeoR(0.06,1.5,0.04,0.02,4),mat('#2a2a30'));zp.position.set(0,2.6,fr+0.05);r.body.add(zp);const pl=new THREE.Mesh(rgeoR(0.1,0.18,0.05,0.03,4),mat('#d0d0d0'));pl.position.set(0,3.2,fr+0.08);r.body.add(pl)}}
function buildChar0(L,opt){
  const g=new THREE.Group(),W=L.body==='slim'?1.5:L.body==='thin'?1.32:L.body==='chubby'?1.95:L.body==='potbelly'?1.85:L.body==='muscular'?2.0:1.7;g.rotation.order='YXZ';
  const sk=L.skin,tc=L.topColor,bc=L.bottomColor,hc=L.hairColor,GOLDB='#e0b23a';
  const saree=L.top==='saree',kurta=L.top==='kurta',animal=L.species!=='human',lite=mix(sk,'#fff4dc',0.55);
  const body=new THREE.Group();g.add(body);
  /* legs: each leg hangs from a hip pivot so it can step */
  const legs=[];let skirt=null;const HY=1.72;
  function foot(p,def){const f=L.feet&&L.feet!=='auto'?L.feet:def;
    if(f==='chappals'){box(0.44,0.18,0.62,sk,0,0.2-HY,0.08,p);box(0.5,0.08,0.8,'#6b3e1f',0,0.05-HY,0.14,p);box(0.12,0.1,0.3,'#4e2c15',0,0.16-HY,0.3,p)}
    else if(f==='barefoot')box(0.48,0.22,0.76,sk,0,0.12-HY,0.12,p);
    else if(f==='shoes'){box(0.58,0.28,0.84,'#1c1c22',0,0.15-HY,0.1,p);box(0.6,0.06,0.86,'#3a2a20',0,0.03-HY,0.1,p)}
    else{box(0.6,0.3,0.85,'#f4f4f4',0,0.16-HY,0.08,p);box(0.62,0.08,0.4,'#e53935',0,0.22-HY,0.1,p)}}
  const hip=x=>{const p=new THREE.Group();p.position.set(x,HY,0);g.add(p);legs.push(p);return p};
  const dhoti=L.bottom==='dhoti';if(saree||L.bottom==='panche'||dhoti){const c=saree?tc:dhoti?'#f7f3e8':bc;skirt=new THREE.Group();skirt.position.y=1.77;g.add(skirt);
    box(W-0.08,1.62,0.94,c,0,0.96-1.77,0,skirt);box(W-0.05,0.15,0.96,GOLDB,0,0.3-1.77,0,skirt);
    if(!saree)box(0.12,1.45,0.03,GOLDB,W*0.22,0.98-1.77,0.48,skirt);if(dhoti){[-0.15,0.05].forEach(x=>box(0.1,1.4,0.03,'#e6dfcc',x,0.95-1.77,0.49,skirt))}
    [-0.38,0.38].forEach(x=>{const p=hip(x);box(0.44,0.3,0.5,sk,0,0.3-HY,0.02,p);foot(p,'chappals')})}
  else{[-0.4,0.4].forEach(x=>{const p=hip(x);
    if(L.bottom==='shorts'){box(0.58,0.65,0.64,bc,0,1.4-HY,0,p);box(0.46,0.85,0.5,sk,0,0.72-HY,0,p)}
    else{box(0.56,1.4,0.62,bc,0,1.02-HY,0,p);if(L.bottom==='jeans')box(0.04,1.2,0.02,shade(bc,1.4),0.22,1.02-HY,0.32,p)}
    foot(p,'sports')});}
  /* torso */
  const front=L.body==='chubby'||L.body==='potbelly'?0.64:0.51;
  if(kurta)box(W,2.3,1.0,tc,0,2.35,0,body);else box(W,1.8,1.0,tc,0,2.6,0,body);
  if(L.body==='chubby')box(W-0.3,0.9,0.18,tc,0,2.25,0.55,body);if(L.body==='potbelly'){box(W-0.2,1.0,0.42,tc,0,2.2,0.62,body);box(W-0.5,0.5,0.2,tc,0,2.15,0.86,body)}if(L.body==='muscular'){box(W+0.2,0.7,1.08,tc,0,3.15,0,body)}
  if(!kurta&&!saree&&L.bottom!=='panche'&&!dhoti){if(L.fit==='untucked')box(W+0.02,0.42,1.02,tc,0,1.62,0,body);else box(W+0.03,0.2,1.03,'#2b2b33',0,1.78,0,body)}
  if(L.bottom==='panche'&&!kurta&&!saree)box(W+0.03,0.12,1.03,GOLDB,0,1.72,0,body);
  if(L.top==='shirt'){box(0.05,1.45,0.03,shade(tc,0.85),0,2.55,front,body);box(0.45,0.45,0.05,shade(tc,0.9),W*0.26,2.95,front,body);
    box(0.34,0.3,0.05,sk,0,3.32,front,body);box(0.42,0.12,0.06,shade(tc,0.92),-0.22,3.42,front-0.03,body).rotation.z=-0.4;box(0.42,0.12,0.06,shade(tc,0.92),0.22,3.42,front-0.03,body).rotation.z=0.4}
  if(L.top==='shirt')[2.0,2.45,2.9,3.3].forEach(y=>box(0.09,0.09,0.04,'#f5f5f5',0,y,front+0.03,body));
  if(L.top==='tshirt'){box(0.5,0.12,0.05,sk,0,3.44,front,body);box(W+0.04,0.1,1.04,shade(tc,0.82),0,1.92,0,body)}
  if(kurta)[2.9,3.15].forEach(y=>box(0.08,0.08,0.04,GOLDB,0,y,front+0.03,body));
  if(L.top==='hoodie'){box(W*0.75,0.7,0.35,shade(tc,0.85),0,3.42,-0.55,body);[-0.16,0.16].forEach(x=>box(0.06,0.55,0.04,'#ffffff',x,3.05,front+0.02,body));box(W*0.6,0.5,0.05,shade(tc,0.88),0,2.05,front,body)}
  if(kurta)box(0.1,1.0,0.03,GOLDB,0,2.95,front,body);
  if(saree){const d=box(0.55,2.2,0.07,shade(tc,0.8),0.15,2.6,front+0.02,body);d.rotation.z=0.45;const e=box(0.08,2.2,0.08,GOLDB,0.4,2.7,front+0.03,body);e.rotation.z=0.45;const pl=new THREE.Group();pl.position.set(W*0.3,3.45,-0.52);body.add(pl);box(0.6,2.3,0.06,shade(tc,0.85),0,-1.15,0,pl);box(0.6,0.1,0.07,GOLDB,0,-2.28,0,pl);g.userData.pallu=pl}
  /* cloth patterns */
  {const P=L.pattern||'plain',dk=shade(tc,0.72),lt=mix(tc,'#ffffff',0.45);if(!animal&&P!=='plain'){
    if(P==='stripes'&&!saree)[2.1,2.5,2.9,3.3].forEach(y=>{box(W+0.04,0.1,0.06,dk,0,y,front+0.015,body);box(W+0.04,0.1,0.06,dk,0,y,-front-0.015,body)});
    if(P==='checks'&&!saree){[2.15,2.6,3.05].forEach(y=>box(W+0.04,0.08,0.05,dk,0,y,front+0.015,body));[-W*0.3,0,W*0.3].forEach(x=>box(0.08,1.45,0.05,dk,x,2.6,front+0.016,body))}
    if(P==='print'&&!saree){box(W*0.5,0.6,0.05,lt,0,2.75,front+0.02,body);box(W*0.25,0.25,0.05,dk,0,2.75,front+0.03,body)}
    if(P==='border'||saree){if(skirt)box(W+0.16,0.14,1.18,GOLDB,0,0.18-1.77,0,skirt)}}
    if(L.bottom==='panche'&&P==='checks'&&skirt&&!saree){const bk=shade(bc,0.75);[-0.4,-0.9].forEach(y=>box(W+0.12,0.07,1.14,bk,0,y,0,skirt))}}
  /* arms */
  function arm(s){const a=new THREE.Group();a.position.set(s*(W/2+0.22),3.38,0);body.add(a);
    const SL=L.sleeves&&L.sleeves!=='auto'?L.sleeves:((L.top==='tshirt'||saree)?'half':'full');const ms=L.body==='muscular'?1.15:1;
    box(0.52*ms,0.72,0.62*ms,tc,0,-0.3,0,a);box(0.46*ms,0.95,0.52*ms,SL==='full'?tc:sk,0,-1.08,0,a);if(SL==='rolled')box(0.5*ms,0.2,0.56*ms,shade(tc,0.9),0,-0.72,0,a);
    {const th=box(0.13,0.14,0.3,animal?sk:shade(sk,0.92),-s*0.12,-1.72,0.3,a);const f1=box(0.11,0.4,0.11,animal?sk:shade(sk,0.92),s*0.06,-2.05,0.12,a),f2=box(0.11,0.36,0.11,animal?sk:shade(sk,0.92),-s*0.08,-2.03,0.12,a);f1.visible=f2.visible=false;
      const ok=[0,1,2].map(q=>{const m=box(0.08,0.08,0.26,animal?sk:shade(sk,0.92),s*(0.14-q*0.11),-1.95,0.22,a);m.visible=false;return m});(g.userData.hands=g.userData.hands||[]).push({th,f1,f2,ok,s})}box(0.44,0.34,0.5,animal?sk:shade(sk,0.92),0,-1.7,0,a);if(L.accessory==='bangles'){['#e53935','#ffcf33','#43a047','#ffcf33'].forEach((c,i)=>box(0.5,0.07,0.56,c,0,-1.38-i*0.085,0,a))}if(s>0&&L.accessory==='watch'){box(0.48,0.12,0.54,'#3a3a44',0,-1.5,0,a);box(0.2,0.16,0.06,'#cfd8dc',0,-1.5,0.28,a)}a.rotation.z=s*0.06;return a}
  const armL=arm(-1),armR=arm(1);
  /* head */
  const head=new THREE.Group();head.position.y=3.5;body.add(head);
  box(0.5,0.25,0.5,animal?sk:shade(sk,0.88),0,0.1,0,head);box(1.72,1.6,1.5,sk,0,1.0,0,head);
  if(!animal){const es=L.ears==='big'?1.35:L.ears==='small'?0.75:1;[-0.92,0.92].forEach(x=>box(0.2*Math.max(1,es*0.9),0.45*es,0.3*es,sk,x*(es>1?1.03:1),1.0,0,head))}
  const eyes=new THREE.Group();eyes.position.y=1.1;head.add(eyes);const brows=[],tears=[],pupils=[];
  [-1,1].forEach(s=>{if(animal){const a1=box(0.34,0.42,0.08,'#101014',s*0.38,0,0.8,eyes),a2=box(0.1,0.1,0.03,'#ffffff',s*0.38+0.07,0.1,0.85,eyes);pupils.push({m:a1,x0:a1.position.x,y0:a1.position.y,k:0.4},{m:a2,x0:a2.position.x,y0:a2.position.y,k:0.4});return}
    box(0.44,0.44,0.06,'#ffffff',s*0.4,0,0.76,eyes);const pu=box(0.22,0.28,0.05,'#16100c',s*0.4+0.04,-0.02,0.8,eyes),hl=new THREE.Mesh(rgeo(0.1,0.1,0.03),emat('#ffffff',0.7));hl.position.set(s*0.4+0.1,0.06,0.835);eyes.add(hl);const hl2=new THREE.Mesh(rgeo(0.05,0.05,0.03),emat('#ffffff',0.7));hl2.position.set(s*0.4-0.02,-0.09,0.835);eyes.add(hl2);pupils.push({m:pu,x0:pu.position.x,y0:pu.position.y,k:1},{m:hl,x0:hl.position.x,y0:hl.position.y,k:1},{m:hl2,x0:hl2.position.x,y0:hl2.position.y,k:1});
    const b=box(0.62,0.19,0.08,hc,s*0.41,L.brows==='raised'?1.5:1.43,0.78,head);b.rotation.z=L.brows==='angry'?s*0.28:L.brows==='raised'?s*-0.2:0;brows.push({m:b,s,y0:b.position.y,r0:b.rotation.z});
    const tr=box(0.12,0.5,0.05,'#6ec6ff',s*0.4,0.65,0.82,head);tr.visible=false;tears.push(tr);
    {const ar=new THREE.Group();ar.position.set(s*0.4,0.02,0.8);eyes.add(ar);[-1,1].forEach(q=>{const m=box(0.26,0.08,0.04,'#16100c',q*0.1,0,0,ar);m.rotation.z=-q*0.6});ar.visible=false;(g.userData.arcs=g.userData.arcs||[]).push(ar)}});
  if(L.eyes==='glasses'){const n0=head.children.length;[-1,1].forEach(s=>{const x=s*0.4;box(0.62,0.07,0.05,'#151515',x,1.4,0.84,head);box(0.62,0.07,0.05,'#151515',x,0.8,0.84,head);box(0.07,0.6,0.05,'#151515',x-0.31,1.1,0.84,head);box(0.07,0.6,0.05,'#151515',x+0.31,1.1,0.84,head)});box(0.2,0.06,0.05,'#151515',0,1.2,0.84,head);g.userData.glassMs=head.children.slice(n0)}
  if(L.eyes==='sunglasses'){const n0=head.children.length;[-1,1].forEach(s=>box(0.6,0.42,0.06,'#0e0e12',s*0.4,1.1,0.85,head));box(0.24,0.07,0.05,'#0e0e12',0,1.2,0.85,head);g.userData.glassMs=head.children.slice(n0)}
  if(!animal){const N=L.nose==='big'?[0.42,0.48,0.36]:L.nose==='small'?[0.22,0.26,0.18]:L.nose==='round'?[0.4,0.34,0.32]:[0.3,0.36,0.26];box(N[0],N[1],N[2],shade(sk,0.85),0,0.8,0.73+N[2]/2,head);[-1,1].forEach(s=>box(0.32,0.16,0.03,mix(sk,'#ff8a8a',0.28),s*0.6,0.62,0.765,head))}
  const mouth=new THREE.Group();mouth.position.set(0,0.4,0.79);head.add(mouth);
  if(L.mouth==='grin'){box(0.7,0.3,0.04,'#3a0f14',0,0,0,mouth);box(0.64,0.08,0.03,'#ffffff',0,0.09,0.02,mouth);if(animal)box(0.42,0.12,0.03,'#e8798a',0,-0.08,0.02,mouth)}
  else if(L.mouth==='flat')box(0.46,0.08,0.04,'#2a1410',0,0,0,mouth);
  else{box(0.46,0.1,0.04,'#3a0f14',0,0,0,mouth);[-1,1].forEach(s=>box(0.1,0.14,0.04,'#3a0f14',s*0.26,0.05,0,mouth))}
  if(!animal)box(0.34,0.07,0.035,mix(sk,'#b2454f',0.55),0,-0.11,-0.005,mouth);
  {const te=box(0.4,0.07,0.03,'#ffffff',0,0.05,0.025,mouth);te.visible=false;const tg=box(0.2,0.16,0.05,'#e8798a',0,-0.12,0.04,mouth);tg.visible=false;g.userData.teeth=te;g.userData.tongue=tg}
  if(!animal&&(L.facial==='mustache'||L.facial==='beard'))box(0.9,0.12,0.06,hc,0,0.6,0.8,head);
  if(!animal&&L.facial==='beard'){box(1.74,0.72,0.2,hc,0,0.4,0.68,head);[-0.88,0.88].forEach(x=>box(0.12,0.9,1.0,hc,x,0.6,0.1,head));mouth.position.z=0.8}
  if(!animal&&L.facial==='curled_mustache'){box(0.9,0.16,0.07,hc,0,0.6,0.8,head);[-1,1].forEach(s=>{const c=box(0.22,0.12,0.07,hc,s*0.52,0.68,0.8,head);c.rotation.z=s*0.7})}
  if(!animal&&L.facial==='thin_mustache')box(0.7,0.06,0.05,hc,0,0.6,0.8,head);
  if(!animal&&L.facial==='goatee'){box(0.4,0.3,0.12,hc,0,0.12,0.78,head);box(0.6,0.07,0.05,hc,0,0.6,0.8,head)}
  if(!animal&&L.facial==='sideburns')[-0.87,0.87].forEach(x=>box(0.1,0.55,0.4,hc,x,0.95,0.45,head));
  if(!animal&&L.facial==='stubble')box(1.74,0.62,0.1,mix(sk,hc,0.35),0,0.42,0.72,head);
  /* hair */
  if(animal){}else if(L.hair==='bald'){box(1.78,0.55,0.25,hc,0,1.1,-0.68,head);[-0.88,0.88].forEach(x=>box(0.1,0.75,0.95,hc,x,1.05,-0.22,head));box(1.5,0.14,1.3,sk,0,1.86,0,head);box(0.42,0.04,0.32,shade(sk,1.15),-0.25,1.94,0.15,head)}
  else{box(1.82,0.42,1.6,hc,0,1.88,0,head);box(1.82,1.2,0.3,hc,0,1.25,-0.68,head);[-0.88,0.88].forEach(x=>box(0.12,0.55,1.4,hc,x,1.5,-0.02,head));
    if(L.hair==='short'||L.hair==='bun')box(1.6,0.25,0.3,hc,0,1.72,0.66,head);
    if(L.hair==='spiky'){box(1.0,0.38,0.42,hc,0.25,2.02,0.6,head).rotation.z=-0.12;box(0.45,0.3,0.45,hc,-0.45,2.18,0.15,head).rotation.z=0.3;box(0.4,0.28,0.4,hc,0.45,2.2,-0.25,head).rotation.z=-0.25}
    if(L.hair==='messy'){const R=i=>((Math.sin(i*12.9898+(hc.charCodeAt(2)||7))*43758.5453)%1+1)%1,up=new THREE.Vector3(0,1,0);
      const spike=(x,y,z,dx,dy,dz,rad,len,c)=>{const m=new THREE.Mesh(new THREE.ConeGeometry(rad,len,7),mat(c));const dv=new THREE.Vector3(dx,dy,dz).normalize();m.quaternion.setFromUnitVectors(up,dv);m.position.set(x+dv.x*len*0.35,y+dv.y*len*0.35,z+dv.z*len*0.35);m.castShadow=true;head.add(m);return m};
      for(let i=0;i<30;i++){const th=R(i)*Math.PI*2,el=0.25+R(i+50)*1.15,dx=Math.sin(th)*Math.cos(el),dy=Math.sin(el),dz=Math.cos(th)*Math.cos(el);if(dz>0.55&&dy<0.6)continue;spike(dx*0.82,1.62+dy*0.42,dz*0.72,dx+(R(i+9)-0.5)*0.5,dy+0.35,dz+(R(i+19)-0.5)*0.5,0.2+R(i+3)*0.12,0.6+R(i+7)*0.45,shade(hc,0.85+R(i+11)*0.35))}
      for(let i=0;i<6;i++){const x=-0.65+i*0.26;spike(x,1.86,0.62,x*0.35+(R(i+90)-0.5)*0.4,-0.55,0.75,0.17+R(i+70)*0.06,0.55+R(i+80)*0.3,shade(hc,0.9+R(i+60)*0.25))}}
    if(L.hair==='long'){box(1.82,1.9,0.35,hc,0,0.6,-0.66,head);[-0.9,0.9].forEach(x=>box(0.16,1.5,1.0,hc,x,0.9,-0.2,head));box(1.6,0.3,0.3,hc,0,1.7,0.66,head)}
    if(L.hair==='bun')box(0.7,0.6,0.7,hc,0,2.25,-0.45,head);
    if(L.hair==='side_part'){box(1.62,0.28,0.3,hc,0.08,1.74,0.66,head);box(0.07,0.06,1.2,mix(hc,sk,0.6),-0.45,2.1,0.05,head);box(0.9,0.05,0.7,mix(hc,'#ffffff',0.35),0.3,2.1,0.2,head)}
    if(L.hair==='plait'){box(1.6,0.3,0.3,hc,0,1.7,0.66,head);for(let q=0;q<5;q++)box(0.34-q*0.03,0.38,0.34-q*0.03,hc,0,0.75-q*0.38,-0.95,head);box(0.2,0.14,0.2,'#e53935',0,-1.15,-0.95,head)}
    if(L.hair==='curly')[[-0.55,0.4],[0,0.5],[0.55,0.35],[-0.3,-0.2],[0.35,-0.3],[0,0.05]].forEach(([x,z])=>box(0.5,0.35,0.5,hc,x,2.12,z,head));}
  /* animal heads */
  if(animal){const PINK='#f2a7a7';
    if(L.species==='monkey'){
      box(1.42,0.95,0.14,lite,0,1.12,0.72,head);box(1.3,0.9,0.16,lite,0,0.5,0.72,head);box(0.2,0.3,0.1,sk,0,1.48,0.78,head);
      box(0.62,0.34,0.22,lite,0,0.76,0.86,head);[-0.1,0.1].forEach(x=>box(0.08,0.08,0.04,'#3a2a20',x,0.76,0.98,head));
      [-1,1].forEach(s=>{box(0.5,0.62,0.26,sk,s*1.02,1.1,0,head);box(0.32,0.42,0.06,PINK,s*1.04,1.1,0.13,head)});
      box(0.5,0.35,0.5,sk,0,1.92,0,head);
      [[0,1.95,-0.75,0.5],[0,2.1,-1.15,-0.3],[0,2.5,-1.3,-1.2]].forEach(([x,y,z,r])=>box(0.18,0.18,0.55,sk,x,y,z,body).rotation.x=r)}
    if(L.species==='dog'){
      box(0.86,0.58,0.5,lite,0,0.6,0.9,head);box(0.32,0.22,0.16,'#141418',0,0.86,1.16,head);
      [-1,1].forEach(s=>{const e=box(0.34,0.95,0.5,shade(sk,0.7),s*0.98,1.2,0,head);e.rotation.z=s*0.15});
      box(1.0,0.5,0.14,lite,0,1.55,0.72,head);
      box(0.18,0.18,0.7,sk,0,2.0,-0.8,body).rotation.x=0.7}
    if(L.species==='cat'){
      [-1,1].forEach(s=>{const e=box(0.48,0.48,0.3,sk,s*0.55,1.85,0,head);e.rotation.z=Math.PI/4;const p=box(0.28,0.28,0.06,PINK,s*0.55,1.82,0.14,head);p.rotation.z=Math.PI/4});
      box(0.9,0.5,0.12,lite,0,0.62,0.74,head);box(0.18,0.13,0.08,PINK,0,0.84,0.8,head);
      [-1,1].forEach(s=>[0.66,0.8].forEach(y=>box(0.55,0.03,0.03,'#f6f2ea',s*0.62,y,0.82,head)));
      box(0.16,0.16,1.0,sk,0,2.2,-0.85,body).rotation.x=-0.8}
  }
  /* extras */
  if(L.accessory==='headphones'){box(2.12,0.18,0.36,'#222233',0,2.14,0,head);[-1,1].forEach(s=>{box(0.18,0.82,0.36,'#222233',s*1.0,1.76,0,head);box(0.36,0.78,0.78,'#ff3d9a',s*1.06,1.1,0,head)})}
  if(L.accessory==='chain'){box(W*0.5,0.08,0.06,'#ffcf33',0,3.28,front+0.01,body);box(0.28,0.3,0.07,'#ffcf33',0,2.95,front+0.02,body)}
  if(L.accessory==='cap'){const n0=head.children.length;box(1.88,0.5,1.66,'#c62828',0,2.0,0,head);box(1.3,0.1,0.8,'#c62828',0,1.8,1.05,head);g.userData.capMs=head.children.slice(n0)}
  if(L.accessory==='pens'){box(0.07,0.34,0.07,'#d62828',W*0.2,3.18,front+0.05,body);box(0.07,0.34,0.07,'#1d4ed8',W*0.32,3.18,front+0.05,body)}
  if(!animal&&L.age==='old'){[1.62,1.72].forEach(y=>box(0.8,0.03,0.03,shade(sk,0.75),0,y,0.77,head));brows.forEach(b=>{b.m.material=mat(mix(hc,'#d8d8d8',0.75))});box(0.1,1.9,0.1,'#6d4c41',0,-2.6,0.32,armL);g.userData.stick=1}
  if(L.headwear==='gandhi_cap'){const n0=head.children.length;box(1.86,0.55,1.1,'#fafafa',0,2.22,0.05,head);box(1.88,0.08,1.12,'#e0e0e0',0,1.98,0.05,head);box(0.9,0.2,1.12,'#f0f0f0',0,2.5,0.05,head);g.userData.capMs=head.children.slice(n0)}
  if(L.headwear==='turban'){box(1.95,0.75,1.75,'#ff8f00',0,2.05,0,head);box(1.98,0.14,1.78,'#e65100',0,1.78,0,head);box(0.4,0.4,0.3,'#e65100',0,2.25,0.85,head)}
  if(L.headwear==='head_towel'){box(1.92,0.32,1.7,'#f5f5f5',0,1.86,0,head);box(1.92,0.08,1.72,'#e53935',0,1.86,0,head);box(0.35,0.3,0.3,'#f5f5f5',0.85,2.0,-0.6,head)}
  if(L.headwear==='flower'){[[-0.75,2.0,-0.35],[-0.82,1.82,-0.15],[-0.68,1.88,-0.55]].forEach(([x,y,z])=>box(0.2,0.2,0.2,'#fafafa',x,y,z,head));box(0.14,0.14,0.14,'#ffb300',-0.86,1.92,-0.35,head)}
  if(L.headwear==='jasmine'){for(let i=0;i<7;i++)box(0.19,0.19,0.19,i%2?'#ffffff':'#f6f8ee',-0.55+i*0.18,1.92-Math.abs(i-3)*0.05,-0.86,head);for(let i=0;i<5;i++)box(0.17,0.17,0.17,i%2?'#ffffff':'#eef6e4',0.2+(i%2)*0.06,1.62-i*0.24,-0.95,head);box(0.08,0.2,0.08,'#7cb342',0.2,0.42,-0.95,head)}
  if(L.accessory==='bindi')box(0.13,0.13,0.03,'#d62828',0,1.32,0.77,head);
  if(L.accessory==='tilak'){box(0.1,0.34,0.03,'#ff7043',0,1.42,0.77,head);box(0.2,0.05,0.03,'#f5f5f5',0,1.22,0.77,head)}
  if(L.accessory==='earrings')[-1,1].forEach(s=>{box(0.12,0.12,0.12,'#ffcf33',s*0.96,0.66,0.05,head);box(0.06,0.14,0.06,'#ffcf33',s*0.96,0.52,0.05,head)});
  if(L.accessory==='towel'){const t=box(0.55,0.2,1.1,'#f5f5f5',-W*0.3,3.45,0,body);box(0.5,1.2,0.12,'#f5f5f5',-W*0.3,2.8,front+0.02,body);box(0.5,0.08,0.13,'#e53935',-W*0.3,2.3,front+0.03,body)}
  if(L.accessory==='school_bag'){box(W*0.8,1.5,0.55,'#1565c0',0,2.55,-0.8,body);box(W*0.6,0.5,0.2,'#0d47a1',0,2.2,-1.1,body);[-1,1].forEach(s=>box(0.14,1.3,0.06,'#0d47a1',s*W*0.28,2.75,front+0.02,body))}
  if(!KBLOB){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');if(x&&x.createRadialGradient){const gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(0,0,0,0.6)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,64,64)}KBLOB=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,opacity:0.65})}
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(2.8,2.2),KBLOB);sh.rotation.x=-Math.PI/2;sh.position.y=0.035;sh.renderOrder=1;g.add(sh);
  if(opt&&opt.outline===true)addOutline(g);
  return{g,body,head,eyes,mouth,armL,armR,brows,tears,legs,skirt,pupils,expr:'neutral',pose:'stand',walkPhase:0,walkAmt:1,stepAmt:0,hands:g.userData.hands||[],arcs:g.userData.arcs||[],teeth:g.userData.teeth,tongue:g.userData.tongue};
}

/* ---------- expressions and poses ---------- */
const EXPRS=['neutral','happy','laughing','angry','sad','crying','shocked','scared','confused','smirk','sleepy','surprised','worried','bored','excited','love','embarrassed','disgusted','nervous','proud','evil','tired','thinking','wink','teasing','greedy','eye_roll','side_eye','puff','jaw_drop','eyes_pop','sick','smiling','disappointed','frustrated','serious','suspicious','deadpan'];
const E3={smiling:'happy',disappointed:'sad',frustrated:'angry',serious:'bored',suspicious:'side_eye',deadpan:'neutral'};
window.FACE20=[['Happy','happy'],['Sad','sad'],['Angry','angry'],['Surprised','surprised'],['Shocked','shocked'],['Crying','crying'],['Laughing','laughing'],['Smiling','smiling'],['Confused','confused'],['Scared','scared'],['Nervous','nervous'],['Disappointed','disappointed'],['Frustrated','frustrated'],['Excited','excited'],['Serious','serious'],['Suspicious','suspicious'],['Thinking','thinking'],['Embarrassed','embarrassed'],['Evil smile','evil'],['Deadpan','deadpan']];
const EMO={smiling:'\u{1F642}',disappointed:'\u{1F61E}',frustrated:'\u{1F624}',serious:'\u{1F610}',suspicious:'\u{1F928}',deadpan:'\u{1F611}',neutral:'\u{1F610}',happy:'\u{1F60A}',laughing:'\u{1F602}',angry:'\u{1F620}',sad:'\u{1F622}',crying:'\u{1F62D}',shocked:'\u{1F632}',scared:'\u{1F628}',confused:'\u{1F615}',smirk:'\u{1F60F}',sleepy:'\u{1F634}',surprised:'\u{1F62E}',worried:'\u{1F61F}',bored:'\u{1F611}',excited:'\u{1F929}',love:'\u{1F60D}',embarrassed:'\u{1F633}',disgusted:'\u{1F922}',nervous:'\u{1F605}',proud:'\u{1F60E}',evil:'\u{1F608}',tired:'\u{1F629}',thinking:'\u{1F914}',wink:'\u{1F609}',teasing:'\u{1F61B}',greedy:'\u{1F911}',eye_roll:'\u{1F644}',side_eye:'\u{1F612}',puff:'\u{1F617}',jaw_drop:'\u{1F627}',eyes_pop:'\u{1F92F}',sick:'\u{1F912}'};
const POSES=['stand','sit','walk','point','hands_on_hips','arms_crossed','wave','facepalm','shrug','think','clap','hold_head','jump','hide','fall','run','slap','handshake','hug','push','pat','ride','double_take','out_of_breath','floor_sit','lie','sleep','hold_cheek','thumbs_up','peace','fist','namaste','super','peek','dance1','dance2','dance3','ear_pull','high_five','shoulder','newspaper_hit','tickle','spit_take','rofl','throw','catch','faint','shiver','sneeze','hiccup','yawn','hungry','rub_tummy','burp','splashed','blasted','piggyback','lift','touch_feet','salute','kneel','eat_hand','fight_cloud','give','blow_nose','count_fingers','wiggle_fingers','come_here'];
window.kitWX=window.kitWX||{rain:false,sun:false,cold:false,wind:0};window.kitEvt=window.kitEvt||[];
function setExpr(rig,e){rig.expr=EXPRS.includes(e)?e:'neutral';const E=E3[rig.expr]||rig.expr;
  rig.brows.forEach(b=>{let y=b.y0,r=b.r0;
    if(E==='happy')y+=0.05;if(E==='laughing')y+=0.1;if(E==='shocked')y+=0.2;
    if(E==='angry'){r=b.s*0.45;y-=0.05}if(E==='sad'||E==='crying'){r=b.s*-0.35;y+=0.04}if(E==='scared'){r=b.s*-0.3;y+=0.12}
    if(E==='confused'||E==='thinking'){if(b.s<0){y+=0.15;r=-0.2}else{y-=0.03;r=0.25}}if(E==='smirk'&&b.s>0)y+=0.12;
    if(E==='surprised')y+=0.18;if(E==='worried'||E==='nervous'){r=b.s*-0.3;y+=E==='nervous'?0.1:0.06}if(E==='bored')y-=0.04;if(E==='excited')y+=0.14;if(E==='love')y+=0.06;if(E==='embarrassed')r=b.s*-0.25;
    if(E==='disgusted'){if(b.s<0){y-=0.05;r=0.3}else y+=0.08}if(E==='proud')y+=0.04;if(E==='evil'){r=b.s*0.5;y-=0.06}if(E==='tired'){r=b.s*-0.2;y-=0.02}if(E==='wink'&&b.s>0)y-=0.06;
    b.ty=y;b.tr=r;if(rig._fs==null){b.m.position.y=y;b.m.rotation.z=r}});
  rig.tears.forEach(t=>t.visible=E==='crying');
  const M={neutral:[1,1,0],happy:[1.1,1.4,0],laughing:[1.1,2.2,0],angry:[0.8,0.7,0],sad:[0.9,0.6,0],crying:[0.9,0.8,0],shocked:[0.6,2.4,0],scared:[1.1,0.9,0],confused:[0.8,0.8,0.1],smirk:[0.8,0.9,0.22],sleepy:[0.7,0.6,0],surprised:[0.7,1.9,0],worried:[0.8,0.7,0],bored:[0.9,0.6,0],excited:[1.2,2.0,0],love:[1.1,1.5,0],embarrassed:[0.8,0.7,0.12],disgusted:[0.8,0.7,-0.25],nervous:[1.0,0.6,0.15],proud:[0.9,1.0,0.18],evil:[1.2,1.3,0],tired:[0.8,0.6,0],thinking:[0.7,0.8,0.15],wink:[1.0,1.3,0.2],teasing:[0.9,1.2,0.12],greedy:[1.1,1.4,0.1],eye_roll:[0.8,0.7,0.15],side_eye:[0.8,0.7,-0.2],puff:[0.45,0.45,0],jaw_drop:[0.95,3.4,0],eyes_pop:[0.7,2.2,0],sick:[0.9,0.65,-0.1]}[E]||[1,1,0];
  rig.mBase=M;if(rig._fs==null){rig.mCur=M.slice();rig.mouth.scale.set(M[0],M[1],1);rig.mouth.rotation.z=M[2];rig._fs=1}
  rig.eyeY={laughing:0.5,angry:0.75,crying:0.5,shocked:1.3,scared:1.25,sleepy:0.2,surprised:1.2,bored:0.45,excited:1.15,love:0.6,disgusted:0.7,nervous:1.1,proud:0.8,evil:0.7,tired:0.35,side_eye:0.5,eyes_pop:1.7,sick:0.6,eye_roll:0.9}[E]||1;rig.eyeXT=E==='eyes_pop'?1.5:['shocked','scared','surprised','excited'].includes(E)?1.15:1;if(rig.eyeXc==null){rig.eyeXc=rig.eyeXT;rig.eyeYc=rig.eyeY;rig.eyes.scale.set(rig.eyeXc,rig.eyeY,1)}
  if(rig.head&&!rig.blush){rig.blush=[-1,1].map(s=>box(0.3,0.13,0.03,'#ff8fa3',s*0.62,0.72,0.8,rig.head));rig.sweat=box(0.16,0.26,0.06,'#7fd3ff',0.66,1.45,0.86,rig.head)}
  if(rig.blush){rig.blush.forEach(m=>m.visible=E==='love'||E==='embarrassed');rig.sweat.visible=E==='nervous'||E==='worried'||!!rig.hot}
  {const lau=E==='laughing';(rig.arcs||[]).forEach(a=>a.visible=lau);(rig.eyes.children||[]).forEach(c=>{if(c.isSprite)return;if(!rig.arcs||!rig.arcs.includes(c))c.visible=!lau});if(rig.tongue)rig.tongue.visible=E==='teasing';if(rig.teeth)rig.teeth.visible=['laughing','happy','excited','evil'].includes(E)}
  rig.eyeMode=null;
  (rig.eyes.children||[]).forEach(c=>{if(c.isSprite)return;if(c.position.x>0.05){if(c.userData.sy==null)c.userData.sy=c.scale.y;c.scale.y=E==='wink'?c.userData.sy*0.12:c.userData.sy}})}
/* walking with planted feet: each foot stays still on the ground (stance, 60%) and swings forward fast (swing, 40%) */
const GAIT={walk:{X:0.95,beta:0.6},run:{X:1.25,beta:0.4}};
/* walk by mood: happy bounces, sad drags, angry stomps, scared tiptoes, proud chest out */
const MOODW={bounce:{k:1.05,arm:1.35,bob:2.1,lean:-0.03,hx:-0.06,spd:1.12,up:0},drag:{k:0.75,arm:0.4,bob:0.5,lean:0.1,hx:0.22,spd:0.7,up:0},stomp:{k:1.05,arm:1.5,bob:1.7,lean:0.13,hx:0.08,spd:1.15,up:0},
  tiptoe:{k:0.6,arm:0.35,bob:0.6,lean:0.1,hx:0.05,spd:0.8,up:-0.7,crouch:0.14},proud:{k:1.0,arm:1.1,bob:1.0,lean:-0.09,hx:-0.1,spd:0.95,up:0},none:{k:1,arm:1,bob:1,lean:0,hx:0,spd:1,up:0}};
const WSTY={sneak:{k:1.15,arm:0.2,bob:0.4,lean:0.32,hx:-0.05,spd:0.55,up:-1.2,crouch:0.45},limp:{k:0.7,arm:0.6,bob:1.6,lean:0.08,hx:0.08,spd:0.55,up:0},hop:{k:0.6,arm:1.2,bob:3.2,lean:0,hx:0,spd:0.8,up:0},panic:{k:1.1,arm:2.0,bob:1.6,lean:0.05,hx:-0.1,spd:1.2,up:-1.6}};
function walkMood(r){if(r.walkStyle&&WSTY[r.walkStyle])return WSTY[r.walkStyle];const E=r.expr;const m=['happy','excited','laughing','love'].includes(E)?'bounce':['sad','crying','tired','bored','sleepy'].includes(E)?'drag':['angry','evil'].includes(E)?'stomp':['scared','nervous','worried'].includes(E)?'tiptoe':['proud','smirk','wink'].includes(E)?'proud':'none';const Pp=persOf(r),B=r.running?{...MOODW.none,lean:MOODW[m].lean*0.5}:MOODW[m];if(Pp===PERS.normal)return B;return{...B,k:B.k*Pp.k,arm:B.arm*Pp.arm,bob:B.bob*Pp.bob,lean:B.lean+Pp.lean,hx:B.hx+Pp.hx,spd:B.spd*Pp.spd,_p:1}}
const PERS={normal:{k:1,arm:1,bob:1,lean:0,hx:0,spd:1},energetic:{k:1.05,arm:1.3,bob:1.5,lean:-0.02,hx:-0.03,spd:1.15},lazy:{k:0.85,arm:0.55,bob:0.7,lean:0.08,hx:0.12,spd:0.82},cool:{k:1,arm:0.45,bob:0.8,lean:-0.06,hx:-0.05,spd:0.9},nervous:{k:0.8,arm:0.6,bob:0.8,lean:0.06,hx:0.05,spd:1.05},funny:{k:1.05,arm:1.4,bob:1.6,lean:0,hx:0,spd:1.05},old:{k:0.62,arm:0.45,bob:0.5,lean:0.26,hx:0.15,spd:0.6},kid:{k:0.8,arm:1.3,bob:2.0,lean:-0.02,hx:-0.04,spd:1.15}};
function persOf(r){return PERS[r.persona]||PERS.normal}
function stepLen(r){const G=r.running?GAIT.run:GAIT.walk;return (2*G.X/G.beta)/2*(r.strideK||1)*walkMood(r).k}
function gait(rig,wp,K){const G=rig.running?GAIT.run:GAIT.walk,X=G.X*K,L=1.72,out=[];
  for(let k=0;k<2;k++){let u=(wp/(2*Math.PI)+k*0.5)%1;if(u<0)u+=1;let x,lift=0;
    if(u<G.beta)x=X-(u/G.beta)*2*X;else{const s=(u-G.beta)/(1-G.beta),e=s*s*(3-2*s);x=-X+2*X*e;lift=Math.sin(Math.PI*s)}
    out.push({u,x,lift,th:-Math.asin(Math.max(-0.92,Math.min(0.92,x/L)))})}return out}
function setMess(rig,M){const key=JSON.stringify(M||{});if(rig._messK===key)return;rig._messK=key;if(rig.messG){rig.head.remove(rig.messG);rig.messG=null}setWet(rig,!!(M&&M.wet));if(!M||(!M.dust&&!M.soot))return;const g=new THREE.Group();rig.head.add(g);rig.messG=g;
  if(M.soot){[[-0.45,0.7],[0.5,0.9],[0.1,1.35],[-0.2,0.35]].forEach(([x,y])=>box(0.34,0.24,0.03,'#2b2b2b',x,y,0.77,g));[[-0.5,2.15,0.2],[0.2,2.25,-0.2],[0.6,2.1,0.35],[-0.1,2.2,0.5]].forEach(([x,y,z])=>{const s=box(0.18,0.5,0.18,'#1a1a1a',x,y,z,g);s.rotation.z=x*0.8})}
  if(M.dust&&!M.soot){[[-0.5,0.6],[0.45,1.25],[0.3,0.45]].forEach(([x,y])=>box(0.22,0.16,0.03,'#9c7b52',x,y,0.77,g));[[-0.4,2.12,0.1,0.6],[0.4,2.1,-0.1,-0.5]].forEach(([x,y,z,r])=>{const s=box(0.4,0.14,0.2,'#5b4636',x,y,z,g);s.rotation.z=r})}}
function setWet(rig,on){if(!!rig._wet===!!on)return;rig._wet=!!on;rig.body.traverse(m=>{if(!m.isMesh||!m.material||m.material.type!=='MeshStandardMaterial')return;if(on){if(!m.userData.dry){m.userData.dry=m.material;const w=m.material.clone();w.color.multiplyScalar(0.72);w.roughness=0.32;m.userData.wetM=w}m.material=m.userData.wetM}else if(m.userData.dry)m.material=m.userData.dry})}
/* comic signs above the head, from the face (and dizzy stars after a fall) */
const SYMS={angry:'\u{1F4A2}',evil:'\u{1F4A2}',confused:'\u2753',thinking:'\u{1F4AD}',nervous:'\u{1F4A6}',worried:'\u{1F4A6}',excited:'\u2728',love:'\u{1F495}',shocked:'\u2757',surprised:'\u2757',sleepy:'\u{1F4A4}',embarrassed:'\u{1F4A6}',crying:'\u{1F4A7}'},symTex={};
function symTexOf(s){if(symTex[s])return symTex[s];const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.font='72px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(s,48,54);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return symTex[s]=t}
function symTick(rig,t,dt){if(rig.noSym)return;let s=SYMS[rig.expr]||'';if((rig.pose==='fall')&&(rig.fallK||0)>0.8){rig.dizzyT=(rig.dizzyT||0)+dt;if(rig.dizzyT<2.6)s='\u{1F4AB}'}else rig.dizzyT=0;if(rig.pose==='sleep')s='\u{1F4A4}';if(['blasted','newspaper_hit','splashed'].includes(rig.pose)||(rig.pose==='faint'&&(rig.pt||0)<1.2))s='\u{1F4AB}';if(rig.pose==='fight_cloud')s='\u{1F4A5}';if(rig.react&&rig.react.kind==='gasp'&&performance.now()/1000-rig.react.at<1.2)s='\u2757';if(rig.bulbT>0){rig.bulbT-=dt;s='\u{1F4A1}'}if(rig.expr==='angry'&&(rig.exK||1)>1.2)s='\u{1F4A8}';
  if(!s){if(rig.symS){rig.symS.material.opacity=Math.max(0,rig.symS.material.opacity-dt*4);rig.symS.visible=rig.symS.material.opacity>0.02}return}
  if(!rig.symS){rig.symS=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false,opacity:0}));rig.symS.scale.set(1.1,1.1,1);rig.head.add(rig.symS)}
  if(rig.symK!==s){rig.symK=s;rig.symS.material.map=symTexOf(s);rig.symS.material.needsUpdate=true;rig.symS.material.opacity=0}
  const S=rig.symS;S.visible=true;S.material.opacity=Math.min(1,S.material.opacity+dt*4);const side=['angry','evil','nervous','worried','embarrassed','crying'].includes(rig.expr)?1.05:0.35;S.position.set(side,2.3+Math.sin(t*3.2)*0.08,0.2);const pu=1+Math.sin(t*(rig.expr==='angry'?9:4))*0.08;S.scale.set(1.1*pu,1.1*pu,1)}
function setPose(rig,p){const n=POSES.includes(p)?p:'stand';if(rig.pose!==n){rig.pt=0;if(n!=='walk'&&rig.pose&&rig.legs&&rig.body&&!rig.noBlend)rig.blend={t:0.32,legs:rig.legs.map(l=>l.rotation.x),bx:rig.body.rotation.x,by:rig.body.position.y}}rig.pose=n}
/* call every frame: t seconds, talking true/false */
/* per-character personality so two characters never move like mirror twins */
function asymOf(rig){if(rig.asym)return rig.asym;let h=0;const n=(rig.name||'')+(rig.phase||Math.random());for(let i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))>>>0;const r=k=>((h>>>(k*3))%1000)/1000-0.5;
  return rig.asym={aL:r(1)*0.16,aR:r(2)*0.16,tilt:r(3)*0.08,lean:r(4)*0.05,weight:r(5)<0?-1:1,speed:0.85+r(6)*0.3}}
/* call every frame: t seconds, talking true/false. Optional: rig.lookAt (world Vector3), rig.antic (seconds left of anticipation) */
function animRig(rig,t,talking){const P0=rig.pose,P=P0==='eat_hand'?'floor_sit':P0==='fight_cloud'?'stand':P0,E=E3[rig.expr]||rig.expr,ph=rig.phase||(rig.phase=Math.random()*6),A=asymOf(rig);
  const dt=rig._lt!=null?Math.min(0.05,Math.max(0,t-rig._lt)):0.016;rig._lt=t;
  {const now=performance.now()/1000,EV=window.kitEvt;const big=['fall','slap','faint','blasted','splashed','newspaper_hit','slip','rofl','fight_cloud'].includes(P0);if(rig._evP!==P0){if(big&&rig.g.parent)EV.push({x:rig.g.position.x,z:rig.g.position.z,at:now,src:rig,laugh:P0!=='faint'});if(big&&rig.capG)rig.capFly=1.4;if((P0==='fall'||P0==='slip'||P0==='blasted')&&rig.g.parent&&rig.L&&(rig.L.feet==='chappals'||(rig.L.feet==='auto'&&['panche','dhoti','shorts'].includes(rig.L.bottom)))&&!rig.slipper){const m=new THREE.Group();box(0.44,0.14,0.8,'#6b3e1f',0,0,0,m);box(0.12,0.12,0.4,'#4e2c15',0,0.1,0.1,m);rig.g.parent.add(m);const a=rig.g.rotation.y+Math.PI+(Math.random()-0.5);rig.slipper={m,t:0,x0:rig.g.position.x,z0:rig.g.position.z,dx:Math.sin(a)*4,dz:Math.cos(a)*4}}rig._evP=P0}
    const sh=talking&&rig.voice==='shout';if(sh&&!rig._evS&&rig.g.parent)EV.push({x:rig.g.position.x,z:rig.g.position.z,at:now,src:rig,laugh:false});rig._evS=sh;while(EV.length&&now-EV[0].at>3)EV.shift();
    if(!rig.react||now-rig.react.at>2.2){rig.react=null;for(const e of EV){if(e.src===rig||now-e.at>0.6||e.at<=(rig.reactSeen||0))continue;const d=Math.hypot(e.x-rig.g.position.x,e.z-rig.g.position.z);if(d<18&&rig.g.parent===e.src.g.parent){rig.react={x:e.x,z:e.z,at:now,kind:e.laugh&&Math.random()<0.6?'laugh':'gasp'};rig.reactSeen=e.at;break}}}}
  if(rig.prevE!==E){if(['thinking','confused'].includes(rig.prevE)&&['happy','excited','smirk','proud','surprised'].includes(E))rig.bulbT=1.8;rig.prevE=E}
  {const y=rig.g.rotation.y;if(rig._yp!=null){let d=y-rig._yp;d=((d+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;rig.turnV=(rig.turnV||0)*0.8+Math.abs(d)/Math.max(dt,0.008)*0.2}rig._yp=y;if(P==='stand'&&(rig.turnV||0)>1.2)rig.walkPhase+=dt*11}
  if(rig.name)(window.kitRigs||(window.kitRigs={}))[rig.name]=rig;
  const walking=P==='walk',wp=rig.walkPhase,amt=walking?(rig.walkAmt==null?1:rig.walkAmt):0,step=Math.max(amt,rig.stepAmt||0,P==='stand'?Math.min(0.45,Math.max(0,(rig.turnV||0)-1.2)*0.3):0);
  const sw=Math.sin(wp);
  /* poses: never perfectly mirrored */
  let aL=[0+A.aL*0.5,-0.07-Math.abs(A.aL)*0.3],aR=[0+A.aR*0.5,0.07+Math.abs(A.aR)*0.3];
  if(P==='point')aR=[-1.5,0.1];
  if(P==='hands_on_hips'){aL=[0.25,-0.8];aR=[0.1,0.62]}
  if(P==='arms_crossed'){aL=[-1.15,0.6];aR=[-0.95,-0.45]}
  if(P==='wave')aR=[0,2.6+Math.sin(t*8)*0.3];
  if(P==='facepalm')aR=[-2.6,0.45];
  if(P==='shrug'){aL=[-0.5,-0.45];aR=[-0.7,0.58]}
  if(P==='think')aR=[-2.2,0.55];
  if(P==='sit'){aL=[-0.55,-0.1];aR=[-0.42,0.06]}
  rig.pt=(rig.pt||0)+dt;const pt=rig.pt;
  if(P==='slap'){if(pt<0.3)aR=[-1.9,1.3];else if(pt<0.45)aR=[-1.5,-0.7];else aR=[-0.5,0.2]}
  if(P==='handshake')aR=[-1.15+Math.sin(pt*11)*(pt<1.6?0.18:0),0.12];
  if(P==='hug'){aL=[-1.45,0.62];aR=[-1.45,-0.62]}
  if(P==='push'){if(pt<0.28){aL=[-0.5,-0.2];aR=[-0.5,0.2]}else{aL=[-1.55,0.12];aR=[-1.55,-0.12]}}
  if(P==='pat')aR=[-2.05,-0.4+Math.sin(pt*9)*0.12];
  if(P==='ride'){aL=[-1.25,0.1];aR=[-1.25,-0.1]}
  if(P==='clap'){const c=Math.abs(Math.sin(t*9))*0.35;aL=[-1.25,0.2+c];aR=[-1.25,-0.2-c]}
  if(P==='hold_head'){aL=[-2.55,-0.5];aR=[-2.55,0.5]}
  if(P==='jump'){aL=[-2.7,-0.35];aR=[-2.7,0.35]}
  if(P==='hide'){aL=[-1.6,0.45];aR=[-1.6,-0.45]}
  if(P==='fall'){aL=[-0.2,-1.2];aR=[-0.2,1.2]}
  if(P==='floor_sit'){aL=[-0.7,-0.25];aR=[-0.7,0.25]}if(P==='lie'||P==='sleep'){aL=[0.1,-0.35];aR=[0.1,0.35]}if(P==='hold_cheek')aR=[-2.25,-0.95];if(P==='thumbs_up'||P==='super')aR=[-1.45,0.12];if(P==='peace')aR=[-2.5,0.25];if(P==='fist')aR=[-1.57,0.0];if(P==='namaste'){aL=[-1.25,0.62];aR=[-1.25,-0.62]}
  if(P==='peek'){aL=[-0.9,-0.3];aR=[-1.1,0.2]}
  if(P==='dance1'){const q=Math.sin(t*6);aL=[-2.6+q*0.4,-0.5];aR=[-2.6-q*0.4,0.5]}if(P==='dance2'){const q=Math.sin(t*7);aL=[-1.2+q*0.9,-0.4];aR=[-1.2-q*0.9,0.4]}if(P==='dance3'){aL=[0.25,-0.8];aR=[0.1,0.62]}
  if(P==='ear_pull')aR=[-2.1,0.5];if(P==='high_five')aR=[-2.9,0.15];if(P==='shoulder')aL=[-1.9,-1.35];if(P==='newspaper_hit'){const q=(pt%0.7)/0.7;aR=[q<0.35?-3.0:-1.2,0.2]}if(P==='tickle'){const q=Math.sin(t*22)*0.15;aL=[-1.4+q,0.3];aR=[-1.4-q,-0.3]}
  if(P==='spit_take'){aR=pt<1.1?[-2.2,-0.55]:[-1.2,0.2]}if(P==='rofl'){aL=[-0.8,-0.5];aR=[-0.8,0.5]}
  if(P==='faint'){aL=[-0.3,-0.9];aR=[-0.3,0.9]}if(P==='shiver'){const q=Math.sin(t*40)*0.05;aL=[-1.2+q,0.75];aR=[-1.2-q,-0.75]}
  if(P==='sneeze'){aL=pt<1.2?[-0.6-pt*0.5,-0.2]:pt<1.6?[-2.3,0.5]:[0,-0.08];aR=pt<1.2?[-0.6-pt*0.5,0.2]:pt<1.6?[-2.3,-0.5]:[0,0.08]}if(P==='yawn'){const q=Math.min(1,pt/0.8);aL=[-2.9*q,-0.4];aR=[-2.9*q,0.4]}
  if(P==='hungry'){aL=[-0.75,0.55];aR=[-0.75,-0.55]}if(P==='rub_tummy'){const q=Math.sin(t*5);aR=[-0.8+q*0.15,-0.5+Math.cos(t*5)*0.15];aL=[0.05,-0.08]}if(P==='burp'){aL=[0.15,-0.2];aR=[0.15,0.2]}
  if(P==='splashed'||P==='blasted'){aL=[-0.4,-1.0];aR=[-0.4,1.0]}if(P==='piggyback'){aL=[0.7,-0.25];aR=[0.7,0.25]}if(P==='lift'){aL=[-2.5,0.25];aR=[-2.5,-0.25]}
  if(P==='throw'){aR=pt<0.45?[-2.9,0.3]:pt<0.7?[-1.3,0.1]:[-0.6,0.1]}if(P==='catch'){aL=[-1.5,0.35];aR=[-1.5,-0.35]}
  if(P==='stand'&&!rig.activity){const pz=rig.persona;if(pz==='cool'){aL=[0.3,-0.12];aR=[0.3,0.12]}else if(pz==='lazy'){aL=[0.05,-0.02];aR=[0.05,0.02]}else if(pz==='nervous'){aL=[-0.9+Math.sin(t*3)*0.06,0.5];aR=[-0.9,-0.5]}else if(pz==='old'){aR=[-0.5,0.1]}}
  rig.actHx=0;const AC=rig.reactT>0?'':rig.activity;
  if(AC==='eat'){const q=Math.max(0,Math.sin(t*2.2+ph));aR=[-0.6-1.7*q,0.3*q];rig.actHx=0.12}
  if(AC==='write'){aR=[-0.95+Math.sin(t*9+ph)*0.06,0.05];aL=[-0.75,0];rig.actHx=0.38}
  if(AC==='type'){aL=[-0.95+Math.sin(t*11+ph)*0.07,0.12];aR=[-0.95+Math.sin(t*13+ph+1)*0.07,-0.12];rig.actHx=0.18}
  if(AC==='sweep'){const q=Math.sin(t*3+ph)*0.35;aR=[-0.75+q,0.2];aL=[-0.85+q,-0.2]}
  if(AC==='phone'){aR=[-1.35,0.1];rig.actHx=0.38}
  if(AC==='call'){aR=[-2.45,-0.62];rig.actHx=-0.04;if(!rig.lookAt)rig.headY=Math.sin(t*0.5+ph)*0.35}
  if(AC==='read'){aR=[-1.2,0.12];aL=[-1.2,-0.12];rig.actHx=0.28}
  if(AC==='sleep'){rig.actHx=0.5+Math.sin(t*0.8+ph)*0.04}
  if(AC==='sell'){const q=Math.pow(Math.max(0,Math.sin(t*1.3+ph)),6);aR=[-0.3-2.1*q,0.25]}
  if(AC==='pray'){aL=[-1.3,0.38];aR=[-1.3,-0.38];rig.actHx=0.22}
  if(AC==='wait'&&!rig.lookAt)rig.headY=Math.sin(t*0.45+ph)*0.45;
  if(rig.prop&&!AC&&P!=='walk'&&P!=='fall'&&P!=='jump')aR=[Math.min(aR[0],-0.9),0.12];
  if(P!=='stand'){aL[0]+=A.aL*0.5;aR[0]+=A.aR*0.5;aL[1]-=Math.abs(A.aR)*0.2;aR[1]+=Math.abs(A.aL)*0.2}
  const MW=walkMood(rig);if(walking){const R=(rig.running?1.0:0.5)*Math.min(1,rig.strideK||1)*MW.arm,G0=gait(rig,wp-0.35,1),sL=Math.sign(rig.armL.position.x)===Math.sign(rig.legs[0].position.x)?0:1,cyc=u=>Math.cos(2*Math.PI*u);
    aL=[R*cyc(G0[sL].u)-(rig.running?0.45:0),-0.08];aR=[R*cyc(G0[1-sL].u)-(rig.running?0.45:0),0.08];if(MW.up){aL[0]+=MW.up;aR[0]+=MW.up;aL[1]=-0.3;aR[1]=0.3}if(rig.walkStyle==='panic'){const q=Math.sin(t*14);aL[0]+=q*0.7;aR[0]-=q*0.7;aL[1]=-0.7;aR[1]=0.7}if(rig.prop&&!rig.running)aR=[-0.9,0.12]}
  if(rig.skid>0){aL=[-1.9,-0.7];aR=[-1.7,0.8]}if(rig.slipT>0){aL=[-2.6,-0.9];aR=[-2.4,0.9]}if(P==='out_of_breath'){aL=[-0.75,0.12];aR=[-0.75,-0.12]}
  /* talking: hold one gesture while a thought lasts, then change — not constant waving */
  if(talking&&rig.voice==='whisper'){aR=[-2.05,0.75];aL=[0.05,-0.08]}else if(talking&&rig.voice==='shout'){const q=Math.abs(Math.sin(t*5));aL=[-1.7-q*0.3,-0.6];aR=[-1.7-q*0.3,0.6]}
  else if(talking&&(P==='stand'||P==='sit')){if(!rig.g8||t>rig.g8.until){const G0=[[[0,-0.08],[0,0.08]],[[0,-0.08],[-0.55,0.18]],[[-0.4,-0.12],[-0.5,0.14]],[[0,-0.08],[-1.0,-0.2]],[[-0.25,-0.1],[0,0.1]],[[0,-0.08],[-0.75,0.32]],[[0,-0.08],[-1.6,-0.85]],[[-0.8,-0.5],[-0.8,0.5]],[[0,-0.08],[-1.3,-0.15]]];
      const GM={angry:[[[0,-0.08],[-1.45,0.05]],[[0,-0.08],[-1.2,0.1]],[[0.25,-0.8],[0.1,0.62]]],evil:[[[-0.9,-0.3],[-0.9,0.3]]],happy:[[[-0.8,-0.5],[-0.8,0.5]],[[-0.5,-0.9],[-0.5,0.9]],[[0,-0.08],[-0.75,0.32]]],laughing:[[[-1.1,0.3],[-1.1,-0.3]],[[-0.5,-0.9],[-0.5,0.9]]],excited:[[[-0.5,-0.9],[-0.5,0.9]],[[-2.2,-0.4],[-2.2,0.4]]],
        sad:[[[0,-0.03],[-1.5,-0.7]],[[0.1,-0.03],[0.1,0.03]]],crying:[[[-2.4,-0.5],[-2.4,0.5]]],scared:[[[-1.9,-0.35],[-1.9,0.35]],[[-1.3,0.4],[-1.3,-0.4]]],nervous:[[[-1.3,0.4],[-1.3,-0.4]],[[0,-0.03],[-1.5,-0.7]]],worried:[[[-1.3,0.4],[-1.3,-0.4]]],proud:[[[0.25,-0.8],[0.1,0.62]],[[0,-0.08],[-1.6,-0.85]]],confused:[[[-0.5,-0.45],[-0.7,0.58]],[[0,-0.08],[-2.2,0.55]]],thinking:[[[0,-0.08],[-2.2,0.55]]]};
      const G=GM[E]&&Math.random()<0.75?GM[E]:G0;
      rig.g8={pose:G[Math.floor(Math.random()*G.length)],until:t+1.4+Math.random()*1.8}}const tg=rig.g8.pose,beat=Math.max(0,Math.sin(t*7.5+ph))*0.12*(rig.mouthOpen||0.5)*(rig.persona==='energetic'||rig.persona==='funny'?1.8:rig.persona==='lazy'||rig.persona==='cool'?0.4:1);aL=[tg[0][0]+A.aL*0.3,tg[0][1]];aR=[tg[1][0]+A.aR*0.3-beat,tg[1][1]]}
  if(P==='stand'&&!walking&&!talking&&!rig.activity&&!rig.noHabit&&rig.name){if(rig.habAt==null)rig.habAt=t+4+Math.random()*6;if(t>rig.habAt){rig.habAt=t+7+Math.random()*7;let h=0;for(const ch of rig.name)h=(h*31+ch.charCodeAt(0))>>>0;rig.habK=['scratch','collar','mustache','watch','look','phone','stretch'][(h+Math.floor(Math.random()*4))%7];rig.habUntil=t+(rig.habK==='look'?2.6:rig.habK==='phone'?2.2:1.3)}
    if(t<(rig.habUntil||0)){const q=Math.sin(t*14)*0.08;if(rig.habK==='scratch')aR=[-2.9+q,-0.35];else if(rig.habK==='collar'){aL=[-2.1,0.35];aR=[-2.1,-0.35]}else if(rig.habK==='mustache')aR=[-2.35+q*0.5,-0.7];else{aL=[-1.35,0.75];rig.actHx=0.3}}}
  /* new Indian actions */
  if(P0==='touch_feet'){aL=[-1.05,-0.12];aR=[-1.05,0.12]}if(P0==='salute')aR=[-3.0,-1.05];if(P0==='kneel'){aL=[-0.2,-0.1];aR=[-0.2,0.1]}
  if(P0==='eat_hand'){const q=Math.max(0,Math.sin(t*2.4+ph));aR=[-0.8-1.55*q,-0.45*q];aL=[-0.75,0.2];rig.chew=q<0.3&&rig.pt>0.5?0.6:rig.chew}
  if(P0==='fight_cloud'){aL=[Math.sin(t*19)*1.8-1.2,-0.4+Math.sin(t*13)];aR=[Math.cos(t*17)*1.8-1.2,0.4+Math.cos(t*11)]}
  /* drink: slow sip with the head going back; eat: chew */
  if(AC==='eat'&&rig.prop&&rig.prop.type==='tea_glass'){const q=Math.pow(Math.max(0,Math.sin(t*1.1+ph)),3);aR=[-0.9-1.5*q,0.25*q];rig.actHx=-0.22*q}else if(AC==='eat'){const q=Math.max(0,Math.sin(t*2.2+ph));if(q<0.25)rig.chew=0.6}
  /* more life when standing still */
  if(P==='stand'&&!walking&&!talking&&!rig.activity&&!rig.noHabit&&t<(rig.habUntil||0)){if(rig.habK==='look')rig.headY=Math.sin((rig.habUntil-t)*2.4)*0.45;if(rig.habK==='phone'){aR=[-1.6,-0.35];rig.actHx=0.32}if(rig.habK==='stretch'){aL=[-3.0,-0.35];aR=[-3.0,0.35]}}
  /* weather: cover head in rain, shade eyes in sun, rub arms in the cold */
  {const W=window.kitWX;if(W&&!rig.noWx&&!talking&&!rig.activity&&(P==='stand'||walking)&&!rig.prop){if(W.rain){aL=[-3.1,0.2];aR=[-3.1,-0.2]}else if(W.cold&&!walking){const q=Math.sin(t*7)*0.1;aL=[-1.15+q,0.6];aR=[-0.95-q,-0.45]}else if(W.sun&&!walking){if(rig.sunAt==null)rig.sunAt=t+2+Math.random()*5;if(t>rig.sunAt){rig.sunAt=t+6+Math.random()*6;rig.sunUntil=t+1.6}if(t<(rig.sunUntil||0))aR=[-2.5,-1.0]}}}
  /* old people use a walking stick */
  if(rig.persona==='old'&&(P==='stand'||walking)&&!rig.activity&&!talking){aL=[-0.3+(walking?Math.sin(wp)*0.15:0),-0.12];if(!rig.cane){rig.cane=new THREE.Group();rig.cane.position.set(0,-1.95,0.25);box(0.14,2.1,0.14,'#6d4c41',0,-0.85,0.15,rig.cane);box(0.5,0.14,0.14,'#6d4c41',0.18,0.18,0.15,rig.cane);rig.armL.add(rig.cane)}rig.cane.visible=true;if(rig.arm){rig.cane.rotation.x=-rig.arm.L[0]+0.12;rig.cane.rotation.z=-rig.arm.L[1]}}else if(rig.cane)rig.cane.visible=false
  if(P0==='give'){aR=[-1.45,0.05];rig.actHx=0.1}
  if(P0==='count_fingers')aR=[-1.25,-0.3];if(P0==='wiggle_fingers'){aL=[-0.75,0.3];aR=[-0.75,-0.3]}if(P0==='come_here')aR=[-0.6,-0.15];
  if(P0==='blow_nose'){const q=Math.sin(t*9)*0.05;aR=[-2.4+q,-0.78];aL=[-2.3+q,0.72];if(!rig.hanky){rig.hanky=new THREE.Group();rig.hanky.position.set(0,-1.95,0.25);box(0.75,0.75,0.08,'#f5f5f5',0,0.1,0.35,rig.hanky);rig.armR.add(rig.hanky)}}if(rig.hanky)rig.hanky.visible=P0==='blow_nose';
  if(rig.walkWith&&walking&&window.kitRigs){const pr=window.kitRigs[rig.walkWith];if(pr&&pr.g.parent===rig.g.parent){const lp=rig.g.worldToLocal(pr.g.position.clone()),R0=lp.x>0;let h=0;for(const ch of (rig.name+pr.name))h=(h*31+ch.charCodeAt(0))>>>0;const mode=rig.persona==='old'?'arm':pr.persona==='old'?'hands':h%2?'shoulder':'hands';
      const A2=mode==='shoulder'?[-0.25,1.35]:mode==='arm'?[-0.75,0.55]:[-0.12,0.3];if(R0)aR=[A2[0],A2[1]];else aL=[A2[0],-A2[1]]}}
  {const W=window.kitWX;if(W&&W.hot&&!talking&&!walking&&P==='stand'&&!rig.activity&&t<(rig.sunUntil||0)){aR=[-2.85,-0.75+Math.sin(t*6)*0.35]}if(rig.sweat&&W&&W.hot)rig.sweat.visible=true}
  if(rig.react&&rig.react.kind==='laugh'&&!talking&&P==='stand'&&!walking){aL=[-0.55,-0.35];aR=[-0.55,0.35]}
  if(!walking&&(P==='stand'||P==='sit')&&!talking){if(['scared','nervous','worried'].includes(E)){aL=[aL[0]-0.35,aL[1]*0.3+0.1];aR=[aR[0]-0.35,aR[1]*0.3-0.1]}else if(['sad','crying','tired'].includes(E)){aL=[aL[0]+0.08,-0.02];aR=[aR[0]+0.08,0.02]}}
  {const bsT=['scared','nervous'].includes(E)?0.955:['proud','angry'].includes(E)?1.025:['sad','crying','tired'].includes(E)?0.975:1,br=1+Math.sin(t*1.7+ph)*0.009*(step>0?0:1);rig.bsc=(rig.bsc||1)+(bsT-(rig.bsc||1))*Math.min(1,dt*4);rig.body.scale.set(1+(br-1)*0.6,rig.bsc*br,1+(br-1)*0.9)}
  if(!rig.arm){rig.arm={L:[aL[0],aL[1]],R:[aR[0],aR[1]]};rig.armV=[0,0,0,0]}const sk=walking?420:95,sc=walking?41:9.8,sdt=Math.min(dt,0.05),T4=[aL[0],aL[1],aR[0],aR[1]],X4=[rig.arm.L,rig.arm.L,rig.arm.R,rig.arm.R],I4=[0,1,0,1];
  for(let q=0;q<4;q++){const cur=X4[q][I4[q]];rig.armV[q]+=((T4[q]-cur)*sk-rig.armV[q]*sc)*sdt;X4[q][I4[q]]=cur+rig.armV[q]*sdt}
  rig.armL.rotation.set(rig.arm.L[0],0,rig.arm.L[1]);rig.armR.rotation.set(rig.arm.R[0],0,rig.arm.R[1]);
  const legX=P==='sit'||P==='hide'||P==='ride'||P==='floor_sit'?-1.45:0;
  const GK=walking?(rig.strideK||1)*MW.k:step,GG=gait(rig,wp,GK);rig._gait=GG;
  rig.legs.forEach((l,k)=>{l.rotation.x=legX+(step>0?GG[k].th:0);l.scale.y=step>0?1-0.1*GG[k].lift*Math.min(1,GK):1});
  if(rig.skid>0){rig.legs[0].rotation.x=-0.75;rig.legs[1].rotation.x=0.35}
  if(rig.slipT>0){rig.legs.forEach((l,q)=>l.rotation.x=-1.35-q*0.25)}
  if(P==='ride'&&rig.footDown){rig.legs[0].rotation.x+=(1.45-0.15)*Math.min(1,rig.footDown)}
  if(P==='out_of_breath')rig.legs.forEach(l=>l.rotation.x=-0.25);
  if(P==='dance2'){const q=Math.sin(t*7);rig.legs[0].rotation.x=q*0.45;rig.legs[1].rotation.x=-q*0.45}if(P==='dance1'){const q=Math.max(0,Math.sin(t*6));rig.legs[0].rotation.x=-q*0.5}
  if(rig.walkStyle==='hop'&&walking){const th=rig._gait?rig._gait[0].th:0;rig.legs.forEach(l=>l.rotation.x=th*0.6)}
  if(P0==='kneel')rig.legs.forEach((l,q)=>{l.rotation.x=q?0.95:-0.3+0.95*0.0+0.95});
  if(rig.knees&&rig.knees.length){rig.knees.forEach((kn,q)=>{let b=0;if(walking||step>0)b=Math.max(0,Math.sin(wp+q*Math.PI+0.6))*0.75*Math.min(1,GK||step);if(P==='sit'||P==='hide')b=1.45;if(P==='ride')b=1.2;if(P0==='kneel')b=q?0:1.3;kn.rotation.x+=(b-kn.rotation.x)*Math.min(1,dt*12)})}
  if(rig.elbows&&rig.elbows.length){rig.elbows.forEach((el,q)=>{const right=q===1;let b=0.12;if(walking)b=0.28+Math.max(0,Math.sin(wp+(right?0:Math.PI)))*0.25;if(right&&(P0==='count_fingers'||P0==='come_here'))b=P0==='come_here'?0.95+Math.max(0,Math.sin(t*6))*0.25:0.75;if(P0==='wiggle_fingers')b=0.65;if(['fist','punch'].includes(P0)&&right)b=0.6;el.rotation.x+=(-b-el.rotation.x)*Math.min(1,dt*12)})}
  if(P==='floor_sit')rig.legs.forEach((l,q)=>{l.rotation.z=(q?1:-1)*0.55});else rig.legs.forEach(l=>{if(l.rotation.z)l.rotation.z*=0.8});
  /* getting up after a fall: knees bend and come back */
  if(P!=='fall'&&P!=='lie'&&P!=='sleep'&&(rig.fallK||0)>0.04)rig.legs.forEach((l,q)=>l.rotation.x=-1.4*Math.min(1,rig.fallK*1.4)*(q?0.6:1));
  {const W=window.kitWX||{},wind=(W.wind||0)*(Math.sin(t*1.7+ph)*0.6+Math.sin(t*4.3)*0.4);if(rig.skirt)rig.skirt.rotation.x=P==='sit'?-1.25:Math.sin(wp*2)*(rig.running?0.09:0.05)*step+wind*0.04;
  if(rig.hairSw){const tg=(walking?(rig.running?0.35:0.15)*Math.min(1,step):0)+Math.sin(wp*2)*0.08*step+wind*0.12+(rig.hairV0||0);rig.hairA=(rig.hairA||0)+(tg-(rig.hairA||0))*Math.min(1,dt*6);rig.hairSw.rotation.x=rig.hairA;rig.hairSw.rotation.z=Math.sin(wp)*0.06*step+wind*0.04}
  if(rig.g.userData.pallu)rig.g.userData.pallu.rotation.z=wind*0.08+(rig.running?Math.sin(wp*2)*0.1:0)}if(rig.g.userData.pallu)rig.g.userData.pallu.rotation.x=P==='sit'?0.5:0.06+step*(0.14+Math.sin(wp*2)*0.05)+Math.sin(t*1.3+ph)*0.02;
  /* body: breathing, weight on one leg, bob when stepping, anticipation dip */
  let by=Math.sin(t*1.6*A.speed+ph)*0.012;
  if(step>0){const u0=((wp/(2*Math.PI))%1+1)%1,c4=Math.cos(4*Math.PI*(u0-0.08));by=step*(0.01-(rig.running?0.07:0.04)*MW.bob*(walking&&(MW===MOODW.stomp||rig.expr==='angry')?Math.sign(c4)*Math.pow(Math.abs(c4),0.5):c4))-(walking?(MW.crouch||0):0)}
  const EL={angry:0.1,shocked:-0.13,scared:-0.1,sad:0.08,crying:0.08,happy:-0.03,laughing:-0.06,smirk:-0.03}[E]||0;rig.exLean=(rig.exLean||0)+(EL-(rig.exLean||0))*Math.min(1,dt*5);
  let lean=P==='sit'||P==='fall'?0:rig.exLean;if(rig.antic>0){const k=Math.sin(Math.min(1,rig.antic/0.25)*Math.PI);by-=0.09*k;lean=-0.06*k;rig.antic-=dt}
  if(P==='shrug')by+=Math.max(0,Math.sin(t*3))*0.1;
  if(P==='jump'){const j=Math.abs(Math.sin(t*5.5));by+=j*1.1-0.14*Math.pow(1-j,8)}if(P==='hide')by-=0.95;if(P==='shiver')by+=Math.sin(t*45)*0.03;if(P==='hiccup'){const q=(rig.pt%1.1);if(q<0.15){by+=Math.sin(q/0.15*Math.PI)*0.25}}if(P==='piggyback')lean+=0.32;if(P==='burp')lean-=0.1;if(P==='floor_sit')by-=1.62;if(P==='sleep')by+=Math.sin(t*1.1)*0.02;if(rig.running&&walking)lean+=0.16;if(walking)lean+=MW.lean*Math.min(1,step);if(walking&&rig.walkStyle==='limp'){const u0=((wp/(2*Math.PI))%1+1)%1;by-=u0>0.5&&u0<0.85?0.14:0;rig.body.rotation.z=(u0>0.5&&u0<0.85?0.08:0)}if(rig.skid>0){lean-=0.35;by-=0.15;rig.skid-=dt}if(P==='out_of_breath'){lean+=0.6;by+=Math.sin(t*9)*0.035-0.3}if(P==='push'&&rig.pt>0.28&&rig.pt<0.7)lean+=0.18;if(P==='hug')lean+=0.08;
  rig.fallK=(rig.fallK||0)+((P==='fall'||P==='lie'||P==='sleep'||P==='rofl'||(P==='faint'&&rig.pt>1.1)?1:0)-(rig.fallK||0))*Math.min(1,dt*(P==='fall'?9:P==='faint'?2.6:P==='lie'||P==='sleep'?4:2.2));rig.g.rotation.x=-1.5*rig.fallK;rig.g.rotation.z=P==='rofl'?Math.sin(t*5)*0.45:P==='faint'&&rig.pt<1.1?Math.sin(rig.pt*9)*0.12:P==='peek'?0.42+Math.sin(t*1.6)*0.12:(rig.g.rotation.z||0)*0.85;rig.body.position.z=0.55*rig.fallK;rig.legs.forEach(l=>l.position.z=0.55*rig.fallK);
  let hx=0,hz=A.tilt+Math.sin(t*0.9+ph)*0.02;
  if(E==='laughing'){hx=-0.12+Math.sin(t*14)*0.06;by+=Math.abs(Math.sin(t*14))*0.04}
  if(E==='sad'||E==='crying')hx=0.18;if(E==='sleepy')hx=0.25+Math.sin(t*1.5)*0.05;if(E==='confused'||E==='thinking')hz=0.2;if(E==='proud')hx-=0.1;if(E==='tired'||E==='bored')hx+=0.12;if(E==='excited')by+=Math.abs(Math.sin(t*9))*0.06;if(E==='nervous')hz+=Math.sin(t*23)*0.015;if(E==='shocked'){by+=0.04;hx-=0.08}if(E==='angry')hx+=0.06;
  if(E==='scared')by+=Math.sin(t*40)*0.01;if(walking)hx+=MW.hx;if(P==='out_of_breath')hx-=0.5;if(rig.slipT>0)rig.slipT-=dt;
  if(talking)hx+=Math.sin(t*4.1+ph)*0.03;
  hx+=rig.actHx||0;
  if(P==='double_take'){const q=rig.pt||0;if(q<0.1)rig.dtDone=0;if(q>0.4&&q<0.95){const s=Math.sign(rig.headY||0.3)||1;rig.headY=(rig.headY||0)+(-0.55*s-(rig.headY||0))*Math.min(1,dt*9);hx+=0.05}
    else if(q>=0.95&&!rig.dtDone){rig.dtDone=1;rig.jerk=0.4;rig.headY=0}}
  if(rig.jerk>0){hz+=Math.sin(rig.jerk*14)*rig.jerk*0.5;rig.jerk-=dt}
  if(rig.nodT>0){hx+=Math.sin((1-rig.nodT/0.55)*Math.PI*2)*0.13;rig.nodT-=dt}
  if(P0==='touch_feet'){const q=Math.min(1,(rig.pt||0)*2);lean+=0.72*q;by-=0.15*q;hx+=0.25}if(P0==='kneel')by-=0.95;if(P0==='salute'){hx-=0.05;lean-=0.04}
  if(P0==='fight_cloud'){by+=Math.abs(Math.sin(t*9))*0.4;lean=Math.sin(t*7)*0.3;if(!rig.cloud){rig.cloud=new THREE.Group();for(let i=0;i<9;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(0.9+Math.random()*0.6,0),new THREE.MeshStandardMaterial({color:i%3?'#e8e2d6':'#cfc6b4',roughness:1,flatShading:true,transparent:true,opacity:0.92}));const a=i/9*Math.PI*2;m.position.set(Math.cos(a)*1.5,2+Math.sin(i*2.1)*1.4,Math.sin(a)*1.5);rig.cloud.add(m)}rig.g.add(rig.cloud)}rig.cloud.visible=true;rig.cloud.rotation.y=t*4;rig.cloud.children.forEach((m,i)=>m.scale.setScalar(0.85+Math.abs(Math.sin(t*8+i))*0.35))}else if(rig.cloud)rig.cloud.visible=false;
  if(P0==='give')lean+=0.1;if(P0==='blow_nose'){hz+=Math.sin(t*18)*0.06}
  if(rig.capG){if(rig.capFly>0){const u=1-rig.capFly/1.4;rig.capG.position.set(0,Math.sin(u*Math.PI)*2.6,-u*0.6);rig.capG.rotation.set(-u*7,0,u*2);rig.capFly-=dt;if(rig.capFly<=0){rig.capG.position.set(0,0,0);rig.capG.rotation.set(0,0,0)}}}
  if(rig.glassG){const gy=['shocked','surprised','eyes_pop','jaw_drop','scared'].includes(E)?-0.3:0;rig.glassG.position.y+=(gy-rig.glassG.position.y)*Math.min(1,dt*(gy?14:3))}
  if(rig.skirt&&rig.L&&['panche','dhoti'].includes(rig.L.bottom)){const fold=(rig.running&&walking)||P0==='fight_cloud'||P0==='kneel'?0.55:1;rig.skirt.scale.y+=(fold-rig.skirt.scale.y)*Math.min(1,dt*5)}
  if(window.kitWX&&window.kitWX.cold&&rig.head){if(!rig.fog){if(!window.kitSoft){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,0.8)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);window.kitSoft=new THREE.CanvasTexture(c)}rig.fog=new THREE.Sprite(new THREE.SpriteMaterial({map:window.kitSoft,transparent:true,depthWrite:false,opacity:0}));rig.head.add(rig.fog)}
    const u=((t+ph)%2.6)/2.6;rig.fog.visible=true;rig.fog.position.set(0,0.5,1.0+u*1.6);rig.fog.scale.setScalar(0.4+u*1.3);rig.fog.material.opacity=u<0.5?0.45*(1-u/0.5):0}else if(rig.fog)rig.fog.visible=false;
  if(E==='crying'&&rig.head){if(!rig.drops){rig.drops=[];for(let i=0;i<4;i++){const m=box(0.1,0.16,0.08,'#7fd3ff',(i%2?1:-1)*0.42,0.9,0.86,rig.head);m.userData.o=i*0.25;rig.drops.push(m)}}rig.drops.forEach(m=>{const u=((t*1.4+m.userData.o)%1);m.visible=true;m.position.y=0.85-u*1.5;m.position.z=0.86+u*0.25})}else if(rig.drops)rig.drops.forEach(m=>m.visible=false);
  if(E==='puff'&&rig.head){if(!rig.cheeks){rig.cheeks=[-1,1].map(s=>box(0.42,0.42,0.3,(rig.L&&rig.L.skin)||'#c68a5e',s*0.62,0.6,0.78,rig.head))}const q=1+Math.abs(Math.sin(t*3))*0.15;rig.cheeks.forEach(c=>{c.visible=true;c.scale.setScalar(q)})}else if(rig.cheeks)rig.cheeks.forEach(c=>c.visible=false);
  if(E==='jaw_drop')hx-=0.1;
  if(rig.slipper){const S2=rig.slipper;S2.t+=dt;const u=Math.min(1,S2.t/0.8);S2.m.position.set(S2.x0+S2.dx*u,0.15+Math.sin(u*Math.PI)*3,S2.z0+S2.dz*u);S2.m.rotation.x=u*9;if(S2.t>4){S2.m.parent&&S2.m.parent.remove(S2.m);rig.slipper=null}}
  if(rig.persona==='kid'&&walking)by+=Math.abs(Math.sin(wp))*0.12*(rig.running?1.6:1);
  if(rig.react){const k=Math.max(0,1-(performance.now()/1000-rig.react.at)/2.2);if(rig.react.kind==='gasp'){lean-=0.12*k;by+=Math.sin(Math.min(1,(1-k)*6)*Math.PI)*0.12}else{by+=Math.abs(Math.sin(t*14))*0.05*k;lean+=0.1*k}}
  if(window.kitWX&&window.kitWX.rain&&!talking&&!rig.noWx&&P==='stand')lean+=0.05;
  rig.body.position.y=by;rig.legs.forEach(l=>l.position.y=1.72+by);if(rig.skirt)rig.skirt.position.y=1.77+by;
  const idleSway=step>0?0:Math.sin(t*0.5+ph)*0.015+(P==='stand'&&!talking?Math.sin(t*0.33+ph*1.7)*0.022:0);
  {const u0=((wp/(2*Math.PI))%1+1)%1,sd=Math.sign(rig.legs[0].position.x)||1;if(rig.wsAt==null||t>rig.wsAt){rig.wsAt=t+3.5+Math.random()*4.5;rig.wsT=(Math.random()<0.5?-1:1)*(0.05+Math.random()*0.05)}rig.wsC=(rig.wsC||0)+((rig.wsT||0)-(rig.wsC||0))*Math.min(1,dt*2.2);
    rig.body.position.x=step>0?sd*0.055*Math.min(1,step)*Math.cos(2*Math.PI*(u0-0.3)):(P!=='stand'?0:rig.wsC+Math.sin(t*0.33+ph*1.7)*0.025)}
  rig.body.rotation.y=sw*0.09*step;rig.body.rotation.z=Math.cos(wp)*0.03*step+(step>0||P==='sit'?0:A.weight*0.025+idleSway-(rig.wsC||0)*0.25);rig.body.rotation.x=lean+(step>0?(rig.running?0.12:0.035)*Math.min(1,step):A.lean*0.3)+(talking&&rig.voice==='whisper'?0.16:talking&&rig.voice==='shout'?0.14:0)+(step>0?0:(rig.persona==='old'?0.22:rig.persona==='lazy'?0.07:rig.persona==='cool'?-0.05:0));
  if(rig.blend){const B=rig.blend,s=1-B.t/0.32,e=s*s*(3-2*s);rig.legs.forEach((l,q)=>l.rotation.x=B.legs[q]+(l.rotation.x-B.legs[q])*e);rig.body.rotation.x=B.bx+(rig.body.rotation.x-B.bx)*e;const yy=B.by+(rig.body.position.y-B.by)*e;rig.body.position.y=yy;rig.legs.forEach(l=>l.position.y=1.72+yy);B.t-=dt;if(B.t<=0)rig.blend=null}
  /* head: follows the body turn a little late (follow-through) and turns toward what it looks at */
  const fy=rig.g.rotation.y;if(rig.prevY==null)rig.prevY=fy;let dy=fy-rig.prevY;dy=((dy+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;rig.prevY=fy;
  rig.headLag=(rig.headLag||0)*Math.pow(0.02,dt)+(walking?-dy*0.9:dy*1.3);rig.headLag=Math.max(-0.5,Math.min(0.5,rig.headLag));
  let gx=0,gy=0;if(rig.lookAt){const wpos=rig.g.position;const dx=rig.lookAt.x-wpos.x,dz=rig.lookAt.z-wpos.z;let a=Math.atan2(dx,dz)-fy;a=((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
    const ha=Math.max(-0.5,Math.min(0.5,a*0.55));rig.headY=(rig.headY||0)+(ha-(rig.headY||0))*Math.min(1,dt*5);gx=Math.max(-1,Math.min(1,(a-rig.headY)/0.5));gy=Math.max(-1,Math.min(1,((rig.lookAt.y||4.6)-4.6)/4))}
  else rig.headY=(rig.headY||0)*(1-Math.min(1,dt*4));
  if(rig.lookAt&&['embarrassed','nervous','love','smirk'].includes(E)){if(rig.shyAt==null||t>rig.shyAt){rig.shyAt=t+1.6+Math.random()*1.8;rig.shyUntil=t+0.7+Math.random()*0.5;rig.shyDir=Math.random()<0.5?-1:1}if(t<rig.shyUntil){gx=rig.shyDir;gy=-0.6;rig.headY=(rig.headY||0)+(rig.shyDir*0.25-(rig.headY||0))*Math.min(1,dt*5)}}
  if(rig.react){const fy2=rig.g.rotation.y;let a=Math.atan2(rig.react.x-rig.g.position.x,rig.react.z-rig.g.position.z)-fy2;a=((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;rig.headY=(rig.headY||0)+(Math.max(-0.6,Math.min(0.6,a*0.7))-(rig.headY||0))*Math.min(1,dt*9);gx=Math.max(-1,Math.min(1,a/0.6))}
  if(window.kitWX&&window.kitWX.sun&&t<(rig.sunUntil||0))hx-=0.08;if(rig.habK==='phone'&&t<(rig.habUntil||0)&&!talking)hx+=0.3;
  {const hv=by-(rig.hbP==null?by:rig.hbP);rig.hbP=by;rig.hbV=((rig.hbV||0)+(-(rig.hbO||0)*260-(rig.hbV||0)*16)*Math.min(dt,0.05))-hv*6;rig.hbO=(rig.hbO||0)+rig.hbV*Math.min(dt,0.05);rig.hbO=Math.max(-0.12,Math.min(0.12,rig.hbO));rig.head.position.y=3.5+rig.hbO}
  if(rig.persona==='nervous')hz+=Math.sin(t*19)*0.012;if(P==='sneeze')hx+=rig.pt<1.2?-rig.pt*0.25:rig.pt<1.5?0.45:0;if(P==='yawn')hx-=0.3;if(P==='hungry')hx+=0.25;if(P==='burp'&&rig.pt>0.8&&rig.pt<1.1)hx-=0.25;if(P==='shiver')hz+=Math.sin(t*38)*0.03;if(P==='sleep')hx=0.05;
  rig.head.rotation.x=hx;rig.head.rotation.z=hz;rig.head.rotation.y=-sw*0.06*step+rig.headLag+(rig.headY||0);
  symTick(rig,t,dt);
  /* 1: face colour from the feeling */
  if(rig.skinMs&&rig.skinMs.length){const TC={angry:['#e53935',0.55],evil:['#e53935',0.35],scared:['#c9e3d0',0.5],nervous:['#b3d4ff',0.25],disgusted:['#8bc34a',0.45],sick:['#8bc34a',0.5],embarrassed:['#ff6f91',0.45],love:['#ff8fab',0.35],jaw_drop:['#e8f0f5',0.3]}[E]||(window.kitWX&&window.kitWX.cold&&!rig.noWx?['#8fb4ff',0.2]:null);const want=TC?TC[1]*((rig.exK||1)>1.2?1.3:1):0;rig.tintK=(rig.tintK||0)+(want-(rig.tintK||0))*Math.min(1,dt*2.2);if(TC)rig.tintC=TC[0];
    if(rig.tintK>0.005||rig._tinted){rig._tinted=rig.tintK>0.005;const tc=new THREE.Color(rig.tintC||'#e53935');rig.skinMs.forEach(s=>{s.m.material.color.copy(s.base).lerp(tc,rig.tintK)})}}
  /* 3: special eyes: hearts, stars, spirals, money */
  {const dz=(rig.pose==='fall'&&(rig.dizzyT||0)<2.6&&(rig.fallK||0)>0.8)||P==='faint';const mode=E==='laughing'?'arc':dz?'\u{1F4AB}':E==='love'?'\u2764\uFE0F':E==='excited'?'\u2B50':E==='greedy'?'\u{1F4B2}':'';
    if(mode!==rig.eyeMode){rig.eyeMode=mode;if(!rig.eyeSp){rig.eyeSp=[-1,1].map(s=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false}));sp.position.set(s*0.4,0,0.9);sp.scale.set(0.62,0.62,1);sp.visible=false;rig.eyes.add(sp);return sp})}
      const sp=mode&&mode!=='arc';rig.eyeSp.forEach(s=>{s.visible=!!sp;if(sp){s.material.map=symTexOf(mode);s.material.needsUpdate=true}});(rig.arcs||[]).forEach(a=>a.visible=mode==='arc');(rig.eyes.children||[]).forEach(c=>{if(rig.eyeSp.includes(c)||(rig.arcs||[]).includes(c))return;c.visible=!mode})}
    if(rig.eyeSp&&rig.eyeMode&&rig.eyeMode!=='arc')rig.eyeSp.forEach((s,q)=>{const pu=1+Math.sin(t*6+q)*0.08;s.scale.set(0.62*pu,0.62*pu,1);s.material.rotation=rig.eyeMode==='\u{1F4AB}'?t*4:0})}
  /* 4: squash and stretch */
  {let sq=1;if(P==='jump'){const j=Math.abs(Math.sin(t*5.5));sq=j<0.12?0.84:1+Math.min(0.1,j*0.12)}if(rig._pp!==P){if(P==='fall'||P==='splashed'||P==='blasted')rig.sqI=-0.18;if(E==='shocked'||P==='double_take')rig.sqI=0.12;rig._pp=P}if(rig._pe!==E){if(E==='shocked'||E==='surprised')rig.sqI=0.12;rig._pe=E}
    rig.sqI=(rig.sqI||0)*Math.pow(0.004,dt);sq*=1+(rig.sqI||0)*Math.sin(Math.min(1,(rig.sqT=(rig.sqI?((rig.sqT||0)+dt):0))*6)*Math.PI*0.5+Math.PI*0.5);rig.body.scale.y*=sq;rig.body.scale.x/=Math.sqrt(sq);rig.body.scale.z/=Math.sqrt(sq)}
  if(rig.hands&&rig.hands.length){const R=rig.hands.find(h=>h.s>0);if(R){const pt=P==='point'||P==='peace',pc=P==='peace';R.f1.visible=pt;R.f2.visible=pc;R.ok.forEach(m=>m.visible=P==='super');R.th.scale.setScalar(P==='fist'?0.7:1)}}
  if(rig.hands&&rig.fhands)rig.hands.forEach(h=>{[h.th,h.f1,h.f2,...h.ok].forEach(m=>{if(m.userData.noShow)m.visible=false})});
  if(rig.fhands){const openE=['shocked','scared','surprised','jaw_drop','eyes_pop'].includes(E),openP=['wave','reach','stop','blasted','splashed','fall','slip','faint','hands_up','surrender','shrug','catch','shiver','dance1','dance2','dance3','high_five','namaste','super','push','hold_head','hold_cheek','throw','give'].includes(P0||P),fistP=['fist','punch','fight_cloud','angry_fist','lift'].includes(P0||P)||E==='angry';
    rig.fhands.forEach(fh=>{const right=fh.s>0,hold=right&&rig.prop;let tgt=[0.42,0.42,0.42,0.42],th=0.25,thx=0,spread=0.05;
      if(openE||openP){tgt=[0.05,0.05,0.08,0.12];spread=0.18;th=0.05}if(fistP){tgt=[1.55,1.55,1.55,1.55];th=0.9}if(hold&&!fistP){tgt=[1.05,1.1,1.15,1.2];th=0.55}
      if(right&&(P0==='point'||P0==='peace')){tgt=[0,P0==='peace'?0:1.55,1.55,1.55];th=0.9}if(right&&P0==='thumbs_up'){tgt=[1.55,1.55,1.55,1.55];th=0;thx=-1.7}if(right&&P0==='super'){tgt=[0.9,0.1,0.1,0.1];th=0.8}
      if(right&&P0==='count_fingers'){const n=1+Math.floor((rig.pt||0)*1.1)%5;tgt=[n>=1?0:1.55,n>=2?0:1.55,n>=3?0:1.55,n>=4?0:1.55];th=n>=5?0:0.9;spread=0.15}
      if(P0==='wiggle_fingers'){tgt=[0,1,2,3].map(q=>0.35+0.45*Math.sin(t*13+q*1.1));th=0.2;spread=0.12}
      if(right&&P0==='come_here'){tgt=[0.35+0.9*Math.max(0,Math.sin(t*6)),1.4,1.45,1.5];th=0.7}
      const k=Math.min(1,dt*14);fh.fingers.forEach((f,q)=>{fh.c[q]+=(tgt[q]-fh.c[q])*k;const c=fh.c[q];f.p.rotation.z=-fh.s*c*0.75;f.j.rotation.z=-fh.s*c*0.9;f.p.rotation.x=(q-1.5)*spread*0.5});
      fh.t+=(th-fh.t)*k;fh.tp.rotation.z=-fh.s*fh.t*0.5;fh.tp.rotation.x=-0.75+(thx||0)*Math.min(1,1)+fh.t*0.2;fh.tj.rotation.z=-fh.s*fh.t*0.7})}
  if(rig.cheekPuff){const cp=['happy','laughing','excited','proud','smirk','love'].includes(E)?1.15:0.85;rig.cheekPuff.forEach(c=>{c.scale.x+=(0.42*cp-c.scale.x)*Math.min(1,dt*8);c.scale.y+=(0.32*cp-c.scale.y)*Math.min(1,dt*8)})}
  if(rig.smoothM){if(E==='laughing'||E==='excited')rig.mouth.scale.x*=1.25;if(E==='angry'){rig.mouth.scale.x*=1.2;rig.mouth.scale.y=Math.max(rig.mouth.scale.y,1.3)}const o=rig.mouth.scale.y;if(o>1.2){rig.mouth.scale.y=o*1.5;rig.mouth.scale.x*=1.15}rig.smoothM.tg.visible=o>1.45||E==='teasing';rig.smoothM.te.visible=o>1.25||['laughing','happy','excited','evil','angry'].includes(E)}
  /* eyes: darts while thinking, uneven blinks */
  if(!rig.dart||t>rig.dart.until){const think=E==='confused'||P==='think'||(!talking&&!rig.lookAt);rig.dart={x:(Math.random()-0.5)*(think?1.2:0.5),y:(Math.random()-0.5)*(think?0.8:0.3),until:t+(think?0.5+Math.random()*0.9:1.2+Math.random()*2.2)}}
  const ex=Math.max(-1,Math.min(1,gx+rig.dart.x)),ey=Math.max(-1,Math.min(1,gy+rig.dart.y));rig.ex=(rig.ex||0)+(ex-(rig.ex||0))*Math.min(1,dt*25);rig.ey=(rig.ey||0)+(ey-(rig.ey||0))*Math.min(1,dt*25);
  if(E==='eye_roll'){const a=t*4.5;rig.ex=Math.cos(a)*0.9;rig.ey=0.55+Math.sin(a)*0.45}if(E==='side_eye'){if(!rig.sideD)rig.sideD=Math.random()<0.5?-1:1;rig.ex=rig.sideD;rig.ey=-0.1}else rig.sideD=0;
  (rig.pupils||[]).forEach(p=>{p.m.position.x=p.x0+rig.ex*0.08*p.k;p.m.position.y=p.y0+rig.ey*0.06*p.k});
  if(rig.blinkAt==null)rig.blinkAt=t+1+Math.random()*3;let bl=1;const bt=t-rig.blinkAt;
  if(bt>=0){bl=bt<0.06?1-bt/0.06*0.9:bt<0.18?0.1+(bt-0.06)/0.12*0.9:1;if(bt>0.18){rig.blinkAt=t+(Math.random()<0.15?0.25:1.8+Math.random()*3.5)}}
  {const K=rig.exK||1,ke=Math.min(1,dt*7);rig.eyeXc=(rig.eyeXc==null?1:rig.eyeXc)+((1+((rig.eyeXT||1)-1)*K)-(rig.eyeXc==null?1:rig.eyeXc))*ke;rig.eyeYc=(rig.eyeYc==null?1:rig.eyeYc)+((1+((rig.eyeY||1)-1)*K)-(rig.eyeYc==null?1:rig.eyeYc))*ke;rig.eyes.scale.x=rig.eyeXc;rig.eyes.scale.y=rig.eyeYc*bl*(P==='sleep'?0.08:rig.persona==='lazy'?0.7:1);if(rig.eyes.userData.z0==null)rig.eyes.userData.z0=rig.eyes.position.z;if(E==='eyes_pop'){const q=1+Math.abs(Math.sin(t*10))*0.22;rig.eyes.scale.x*=q;rig.eyes.scale.y*=q;rig.eyes.position.z=rig.eyes.userData.z0+0.22*q}else rig.eyes.position.z=rig.eyes.userData.z0}
  if(rig.drawn)try{drawnTick(rig,rig.expr,P0||P,bl,talking,t)}catch(e){}
  const K=rig.exK||1,MB0=rig.mBase||[1,1,0],MB=[1+(MB0[0]-1)*K,1+(MB0[1]-1)*K,MB0[2]*K];if(!rig.mCur)rig.mCur=MB.slice();const kf=Math.min(1,dt*7);for(let q=0;q<3;q++)rig.mCur[q]+=(MB[q]-rig.mCur[q])*kf;const M=rig.mCur;
  /* 3: mouth shapes while talking: round for o/u, wide for e/i, open for a */
  const rnd=talking?(rig.mRound||0):0;rig.mR=(rig.mR||0)+(rnd-(rig.mR||0))*Math.min(1,dt*18);rig.mouth.scale.x=M[0]*(1-0.38*rig.mR+(talking&&rig.mWide?0.12:0));rig.mouth.rotation.z=M[2];
  rig.brows.forEach(b=>{if(b.ty!=null){const ty=b.y0+(b.ty-b.y0)*K,tr=b.r0+(b.tr-b.r0)*K;b.m.position.y+=(ty-b.m.position.y)*kf;b.m.rotation.z+=(tr-b.m.rotation.z)*kf}});rig.mouth.scale.y=P==='yawn'?2.6:P==='sneeze'&&rig.pt<1.3?1+rig.pt*1.2:P==='burp'&&rig.pt>0.8&&rig.pt<1.2?2.2:P==='shiver'?M[1]*(0.6+Math.abs(Math.sin(t*30))*0.6):talking?M[1]*(rig.voice==='shout'?1.45:rig.voice==='whisper'?0.55:1)*(rig.mouthOpen!=null?0.5+rig.mouthOpen*1.35:(0.6+Math.abs(Math.sin(t*13+ph))*1.1)):M[1];if(rig.chew>0&&!talking){rig.mouth.scale.y=M[1]*(0.45+Math.abs(Math.sin(t*12))*0.55);rig.chew-=dt*0.6}if(rig.react&&!talking){const k=Math.max(0,1-(performance.now()/1000-rig.react.at)/2.2);if(rig.react.kind==='gasp')rig.mouth.scale.y=Math.max(rig.mouth.scale.y,1+1.4*k);else rig.mouth.scale.y=Math.max(rig.mouth.scale.y,(1+Math.abs(Math.sin(t*14))*1.2)*k)}}
