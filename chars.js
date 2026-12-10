{
/* ---------- state ---------- */
let chars=[],cur=null;
const $=id=>document.getElementById(id);
const smoothMode=()=>location.hash==='#smooth';
function blank(){return{id:null,name:'',role:'',about:'',lines:[],look:{...DEF,...(smoothMode()?{style:'smooth',hair:'messy'}:{})},photo:''}}
/* ready-made smooth characters */
const PRESETS=[
 {name:'Doodle Raju',role:'Ink-face comedy hero',about:'Bald round head with a hand-drawn ink face: huge reactions, wavy angry brows, side-eye looks.',look:{style:'smooth',faceStyle:'drawn',skin:'#e9b98a',hair:'bald',hairColor:'#1d1d22',headSize:'big',top:'tshirt',topColor:'#ff7043',bottom:'pants',bottomColor:'#3e3e46',feet:'sports'}},
 {name:'College Boy',role:'Funny college student',about:'Always late, always scared of exams, big shocked faces.',look:{style:'smooth',skin:'#e0a77e',hair:'messy',hairColor:'#1d1d22',top:'hoodie',topColor:'#f39a1e',bottom:'jeans',bottomColor:'#2d3a5e',feet:'sports',brows:'normal',mouth:'smile'}},
 {name:'Best Friend',role:'Naughty best friend',about:'Plans every bunk and every prank.',look:{style:'smooth',skin:'#c98a5e',hair:'side_part',hairColor:'#2a1b12',top:'tshirt',topColor:'#43a047',bottom:'pants',bottomColor:'#37474f',feet:'shoes',pattern:'stripes',mouth:'grin'}},
 {name:'Maths Sir',role:'Strict maths teacher',about:'Glasses, mustache and a stick. Catches everyone.',look:{style:'smooth',skin:'#c68a5e',hair:'short',hairColor:'#3b3b3b',facial:'mustache',eyes:'glasses',brows:'angry',top:'shirt',topColor:'#eceff1',pattern:'checks',bottom:'pants',bottomColor:'#5d4037',body:'potbelly',feet:'shoes',accessory:'pens'}},
 {name:'College Girl',role:'Smart and sassy',about:'Topper of the class, teases the boys.',look:{style:'smooth',skin:'#d9a07a',hair:'plait',hairColor:'#1a1210',headwear:'jasmine',top:'kurta',topColor:'#ec407a',bottom:'pants',bottomColor:'#fce4ec',accessory:'bangles',feet:'chappals',mouth:'grin'}},
 {name:'Thatha',role:'Grandpa',about:'Old, slow and very funny. Tells long stories.',look:{style:'smooth',skin:'#b97c56',hair:'bald',hairColor:'#e0e0e0',facial:'mustache',eyes:'glasses',age:'old',top:'kurta',topColor:'#fafafa',bottom:'dhoti',bottomColor:'#fafafa',accessory:'towel',feet:'chappals'}},
 {name:'Amma',role:'Loving but strict mother',about:'Chappal is her weapon.',look:{style:'smooth',skin:'#c98a5e',hair:'bun',hairColor:'#1a1210',top:'saree',topColor:'#8e24aa',bottom:'pants',bottomColor:'#8e24aa',body:'chubby',accessory:'bindi',feet:'chappals',pattern:'border'}},
 {name:'Constable',role:'Village police constable',about:'Big belly, bigger attitude.',look:{style:'smooth',skin:'#a86b45',hair:'short',hairColor:'#1d1d1d',facial:'curled_mustache',brows:'angry',top:'shirt',topColor:'#b59a6a',bottom:'pants',bottomColor:'#b59a6a',body:'potbelly',feet:'shoes',fit:'tucked'}},
 {name:'Chai Anna',role:'Tea stall owner',about:'Knows every secret of the street.',look:{style:'smooth',skin:'#a7704a',hair:'curly',hairColor:'#1d1d1d',facial:'stubble',headwear:'head_towel',top:'tshirt',topColor:'#90a4ae',bottom:'panche',bottomColor:'#f5f5f5',pattern:'checks',feet:'chappals'}}];
let presetPics=null;
function presetShots(){if(presetPics)return presetPics;presetPics={};try{const W=240,H=300,r2=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});r2.setSize(W,H);r2.outputEncoding=THREE.sRGBEncoding;r2.toneMapping=THREE.ACESFilmicToneMapping;r2.toneMappingExposure=1.15;
  const s2=new THREE.Scene();s2.background=new THREE.Color('#2c2378');s2.add(new THREE.HemisphereLight('#ffffff','#5a4f6a',0.55));const dl=new THREE.DirectionalLight('#ffffff',0.75);dl.position.set(4,10,12);s2.add(dl);const c2=new THREE.PerspectiveCamera(30,W/H,0.1,100);c2.position.set(0,4.2,12.5);c2.lookAt(0,3.5,0);
  PRESETS.forEach(p=>{const rg=buildChar(cleanLook(p.look),{});s2.add(rg.g);try{setExpr(rg,'happy');for(let f=0;f<20;f++)animRig(rg,f/30,false)}catch(e){}r2.render(s2,c2);presetPics[p.name]=r2.domElement.toDataURL('image/png');s2.remove(rg.g)});r2.dispose()}catch(e){console.error(e)}return presetPics}
function renderPresets(){const g=$('presetGrid');if(!g||!smoothMode())return;g.textContent='';const pics=presetShots();
  PRESETS.forEach(p=>{const cd=document.createElement('div');cd.className='pcard';const im=document.createElement('img');im.alt=p.name+', ready-made smooth character';if(pics[p.name])im.src=pics[p.name];const n=document.createElement('b');n.textContent=p.name;const r=document.createElement('small');r.textContent=p.role;
    const add=document.createElement('button');add.className='solid';add.textContent='＋ Add to my characters';add.addEventListener('click',async()=>{const m=$('presetMsg');if(!store){m.textContent='Saving is not ready yet. Try again in a moment.';return}let nm=p.name;const taken=new Set(chars.map(c=>c.name.toLowerCase()));let k=2;while(taken.has(nm.toLowerCase()))nm=p.name+' '+(k++);
      const id=slug(nm)+'-'+Date.now().toString(36);add.disabled=true;try{await store.put(id,{name:nm,role:p.role,about:p.about,lines:[],look:cleanLook({...DEF,...p.look}),photo:'',updatedAt:Date.now()});m.textContent='Added “'+nm+'”. It is open below — change anything and tap Save.';cur={id,name:nm,role:p.role,about:p.about,lines:[],look:cleanLook({...DEF,...p.look}),photo:''};fill();$('stage').scrollIntoView({behavior:'smooth',block:'start'})}catch(e){m.textContent='Could not add it. Please try again.'}add.disabled=false});
    const tr=document.createElement('button');tr.textContent='👁 Try it (not saved)';tr.addEventListener('click',()=>{cur={id:null,name:p.name,role:p.role,about:p.about,lines:[],look:cleanLook({...DEF,...p.look}),photo:''};fill();dirty();$('stage').scrollIntoView({behavior:'smooth',block:'start'})});
    cd.append(im,n,r,add,tr);g.appendChild(cd)})}
window.addEventListener('studio-mode',()=>{try{if(smoothMode()){renderPresets();if(cur&&cur.look.style!=='smooth'){const f=chars.find(x=>x.look.style==='smooth');cur=f?JSON.parse(JSON.stringify(f)):blank();fill();return}}renderShelf()}catch(e){console.error(e)}});
setTimeout(()=>{if(smoothMode())window.dispatchEvent(new Event('studio-mode'))},300);


/* ---------- 3D ---------- */
const st=$('stage');
const R=new THREE.WebGLRenderer({antialias:true,alpha:true});
R.setPixelRatio(Math.min(window.devicePixelRatio||1,2.5));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
st.appendChild(R.domElement);
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(32,1,0.1,100);
S.add(new THREE.HemisphereLight(0xdfe6ff,0x2a1660,0.95));
const key=new THREE.DirectionalLight(0xfff4e6,0.95);key.position.set(4,10,8);key.castShadow=true;key.shadow.mapSize.set(1024,1024);
Object.assign(key.shadow.camera,{left:-5,right:5,top:7,bottom:-2});S.add(key);
const rim=new THREE.PointLight(0x2de2e6,0.7,20);rim.position.set(-4,5,-3);S.add(rim);
const floor=new THREE.Mesh(new THREE.CircleGeometry(3.4,64),new THREE.MeshStandardMaterial({color:'#2a2378',roughness:.9}));
floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;S.add(floor);
let rig=null;
let prevE='',prevK='medium',exprTimer=null;
function applyPrev(){if(!rig)return;try{setExpr(rig,prevE||'neutral');rig.faceK={subtle:0.6,medium:1,strong:1.45}[prevK];if(rig.drawn){rig.drawn.key='';drawnTick(rig,rig.expr,'stand',1,false,performance.now()/1000)}}catch(e){}}
function renderExpr(){const g=$('exprGrid'),h=$('exprHint');if(!g||!cur)return;const drawn=cur.look.faceStyle==='drawn'&&(cur.look.species||'human')==='human';g.innerHTML='';
  $('exprK').querySelectorAll('[data-k],#exprReset').forEach(b=>b.hidden=!drawn);$('exprInk').hidden=drawn;
  if(!drawn){h.textContent=(cur.look.species||'human')!=='human'?'Drawn-face expressions are for people only.':'These 20 faces are for the drawn face. Tap “✏️ Use drawn face” to switch.';return}
  h.textContent='Drawing the 20 faces…';const tiles={};
  window.FACE20.forEach(([lab,e])=>{const b=document.createElement('button');b.type='button';b.className='facetile'+(prevE===e?' on':'');b.setAttribute('aria-pressed',prevE===e?'true':'false');b.innerHTML='<span class="fimg"></span><b></b>';b.querySelector('b').textContent=lab;
    b.addEventListener('click',()=>{prevE=e;applyPrev();g.querySelectorAll('.facetile').forEach(t=>{t.classList.toggle('on',t===b);t.setAttribute('aria-pressed',t===b?'true':'false')});h.textContent='Showing “'+lab+'” on the character. In Step 3 you can pick a face like this for every camera shot.'});tiles[e]=b;g.appendChild(b)});
  window.faceShots(cleanLook(cur.look),112,(pics,done)=>{Object.entries(pics).forEach(([e,u])=>{const sp=tiles[e]&&tiles[e].querySelector('.fimg');if(sp&&!sp.firstChild){const im=new Image();im.src=u;im.alt='';sp.appendChild(im)}});if(done&&/Drawing/.test(h.textContent))h.textContent='Tap a face to see it on the character. Step 3 lets you pick one of these for every camera shot.'})}
$('exprK').querySelectorAll('[data-k]').forEach(b=>b.addEventListener('click',()=>{prevK=b.dataset.k;$('exprK').querySelectorAll('[data-k]').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));applyPrev()}));
$('exprReset').addEventListener('click',()=>{prevE='';applyPrev();$('exprGrid').querySelectorAll('.facetile').forEach(t=>{t.classList.remove('on');t.setAttribute('aria-pressed','false')});$('exprHint').textContent='Face reset to normal.'});
$('exprInk').addEventListener('click',()=>$('faceInk').click());
function refresh(){if(rig){S.remove(rig.g)}rig=buildChar(cur.look);S.add(rig.g);applyPrev();clearTimeout(exprTimer);exprTimer=setTimeout(renderExpr,600);$('tagName').textContent=cur.name||'New character';const ink=cur.look.faceStyle==='drawn';$('face3d').setAttribute('aria-pressed',!ink);$('faceInk').setAttribute('aria-pressed',ink)}
['face3d','faceInk'].forEach(id=>$(id).addEventListener('click',()=>{cur.look.faceStyle=id==='faceInk'?'drawn':'3d';if(ctl.faceStyle)ctl.faceStyle.value=cur.look.faceStyle;updSmoothFields();refresh();dirty()}));

function size(){const w=st.clientWidth,h=st.clientHeight;R.setSize(w,h,false);C.aspect=w/h;const n=w/h<0.85;C.fov=n?44:32;C.position.set(0,3.4,n?14:13);C.lookAt(0,2.7,0);C.updateProjectionMatrix()}
const ro=new ResizeObserver(size);ro.observe(st);size();
let rotY=0,target=0,drag=null,spin=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
st.addEventListener('pointerdown',e=>{drag={x:e.clientX,t:target};st.setPointerCapture(e.pointerId);st.style.cursor='grabbing'});
st.addEventListener('pointermove',e=>{if(drag)target=drag.t+(e.clientX-drag.x)*0.012});
const endDrag=()=>{drag=null;st.style.cursor='grab'};st.addEventListener('pointerup',endDrag);st.addEventListener('pointercancel',endDrag);
const spinBtn=$('spinBtn');
const setSpin=v=>{spin=v;spinBtn.setAttribute('aria-pressed',v);spinBtn.textContent='Spin 360°: '+(v?'on':'off')};setSpin(spin);
spinBtn.addEventListener('click',()=>setSpin(!spin));
$('frontBtn').addEventListener('click',()=>{setSpin(false);target=Math.round(rotY/(Math.PI*2))*Math.PI*2});
let last=performance.now(),blinkAt=2;
function frame(now){const dt=Math.min((now-last)/1000,0.05);last=now;const t=now/1000;
  if(spin&&!drag)target+=dt*0.8;rotY+=(target-rotY)*0.12;
  if(rig){rig.g.rotation.y=rotY;rig.body.position.y=Math.sin(t*2)*0.03;rig.head.rotation.z=Math.sin(t*1.3)*0.04;rig.armL.rotation.x=Math.sin(t*2)*0.06;rig.armR.rotation.x=-Math.sin(t*2)*0.06;
    let bl=1;if(t>blinkAt){const k=t-blinkAt;rig.eyes.scale.y=k<0.12?0.12:1;if(k<0.12)bl=0;if(k>0.12)blinkAt=t+2.5+Math.random()*2.5}if(rig.drawn){try{drawnTick(rig,rig.expr,'stand',bl,false,t)}catch(e){}}}
  if(!document.getElementById('tabChars').hidden)R.render(S,C);requestAnimationFrame(frame)}
requestAnimationFrame(frame);

/* ---------- form ---------- */
const grid=$('lookGrid'),ctl={};
FIELDS.forEach(([k,label])=>{const l=document.createElement('label');l.className='f';l.textContent=label;
  let inp;if(COLORS.includes(k)){inp=document.createElement('input');inp.type='color';const w=document.createElement('div');w.className='colorrow';w.appendChild(inp);l.appendChild(w)}
  else{inp=document.createElement('select');OPT[k].forEach(o=>{const op=document.createElement('option');op.value=o;op.textContent=o[0].toUpperCase()+o.slice(1);inp.appendChild(op)});l.appendChild(inp)}
  inp.id='l_'+k;inp.addEventListener('input',()=>{cur.look[k]=inp.value;if(k==='style'||k==='faceStyle')updSmoothFields();refresh();dirty()});ctl[k]=inp;grid.appendChild(l)});
const fName=$('fName'),fRole=$('fRole'),fAbout=$('fAbout'),fLines=$('fLines');
fName.addEventListener('input',()=>{cur.name=fName.value;$('tagName').textContent=cur.name||'New character';dirty()});
fRole.addEventListener('input',()=>{cur.role=fRole.value;dirty()});
fAbout.addEventListener('input',()=>{cur.about=fAbout.value;dirty()});
fLines.addEventListener('input',()=>{cur.lines=fLines.value.split('\n').map(s=>s.trim()).filter(Boolean);dirty()});
const SMOOTH_ONLY=['eyeShape','eyeColor','lashes','lips','freckles','dimples','headSize','armLen','belly','cute'];function updSmoothFields(){SMOOTH_ONLY.forEach(k=>{const l=ctl[k]&&ctl[k].closest('label');if(l)l.style.display=cur&&cur.look.style==='smooth'?'':'none'});['inkColor','inkWeight','drawEye'].forEach(k=>{const l=ctl[k]&&ctl[k].closest('label');if(l)l.style.display=cur&&cur.look.faceStyle==='drawn'?'':'none'})}
function fill(){for(const k in ctl)ctl[k].value=cur.look[k];updSmoothFields();fName.value=cur.name;fRole.value=cur.role;fAbout.value=cur.about;fLines.value=cur.lines.join('\n');
  setThumb(cur.photo);refresh();$('delBtn').disabled=!cur.id;$('saveMsg').textContent='';renderShelf()}
function dirty(){$('saveMsg').textContent='Not saved yet'}

/* ---------- shelf ---------- */
function renderShelf(){const sh=$('shelf');sh.textContent='';
  const nb=document.createElement('button');nb.className='chip new';nb.textContent=smoothMode()?'+ New smooth character':'+ New character';nb.addEventListener('click',()=>{cur=blank();fill()});sh.appendChild(nb);
  chars.filter(c=>!smoothMode()||c.look.style==='smooth').forEach(c=>{const b=document.createElement('button');b.className='chip';b.setAttribute('aria-pressed',cur&&cur.id===c.id);
    const av=document.createElement('span');av.className='av';av.style.background=c.look.topColor;
    if(c.photo){const im=document.createElement('img');im.alt='';im.src=c.photo;av.appendChild(im)}else av.textContent=(c.name[0]||'?').toUpperCase();
    const tx=document.createElement('span');const n=document.createElement('b');n.textContent=c.name;const r=document.createElement('small');r.textContent=c.role||'No role yet';tx.append(n,r);
    b.append(av,tx);b.addEventListener('click',()=>{cur=JSON.parse(JSON.stringify(c));fill()});sh.appendChild(b)})}

/* ---------- storage ---------- */
let store=null;
const LS='character-studio-v1';
function lsAll(){try{return JSON.parse(localStorage.getItem(LS)||'{}')}catch(e){return{}}}
function lsPut(o){try{localStorage.setItem(LS,JSON.stringify(o));return true}catch(e){return false}}
function gotList(list){chars=list.map(x=>cleanChar(x.id,x)).sort((a,b)=>a.name.localeCompare(b.name));window.studioChars=chars;document.dispatchEvent(new CustomEvent('studio-chars'));
  if(!cur){cur=chars[0]?JSON.parse(JSON.stringify(chars[0])):blank();fill()}else renderShelf()}
(async()=>{
  let db=null;try{db=await claude.use('db')}catch(e){}
  if(db){
    const col=db.collection('characters');
    const timer=setTimeout(()=>{$('dbState').textContent='Your saved characters can’t be reached yet. You can still design one.'},10000);
    col.onSnapshot(snap=>{if(!snap.metadata.fromCache){clearTimeout(timer)}
      $('dbState').textContent=snap.empty?'No characters saved yet. Make your first one below.':snap.size+' saved character'+(snap.size>1?'s':'')+'. Tap one to open it.';
      gotList(snap.docs.map(d=>({id:d.id,...d.data()})))},
      ()=>{clearTimeout(timer);$('dbState').textContent='Saved characters are not available right now.'});
    store={put:(id,d)=>col.doc(id).set(d),del:id=>col.doc(id).delete()};
  }else{
    $('dbState').textContent='Saving on this device only.';
    const all=lsAll();gotList(Object.keys(all).map(id=>({id,...all[id]})));
    store={put:async(id,d)=>{const a=lsAll();a[id]=d;if(!lsPut(a))throw new Error('full');gotList(Object.keys(a).map(i=>({id:i,...a[i]})))},
      del:async id=>{const a=lsAll();delete a[id];lsPut(a);gotList(Object.keys(a).map(i=>({id:i,...a[i]})))}};
  }
  if(!cur){cur=blank();fill()}
})();
const slug=s=>(s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'character').slice(0,40);
let saving=false;
$('saveBtn').addEventListener('click',async()=>{
  const m=$('saveMsg');if(!cur.name.trim()){m.textContent='Give the character a name first.';fName.focus();return}
  if(!store||saving)return;saving=true;
  const id=cur.id||slug(cur.name)+'-'+Date.now().toString(36);
  const data={name:cur.name.trim(),role:cur.role.trim(),about:cur.about.trim(),lines:cur.lines,look:cleanLook(cur.look),photo:cur.photo||'',updatedAt:Date.now()};
  m.textContent='Saving…';
  try{await store.put(id,data);cur.id=id;m.textContent='Saved ✔';$('delBtn').disabled=false;renderShelf()}
  catch(e){m.textContent=e&&e.code==='quota_exceeded'?'Storage is full. Delete a character and try again.':'Could not save. Please try again.'}
  saving=false});
let delArm=false;
$('delBtn').addEventListener('click',async()=>{const b=$('delBtn');if(!cur.id||!store)return;
  if(!delArm){delArm=true;b.textContent='Tap again to delete';setTimeout(()=>{delArm=false;b.textContent='Delete'},3000);return}
  delArm=false;b.textContent='Delete';
  try{await store.del(cur.id);cur=blank();fill();$('saveMsg').textContent='Deleted.'}catch(e){$('saveMsg').textContent='Could not delete. Please try again.'}});

/* ---------- from a picture ---------- */
let picBlob=null,sample=null,canImages=false;
const readBtn=$('readBtn'),picMsg=$('picMsg');
function setThumb(src){const t=$('thumb');t.textContent='';if(src){const im=document.createElement('img');im.alt='Reference picture';im.src=src;t.appendChild(im)}else t.textContent='No picture'}
function scaleTo(img,max,type,q){const k=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));const c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c}
$('file').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(!f)return;
  if(!f.type.startsWith('image/')){picMsg.textContent='Please choose an image file.';return}
  const url=URL.createObjectURL(f),img=new Image();
  img.onload=()=>{const big=scaleTo(img,1024);big.toBlob(b=>{picBlob=b;readBtn.disabled=!(sample&&canImages)},'image/jpeg',0.85);
    cur.photo=scaleTo(img,160).toDataURL('image/jpeg',0.7);setThumb(cur.photo);URL.revokeObjectURL(url);
    picMsg.textContent=sample&&canImages?'Picture ready. Tap "Create from picture".':'Picture added as a reference. Automatic reading isn’t available here, so set the look by hand below.';dirty()};
  img.onerror=()=>{picMsg.textContent='Could not open that picture. Try another one.'};img.src=url});
(async()=>{try{sample=await claude.use('sample');if(sample){const lim=await sample.limits();canImages=!!(lim&&lim.images)}}catch(e){sample=null}
  if(!sample||!canImages){readBtn.textContent='Reading pictures not available';}})();
readBtn.addEventListener('click',async()=>{if(!picBlob||!sample)return;readBtn.disabled=true;picMsg.textContent='Reading the picture…';
  const prompt='Look at the person in this picture (a photo or a cartoon). Describe their look so it can be built as a simple blocky 3D toy character. '+
   'Reply with JSON only, no other text, in exactly this shape: {"skin":"#rrggbb","hair":"'+OPT.hair.join('|')+'","hairColor":"#rrggbb","facial":"'+OPT.facial.join('|')+'","brows":"'+OPT.brows.join('|')+'","eyes":"'+OPT.eyes.join('|')+'","mouth":"'+OPT.mouth.join('|')+'","top":"'+OPT.top.join('|')+'","topColor":"#rrggbb","bottom":"'+OPT.bottom.join('|')+'","bottomColor":"#rrggbb","accessory":"'+OPT.accessory.join('|')+'","body":"'+OPT.body.join('|')+'","species":"'+OPT.species.join('|')+'","about":"one short sentence in simple English describing how they look"}. '+
   'For each choice field pick exactly one of the listed words. A dhoti, lungi or panche is "panche". A sari is "saree". If the picture shows an animal, set species to the closest animal, use its fur colour as skin, and if it wears no clothes pick tshirt and a top colour that suits it. Mostly bald with hair only on the sides is "bald". Thick eyebrows pulled down in the middle are "angry". A wide smile showing teeth is "grin". '+
   'Do not say who the person is and do not guess a name.';
  try{const r=await sample.json(prompt,{images:[picBlob]});
    const look=cleanLook({...cur.look,...(r&&typeof r==='object'?r:{})});cur.look=look;
    if(r&&typeof r.about==='string'&&!cur.about)cur.about=r.about.slice(0,600);
    fill();picMsg.textContent='Done! Check the look below, fix anything, then give a name and save.';dirty()}
  catch(e){picMsg.textContent=e&&e.code==='not_granted'?'Picture reading was not allowed, so set the look by hand below.':e&&e.code==='rate_limited'?'Too many tries. Please wait a minute and try again.':'Could not read the picture. Try again or set the look by hand.'}
  readBtn.disabled=false});

$('sheetBtn').addEventListener('click',()=>{const b=$('sheetBtn');b.disabled=true;b.textContent='Making the sheet…';setTimeout(()=>{try{const cv=charSheet(cleanLook(cur.look),cur.name||'My character');const a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download=slug(cur.name||'character')+'-character-sheet.png';document.body.appendChild(a);a.click();a.remove();$('saveMsg').textContent='Character sheet downloaded.'}catch(e){console.error(e);$('saveMsg').textContent='Could not make the sheet. Please try again.'}b.disabled=false;b.textContent='🖼 Download character sheet'},30)});
}