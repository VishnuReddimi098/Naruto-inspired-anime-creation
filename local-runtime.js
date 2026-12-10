/* Comedy Studio — on-device runtime.
   When the page runs outside claude.ai there is no window.claude, so this file gives the app:
   - a database kept on this device (IndexedDB), with live updates like the cloud one;
   - an AI that runs on this device in the browser (WebLLM + WebGPU). No server, no account.
   Inside claude.ai the real runtime is used and this file does nothing. */
(function(){
  if(window.claude&&window.claude.use)return;
  const LS='cstudio-ai-model';
  /* ---------------- database on this device ---------------- */
  const DBN='comedy-studio',ST='docs';let idb=null;const mem={},subs={};
  const col=n=>(mem[n]=mem[n]||{});
  function openIDB(){return new Promise(res=>{try{const r=indexedDB.open(DBN,1);r.onupgradeneeded=()=>r.result.createObjectStore(ST);r.onsuccess=()=>res(r.result);r.onerror=()=>res(null)}catch(e){res(null)}})}
  function idbAll(){return new Promise(res=>{if(!idb)return res([]);const out=[];const tx=idb.transaction(ST,'readonly'),s=tx.objectStore(ST),rq=s.openCursor();rq.onsuccess=()=>{const c=rq.result;if(c){out.push([c.key,c.value]);c.continue()}else res(out)};rq.onerror=()=>res(out)})}
  function idbPut(k,v){if(!idb)return Promise.resolve();return new Promise(res=>{const tx=idb.transaction(ST,'readwrite');v===undefined?tx.objectStore(ST).delete(k):tx.objectStore(ST).put(v,k);tx.oncomplete=res;tx.onerror=res})}
  const clone=v=>{try{return structuredClone(v)}catch(e){return JSON.parse(JSON.stringify(v))}};
  const snap=n=>({metadata:{fromCache:false,hasPendingWrites:false},docs:Object.keys(col(n)).map(id=>({id,exists:true,data:()=>clone(col(n)[id])})),size:Object.keys(col(n)).length,empty:!Object.keys(col(n)).length});
  const notify=n=>setTimeout(()=>(subs[n]||[]).forEach(cb=>{try{cb(snap(n))}catch(e){console.error(e)}}),0);
  const ready=(async()=>{idb=await openIDB();(await idbAll()).forEach(([k,v])=>{const i=String(k).indexOf('/');if(i>0)col(k.slice(0,i))[k.slice(i+1)]=v})})();
  const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
  const db={collection(n){return{
    doc(id){id=id||newId();return{id,
      async set(v,o){await ready;const cur=col(n)[id];col(n)[id]=o&&o.merge&&cur?{...cur,...clone(v)}:clone(v);await idbPut(n+'/'+id,col(n)[id]);notify(n)},
      async update(v){await ready;col(n)[id]={...(col(n)[id]||{}),...clone(v)};await idbPut(n+'/'+id,col(n)[id]);notify(n)},
      async get(){await ready;const v=col(n)[id];return v?{id,exists:true,data:()=>clone(v)}:{id,exists:false,data:()=>undefined}},
      async delete(){await ready;delete col(n)[id];await idbPut(n+'/'+id,undefined);notify(n)}}},
    async add(v){const id=newId();await this.doc(id).set(v);return{id}},
    async get(){await ready;return snap(n)},
    onSnapshot(cb,err){(subs[n]=subs[n]||[]).push(cb);ready.then(()=>cb(snap(n))).catch(e=>err&&err(e));return()=>{subs[n]=(subs[n]||[]).filter(f=>f!==cb)}}}}};
  /* backup of everything to one file, and back */
  async function exportAll(){await ready;const data={app:'comedy-studio',v:1,at:Date.now(),db:clone(mem)};const b=new Blob([JSON.stringify(data)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='comedy-studio-backup-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}
  async function importAll(file){const d=JSON.parse(await file.text());if(!d||d.app!=='comedy-studio'||!d.db)throw new Error('This is not a Comedy Studio backup.');await ready;for(const n of Object.keys(d.db))for(const id of Object.keys(d.db[n])){col(n)[id]=d.db[n][id];await idbPut(n+'/'+id,d.db[n][id])}Object.keys(d.db).forEach(notify)}

  /* ---------------- AI on this device (WebLLM) ---------------- */
  const MODELS=[['Llama-3.2-1B-Instruct-q4f16_1-MLC','Llama 3.2 · 1B — small and fast, about 0.9 GB (default)'],['Qwen2.5-1.5B-Instruct-q4f16_1-MLC','Qwen 2.5 · 1.5B — about 1 GB'],['Qwen2.5-3B-Instruct-q4f16_1-MLC','Qwen 2.5 · 3B — smarter, about 2 GB'],['Llama-3.2-3B-Instruct-q4f16_1-MLC','Llama 3.2 · 3B — about 2 GB'],['Qwen2.5-7B-Instruct-q4f16_1-MLC','Qwen 2.5 · 7B — best, about 5 GB, strong computers only']];
  const AI={engine:null,webllm:null,loading:null,model:localStorage.getItem(LS)||MODELS[0][0],busy:false};
  const hasGPU=!!navigator.gpu;
  const PK='cstudio-ai-provider',KK='cstudio-claude-key',CM='cstudio-claude-model';
  const CLAUDE_MODELS=[['claude-sonnet-5-5','Claude Sonnet 5.5 — same quality as in claude.ai (recommended)'],['claude-opus-5-5','Claude Opus 5.5 — best, costs more'],['claude-haiku-5-5','Claude Haiku 5.5 — fastest, cheapest']];
  const prov=()=>localStorage.getItem(PK)||(localStorage.getItem(KK)?'claude':'device');
  const blobB64=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=rej;r.readAsDataURL(b)});
  async function claudeJSON(prompt,opts){const key=localStorage.getItem(KK);if(!key)throw new Error('Add your Claude API key in ⚙️ App first.');const content=[];
    for(const im of (opts&&opts.images)||[]){try{const b=im instanceof Blob?im:await (await fetch(im)).blob();content.push({type:'image',source:{type:'base64',media_type:b.type||'image/png',data:await blobB64(b)}})}catch(e){}}
    content.push({type:'text',text:String(prompt||'')});
    const model=opts&&opts.modelTier==='complex'&&localStorage.getItem(CM)!=='claude-haiku-5-5'?'claude-opus-5-5':(localStorage.getItem(CM)||CLAUDE_MODELS[0][0]);
    bar('🤖 Claude is thinking…',-2);
    try{const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model,max_tokens:8000,system:'You are the AI inside a cartoon comedy video studio app. Always reply with one valid JSON object only, no extra text.',messages:[{role:'user',content}]})});
      const j=await r.json();if(!r.ok)throw new Error((j&&j.error&&j.error.message)||('Claude API error '+r.status));return parseJSON((j.content||[]).filter(c=>c.type==='text').map(c=>c.text).join(''))}
    finally{bar('',-1)}}
  async function lib(){if(!AI.webllm)AI.webllm=await import('https://esm.run/@mlc-ai/web-llm');return AI.webllm}
  async function loadModel(){if(AI.engine&&AI.engine._id===AI.model)return AI.engine;if(AI.loading)return AI.loading;
    AI.loading=(async()=>{const w=await lib();let id=AI.model;const list=(w.prebuiltAppConfig&&w.prebuiltAppConfig.model_list||[]).map(m=>m.model_id);if(list.length&&!list.includes(id)){id=list.find(x=>/Llama-3\.2-1B-Instruct-q4f16/.test(x))||list.find(x=>/Qwen2\.5-1\.5B-Instruct-q4f16/.test(x))||list.find(x=>/Instruct.*q4f16/.test(x))||list[0]}
      bar('Getting the AI ready (first time it downloads, then it stays on this device)…',0);
      if(AI.engine){try{await AI.engine.unload()}catch(e){}}
      const eng=await w.CreateMLCEngine(id,{initProgressCallback:p=>bar((p.text||'Loading AI…').slice(0,140),p.progress||0)},{context_window_size:8192});eng._id=AI.model;AI.engine=eng;bar('',-1);refreshPanel();return eng})();
    try{return await AI.loading}catch(e){bar('',-1);throw e}finally{AI.loading=null}}
  function parseJSON(t){t=String(t||'').replace(/```json|```/g,'').trim();try{return JSON.parse(t)}catch(e){}const a=t.indexOf('{'),b=t.lastIndexOf('}');if(a>=0&&b>a){try{return JSON.parse(t.slice(a,b+1))}catch(e){}}const c=t.indexOf('['),d=t.lastIndexOf(']');if(c>=0&&d>c){try{return JSON.parse(t.slice(c,d+1))}catch(e){}}throw new Error('The on-device AI did not answer in the right format. Try again, or pick a bigger model in ⚙️ App.')}
  const sample={
    async limits(){return{images:prov()==='claude',onDevice:prov()!=='claude'}},
    async json(prompt,opts){if(prov()==='claude')return claudeJSON(prompt,opts);if(!hasGPU)throw new Error('This browser has no WebGPU, so the on-device AI cannot run here.');const eng=await loadModel();AI.busy=true;bar('🤖 The AI on your device is thinking…',-2);
      try{let p=String(prompt||'');if(p.length>24000)p=p.slice(0,12000)+'\n…\n'+p.slice(-12000);
        const msgs=[{role:'system',content:'You are a helpful assistant inside a cartoon comedy video studio app. Always reply with one valid JSON object only, no extra text.'},{role:'user',content:p}];
        let r;try{r=await eng.chat.completions.create({messages:msgs,temperature:0.4,max_tokens:2500,response_format:{type:'json_object'}})}catch(e){r=await eng.chat.completions.create({messages:msgs,temperature:0.4,max_tokens:2500})}
        return parseJSON(r.choices&&r.choices[0]&&r.choices[0].message&&r.choices[0].message.content)}
      finally{AI.busy=false;bar('',-1)}},
    async text(prompt){const eng=await loadModel();const r=await eng.chat.completions.create({messages:[{role:'user',content:String(prompt||'')}],temperature:0.6,max_tokens:1500});return r.choices[0].message.content}};

  window.claude={use:async k=>{if(k==='db'){await ready;return db}if(k==='sample'){if(!hasGPU&&prov()!=='claude')throw new Error('no WebGPU');return sample}throw new Error('Not available on this device: '+k)},onDevice:true};

  /* ---------------- small UI: progress bar + ⚙️ App panel ---------------- */
  let barEl=null;function bar(text,p){if(!barEl){barEl=document.createElement('div');barEl.id='aiBar';barEl.setAttribute('role','status');barEl.setAttribute('aria-live','polite');document.body.appendChild(barEl)}
    if(p===-1&&!text){barEl.hidden=true;return}barEl.hidden=false;barEl.innerHTML='';const t=document.createElement('div');t.textContent=text;barEl.appendChild(t);if(p>=0){const g=document.createElement('div');g.className='aibarg';const f=document.createElement('i');f.style.width=Math.round(p*100)+'%';g.appendChild(f);barEl.appendChild(g)}}
  let aiMsgEl=null;const aiMsg=t=>{if(aiMsgEl)aiMsgEl.textContent=t};
  let panel=null;function refreshPanel(){if(panel&&!panel.hidden)fillPanel()}
  function fillPanel(){panel.innerHTML='';const h=document.createElement('h2');h.textContent='⚙️ App on this device';panel.appendChild(h);
    const p1=document.createElement('p');p1.textContent='Your characters, places and scenes are saved on this device. Choose which AI the AI buttons use.'+(hasGPU?'':' (This browser has no WebGPU, so only Claude can be used here.)');panel.appendChild(p1);
    {const h3=document.createElement('h3');h3.textContent='🤖 Which AI to use';panel.appendChild(h3);const rg=document.createElement('div');rg.setAttribute('role','radiogroup');rg.setAttribute('aria-label','Which AI to use');
      [['claude','☁️ Claude (same answers as in claude.ai — needs internet and your Claude API key)'],['device','📱 On this device (free and offline, but simpler answers)']].forEach(([v,t])=>{const lb=document.createElement('label');lb.className='airad';const r=document.createElement('input');r.type='radio';r.name='aiprov';r.value=v;r.checked=prov()===v;r.addEventListener('change',()=>{localStorage.setItem(PK,v);fillPanel();aiMsg('Reload the page so every AI button uses it.')});lb.append(r,document.createTextNode(' '+t));rg.appendChild(lb)});panel.appendChild(rg)}
    if(prov()==='claude'){const l=document.createElement('label');l.textContent='Your Claude API key (kept only on this device)';const k=document.createElement('input');k.type='password';k.autocomplete='off';k.placeholder='sk-ant-…';k.value=localStorage.getItem(KK)||'';k.addEventListener('change',()=>{const v=k.value.trim();v?localStorage.setItem(KK,v):localStorage.removeItem(KK)});l.appendChild(k);panel.appendChild(l);
      const hp=document.createElement('p');hp.className='aist';hp.textContent='Get a key at console.anthropic.com → API keys. You pay Anthropic for what you use. Anyone using this device and browser can use the key.';panel.appendChild(hp);
      const ml=document.createElement('label');ml.textContent='Claude model';const ms=document.createElement('select');CLAUDE_MODELS.forEach(([id,t])=>{const o=document.createElement('option');o.value=id;o.textContent=t;ms.appendChild(o)});ms.value=localStorage.getItem(CM)||CLAUDE_MODELS[0][0];ms.addEventListener('change',()=>localStorage.setItem(CM,ms.value));ml.appendChild(ms);panel.appendChild(ml);
      const st2=document.createElement('p');st2.className='aist';st2.setAttribute('aria-live','polite');const tb=document.createElement('button');tb.className='solid';tb.textContent='🧪 Test Claude';tb.addEventListener('click',async()=>{st2.textContent='Testing…';try{const r=await sample.json('Reply with JSON {"ok":true,"joke":"a one-line Telugu comedy joke in English letters"}');st2.textContent='✅ '+(r.joke||JSON.stringify(r))}catch(e){st2.textContent='Test failed: '+(e.message||e)}});panel.append(tb,st2)}
    if(hasGPU&&prov()==='device'){const l=document.createElement('label');l.textContent='AI model';const s=document.createElement('select');MODELS.forEach(([id,t])=>{const o=document.createElement('option');o.value=id;o.textContent=t;s.appendChild(o)});s.value=AI.model;s.addEventListener('change',()=>{AI.model=s.value;localStorage.setItem(LS,s.value);st.textContent='Model changed. Tap “Download / load the AI now”.'});l.appendChild(s);panel.appendChild(l);
      const st=document.createElement('p');st.className='aist';st.textContent=AI.engine?'✅ AI is loaded and ready.':'The AI downloads the first time you use an AI button, or tap below.';panel.appendChild(st);
      const b=document.createElement('button');b.className='solid';b.textContent='⬇ Download / load the AI now';b.addEventListener('click',async()=>{b.disabled=true;st.textContent='Loading…';try{await loadModel();st.textContent='✅ AI is loaded and ready.'}catch(e){st.textContent='Could not load the AI: '+(e.message||e)}b.disabled=false});panel.appendChild(b);
      const t=document.createElement('button');t.textContent='🧪 Test the AI';t.addEventListener('click',async()=>{st.textContent='Testing…';try{const r=await sample.json('Reply with JSON {"ok":true,"joke":"a one-line Telugu comedy joke in English letters"}');st.textContent='✅ '+(r.joke||JSON.stringify(r))}catch(e){st.textContent='Test failed: '+(e.message||e)}});panel.appendChild(t)}
    const bk=document.createElement('h3');bk.textContent='💾 Backup';panel.appendChild(bk);
    const ex=document.createElement('button');ex.textContent='⬇ Save a backup file';ex.addEventListener('click',exportAll);panel.appendChild(ex);
    const im=document.createElement('label');im.className='aiimp';im.textContent='⬆ Load a backup file';const fi=document.createElement('input');fi.type='file';fi.accept='application/json,.json';fi.addEventListener('change',async()=>{const f=fi.files[0];if(!f)return;try{await importAll(f);msg.textContent='✅ Backup loaded.'}catch(e){msg.textContent=e.message}});im.appendChild(fi);panel.appendChild(im);
    const msg=document.createElement('p');msg.setAttribute('aria-live','polite');panel.appendChild(msg);aiMsgEl=msg;
    const c=document.createElement('button');c.textContent='✕ Close';c.addEventListener('click',()=>{panel.hidden=true;btn.focus()});panel.appendChild(c)}
  let btn=null;
  function mountUI(){const css=document.createElement('style');css.textContent='#aiBar{position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;background:#1f1a63;border:2px solid #ffcf33;border-radius:14px;padding:10px 14px;color:#fff;font:600 14px Nunito,system-ui,sans-serif;box-shadow:0 8px 30px #0008}#aiBar .aibarg{height:8px;background:#ffffff22;border-radius:6px;margin-top:6px;overflow:hidden}#aiBar .aibarg i{display:block;height:100%;background:#ffcf33}#appBtn{position:fixed;right:12px;bottom:12px;z-index:9998;background:#1f1a63}#appPanel{position:fixed;right:12px;bottom:70px;z-index:9999;width:min(420px,calc(100vw - 24px));max-height:80vh;overflow:auto;background:#1f1a63;border:2px solid #2de2e6;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:8px;color:#fff}#appPanel h2,#appPanel h3{margin:0}#appPanel select{width:100%;min-height:44px;background:#14104a;border:2px solid #2de2e6;border-radius:10px;padding:0 8px}#appPanel .aiimp{display:flex;flex-direction:column;gap:4px}#appPanel .airad{display:flex;gap:8px;align-items:flex-start;padding:6px 0}#appPanel input[type=password]{width:100%;min-height:44px;background:#14104a;border:2px solid #2de2e6;border-radius:10px;padding:0 10px}';document.head.appendChild(css);
    btn=document.createElement('button');btn.id='appBtn';btn.type='button';btn.textContent='⚙️ App';btn.setAttribute('aria-expanded','false');btn.addEventListener('click',()=>{if(!panel){panel=document.createElement('section');panel.id='appPanel';panel.setAttribute('aria-label','App settings');document.body.appendChild(panel);panel.hidden=true}panel.hidden=!panel.hidden;btn.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)fillPanel()});document.body.appendChild(btn)}
  if(document.body)mountUI();else document.addEventListener('DOMContentLoaded',mountUI);
  /* install as an app and work offline */
  if('serviceWorker' in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
  window.studioLocal={exportAll,importAll,loadModel,AI};
})();
