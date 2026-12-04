/* ATLAS low-fidelity prototype: views, routing, interactions. Local simulation only. */
'use strict';
var S;
const KEY='atlas-wireframe-proto-v1';
const UI={modal:null,detail:null,menu:null,toasts:[],tfn:{},find:{},explore:{q:'',cat:null,status:'idle',page:1,results:[]},saved:{},cf:{},sel:[],selectMode:false,
  queue:[],gen:{},err:{},review:null,cmp:'sbs',keep:{},secPick:{},insView:'current',dirView:'current',edit:null,secProp:null,showAll:{},
  loginTab:'in',loginErr:'',verify:false,mbBadges:false,collUpload:{},pfilter:'',proto:false,authDown:false,lastRoute:''};

/* ---------- utils ---------- */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function ago(t){ const d=Date.now()-t; if(d<6e4) return 'just now'; if(d<36e5) return Math.round(d/6e4)+' min ago'; if(d<864e5) return Math.round(d/36e5)+' h ago'; const n=Math.round(d/864e5); return n+' day'+(n>1?'s':'')+' ago'; }
function load(){ try{ const t=localStorage.getItem(KEY); if(t){ const o=JSON.parse(t); if(o&&o.v===1){ Object.values(o.refs).forEach(r=>{ if(r.blob) r.blob=null; }); return o; } } }catch(e){} return null; }
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} }
function go(h){ if(location.hash===h) render(); else location.hash=h; }
function touch(p){ p.updated=Date.now(); }
const an=t=>`<span class="an">${esc(t)}</span>`;
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;

/* ---------- icons ---------- */
const IC={home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1z"/>',
explore:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
projects:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
collections:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',plus:'<path d="M12 5v14M5 12h14"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',
down:'<path d="m6 9 6 6 6-6"/>',right:'<path d="m9 6 6 6-6 6"/>',left:'<path d="m15 6-6 6 6 6"/>',check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
upload:'<path d="M12 16V4m0 0-4.5 4.5M12 4l4.5 4.5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
more:'<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
spark:'<path d="M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7z"/>',
alert:'<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',pin:'<path d="M9 3h6l-1 6 4 4H6l4-4zM12 13v8"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
link:'<path d="M14 4h6v6M20 4 10 14M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',doc:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
board:'<rect x="3" y="3" width="8" height="10" rx="1.5"/><rect x="13" y="3" width="8" height="6" rx="1.5"/><rect x="13" y="11" width="8" height="10" rx="1.5"/><rect x="3" y="15" width="8" height="6" rx="1.5"/>',
refresh:'<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',logout:'<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l-4-4 4-4M6 12h10"/>',
copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
download:'<path d="M12 4v12m0 0-4.5-4.5M12 16l4.5-4.5M4 20h16"/>',grip:'<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
layers:'<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'};
const ic=(n,s)=>`<svg width="${s||20}" height="${s||20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]||''}</svg>`;

/* ---------- image placeholders (grayscale) ---------- */
function hash(s){ let h=0; for(const ch of String(s)) h=(h*31+ch.charCodeAt(0))|0; return Math.abs(h); }
function art(kind,seed){
  const bgs=['#E2E2E2','#D8D8D8','#CDCDCD','#E8E8E8','#D2D2D2','#DCDCDC'], h=hash(seed), bg=bgs[h%bgs.length], d1='#A3A3A3', d2='#8A8A8A', l='#F0F0F0';
  const m={
    interior:`<rect y="68" width="100" height="32" fill="${d2}" opacity=".55"/><rect x="58" y="12" width="28" height="38" fill="${l}"/><rect x="8" y="48" width="54" height="20" fill="${d1}"/>`,
    ceramic:`<ellipse cx="50" cy="52" rx="24" ry="6" fill="${d2}"/><path d="M26 52h48c-2 17-13 26-24 26S28 69 26 52z" fill="${d1}"/>`,
    cup:`<ellipse cx="48" cy="76" rx="28" ry="6" fill="${d2}" opacity=".7"/><path d="M32 38h32v24a12 12 0 0 1-12 12h-8a12 12 0 0 1-12-12z" fill="${d1}"/><circle cx="68" cy="50" r="7" fill="none" stroke="${d1}" stroke-width="4"/>`,
    packaging:`<path d="M34 24h32l5 58H29z" fill="${d1}"/><rect x="33" y="44" width="34" height="14" fill="${l}"/><path d="M34 24h32l-3 6H37z" fill="${d2}"/>`,
    texture:[0,1,2,3,4,5,6,7].map(i=>`<path d="M-10 ${12+i*12} Q 25 ${4+i*12} 50 ${12+i*12} T 110 ${12+i*12}" stroke="${i%2?d1:d2}" stroke-width="3" fill="none"/>`).join(''),
    type:`<text x="50" y="64" font-size="36" text-anchor="middle" font-weight="700" fill="${d2}" font-family="Georgia,serif">Aa</text><rect x="26" y="72" width="48" height="3" fill="${d1}"/>`,
    botanical:`<path d="M50 84C28 62 32 32 58 18c12 24 4 50-8 66z" fill="${d1}"/><path d="M50 84 56 30" stroke="${d2}" stroke-width="2"/>`,
    light:`<circle cx="66" cy="34" r="12" fill="${l}"/><rect y="62" width="100" height="38" fill="${d1}" opacity=".6"/>`+[0,1,2].map(i=>`<path d="M${10+i*16} 10 L ${30+i*22} 62" stroke="${l}" stroke-width="5" opacity=".7"/>`).join('')
  };
  return `<svg class="art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="100" height="100" fill="${bg}"/>${m[kind]||m.texture}</svg>`;
}
function ph(r,opts){
  opts=opts||{}; const ar=opts.square?1:(r.ar||1);
  if(r.unavailable) return `<div class="ph gone" style="aspect-ratio:${ar}" ${opts.attrs||''}><div class="gonelbl">No longer available<br>from ${PROVIDER}</div></div>`;
  const inner=r.blob?`<img src="${r.blob}" alt="">`:art(r.kind,r.assetId||r.id);
  return `<div class="ph" style="aspect-ratio:${ar}" role="img" aria-label="${esc(r.title)}" ${opts.attrs||''}>${inner}</div>`;
}
const srcBadge=r=>r.source==='upload'?`<span class="badge">${ic('user',12)} Uploaded</span>`:`<span class="badge">${ic('image',12)} ${PROVIDER}</span>`;
const thumb=(r,act)=>`<button class="thumb" style="border:0;padding:0;background:none;cursor:pointer" ${act||`data-act="openRef" data-id="${r.id}"`} title="${esc(r.title)}">${ph(r,{square:true})}</button>`;
function swatchHTML(c,on,act){ return `<${act?'button':'span'} class="swatch ${on?'on':''} ${act?'':'static'}" ${act||''}><i style="background:${TONE[c]||'#BBB'}"></i>${esc(c)}</${act?'button':'span'}>`; }

/* ---------- routing ---------- */
function route(){
  const h=(location.hash||'#/home').slice(1); const [path,qs]=h.split('?'); const a=path.split('/').filter(Boolean); const q=new URLSearchParams(qs||''); const n=a[0]||'home';
  if(n==='p') return {name:'project',pid:a[1],tab:a[2]||'overview',mode:a[3]||'find',q,key:a.slice(0,4).join('/')};
  if(n==='collections'&&a[1]) return {name:'collection',cid:a[1],q,key:'c/'+a[1]};
  return {name:n,q,key:n+'?'+(qs||'')};
}

/* ---------- render ---------- */
function render(){
  const r=route(); const fr=$('#frame');
  const content=$('#content'); const sameRoute=UI.lastRoute===r.key;
  const keep={sc:content&&sameRoute?content.scrollTop:0, pb:$('.panel .pbd')?.scrollTop||0, ae:document.activeElement&&document.activeElement.id?{id:document.activeElement.id,s:document.activeElement.selectionStart,e:document.activeElement.selectionEnd}:null};
  let html;
  if(!S.signedIn||r.name==='login') html=viewLogin();
  else html=shell(viewFor(r),r);
  fr.innerHTML=`<div class="app ${S.demo.annot?'annot':''}">${html}${S.signedIn&&r.name!=='login'?overlays():''}<div class="toasts" role="status" aria-live="polite">${toastsHTML()}</div></div>`;
  const c2=$('#content'); if(c2) c2.scrollTop=keep.sc;
  const pb=$('.panel .pbd'); if(pb) pb.scrollTop=keep.pb;
  if(keep.ae){ const el=document.getElementById(keep.ae.id); if(el){ el.focus({preventScroll:true}); try{ if(keep.ae.s!=null) el.setSelectionRange(keep.ae.s,keep.ae.e);}catch(e){} } }
  const af=$('.scrim [autofocus], .panel [autofocus]'); if(af&&!(document.activeElement&&document.activeElement.closest('.scrim,.panel'))) af.focus();
  UI.lastRoute=r.key; renderProto();
}
function toastsHTML(){ return UI.toasts.map(t=>`<div class="toast"><span>${esc(t.text)}</span>${t.actions.map((a,i)=>`<button class="btn sm" data-act="toastAct" data-id="${t.id}" data-i="${i}">${esc(a.label)}</button>`).join('')}</div>`).join(''); }
function toast(text,actions){ const id=uid('t'); UI.toasts.push({id,text,actions:actions||[]}); if(UI.toasts.length>2) UI.toasts.shift(); const box=$('.toasts'); if(box) box.innerHTML=toastsHTML(); setTimeout(()=>{ UI.toasts=UI.toasts.filter(t=>t.id!==id); const b=$('.toasts'); if(b) b.innerHTML=toastsHTML(); },7000); }

function viewFor(r){
  switch(r.name){
    case 'home': return viewHome();
    case 'projects': return viewProjects();
    case 'project': return viewProject(r);
    case 'explore': return viewExplore(r);
    case 'collections': return viewCollections();
    case 'collection': return viewCollection(r);
    case 'search': return viewSearch(r);
    case 'settings': return viewSettings();
    default: return `<div class="empty"><h3>Page not found</h3><p>This page doesn't exist in the prototype.</p><a class="btn primary" href="#/home">Go home</a></div>`;
  }
}

/* ---------- shell ---------- */
function shell(content,r){
  const act=n=>(r.name===n||(n==='projects'&&r.name==='project')||(n==='collections'&&r.name==='collection'))?'active':'';
  const nav=[['home','Home','home'],['explore','Explore','explore'],['projects','Projects','projects'],['collections','Collections','collections']];
  const uploading=UI.queue.some(q=>['checking','uploading','processing'].includes(q.status));
  return `<div class="shell">
  <aside class="rail" aria-label="Primary">
    <a class="brand" href="#/home"><span class="mark">AT</span><span class="wordmark">ATLAS</span></a>
    ${nav.map(([k,l,i])=>`<a class="navitem ${act(k)}" href="#/${k}" title="${l}">${ic(i)}<span class="lbl">${l}</span></a>`).join('')}
    <div class="spacer"></div>
    <div class="railnote">Low-fidelity wireframe prototype. Grayscale, sample data, simulated AI and image search.</div>
  </aside>
  <div class="main">
    <header class="topbar">
      <a class="brand mbrand" href="#/home" style="padding:0" aria-label="ATLAS home"><span class="mark">AT</span></a>
      <form class="gsearch" data-form="gsearch" role="search">${ic('search',18)}<input id="gsearch" name="q" placeholder="Search your projects, collections and references" value="${esc(r.name==='search'?r.q.get('q')||'':'')}" aria-label="Search your workspace"><span class="hint hide-m">Enter ↵</span></form>${an('C34 · UXD7')}
      <div class="grow"></div>
      ${uploading?`<button class="uploadind" data-act="gotoQueue">${ic('upload',14)} Uploading…</button>`:''}
      <div style="position:relative"><button class="avatar" data-act="menu" data-menu="account" aria-label="Account menu" aria-haspopup="menu">${esc(S.user.name.split(' ').map(x=>x[0]).join(''))}</button>${UI.menu==='account'?accountMenu():''}</div>
    </header>
    <main class="content" id="content">${content}</main>
    <nav class="bottomnav" aria-label="Primary">${nav.map(([k,l,i])=>`<a class="${act(k)}" href="#/${k}">${ic(i,22)}<span>${l}</span></a>`).join('')}</nav>
  </div></div>`;
}
function accountMenu(){ return `<div class="menu" role="menu" style="right:0;top:44px"><div style="padding:8px 12px 10px"><b>${esc(S.user.name)}</b><div class="muted small">${esc(S.user.email)}</div></div><div class="sep"></div>
  <a class="mi" href="#/settings" role="menuitem">${ic('user',18)} Profile and settings</a><button class="mi" data-act="signOut" role="menuitem">${ic('logout',18)} Sign out</button></div>`; }

/* ---------- guide (C4) ---------- */
const GUIDE=[null,['Step 1 of 4 · Write your brief','Describe what you are creating in a sentence. You can add details later.'],['Step 2 of 4 · Find or upload a few images','Aim for about '+THRESHOLD+' references. Save what feels right; you can remove things later.'],['Step 3 of 4 · Arrange them','Drag images into sections, or let Group for me suggest sections you can accept or change.'],['Step 4 of 4 · See what they share','Generate insights: plain-language patterns with the evidence behind them.']];
function coach(step,pid){
  if(S.guide!==step) return '';
  const nxt={1:pid?`#/p/${pid}/inspiration/find`:null,2:pid?`#/p/${pid}/moodboard`:null,3:pid?`#/p/${pid}/insights`:null,4:null}[step];
  return `<div class="coach" role="region" aria-label="Guided start">${ic('spark',22)}<div class="grow"><b>${GUIDE[step][0]}</b><div class="muted small">${GUIDE[step][1]}</div></div>
   ${nxt?`<button class="btn sm" data-act="guideNext" data-step="${step+1}" data-href="${nxt}">Next</button>`:step===4?`<button class="btn sm" data-act="guideEnd">Finish</button>`:''}<button class="btn sm text" data-act="guideEnd">Skip guide</button>${an('C4')}</div>`;
}

/* ---------- HOME (6.2) ---------- */
function viewHome(){
  const first=S.projects.length===0; const recent=S.projects.slice().sort((a,b)=>b.updated-a.updated);
  const examples=['A premium Japanese-inspired coffee brand','A calm website for a yoga studio','Packaging for a small-batch olive oil','A spring campaign for a stationery shop'];
  const rp=recent[0];
  return `<div class="content-inner stack-32">
  ${S.guide===1&&first?coach(1):''}
  <section class="hero">
    <p class="muted" style="font-weight:650;margin-bottom:10px">${first?'Welcome to ATLAS':'Good to see you, '+esc(S.user.name.split(' ')[0])}</p>
    <h1>${first?'What are you creating? Start with one sentence.':'What are you creating next?'}</h1>
    <p class="muted" style="margin-top:10px;max-width:640px">ATLAS turns a brief into a visual direction: find or upload references, arrange them, and see what they have in common.</p>
    <form class="bigin" data-form="home"><input id="homeBrief" name="brief" placeholder="e.g. A premium Japanese-inspired coffee brand" aria-label="Describe what you are creating"><button class="btn primary lg" type="submit">${ic('plus',18)} Start project</button></form>
    <div class="row wrap" style="margin-top:14px;gap:8px"><span class="muted small">Try:</span>${examples.map(e=>`<button class="chip outline" data-act="example" data-text="${esc(e)}">${esc(e)}</button>`).join('')}</div>
    <div class="row wrap" style="margin-top:18px">${!S.guide?`<button class="btn text" data-act="guideStart">${ic('spark',18)} Take the guided start</button>`:''}${first?`<a class="btn text" href="#/explore">${ic('explore',18)} Or explore first</a>`:''}${an('New Project entry 1 · UXD11 · F1/F2')}</div>
  </section>
  ${!S.prefs.howDismissed?`<section><div class="row between" style="margin-bottom:12px"><div class="section-title" style="margin:0">How it works</div><button class="btn sm text" data-act="dismissHow">Hide</button></div>
   <div class="steps3">${[['Write a brief','One sentence is enough to begin.'],['Collect references','Search licensed images or upload your own. Sources always stay visible.'],['Get a direction','ATLAS points out recurring ideas and drafts a creative direction you can edit.']].map((s,i)=>`<div class="card"><span class="num">${i+1}</span><div><b>${s[0]}</b><p class="muted small" style="margin-top:4px">${s[1]}</p></div></div>`).join('')}</div></section>`:''}
  ${!first?`<section><div class="row between" style="margin-bottom:12px"><div class="section-title" style="margin:0">Continue</div><a class="btn sm text" href="#/projects">All projects ${ic('right',16)}</a></div><div class="pgrid">${recent.slice(0,3).map(projectCard).join('')}</div></section>
   <section><div class="section-title">Suggested explorations ${rp?`<span class="muted" style="text-transform:none;letter-spacing:0;font-weight:500">for ${esc(rp.title)}</span>`:''}</div><div class="chips">${(rp?rp.sugg:[]).map(s=>`<a class="chip" href="#/explore?q=${encodeURIComponent(s)}">${ic('search',14)} ${esc(s)}</a>`).join('')}</div></section>`:''}
  </div>`;
}

/* ---------- PROJECTS (6.4) ---------- */
function steps(p){ return [!!p.brief.description.trim(),p.refs.length>0,usable(p)>=THRESHOLD,onBoard(p).size>0,!!p.ins.cur,!!p.dir.cur]; }
function projectCard(p){
  const ids=pIds(p).slice(0,3).map(R); const st=steps(p); const done=st.filter(Boolean).length;
  return `<div class="pcard"><a href="#/p/${p.id}/overview" style="text-decoration:none;color:inherit;display:flex;flex-direction:column">
   <div class="mosaic">${ids.length?ids.map(r=>`<div>${ph(r,{attrs:'style="height:100%;aspect-ratio:auto"'})}</div>`).join(''):'<div class="none">No references yet</div>'}</div>
   <div class="pb"><div class="t">${esc(p.title)}</div><div class="ex">${esc(p.brief.description)}</div>
   <div class="meter" aria-label="${done} of 6 steps done">${st.map(s=>`<i class="${s?'on':''}"></i>`).join('')}</div>
   <div class="muted small">${plural(p.refs.length,'reference')} · updated ${ago(p.updated)}</div></div></a>
   <button class="iconbtn sm kebab" data-act="menu" data-menu="pcard:${p.id}" aria-label="Project actions">${ic('more',18)}</button>
   ${UI.menu==='pcard:'+p.id?`<div class="menu" style="right:8px;top:44px"><button class="mi" data-act="renameProject" data-id="${p.id}">${ic('edit',18)} Rename</button><button class="mi" data-act="deleteProject" data-id="${p.id}">${ic('trash',18)} Delete</button></div>`:''}</div>`;
}
function viewProjects(){
  const f=UI.pfilter.toLowerCase(); const list=S.projects.slice().sort((a,b)=>b.updated-a.updated).filter(p=>!f||p.title.toLowerCase().includes(f)||p.brief.description.toLowerCase().includes(f));
  return `<div class="content-inner"><div class="pagehead"><div><h1>Projects</h1><p class="sub">${plural(S.projects.length,'project')}</p></div>
   <div class="row">${S.projects.length?`<input class="input hide-m" id="pfilter" data-bind="pfilter" style="width:220px" placeholder="Filter projects" value="${esc(UI.pfilter)}" aria-label="Filter projects">`:''}<button class="btn primary" data-act="newProject">${ic('plus',18)} New project</button>${an('Entry 3 · UXD11')}</div></div>
   ${!S.projects.length?`<div class="empty"><div class="ill">${ic('projects',30)}</div><h3>No projects yet</h3><p>A project holds one brief and everything you collect for it.</p><div class="row"><button class="btn primary" data-act="newProject">${ic('plus',18)} New project</button><a class="btn" href="#/home">Start from Home</a></div></div>`
   :!list.length?`<div class="empty"><h3>No projects match "${esc(UI.pfilter)}"</h3><p>Try another word.</p><button class="btn" data-act="clearPFilter">Clear filter</button></div>`
   :`<div class="pgrid">${list.map(projectCard).join('')}</div>`}</div>`;
}

/* ---------- PROJECT WORKSPACE ---------- */
function viewProject(r){
  const p=P(r.pid);
  if(!p) return `<div class="content-inner"><div class="empty"><div class="ill">${ic('alert',30)}</div><h3>This project isn't available</h3><p>It may have been deleted.</p><a class="btn primary" href="#/projects">Go to Projects</a></div></div>`;
  const body={overview:viewOverview,inspiration:viewInspiration,moodboard:viewMoodboard,insights:viewInsights,direction:viewDirection}[r.tab]||viewOverview;
  return `<div class="content-inner">${projectHeader(p,r.tab)}${body(p,r)}</div>`;
}
function projectHeader(p,tab){
  const insStale=p.ins.cur&&reasons(p,p.ins.cur.snap).length, dirStale=p.dir.cur&&reasons(p,p.dir.cur.snap).length;
  const ind=(draft,stale)=>draft?`<span class="tag dark">Draft</span>`:stale?`<span class="dot hollow" title="Out of date"></span>`:'';
  const tabs=[['overview','Overview',''],['inspiration','Inspiration',`<span class="tag">${p.refs.length}</span>`],['moodboard','Moodboard',''],['insights','AI Insights',ind(p.ins.draft,insStale)],['direction','Creative Direction',ind(p.dir.draft,dirStale)]];
  const recent=S.projects.slice().sort((a,b)=>b.updated-a.updated).slice(0,5);
  return `<div class="phead"><div class="crumbs"><a href="#/projects">Projects</a>${ic('right',14)}<span>${esc(p.title)}</span></div>
   <div class="switcher"><button data-act="menu" data-menu="switcher" aria-haspopup="menu" aria-expanded="${UI.menu==='switcher'}">${esc(p.title)} ${ic('down',20)}</button>${an('C36 project switcher')}
   ${UI.menu==='switcher'?`<div class="menu" role="menu" style="left:0;top:44px;min-width:280px"><div class="mh">Recent projects</div>${recent.map(x=>`<a class="mi" role="menuitem" href="#/p/${x.id}/overview">${x.id===p.id?ic('check',18):'<span style="width:18px;display:inline-block"></span>'} ${esc(x.title)}</a>`).join('')}<div class="sep"></div><a class="mi" href="#/projects">${ic('projects',18)} All projects</a><button class="mi" data-act="newProject">${ic('plus',18)} New project</button></div>`:''}</div>
   <nav class="tabs" aria-label="Project sections">${tabs.map(([k,l,x])=>`<a class="${tab===k?'on':''}" href="#/p/${p.id}/${k}" ${tab===k?'aria-current="page"':''}>${l} ${x}</a>`).join('')}</nav></div>`;
}

/* ----- Overview (6.5) ----- */
function nextStep(p){
  const di=p.dir, ins=p.ins;
  if(di.cur){ if(di.draft) return ['Review the direction draft','A new draft is waiting. Compare it with your current version.','direction']; if(reasons(p,di.cur.snap).length) return ['Update the direction','Your brief or references changed since it was made.','direction']; return ['Refine or export your direction','Everything is up to date.','direction']; }
  if(ins.cur){ if(ins.draft) return ['Review the insights draft','A new draft is waiting.','insights']; if(reasons(p,ins.cur.snap).length) return ['Update insights','Your brief or references changed since they were made.','insights']; return ['Create a creative direction','Turn your insights into an editable direction.','direction']; }
  if(usable(p)<THRESHOLD) return [p.refs.length?'Add more references':'Find or upload images',`AI insights need about ${THRESHOLD} usable references. You have ${usable(p)}.`,'inspiration'];
  if(onBoard(p).size===0) return ['Organise your moodboard','Arrange references into sections. You can skip this.','moodboard'];
  return ['Generate insights','See what your references have in common.','insights'];
}
function alerts(p){
  const out=[]; const ri=p.ins.cur?reasons(p,p.ins.cur.snap):[], rd=p.dir.cur?reasons(p,p.dir.cur.snap):[];
  if(ri.length) out.push(`<div class="banner">${ic('info')}<div class="grow"><div class="bt">AI insights are out of date</div><ul>${ri.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div class="actions"><a class="btn sm" href="#/p/${p.id}/insights">Review</a></div></div>`);
  if(rd.length) out.push(`<div class="banner">${ic('info')}<div class="grow"><div class="bt">Creative direction is out of date</div><div class="muted small">Update insights first, then the direction.</div></div><div class="actions"><a class="btn sm" href="#/p/${p.id}/direction">Review</a></div></div>`);
  if(p.ins.draft) out.push(`<div class="banner strong">${ic('layers')}<div class="grow"><div class="bt">Insights draft ready to review</div></div><div class="actions"><a class="btn sm" style="background:#fff" href="#/p/${p.id}/insights">Review draft</a></div></div>`);
  if(p.dir.draft) out.push(`<div class="banner strong">${ic('layers')}<div class="grow"><div class="bt">Direction draft ready to review</div></div><div class="actions"><a class="btn sm" style="background:#fff" href="#/p/${p.id}/direction">Review draft</a></div></div>`);
  const gone=p.refs.filter(x=>R(x.id).unavailable).length;
  if(gone) out.push(`<div class="banner outline">${ic('image')}<div class="grow"><div class="bt">${plural(gone,'image')} no longer available from ${PROVIDER}</div><div class="muted small">Details and notes are kept.</div></div><div class="actions"><a class="btn sm ghost" href="#/p/${p.id}/inspiration/saved">Review</a></div></div>`);
  return out.join('');
}
function viewOverview(p){
  const ns=nextStep(p), st=steps(p), nextIdx=st.indexOf(false);
  const labels=[['Write your brief','A sentence is enough'],['Find or upload images','Licensed search or your own files'],[`Collect about ${THRESHOLD} usable references`,`${usable(p)} usable so far`],['Organise the moodboard','Optional'],['Generate AI insights','Patterns with evidence'],['Create the direction','Editable, with credits']];
  const b=p.brief; const srcU=p.refs.filter(x=>R(x.id).source==='upload').length;
  return `${coach(1,p.id)}<div class="stack-16" style="margin-bottom:24px">${alerts(p)}</div>
  <div class="ovgrid"><div class="stack-24">
   <section class="card"><div class="row between"><h3>Creative brief ${an('C6 · F2')}</h3><span class="savestate" id="bsave">${ic('check',14)} Saved</span></div>
    <label class="lbl" for="b-description" style="margin-top:14px">What are you creating?</label>
    <textarea class="textarea" id="b-description" data-bind="brief:${p.id}:description" rows="3">${esc(b.description)}</textarea>
    <details class="more" ${b.audience||b.mood?'':''}><summary>${ic('down',16)} More details (optional)</summary>
     <div class="fgrid">${[['audience','Audience','Who is it for?'],['mood','Mood words','Three words for how it should feel'],['avoid','Things to avoid','What it must not look like'],['industry','Industry','e.g. Food and beverage']].map(([k,l,h])=>`<div><label class="lbl" for="b-${k}">${l}</label><input class="input" id="b-${k}" data-bind="brief:${p.id}:${k}" value="${esc(b[k])}" placeholder="${esc(h)}"></div>`).join('')}</div></details>
    <div class="divider" style="margin:18px 0"></div>
    <div class="row between wrap"><div><b>Search directions</b><div class="muted small">Starting points for finding images, based on your brief.</div></div><button class="btn sm" data-act="suggest" data-id="${p.id}" ${UI.gen['sg'+p.id]?'disabled':''}>${ic('spark',16)} ${UI.gen['sg'+p.id]?'Suggesting…':'Suggest search directions'}</button></div>
    ${UI.err['sg'+p.id]?`<div class="banner" style="margin-top:12px">${ic('alert')}<div class="grow">Couldn't suggest searches right now. You can still search by typing.</div><div class="actions"><button class="btn sm" data-act="suggest" data-id="${p.id}">Retry</button></div></div>`:''}
    <div class="chips" style="margin-top:12px">${p.sugg.map(s=>`<a class="chip" href="#/p/${p.id}/inspiration/find?q=${encodeURIComponent(s)}">${ic('search',14)} ${esc(s)}</a>`).join('')}</div>
   </section>
   <section class="card"><h3 style="margin-bottom:12px">At a glance</h3><div class="stats">
    <div class="stat"><b>${p.refs.length}</b><span class="muted small">references (${srcU} uploaded, ${p.refs.length-srcU} from ${PROVIDER})</span></div>
    <div class="stat"><b>${p.board.sections.length}</b><span class="muted small">moodboard sections</span></div>
    <div class="stat"><b>${p.ins.cur?p.ins.cur.items.filter(i=>!i.dismissed).length:'–'}</b><span class="muted small">insights</span></div>
    <div class="stat"><b>${p.dir.cur?'Yes':'Not yet'}</b><span class="muted small">creative direction</span></div></div></section>
  </div><div class="stack-24">
   <section class="card" style="border-color:var(--g900)"><div class="section-title">Next step ${an('F10')}</div><h2>${esc(ns[0])}</h2><p class="muted" style="margin:6px 0 16px">${esc(ns[1])}</p><a class="btn primary block" href="#/p/${p.id}/${ns[2]}">${esc(ns[0])} ${ic('right',18)}</a></section>
   <section class="card"><div class="row between"><h3>Your journey</h3><button class="btn sm text" data-act="togglePref" data-k="stepper">${S.prefs.stepper?'Collapse':'Expand'}</button></div>
    ${S.prefs.stepper?`<ol class="stepper" style="margin-top:12px">${labels.map((l,i)=>`<li class="${i===nextIdx?'next':''}"><span class="num ${st[i]?'done':i===nextIdx?'':'hollow'}">${st[i]?ic('check',14):i+1}</span><div><b>${l[0]}</b><div class="sd">${l[1]}</div></div></li>`).join('')}</ol>`:`<p class="muted small" style="margin-top:8px">${st.filter(Boolean).length} of 6 steps done.</p>`}</section>
  </div></div>`;
}

/* ----- Inspiration (6.6) ----- */
function viewInspiration(p,r){
  const mode=['find','upload','saved'].includes(r.mode)?r.mode:'find';
  const seg=`<div class="seg" role="tablist" aria-label="Inspiration mode">${[['find','Find'],['upload','Upload'],['saved',`Saved (${p.refs.length})`]].map(([k,l])=>`<button role="tab" aria-selected="${mode===k}" class="${mode===k?'on':''}" data-act="nav" data-href="#/p/${p.id}/inspiration/${k}">${l}</button>`).join('')}</div>`;
  return `${coach(2,p.id)}<div class="row between wrap" style="margin-bottom:20px">${seg}<span class="muted small">Destination: <b style="color:var(--g900)">${esc(p.title)}</b> (this project) ${an('UXD5 · UXD10')}</span></div>
   ${mode==='find'?viewFind(p,r):mode==='upload'?viewUpload('p:'+p.id):viewSaved(p)}`;
}
function tokens(q){ return q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^a-z0-9]+/).filter(t=>t.length>2).map(t=>t.replace(/s$/,'')); }
function searchCatalogue(q,tags,orient){
  let list=CATALOGUE.map(c=>{ const hay=(c.title+' '+c.tags.join(' ')).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''); let s=0;
    if(tags) s=c.tags.some(t=>tags.includes(t))?1:0; else tokens(q).forEach(t=>{ if(hay.includes(t)) s+=1; }); return [c,s]; }).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  if(orient==='land') list=list.filter(c=>c.ar>1.05); if(orient==='port') list=list.filter(c=>c.ar<0.95); if(orient==='sq') list=list.filter(c=>c.ar>=0.95&&c.ar<=1.05);
  return list.map(c=>c.id);
}
function runSearch(st,q,tags){
  st.q=q; st.status='loading'; st.page=1; render();
  setTimeout(()=>{ const pv=S.demo.provider;
    if(pv==='rate') st.status='rate'; else if(pv==='down') st.status='down'; else if(pv==='error') st.status='error';
    else { st.results=searchCatalogue(q,tags,st.orient); st.status=st.results.length?'ok':'none'; }
    render(); },650);
}
function savedAssetIn(assetId,dest){ const r=Object.values(S.refs).find(x=>x.assetId===assetId); if(!r) return false; if(!dest) return usedIn(r.id).length>0; return linkState(r.id,dest); }
function resultTile(c,ctx,pid){
  const r=Object.values(S.refs).find(x=>x.assetId===c.id); const fake=Object.assign({id:c.id,source:'provider'},c);
  const savedHere=pid?(r&&linkState(r.id,'p:'+pid)):(r&&usedIn(r.id).length);
  const saveCtl=pid?`<span class="split"><button class="btn sm primary" data-act="saveAsset" data-id="${c.id}" data-dest="p:${pid}" aria-label="Save to ${esc(P(pid).title)}">${savedHere?ic('check',16)+' Saved':'Save'}</button><button class="btn sm primary" data-act="picker" data-ctx="collections" data-asset="${c.id}" aria-label="Save to a collection">${ic('down',16)}</button></span>`
    :`<button class="btn sm primary" data-act="picker" data-ctx="explore" data-asset="${c.id}" aria-label="Save to a project or collection">${savedHere?ic('check',16)+' Saved':'Save'}</button>`;
  return `<div class="tile">${ph(fake,{attrs:`data-act="openAsset" data-id="${c.id}" data-pid="${pid||''}" tabindex="0"`})}<div class="ov"></div>
   <div class="topl">${srcBadge(fake)}</div>${savedHere?`<div class="always"><span class="savedmark">${ic('check',12)} Saved</span></div>`:''}
   <div class="botr">${saveCtl}</div><div class="meta"><div class="t">${esc(c.title)}</div><div class="muted">by ${esc(c.creator)}</div></div></div>`;
}
function resultsArea(st,ctx,pid){
  if(st.status==='loading') return `<div class="masonry" aria-busy="true">${[1.2,0.8,1,1.3,0.9,1.1,0.7,1,1.2,0.8].map(a=>`<div class="tile"><div class="skel" style="aspect-ratio:${a}"></div><div class="skel" style="height:12px;width:70%;margin-top:8px"></div></div>`).join('')}</div>`;
  const banner=(title,sub,btns)=>`<div class="banner" style="margin-bottom:16px">${ic('alert')}<div class="grow"><div class="bt">${title}</div><div class="muted small">${sub}</div></div><div class="actions">${btns}</div></div>`;
  const upl=pid?`<a class="btn sm" href="#/p/${pid}/inspiration/upload">${ic('upload',16)} Upload your own</a>`:`<button class="btn sm" data-act="picker" data-ctx="upload">${ic('upload',16)} Upload instead</button>`;
  const retry=`<button class="btn sm primary" data-act="retrySearch" data-ctx="${ctx}" data-pid="${pid||''}">${ic('refresh',16)} Retry</button>`;
  if(st.status==='rate') return banner('Search is busy. Try again in a moment.','Your query is kept. Nothing else is affected.',retry);
  if(st.status==='down') return banner('Image search is temporarily unavailable.','Your project, saved references and AI insights are unaffected. You can still upload your own images.',retry+upl)+`${an('EC5 · not stale')}`;
  if(st.status==='error') return banner('Something went wrong with that search.','Your query is kept.',retry);
  if(st.status==='none') return `<div class="empty"><div class="ill">${ic('search',30)}</div><h3>No images found for "${esc(st.q)}"</h3><p>Try broader or different words, pick a suggestion, or upload your own images.</p><div class="row">${upl}</div></div>`;
  if(st.status!=='ok') return '';
  const shown=st.results.slice(0,st.page*12), more=st.results.length>shown.length;
  return `<div class="masonry">${shown.map(id=>resultTile(CAT[id],ctx,pid)).join('')}</div>
   <div style="text-align:center;margin-top:16px">${more?`<button class="btn" data-act="morePage" data-ctx="${ctx}" data-pid="${pid||''}">Show more results</button>`:`<span class="muted small">That's all we found for this search.</span>`}</div>`;
}
function viewFind(p,r){
  const st=UI.find[p.id]=UI.find[p.id]||{q:'',status:'idle',page:1,results:[],orient:'any'};
  const qp=r.q.get('q'); if(qp!=null&&qp!==st.hq){ st.hq=qp; setTimeout(()=>runSearch(st,qp),0); }
  const tk=tokens(st.q||''); const already=st.q?p.refs.map(x=>({x,r:R(x.id)})).filter(({x,r})=>tk.some(t=>[r.title,x.note,r.credit,r.filename,r.creator].join(' ').toLowerCase().includes(t))):[];
  return `<form class="toolbar" data-form="find" data-pid="${p.id}"><div class="searchbar">${ic('search')}<input id="findq" name="q" value="${esc(st.q)}" placeholder="Search licensed images for ${esc(p.title)}" aria-label="Search images"><button class="btn primary" type="submit">Search</button></div>
   <div class="seg" aria-label="Orientation filter (provider-supported)">${[['any','Any'],['land','Landscape'],['port','Portrait'],['sq','Square']].map(([k,l])=>`<button type="button" class="${st.orient===k?'on':''}" data-act="orient" data-o="${k}" data-pid="${p.id}">${l}</button>`).join('')}</div></form>
   <div class="ctxline"><span class="tag outline">${ic('image',12)} Images from ${PROVIDER}</span><span>Suggestions come from this project's brief.</span>${an('F3 · UXD5 · filters shown only if the provider supports them')}</div>
   <div class="chips" style="margin-bottom:20px">${p.sugg.map(s=>`<button class="chip ${st.q===s?'on':''}" data-act="findq" data-q="${esc(s)}" data-pid="${p.id}">${esc(s)}</button>`).join('')}</div>
   ${already.length?`<div class="already"><div class="row between" style="margin-bottom:10px"><b>Already saved in this project (${already.length})</b>${an('C37 · UXD5')}<a class="btn sm text" href="#/p/${p.id}/inspiration/saved">View saved</a></div><div class="thumbs">${already.slice(0,6).map(({r})=>thumb(r,`data-act="openRef" data-id="${r.id}" data-pid="${p.id}"`)).join('')}</div></div>`:''}
   ${st.status==='idle'?`<div class="empty"><div class="ill">${ic('explore',30)}</div><h3>Find images for ${esc(p.title)}</h3><p>Start with a suggestion above or type what you are looking for. Results come from the licensed image library; you can also use your own images.</p><div class="row"><button class="btn primary" data-act="findq" data-q="${esc(p.sugg[0]||'interior')}" data-pid="${p.id}">Try "${esc(p.sugg[0]||'interior')}"</button><a class="btn" href="#/p/${p.id}/inspiration/upload">${ic('upload',16)} Upload instead</a></div></div>`:resultsArea(st,'find',p.id)}`;
}

/* ----- Upload (F4) ----- */
function destName(d){ const [k,id]=d.split(':'); return k==='p'?(P(id)||{}).title:(C(id)||{}).name; }
function destKind(d){ return d[0]==='p'?'project':'collection'; }
function destHref(d){ const [k,id]=d.split(':'); return k==='p'?`#/p/${id}/inspiration/saved`:`#/collections/${id}`; }
function viewUpload(dest){
  const q=UI.queue.filter(x=>x.dest===dest);
  const lbl={checking:'Checking…',uploading:'Uploading…',processing:'Processing…',added:'Added',dup:'Duplicate',format:'Unsupported format',large:'Too large',failed:'Upload failed'};
  return `<div class="dropzone" data-dropzone="${dest}"><div class="ill" style="width:64px;height:64px;margin:0 auto 14px;border-radius:50%;background:var(--g200);display:grid;place-items:center">${ic('upload',28)}</div>
   <h3>Adding to ${esc(destName(dest))}</h3><p class="muted" style="margin:6px auto 18px;max-width:480px">Drag images here or choose files. JPG, PNG or WebP, up to ${LIMIT_MB} MB each (placeholder limits, A14). Uploads stay private to you.</p>
   <div class="row" style="justify-content:center;flex-wrap:wrap"><label class="btn primary" for="fileIn" tabindex="0">${ic('image',18)} Choose files</label><input type="file" id="fileIn" data-upload="${dest}" multiple accept="image/*,.pdf,.tiff" hidden><button class="btn" data-act="sampleUpload" data-dest="${dest}">Use sample files (demo)</button></div>${an('C13 · F4 · EC7–EC10')}</div>
   ${q.length?`<div class="row between" style="margin:24px 0 10px"><h3>Upload queue</h3><div class="row"><button class="btn sm" data-act="retryAll" data-dest="${dest}" ${q.some(x=>x.status==='failed')?'':'disabled'}>Retry all failed</button><button class="btn sm text" data-act="clearQueue" data-dest="${dest}">Clear finished</button></div></div>
   <div class="queue">${q.map(x=>`<div class="qrow"><div class="qi">${x.refId&&R(x.refId)?ph(R(x.refId),{square:true,attrs:'style="height:100%"'}):''}</div><div class="grow"><div class="row between"><b style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.name)}</b><span class="tag ${x.status==='added'?'dark':['format','large','failed'].includes(x.status)?'outline':''}">${lbl[x.status]}</span></div>
     <div class="muted small">${x.size.toFixed(1)} MB${x.msg?' · '+esc(x.msg):''}</div>${['uploading','processing','checking'].includes(x.status)?`<div class="qbar"><i style="width:${x.status==='checking'?15:x.status==='uploading'?55:90}%"></i></div>`:''}</div>
     ${x.status==='failed'?`<button class="btn sm" data-act="retryUpload" data-id="${x.id}">Retry</button>`:''}${['format','large'].includes(x.status)?`<button class="btn sm text" data-act="removeQ" data-id="${x.id}">Remove</button>`:''}</div>`).join('')}</div>`:''}`;
}
function guessKind(n){ n=n.toLowerCase(); return /cup|mug/.test(n)?'cup':/pack|box|bag|label/.test(n)?'packaging':/logo|type|font|sign/.test(n)?'type':/leaf|plant|flower/.test(n)?'botanical':/room|interior|store|cafe|window/.test(n)?'interior':/bowl|ceramic/.test(n)?'ceramic':/light|sun/.test(n)?'light':'texture'; }
function startUpload(dest,files){
  if(!S.rightsOK){ UI.modal={t:'rights',dest,files}; render(); return; }
  const batch=uid('b');
  files.forEach(f=>UI.queue.unshift({id:uid('q'),batch,dest,name:f.name,size:f.size,type:f.type||'',status:'checking',sim:f.sim||'ok',blob:f.blob||null,ar:f.ar||[0.8,1,1.33][hash(f.name)%3]}));
  render();
  const items=UI.queue.filter(x=>x.batch===batch).reverse();
  items.forEach((x,i)=>setTimeout(()=>processQ(x),350+i*420));
  setTimeout(()=>batchDone(batch,dest),350+items.length*420+1300);
}
function processQ(x){
  const ext=(x.name.split('.').pop()||'').toLowerCase();
  if(!['jpg','jpeg','png','webp','gif'].includes(ext)&&!x.type.startsWith('image/')){ x.status='format'; x.msg=`isn't a supported image type. Supported: JPG, PNG, WebP.`; return render(); }
  if(x.size>LIMIT_MB){ x.status='large'; x.msg=`is larger than ${LIMIT_MB} MB. Resize and try again.`; return render(); }
  const ex=Object.values(S.refs).find(r=>r.source==='upload'&&r.filename===x.name);
  if(ex){ const res=link(ex.id,x.dest); x.status='dup'; x.refId=ex.id; x.linked=res==='added'; x.msg=res==='exists'?`Already in this ${destKind(x.dest)}. Nothing added.`:'Already in your library. Added a link, no copy.'; save(); return render(); }
  x.status='uploading'; render();
  setTimeout(()=>{ if(x.sim==='fail'&&!x.retried){ x.status='failed'; x.msg='Network error. Your other files are unaffected.'; return render(); }
    x.status='processing'; render();
    setTimeout(()=>{ const id=uid('r'); const kind=guessKind(x.name); const names=Object.keys(TONE);
      S.refs[id]={id,source:'upload',title:x.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').replace(/^\w/,c=>c.toUpperCase()),kind,tags:[kind],colours:[names[hash(x.name)%names.length],names[(hash(x.name)+5)%names.length]],filename:x.name,ar:x.ar,credit:'',rightsAt:Date.now(),sizeMB:x.size,unavailable:false,blob:x.blob};
      link(id,x.dest); x.refId=id; x.status='added'; x.msg='Colours extracted'; save(); render(); },380); },520);
}
function batchDone(batch,dest){
  const items=UI.queue.filter(x=>x.batch===batch); if(items.some(x=>['checking','uploading','processing'].includes(x.status))) return setTimeout(()=>batchDone(batch,dest),500);
  const added=items.filter(x=>x.status==='added'||(x.status==='dup'&&x.linked)).length, failed=items.filter(x=>['format','large','failed'].includes(x.status)).length;
  if(failed) toast(`${added} of ${items.length} added to ${destName(dest)}`,[{label:'Review',fn:()=>go(dest[0]==='p'?`#/p/${dest.slice(2)}/inspiration/upload`:`#/collections/${dest.slice(2)}?upload=1`)}]);
  else toast(`${plural(added,'image')} added to ${destName(dest)}`,[{label:'Undo',fn:()=>{ items.forEach(x=>x.refId&&x.status==='added'&&unlink(x.refId,dest)); save(); render(); toast('Upload undone'); }},{label:'Open',fn:()=>go(destHref(dest))}]);
}

/* ----- Saved (F6) + shared filters (UXD12) ----- */
function filterBar(list,st,key){
  const n=k=>list.filter(r=>k==='all'||r.source===k).length;
  const inSrc=list.filter(r=>st.src==='all'||r.source===st.src);
  const withC=inSrc.filter(r=>colOf(r)); const cols=[...new Set(withC.flatMap(r=>colOf(r)))].slice(0,8);
  const colourUI=!inSrc.length?'':!withC.length
    ?`<span class="chip static" style="opacity:.6" title="Colour filtering isn't available for these images">${ic('info',14)} Colour filtering isn't available for these images</span>`
    :`<span class="muted small" style="font-weight:600">Colour</span>${cols.map(c=>swatchHTML(c,st.colour===c,`data-act="colourF" data-key="${key}" data-c="${esc(c)}" aria-pressed="${st.colour===c}"`)).join('')}${withC.length<inSrc.length?`<span class="muted small">Colour filter covers ${withC.length} of ${inSrc.length} references</span>`:''}`;
  return `<div class="filterline"><div class="seg" aria-label="Source filter">${[['all','All'],['upload','Uploaded'],['provider',PROVIDER]].map(([k,l])=>`<button class="${st.src===k?'on':''}" data-act="srcF" data-key="${key}" data-src="${k}">${l} ${n(k)}</button>`).join('')}</div>${colourUI}${an('UXD12 · A18')}</div>`;
}
function applyFilter(list,st){ return list.filter(r=>(st.src==='all'||r.source===st.src)&&(!st.colour||(colOf(r)||[]).includes(st.colour))); }
function viewSaved(p){
  const st=UI.saved[p.id]=UI.saved[p.id]||{src:'all',colour:null};
  const all=p.refs.map(x=>R(x.id)).filter(Boolean); const list=applyFilter(all,st);
  if(!all.length) return `<div class="empty"><div class="ill">${ic('image',30)}</div><h3>No references yet</h3><p>References are the images your insights and direction will be built from. Find licensed images or upload your own.</p><div class="row"><a class="btn primary" href="#/p/${p.id}/inspiration/find">${ic('search',16)} Find images</a><a class="btn" href="#/p/${p.id}/inspiration/upload">${ic('upload',16)} Upload</a></div></div>`;
  const nudge=usable(p)>=THRESHOLD&&onBoard(p).size===0;
  return `${nudge?`<div class="banner" style="margin-bottom:16px">${ic('board')}<div class="grow"><div class="bt">Ready to organise your moodboard?</div><div class="muted small">You have enough references to start arranging them.</div></div><div class="actions"><a class="btn sm" href="#/p/${p.id}/moodboard">Open moodboard</a></div></div>`:''}
   <div class="row between wrap" style="margin-bottom:4px">${filterBar(all,st,'p:'+p.id)}<button class="btn sm ${UI.selectMode?'primary':''}" data-act="selectMode">${UI.selectMode?'Done':'Select'}</button></div>
   ${!list.length?`<div class="empty"><h3>No references match this filter</h3><button class="btn" data-act="clearF" data-key="p:${p.id}">Clear filter</button></div>`
   :`<div class="masonry">${list.map(r=>savedTile(r,p)).join('')}</div>`}
   ${UI.selectMode&&UI.sel.length?`<div class="bulkbar"><b>${UI.sel.length} selected</b><div class="grow"></div><button class="btn sm" data-act="picker" data-ctx="collectionsBulk">${ic('collections',16)} Add to collection</button><button class="btn sm" data-act="removeRefs" data-pid="${p.id}">${ic('trash',16)} Remove from project</button><button class="btn sm" data-act="clearSel">Cancel</button>${an('C17')}</div>`:''}`;
}
function savedTile(r,p){
  const sel=UI.selectMode&&UI.sel.includes(r.id); const note=(p.refs.find(x=>x.id===r.id)||{}).note;
  return `<div class="tile ${sel?'sel':''}">${ph(r,{attrs:`data-act="${UI.selectMode?'toggleSel':'openRef'}" data-id="${r.id}" data-pid="${p.id}" tabindex="0"`})}<div class="ov"></div>
   <div class="topl">${srcBadge(r)}</div>${UI.selectMode?`<div class="check" data-act="toggleSel" data-id="${r.id}" role="checkbox" aria-checked="${sel}">${sel?ic('check',14):''}</div>`:r.source==='provider'&&r.usageMissing?`<div class="always"><span class="badge warn" title="Usage information not provided">${ic('info',12)} Usage info missing</span></div>`:''}
   <div class="meta"><div class="t">${esc(r.title)}</div>${note?`<div class="muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">“${esc(note)}”</div>`:''}</div></div>`;
}

/* ----- Moodboard (6.7, F7) ----- */
function viewMoodboard(p){
  const ids=pIds(p), on=onBoard(p), tray=ids.filter(i=>!on.has(i)).map(R);
  const head=`<div class="pagehead" style="margin-bottom:16px"><div><h2>Moodboard ${an('F7 · C18')}</h2><p class="sub">Built only from references saved to this project.</p></div>
   <div class="row wrap"><button class="btn sm ${UI.mbBadges?'primary':''}" data-act="mbBadges">${ic('eye',16)} Sources</button><button class="btn sm" data-act="addSection" data-pid="${p.id}">${ic('plus',16)} Section</button><button class="btn sm primary" data-act="groupForMe" data-pid="${p.id}" ${UI.gen['mb'+p.id]?'disabled':''}>${ic('spark',16)} ${UI.gen['mb'+p.id]?'Grouping…':'Group for me'}</button></div></div>`;
  if(!ids.length) return coach(3,p.id)+head+`<div class="empty"><div class="ill">${ic('board',30)}</div><h3>Add some references first</h3><p>The moodboard arranges images you have saved to this project.</p><div class="row"><a class="btn primary" href="#/p/${p.id}/inspiration/find">Find images</a><a class="btn" href="#/p/${p.id}/inspiration/upload">Upload</a></div></div>`;
  const boardRefs=[...on].map(R).filter(Boolean); const base=boardRefs.length?boardRefs:ids.map(R); const withC=base.filter(r=>colOf(r));
  const cc={}; withC.forEach(r=>colOf(r).forEach(c=>{cc[c]=(cc[c]||0)+1;})); const cols=Object.keys(cc).sort((a,b)=>cc[b]-cc[a]).slice(0,6);
  const palette=withC.length?`<div class="palette" style="margin-bottom:20px"><span class="muted small" style="font-weight:650">Palette</span>${cols.map(c=>swatchHTML(c)).join('')}<span class="muted small">Based on ${withC.length} of ${base.length} references</span>${an('UXD12')}</div>`
    :`<div class="banner outline" style="margin-bottom:20px">${ic('info')}<div class="grow small">Colour information isn't available for these images, so no palette strip is shown.</div></div>`;
  const mitem=(r,sid)=>{ const cap=sid&&p.board.captions[r.id];
    return `<div class="mitem" draggable="true" data-drag="${r.id}" aria-label="${esc(r.title)}">${ph(r,{attrs:`data-act="openRef" data-id="${r.id}" data-pid="${p.id}" style="aspect-ratio:${sid?r.ar||1:1};cursor:pointer"`})}
      ${UI.mbBadges?`<div style="position:absolute;top:6px;left:6px">${srcBadge(r)}</div>`:''}
      <div class="mm"><button class="iconbtn sm" data-act="menu" data-menu="mi:${p.id}:${r.id}" aria-haspopup="menu" aria-label="Move or edit ${esc(r.title)}">${ic('more',16)}</button></div>
      ${sid?`<div class="cap">${cap?esc(cap):'<span class="muted">Add caption</span>'}</div>`:''}</div>`; };
  const empty=!p.board.sections.length;
  return coach(3,p.id)+head+palette+(empty?`<div class="banner" style="margin-bottom:20px">${ic('board')}<div class="grow"><div class="bt">Your board is empty</div><div class="muted small">Drag images from Unsorted into a section, or let Group for me suggest sections. Nothing is applied until you accept.</div></div><div class="actions"><button class="btn sm" data-act="addSection" data-pid="${p.id}">Create a section</button><button class="btn sm primary" data-act="groupForMe" data-pid="${p.id}">Group for me</button></div></div>`:'')+
   (UI.err['mb'+p.id]?`<div class="banner" style="margin-bottom:16px">${ic('alert')}<div class="grow">Couldn't group these right now. Your board is unchanged.</div><div class="actions"><button class="btn sm" data-act="groupForMe" data-pid="${p.id}">Retry</button></div></div>`:'')+
   `<div class="mb"><aside class="tray" data-drop="tray" aria-label="Unsorted references"><div class="row between" style="margin-bottom:10px"><b>Unsorted (${tray.length})</b><span class="muted small hide-m">Drag to a section</span></div>
     ${tray.length?`<div class="traygrid">${tray.map(r=>mitem(r,null)).join('')}</div>`:`<div class="dropph">Everything is on the board. Drop here to remove from the board.</div>`}</aside>
    <div>${p.board.sections.map(sec=>`<section class="mbsec"><div class="sh">${UI.edit==='sec:'+sec.id?`<form class="row grow" data-form="renameSec" data-pid="${p.id}" data-sid="${sec.id}"><input class="input" id="secname" name="name" value="${esc(sec.name)}" autofocus><button class="btn sm primary">Save</button></form>`:`<h3>${esc(sec.name)} <span class="muted small" style="font-weight:500">${sec.items.length}</span></h3>`}
      <button class="iconbtn sm" data-act="menu" data-menu="sec:${sec.id}" aria-label="Section actions">${ic('more',16)}</button>${UI.menu==='sec:'+sec.id?`<div class="menu" style="right:12px;top:48px"><button class="mi" data-act="editSec" data-sid="${sec.id}">${ic('edit',18)} Rename</button><button class="mi" data-act="editSecNote" data-sid="${sec.id}">${ic('doc',18)} ${sec.note?'Edit':'Add'} note</button><button class="mi" data-act="deleteSec" data-pid="${p.id}" data-sid="${sec.id}">${ic('trash',18)} Delete section</button></div>`:''}</div>
      ${UI.edit==='note:'+sec.id?`<form class="row" style="margin:10px 16px 0" data-form="secNote" data-pid="${p.id}" data-sid="${sec.id}"><input class="input" id="secnote" name="note" value="${esc(sec.note)}" placeholder="A short text note" autofocus><button class="btn sm primary">Save</button></form>`:sec.note?`<p class="secnote" style="margin-top:10px">${esc(sec.note)}</p>`:''}
      <div class="secbody" data-drop="${sec.id}">${sec.items.map(id=>R(id)?mitem(R(id),sec.id):'').join('')||`<div class="dropph" style="grid-column:1/-1">Drag images here, or use the ⋯ menu on an image</div>`}</div></section>`).join('')}
     <button class="btn ghost block" data-act="addSection" data-pid="${p.id}">${ic('plus',18)} Add section</button></div></div>`;
}
function itemMenu(p,r,sid){
  const secs=p.board.sections.filter(s=>s.id!==sid);
  const pos=UI.menuPos.sheet?'left:8px;right:8px;bottom:72px;':`top:${UI.menuPos.top}px;right:${UI.menuPos.right}px;`;
  return `<div class="menu" role="menu" style="position:fixed;${pos}min-width:230px;z-index:75;max-height:70%;overflow:auto"><div class="mh">${esc(r.title)} · Move to section ${an('keyboard/touch alternative')}</div>
   ${secs.map(s=>`<button class="mi" data-act="moveTo" data-pid="${p.id}" data-id="${r.id}" data-sid="${s.id}">${ic('right',16)} ${esc(s.name)}</button>`).join('')||'<div class="mi muted">No other sections</div>'}
   ${sid?`<div class="sep"></div><button class="mi" data-act="moveBy" data-pid="${p.id}" data-id="${r.id}" data-d="-1">Move earlier</button><button class="mi" data-act="moveBy" data-pid="${p.id}" data-id="${r.id}" data-d="1">Move later</button><button class="mi" data-act="caption" data-pid="${p.id}" data-id="${r.id}">${ic('edit',16)} Edit caption</button><button class="mi" data-act="moveTo" data-pid="${p.id}" data-id="${r.id}" data-sid="tray">${ic('x',16)} Remove from board</button>`:''}
   <div class="sep"></div><button class="mi" data-act="openRef" data-id="${r.id}" data-pid="${p.id}">${ic('eye',16)} Open details</button></div>`;
}
function moveItem(p,id,target,before){
  p.board.sections.forEach(s=>{ s.items=s.items.filter(i=>i!==id); });
  if(target!=='tray'){ const s=p.board.sections.find(x=>x.id===target); if(!s) return; const i=before?s.items.indexOf(before):-1; if(i>=0) s.items.splice(i,0,id); else s.items.push(id); }
  touch(p); save(); render();
}

/* ----- AI Insights (6.8, F8) ----- */
function needAI(cb){ if(S.consentAI) cb(); else { UI.modal={t:'ai'}; UI.aiCb=cb; render(); } }
function simulate(key,ms,ok){ UI.gen[key]=true; UI.err[key]=null; render(); setTimeout(()=>{ UI.gen[key]=false; if(S.demo.aiFail==='total'){ S.demo.aiFail=false; UI.err[key]='fail'; save(); render(); return; } ok(); save(); render(); },ms); }
const TYPEL={idea:'Recurring idea',colours:'Main colours',look:'Look and feel',gap:'Gap'};
function versionSel(kind,p){
  const prev=p[kind==='ins'?'ins':'dir'].prev, v=kind==='ins'?UI.insView:UI.dirView;
  if(!prev.length) return '';
  return `<div class="vsel"><span class="muted small">Version</span><div class="seg">${[['current','Current']].concat(prev.slice(0,3).map((x,i)=>['prev'+i,'Previous'+(prev.length>1?' '+(i+1):'')])).map(([k,l])=>`<button class="${v===k?'on':''}" data-act="vsel" data-kind="${kind}" data-v="${k}">${l}</button>`).join('')}</div>${an('C23')}</div>`;
}
function icard(p,i,editable){
  const ev=i.ev.map(id=>R(id)).filter(Boolean); const removed=i.ev.filter(id=>!pIds(p).includes(id)).length;
  return `<article class="icard ${i.pinned?'pinned':''} ${i.kept?'kept':''}"><div class="ih"><span class="tag">${TYPEL[i.type]}</span>${i.pinned?`<span class="tag dark">${ic('pin',11)} Pinned</span>`:''}${i.edited?'<span class="tag outline">Edited by you</span>':''}${i.kept?'<span class="tag outline">Kept from earlier version</span>':''}</div>
   ${UI.edit==='ins:'+i.id?`<form data-form="editIns" data-pid="${p.id}" data-id="${i.id}" class="stack-8"><textarea class="textarea" id="insedit" name="t" rows="2" autofocus>${esc(i.headline)}</textarea><div class="row"><button class="btn sm primary">Save</button><button type="button" class="btn sm" data-act="cancelEdit">Cancel</button></div></form>`:`<div class="hl">${esc(i.headline)}</div>`}
   ${i.type==='colours'?`<div class="palette">${(i.colours||[]).map(c=>swatchHTML(c)).join('')}</div><div class="muted small">Based on ${i.basis[0]} of ${i.basis[1]} references with colour information.</div>`:''}
   <details ${S.prefs.designTerms?'open':''}><summary>In design terms</summary><p>${esc(i.detail)}</p></details>
   ${ev.length?`<div><div class="muted small" style="margin-bottom:6px">Evidence (${ev.length})</div><div class="thumbs">${ev.map(r=>pIds(p).includes(r.id)?thumb(r,`data-act="openRef" data-id="${r.id}" data-pid="${p.id}"`):`<div class="thumb" title="Source removed"><div class="ph gone" style="aspect-ratio:1"><div class="gonelbl" style="font-size:9px;padding:2px">Source removed</div></div></div>`).join('')}</div></div>`:''}
   ${editable?`<div class="acts"><button class="btn sm text" data-act="pinIns" data-pid="${p.id}" data-id="${i.id}">${ic('pin',16)} ${i.pinned?'Unpin':'Pin'}</button><button class="btn sm text" data-act="editIns" data-id="${i.id}">${ic('edit',16)} Edit</button><button class="btn sm text" data-act="dismissIns" data-pid="${p.id}" data-id="${i.id}">${ic('x',16)} Dismiss</button></div>`:''}</article>`;
}
function exclusionNote(p){ const ex=p.refs.filter(x=>!aiOK(R(x.id))); if(!ex.length) return ''; const unav=ex.filter(x=>R(x.id).unavailable).length, prov=ex.length-unav;
  return `<div class="banner outline" style="margin-bottom:16px">${ic('info')}<div class="grow small"><b>${plural(ex.length,'reference')} excluded from analysis.</b> ${prov?`${prov} ${PROVIDER} image${prov>1?'s':''} may not be analysed under the provider's terms (A18, simulated). `:''}${unav?`${unav} image${unav>1?'s are':' is'} no longer available.`:''}</div>${an('A2 · A18')}</div>`; }
function viewInsights(p){
  const k='ins'+p.id, cur=p.ins.cur, d=p.ins.draft, u=usable(p);
  let h=`${coach(4,p.id)}<div class="pagehead"><div><h2>AI Insights ${an('F8 · C20')}</h2><p class="sub">What your references have in common, in plain language, with the evidence behind each point.</p></div>${cur&&UI.review!=='ins'?versionSel('ins',p):''}</div>`;
  h+=exclusionNote(p);
  if(!cur&&UI.gen[k]) return h+`<div class="progress" aria-live="polite"><div class="spinner"></div><div><b>Looking at ${u} references…</b><div class="muted small">You can leave this page; insights will be waiting when you come back.</div></div></div>`;
  if(!cur){
    if(UI.err[k]) h+=`<div class="banner" style="margin-bottom:16px">${ic('alert')}<div class="grow"><div class="bt">We couldn't generate insights this time.</div><div class="muted small">Your references are untouched.</div></div><div class="actions"><button class="btn sm primary" data-act="genIns" data-pid="${p.id}">Retry</button></div></div>`;
    if(u<THRESHOLD) return h+`<div class="empty"><div class="ill">${ic('spark',30)}</div><h3>A few more references needed</h3><p>You have ${u} usable reference${u===1?'':'s'}. ATLAS needs about ${THRESHOLD} to find patterns you can trust. ${an('EC11 · A7')}</p><div class="row"><a class="btn primary" href="#/p/${p.id}/inspiration/find">Find images</a><a class="btn" href="#/p/${p.id}/inspiration/upload">Upload</a></div></div>`;
    return h+`<div class="empty"><div class="ill">${ic('spark',30)}</div><h3>See what your references share</h3><p>ATLAS looks at your brief and ${u} references and points out recurring ideas, main colours, the overall look and feel, and gaps. You can edit, pin or dismiss anything.</p><button class="btn primary lg" data-act="genIns" data-pid="${p.id}">${ic('spark',18)} Generate insights</button></div>`;
  }
  if(UI.review==='ins'&&d) return h+reviewInsights(p);
  const viewing=UI.insView!=='current'&&p.ins.prev[+UI.insView.slice(4)]; const set=viewing||cur;
  const rs=reasons(p,cur.snap);
  if(viewing) h+=`<div class="banner" style="margin-bottom:16px">${ic('layers')}<div class="grow"><div class="bt">Previous version (read-only)</div><div class="muted small">Generated ${ago(set.at)}. Your current version is unchanged.</div></div><div class="actions"><button class="btn sm" data-act="vsel" data-kind="ins" data-v="current">Back to current</button></div></div>`;
  else {
    if(rs.length&&!d&&!UI.gen[k]) h+=`<div class="banner strong" style="margin-bottom:16px">${ic('info')}<div class="grow"><div class="bt">These insights are out of date</div><ul>${rs.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="muted small" style="margin-top:6px">They stay readable. Updating creates a draft for you to compare; nothing is replaced until you accept.</div></div><div class="actions"><button class="btn sm" style="background:#fff" data-act="updIns" data-pid="${p.id}">${ic('refresh',16)} Update insights</button></div>${an('C31 · UXD1')}</div>`;
    if(UI.gen[k]) h+=`<div class="progress" style="margin-bottom:16px"><div class="spinner"></div><div><b>Creating an updated draft…</b><div class="muted small">Your current insights stay as they are.</div></div></div>`;
    if(UI.err[k]) h+=`<div class="banner" style="margin-bottom:16px">${ic('alert')}<div class="grow"><div class="bt">We couldn't create an updated draft.</div><div class="muted small">Your current version is unchanged.</div></div><div class="actions"><button class="btn sm primary" data-act="updIns" data-pid="${p.id}">Retry</button></div></div>`;
    if(d) h+=`<div class="banner strong" style="margin-bottom:16px">${ic('layers')}<div class="grow"><div class="bt">Draft ready to review</div><div class="muted small">Generated ${ago(d.at)}. Saved until you accept or discard it.${reasons(p,d.snap).length?' Made before your latest changes.':''}</div></div><div class="actions"><button class="btn sm" style="background:#fff" data-act="review" data-kind="ins">Review draft</button><button class="btn sm text" style="color:#fff" data-act="discard" data-kind="ins" data-pid="${p.id}">Discard</button></div>${an('C33 · UXD9')}</div>`;
    if(cur.partial) h+=`<div class="banner" style="margin-bottom:16px">${ic('alert')}<div class="grow">Couldn't generate: Gaps. The other insights are shown.</div><div class="actions"><button class="btn sm" data-act="retryPartial" data-pid="${p.id}">Retry missing parts</button></div></div>`;
  }
  const act=set.items.filter(i=>!i.dismissed), dis=set.items.filter(i=>i.dismissed);
  const groups=['idea','colours','look','gap'];
  h+=`<p class="muted small" style="margin-bottom:16px">Based on ${set.n} references · generated ${ago(set.at)}</p>`;
  if(!set.items.some(i=>i.type==='colours')) h+=`<div class="banner outline" style="margin-bottom:16px">${ic('info')}<div class="grow small">No main-colours insight: colour information isn't available for these references.</div></div>`;
  h+=`<div class="icards">${groups.flatMap(g=>act.filter(i=>i.type===g)).sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0)).map(i=>icard(p,i,!viewing)).join('')}</div>`;
  if(dis.length) h+=`<details style="margin-top:20px"><summary class="muted" style="cursor:pointer;font-weight:600">Dismissed (${dis.length})</summary><div class="stack-8" style="margin-top:10px">${dis.map(i=>`<div class="row between card flat" style="padding:12px 16px"><span>${esc(i.headline)}</span>${viewing?'':`<button class="btn sm" data-act="dismissIns" data-pid="${p.id}" data-id="${i.id}">Restore</button>`}</div>`).join('')}</div></details>`;
  if(!viewing) h+=`<div class="row" style="margin-top:24px"><a class="btn primary" href="#/p/${p.id}/direction">${p.dir.cur?'Go to creative direction':'Create direction'} ${ic('right',18)}</a></div>`;
  return h;
}
function reviewInsights(p){
  const cur=p.ins.cur, d=p.ins.draft, keepable=cur.items.filter(i=>i.edited||i.pinned);
  const curH=new Set(cur.items.map(i=>i.headline)); const made=reasons(p,d.snap).length;
  const col=(set,isD)=>`<div class="cmpcol ${isD?'draft':''}"><div class="ch"><b>${isD?'Draft':'Current'}</b>${isD?'<span class="tag dark">Not your current version yet</span>':'<span class="tag outline">In use</span>'}</div>${set.items.filter(i=>!i.dismissed).map(i=>`<div class="mini"><b>${TYPEL[i.type]}${isD&&!curH.has(i.headline)?' · New':''}</b>${esc(i.headline)}</div>`).join('')}</div>`;
  const mode=UI.cmp;
  return `<div class="banner strong" style="margin-bottom:16px">${ic('layers')}<div class="grow"><div class="bt">Reviewing the draft. Nothing changes until you accept.</div><div class="muted small">Generated ${ago(d.at)} from ${d.n} references.${made?' Made before your latest changes.':''}</div></div></div>
   <div class="row between wrap" style="margin-bottom:16px"><div class="seg" aria-label="Compare view">${[['sbs','Side by side'],['cur','Current'],['draft','Draft']].map(([k,l])=>`<button class="${mode===k?'on':''} ${k==='sbs'?'hide-m':''}" data-act="cmp" data-v="${k}">${l}</button>`).join('')}</div>${an('L7 · compare before accepting')}</div>
   <div class="cmp ${mode==='sbs'?'sbs':''}" style="${mode==='sbs'?'':'grid-template-columns:1fr'}">${mode!=='draft'?`<div class="${mode==='sbs'?'hide-m':''}">${col(cur,false)}</div>`:''}${mode!=='cur'?col(d,true):''}</div>
   ${keepable.length?`<div class="keepbox" style="margin-top:20px"><h3>From your current version</h3><p class="muted small" style="margin:4px 0 8px">Your edited and pinned insights. Kept items are added to the new version. Dismissals are not carried over.</p>
     ${keepable.map(i=>`<label class="keeprow"><input type="checkbox" class="chk" data-act="keep" data-id="${i.id}" ${UI.keep[i.id]!==false?'checked':''}><div><b>Keep</b> · ${esc(i.headline)} ${i.edited?'<span class="tag outline">Edited</span>':''}${i.pinned?'<span class="tag dark">Pinned</span>':''}</div></label>`).join('')}</div>`:''}
   <div class="reviewbar"><button class="btn primary" data-act="accept" data-kind="ins" data-pid="${p.id}">${ic('check',18)} Accept new version</button><button class="btn" data-act="discard" data-kind="ins" data-pid="${p.id}">Discard draft</button><button class="btn text" data-act="closeReview">Back</button><span class="muted small">Your current version is kept as the previous version.</span></div>`;
}

/* ----- Creative Direction (6.9, F9) ----- */
function viewDirection(p){
  const k='dir'+p.id, cur=p.dir.cur, d=p.dir.draft;
  let h=`<div class="pagehead"><div><h2>Creative Direction ${an('F9 · C22')}</h2><p class="sub">An editable direction built from your accepted insights.</p></div>${cur&&UI.review!=='dir'?`<div class="row wrap">${versionSel('dir',p)}<button class="btn" data-act="updDir" data-pid="${p.id}" ${UI.gen[k]?'disabled':''}>${ic('refresh',16)} Update direction</button><button class="btn primary" data-act="export" data-pid="${p.id}">${ic('download',16)} Export</button></div>`:''}</div>`;
  if(!cur&&UI.gen[k]) return h+`<div class="progress"><div class="spinner"></div><div><b>Writing your direction…</b><div class="muted small">Using your accepted insights and brief.</div></div></div>`;
  if(!cur){
    if(!p.ins.cur) return h+`<div class="empty"><div class="ill">${ic('doc',30)}</div><h3>Generate insights first</h3><p>The direction is built from your accepted AI insights.</p><a class="btn primary" href="#/p/${p.id}/insights">Go to AI Insights</a></div>`;
    if(UI.err[k]) h+=`<div class="banner" style="margin-bottom:16px">${ic('alert')}<div class="grow"><div class="bt">Couldn't create the direction.</div><div class="muted small">Your insights are untouched.</div></div><div class="actions"><button class="btn sm primary" data-act="genDir" data-pid="${p.id}">Retry</button></div></div>`;
    return h+`<div class="empty"><div class="ill">${ic('doc',30)}</div><h3>Turn your insights into a direction</h3><p>A structured draft: summary, themes, palette, style, typography, imagery, open questions and credits. Everything is editable.</p><button class="btn primary lg" data-act="genDir" data-pid="${p.id}">${ic('spark',18)} Create direction</button></div>`;
  }
  if(UI.review==='dir'&&d) return h+reviewDirection(p);
  const viewing=UI.dirView!=='current'&&p.dir.prev[+UI.dirView.slice(4)]; const doc=viewing||cur;
  const rs=reasons(p,cur.snap), insStale=p.ins.cur&&reasons(p,p.ins.cur.snap).length;
  if(viewing) h+=`<div class="banner" style="margin-bottom:16px">${ic('layers')}<div class="grow"><div class="bt">Previous version (read-only)</div></div><div class="actions"><button class="btn sm" data-act="vsel" data-kind="dir" data-v="current">Back to current</button></div></div>`;
  else {
    if(rs.length&&!d) h+=`<div class="banner strong" style="margin-bottom:16px">${ic('info')}<div class="grow"><div class="bt">This direction is out of date</div><ul>${rs.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${insStale?`<div class="muted small" style="margin-top:6px">Update your insights first: the direction is generated from them.</div>`:''}</div><div class="actions">${insStale?`<a class="btn sm" style="background:#fff" href="#/p/${p.id}/insights">Update insights first</a>`:''}<button class="btn sm ${insStale?'text':''}" style="${insStale?'color:#fff':'background:#fff'}" data-act="updDir" data-pid="${p.id}">Update direction</button></div></div>`;
    if(p.ins.cur&&cur.set!==p.ins.cur.id) h+=`<div class="banner" style="margin-bottom:16px">${ic('info')}<div class="grow small">Built from earlier insights. Your insights changed since this direction was made.</div>${an('UX-A34')}</div>`;
    if(UI.gen[k]) h+=`<div class="progress" style="margin-bottom:16px"><div class="spinner"></div><div><b>Creating an updated draft…</b><div class="muted small">Your current direction stays as it is.</div></div></div>`;
    if(UI.err[k]) h+=`<div class="banner" style="margin-bottom:16px">${ic('alert')}<div class="grow"><div class="bt">Couldn't create an updated draft.</div><div class="muted small">Your current direction is unchanged.</div></div><div class="actions"><button class="btn sm primary" data-act="updDir" data-pid="${p.id}">Retry</button></div></div>`;
    if(d) h+=`<div class="banner strong" style="margin-bottom:16px">${ic('layers')}<div class="grow"><div class="bt">Draft ready to review</div><div class="muted small">Saved until you accept or discard it.${reasons(p,d.snap).length?' Made before your latest changes.':''}</div></div><div class="actions"><button class="btn sm" style="background:#fff" data-act="review" data-kind="dir">Review draft</button><button class="btn sm text" style="color:#fff" data-act="discard" data-kind="dir" data-pid="${p.id}">Discard</button></div></div>`;
    if(cur.keptNotice) h+=`<div class="banner outline" style="margin-bottom:16px">${ic('info')}<div class="grow small">Some sections were kept from your version. Read it through for consistency.</div><button class="btn sm text" data-act="dismissKept" data-pid="${p.id}">OK</button></div>`;
  }
  const cr=credits(doc.secs);
  h+=`<article class="doc"><p class="muted small">${viewing?'Previous version':'Current version'} · ${ago(doc.at)}</p>${doc.secs.map(s=>`<section class="dsec" id="sec-${s.k}"><div class="dh"><h3>${esc(s.l)}</h3>${s.edited?'<span class="tag outline">Edited by you</span>':''}
    ${viewing?'':`<button class="btn sm text" data-act="editSecDir" data-k="${s.k}">${ic('edit',16)} Edit</button><button class="btn sm text" data-act="secProp" data-pid="${p.id}" data-k="${s.k}" ${s.k==='palette'?'disabled':''}>${ic('refresh',16)} Update section</button>`}</div>
    ${UI.edit==='dsec:'+s.k&&!viewing?`<textarea class="textarea" id="dsec-${s.k}" data-bind="dsec:${p.id}:${s.k}" rows="5" autofocus>${esc(s.text)}</textarea><div class="row" style="margin-top:8px"><button class="btn sm primary" data-act="cancelEdit">Done</button><span class="savestate" id="dsave">${ic('check',14)} Saved</span></div>`:`<div class="body">${esc(s.text)}</div>`}
    ${UI.secProp&&UI.secProp.k===s.k&&!viewing?`<div class="proposal"><div class="row" style="margin-bottom:8px"><b>Proposed replacement</b><span class="tag dark">Not applied</span></div><div class="body">${esc(UI.secProp.text)}</div><div class="row" style="margin-top:12px"><button class="btn sm" data-act="keepSec">Keep current</button><button class="btn sm primary" data-act="useSec" data-pid="${p.id}">Use proposed</button></div></div>`:''}
    ${s.ev&&s.ev.length?`<div class="ev"><span class="muted small">Evidence</span>${s.ev.map(id=>R(id)?thumb(R(id),`data-act="openRef" data-id="${id}" data-pid="${p.id}"`):'').join('')}</div>`:''}</section>`).join('')}
   <section class="dsec"><div class="dh"><h3>Credits</h3>${an('Arch 3.4 · R20')}</div>${cr.length?`<ul style="margin:0;padding-left:18px;color:var(--g700)">${cr.map(c=>`<li style="margin-bottom:4px">${esc(c.text)}${c.missing?' <span class="tag outline">Check source</span>':''}</li>`).join('')}</ul>`:'<p class="muted">No credits needed.</p>'}</section></article>`;
  return h;
}
function reviewDirection(p){
  const cur=p.dir.cur, d=p.dir.draft;
  return `<div class="banner strong" style="margin-bottom:16px">${ic('layers')}<div class="grow"><div class="bt">Reviewing the draft. Choose per section, then accept.</div><div class="muted small">Sections you edited default to Keep current. Nothing changes until you accept.${reasons(p,d.snap).length?' Made before your latest changes.':''}</div></div></div>
   ${d.secs.map(ds=>{ const cs=cur.secs.find(x=>x.k===ds.k)||{text:''}; const pick=UI.secPick[ds.k]||(cs.edited?'cur':'draft');
     return `<section class="dsec"><div class="dh"><h3>${esc(ds.l)}</h3>${cs.edited?'<span class="tag outline">You edited this</span>':''}</div><div class="secpick">
      <label class="${pick==='cur'?'on':''}"><div class="lh"><input type="radio" name="sp-${ds.k}" data-act="pick" data-k="${ds.k}" data-v="cur" ${pick==='cur'?'checked':''}> Keep current</div>${esc(cs.text)}</label>
      <label class="${pick==='draft'?'on':''}"><div class="lh"><input type="radio" name="sp-${ds.k}" data-act="pick" data-k="${ds.k}" data-v="draft" ${pick==='draft'?'checked':''}> Use draft</div>${esc(ds.text)}</label></div></section>`; }).join('')}
   <div class="reviewbar"><button class="btn primary" data-act="accept" data-kind="dir" data-pid="${p.id}">${ic('check',18)} Accept new version</button><button class="btn" data-act="discard" data-kind="dir" data-pid="${p.id}">Discard draft</button><button class="btn text" data-act="closeReview">Back</button><span class="muted small">Your current version is kept as the previous version.</span></div>`;
}
function exportText(p,fmt){
  const doc=p.dir.cur; const cr=credits(doc.secs); const md=fmt==='md';
  return (md?`# ${p.title}: creative direction\n\n`:`${p.title.toUpperCase()}: CREATIVE DIRECTION\n\n`)+doc.secs.map(s=>(md?`## ${s.l}\n\n`:`${s.l.toUpperCase()}\n`)+s.text+'\n').join('\n')+(md?'\n## Credits\n\n':'\nCREDITS\n')+(cr.map(c=>'- '+c.text).join('\n')||'None');
}

/* ---------- EXPLORE (6.3) ---------- */
function viewExplore(r){
  const st=UI.explore; const qp=r.q.get('q'); if(qp!=null&&qp!==st.hq){ st.hq=qp; st.cat=null; setTimeout(()=>runSearch(st,qp),0); }
  const rp=S.projects.slice().sort((a,b)=>b.updated-a.updated)[0];
  return `<div class="content-inner"><div class="pagehead"><div><h1>Explore</h1><p class="sub">Licensed images from ${PROVIDER}. Save anything to a project or a collection.</p></div><button class="btn" data-act="picker" data-ctx="upload">${ic('upload',18)} Upload instead</button></div>
   <form class="toolbar" data-form="explore"><div class="searchbar">${ic('search')}<input id="exq" name="q" value="${esc(st.cat?'':st.q)}" placeholder="Search images, e.g. washi packaging" aria-label="Search images"><button class="btn primary" type="submit">Search</button></div></form>
   <div class="section-title" style="margin-top:8px">Browse categories ${an('C32 · UXD6')}</div>
   <div class="chips scroll" style="margin-bottom:6px">${CATEGORIES.map(([n])=>`<button class="chip ${st.cat===n?'on':''}" data-act="cat" data-c="${n}">${n}</button>`).join('')}</div>
   <p class="muted small" style="margin-bottom:20px">Neutral placeholder names until an image provider is selected.</p>
   ${rp?`<div class="section-title">Suggested for ${esc(rp.title)} ${an('UX-A2')}</div><div class="chips" style="margin-bottom:24px">${rp.sugg.map(s=>`<button class="chip outline" data-act="exq" data-q="${esc(s)}">${ic('search',14)} ${esc(s)}</button>`).join('')}</div>`:''}
   ${st.status==='idle'?`<div class="empty"><div class="ill">${ic('explore',30)}</div><h3>Pick a category or search</h3><p>Every result shows where it comes from. Saving always asks where it should go.</p></div>`:`<div class="row between" style="margin-bottom:12px"><b>${st.cat?esc(st.cat):`Results for "${esc(st.q)}"`}</b><span class="tag outline">${ic('image',12)} Images from ${PROVIDER}</span></div>${resultsArea(st,'explore',null)}`}</div>`;
}

/* ---------- SEARCH RESULTS (6.11) ---------- */
function mk(text,tk){ let s=esc(text); tk.forEach(t=>{ if(t) s=s.replace(new RegExp('('+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'<mark>$1</mark>'); }); return s; }
function viewSearch(r){
  const q=(r.q.get('q')||'').trim(), tk=tokens(q);
  const head=`<div class="pagehead"><div><h1>${q?`Results for "${esc(q)}"`:'Search'}</h1><p class="sub">Your projects, collections and saved references. ${an('C35 · UXD7 · no dropdown')}</p></div></div>`;
  const nothing=!S.projects.length&&!S.collections.length&&!libraryIds().length;
  if(nothing) return `<div class="content-inner">${head}<div class="empty"><div class="ill">${ic('search',30)}</div><h3>You haven't saved anything yet</h3><p>Search looks through your own projects, collections and saved references.</p><div class="row"><a class="btn primary" href="#/home">Start a project</a><a class="btn" href="#/explore">Explore images</a></div></div></div>`;
  if(!q) return `<div class="content-inner">${head}<div class="empty"><h3>Type something to search your workspace</h3><p>Use the search box at the top.</p></div></div>`;
  const hit=s=>tk.length&&tk.some(t=>String(s||'').toLowerCase().includes(t));
  const ps=S.projects.filter(p=>hit(p.title)||hit(p.brief.description));
  const cs=S.collections.filter(c=>hit(c.name)||hit(c.desc));
  const rs=libraryIds().map(R).filter(x=>{ const notes=S.projects.flatMap(p=>p.refs.filter(y=>y.id===x.id).map(y=>y.note)).join(' '); return hit(x.title)||hit(x.credit)||hit(x.filename)||hit(x.creator)||hit(notes); });
  if(!ps.length&&!cs.length&&!rs.length) return `<div class="content-inner">${head}<div class="empty"><div class="ill">${ic('search',30)}</div><h3>Nothing in your workspace matches "${esc(q)}"</h3><p>Search covers your own work only. To find new images, use Explore.</p><a class="btn primary" href="#/explore?q=${encodeURIComponent(q)}">Find new images in Explore</a></div></div>`;
  const grp=(key,title,arr,row)=>!arr.length?'':`<section class="sgroup"><div class="row between"><h3>${title} <span class="muted" style="font-weight:500">${arr.length}</span></h3>${arr.length>4?`<button class="btn sm text" data-act="showAll" data-g="${key}">${UI.showAll[key]?'Show fewer':'Show all'}</button>`:''}</div><div class="stack-8" style="margin-top:8px">${(UI.showAll[key]?arr:arr.slice(0,4)).map(row).join('')}</div></section>`;
  return `<div class="content-inner">${head}
   ${grp('p','Projects',ps,p=>`<a class="sres" href="#/p/${p.id}/overview"><span class="sthumb">${pIds(p)[0]?ph(R(pIds(p)[0]),{square:true}):ic('projects')}</span><span class="grow"><b>${mk(p.title,tk)}</b><div class="muted small">${mk(p.brief.description,tk)}</div></span>${ic('right')}</a>`)}
   ${grp('c','Collections',cs,c=>`<a class="sres" href="#/collections/${c.id}"><span class="sthumb">${c.refs[0]&&R(c.refs[0])?ph(R(c.refs[0]),{square:true}):ic('collections')}</span><span class="grow"><b>${mk(c.name,tk)}</b><div class="muted small">${plural(c.refs.length,'reference')}${c.desc?' · '+mk(c.desc,tk):''}</div></span>${ic('right')}</a>`)}
   ${grp('r','References',rs,x=>`<button class="sres" data-act="openRef" data-id="${x.id}" data-ctx="library"><span class="sthumb">${ph(x,{square:true})}</span><span class="grow"><span class="row" style="gap:8px"><b>${mk(x.title,tk)}</b>${srcBadge(x)}</span><div class="muted small">Used in: ${usedIn(x.id).map(u=>esc(u.name)).join(', ')}</div></span>${ic('right')}</button>`)}</div>`;
}

/* ---------- COLLECTIONS (6.10) ---------- */
function viewCollections(){
  return `<div class="content-inner"><div class="pagehead"><div><h1>Collections</h1><p class="sub">Reusable groups of references across projects. A moodboard is the arranged board inside one project.</p></div><button class="btn primary" data-act="newCollection">${ic('plus',18)} New collection</button></div>
   ${!S.collections.length?`<div class="empty"><div class="ill">${ic('collections',30)}</div><h3>No collections yet</h3><p>Collections hold references you want to reuse in more than one project.</p><button class="btn primary" data-act="newCollection">${ic('plus',18)} New collection</button></div>`
   :`<div class="pgrid">${S.collections.map(c=>{ const ids=c.refs.slice(0,3).map(R).filter(Boolean); return `<a class="pcard" href="#/collections/${c.id}"><div class="mosaic">${ids.length?ids.map(r=>`<div>${ph(r,{attrs:'style="height:100%;aspect-ratio:auto"'})}</div>`).join(''):'<div class="none">Empty collection</div>'}</div><div class="pb"><div class="t">${esc(c.name)}</div><div class="ex">${esc(c.desc||'No description')}</div><div class="muted small">${plural(c.refs.length,'reference')}</div></div></a>`; }).join('')}</div>`}</div>`;
}
function viewCollection(r){
  const c=C(r.cid); if(!c) return `<div class="content-inner"><div class="empty"><h3>This collection isn't available</h3><a class="btn primary" href="#/collections">All collections</a></div></div>`;
  if(r.q.get('upload')) UI.collUpload[c.id]=true;
  const st=UI.cf[c.id]=UI.cf[c.id]||{src:'all',colour:null}; const all=c.refs.map(R).filter(Boolean); const list=applyFilter(all,st);
  return `<div class="content-inner"><div class="crumbs"><a href="#/collections">Collections</a>${ic('right',14)}<span>${esc(c.name)}</span></div>
   <div class="pagehead"><div><h1>${esc(c.name)}</h1><p class="sub">${esc(c.desc||'')} ${plural(c.refs.length,'reference')}</p></div><div class="row wrap"><button class="btn" data-act="collUpload" data-id="${c.id}">${ic('upload',18)} Upload to collection</button><button class="btn text" data-act="deleteCollection" data-id="${c.id}">${ic('trash',18)} Delete</button></div></div>
   ${UI.collUpload[c.id]?`<div style="margin-bottom:24px">${viewUpload('c:'+c.id)}</div>`:''}
   ${!all.length?`<div class="empty"><h3>This collection is empty</h3><p>Add references from a project, from Explore, or upload images here.</p><a class="btn primary" href="#/explore">Explore images</a></div>`
   :`${filterBar(all,st,'c:'+c.id)}${!list.length?`<div class="empty"><h3>No references match this filter</h3><button class="btn" data-act="clearF" data-key="c:${c.id}">Clear filter</button></div>`:`<div class="masonry">${list.map(x=>`<div class="tile">${ph(x,{attrs:`data-act="openRef" data-id="${x.id}" data-ctx="library" tabindex="0"`})}<div class="ov"></div><div class="topl">${srcBadge(x)}</div>
     <div class="botr"><button class="btn sm primary" data-act="picker" data-ctx="addToProject" data-refs="${x.id}">${ic('plus',14)} Add to project</button><button class="btn sm" data-act="removeFromColl" data-id="${x.id}" data-cid="${c.id}" aria-label="Remove from collection">${ic('x',14)}</button></div>
     <div class="meta"><div class="t">${esc(x.title)}</div><div class="muted">Used in ${plural(usedIn(x.id).length,'place')}</div></div></div>`).join('')}</div>`}`}</div>`;
}

/* ---------- SETTINGS / ACCOUNT ---------- */
function viewSettings(){
  const tg=(k,l,d)=>`<div class="toggle"><div><b>${l}</b><div class="muted small">${d}</div></div><button class="switch ${S.prefs[k]?'on':''}" role="switch" aria-checked="${!!S.prefs[k]}" data-act="togglePref" data-k="${k}" aria-label="${esc(l)}"></button></div>`;
  return `<div class="content-inner"><div class="pagehead"><div><h1>Profile and settings</h1><p class="sub">Account, preferences, AI and data.</p></div></div>
  <div class="setgrid"><nav class="setnav">${[['profile','Profile'],['prefs','Preferences'],['ai','AI and privacy'],['uploads','Uploads'],['data','Data and account']].map(([k,l])=>`<a class="navitem" href="javascript:void(0)" data-act="scrollTo" data-id="set-${k}">${l}</a>`).join('')}</nav>
  <div class="stack-24">
   <section class="card" id="set-profile"><h2>Profile</h2><div class="row" style="margin:16px 0"><span class="avatar lg">${esc(S.user.name.split(' ').map(x=>x[0]).join(''))}</span><button class="btn sm">Change photo</button></div>
    <div class="fgrid"><div><label class="lbl" for="u-name">Name</label><input class="input" id="u-name" data-bind="user:name" value="${esc(S.user.name)}"></div><div><label class="lbl" for="u-email">Email</label><input class="input" id="u-email" data-bind="user:email" value="${esc(S.user.email)}"></div></div><p class="hintx">Profile is private. ATLAS has no public profiles. <span class="savestate" id="usave">${ic('check',14)} Saved</span></p></section>
   <section class="card" id="set-prefs"><h2>Preferences</h2><div style="margin-top:8px">${tg('designTerms','Show design terms by default','Open the "In design terms" detail on every insight.')}${tg('stepper','Show the journey stepper','On project overviews.')}${tg('howDismissed','Hide "How it works" on Home','You can show it again here.')}</div></section>
   <section class="card" id="set-ai"><h2>AI and privacy</h2><div class="toggle"><div><b>AI features</b><div class="muted small">${S.consentAI?`You accepted the AI disclosure ${S.consentAt?ago(S.consentAt):''}. Your brief and references are analysed only when you ask (Generate, Update, Group for me, Suggest).`:'Not accepted yet. You will be asked before the first AI action.'} Provider and wording to be decided (A2).</div></div>${S.consentAI?`<button class="btn sm" data-act="revokeAI">Revoke</button>`:''}</div></section>
   <section class="card" id="set-uploads"><h2>Uploads</h2><div class="toggle"><div><b>Rights confirmation</b><div class="muted small">${S.rightsOK?'Recorded. You confirmed you have the right to use the images you upload.':'You will be asked on your first upload.'} Final wording needs legal review (A14).</div></div>${S.rightsOK?`<button class="btn sm" data-act="resetRights">Ask again</button>`:''}</div></section>
   <section class="card" id="set-data"><h2>Data and account</h2><p class="muted" style="margin:8px 0 16px">Retention and deletion rules are not decided yet (A3). Export and deletion are shown as placeholders.</p><div class="row wrap"><button class="btn" disabled>Export my data</button><button class="btn" disabled>Delete account</button><button class="btn primary" data-act="signOut">${ic('logout',18)} Sign out</button></div></section>
  </div></div></div>`;
}
function viewLogin(){
  const up=UI.loginTab==='up';
  const collage=['a01','a02','a05','a06','a09','a03','a13','a07','a11'].map(id=>`<div>${ph(Object.assign({id,source:'provider'},CAT[id]))}</div>`).join('');
  return `<div class="loginwrap"><div class="loginart"><a class="brand" href="#/login"><span class="mark">AT</span><span class="wordmark">ATLAS</span></a><div class="collage">${collage}</div><div><h2 style="font-size:26px">Discover ideas. Connect inspiration. Create visual directions.</h2><p class="muted" style="margin-top:8px">From brief to visual direction.</p></div></div>
  <div class="loginform"><div class="box">
   <div class="only-m" style="margin-bottom:24px"><span class="brand" style="padding:0"><span class="mark">AT</span><span class="wordmark">ATLAS</span></span><p class="muted" style="margin-top:12px">From brief to visual direction.</p></div>
   ${UI.verify?`<div class="stack-16"><div class="ill" style="width:64px;height:64px;border-radius:50%;background:var(--g200);display:grid;place-items:center">${ic('check',28)}</div><h1>Check your email</h1><p class="muted">We sent a verification link to ${esc(UI.verify)}. This step depends on the sign-in method (A5).</p><button class="btn primary block lg" data-act="verified">I've verified (simulate)</button><button class="btn text block" data-act="backToLogin">Back</button></div>`:
   `<h1>${up?'Create your account':'Sign in to ATLAS'}</h1><p class="muted" style="margin:8px 0 24px">${up?'Start your first project in a minute.':'Welcome back.'}</p>
   <div class="seg" style="margin-bottom:20px"><button class="${!up?'on':''}" data-act="loginTab" data-v="in">Sign in</button><button class="${up?'on':''}" data-act="loginTab" data-v="up">Create account</button></div>
   ${UI.authDown?`<div class="banner" style="margin-bottom:16px">${ic('alert')}<div class="grow">We can't sign you in right now. Try again shortly.</div></div>`:''}
   <form data-form="login" class="stack-16" novalidate>${up?`<div><label class="lbl" for="l-name">Name</label><input class="input" id="l-name" name="name" autocomplete="name"></div>`:''}
    <div><label class="lbl" for="l-email">Email</label><input class="input" id="l-email" name="email" type="email" value="${up?'':esc(S.user.email)}" autocomplete="email" aria-invalid="${!!UI.loginErr}"></div>
    <div><label class="lbl" for="l-pass">Password</label><input class="input" id="l-pass" name="pass" type="password" value="${up?'':'password'}"></div>
    ${UI.loginErr?`<div class="banner" role="alert">${ic('alert')}<div class="grow small">${esc(UI.loginErr)}</div></div>`:''}
    <button class="btn primary block lg" type="submit">${up?'Create account':'Sign in'}</button></form>
   <p class="muted small" style="margin-top:16px">Generic credential step: the sign-in method is not decided yet (A5). ${up?'Try "taken@example.com" to see the account-exists state.':'Leave email empty to see validation.'} ${an('6.1 · F1')}</p>
   <p class="small muted" style="margin-top:24px">By continuing you agree to the Terms and Privacy Policy (placeholders).</p>`}
  </div></div></div>`;
}

/* ---------- overlays: detail panel and modals ---------- */
function overlays(){ return floatMenu()+(UI.detail?detailPanel():'')+(UI.modal?modalHTML():''); }
function floatMenu(){ if(!UI.menu||!UI.menu.startsWith('mi:')||!UI.menuPos) return ''; const [,pid,rid]=UI.menu.split(':'); const p=P(pid), r=R(rid); if(!p||!r) return ''; const sec=p.board.sections.find(s=>s.items.includes(rid)); return itemMenu(p,r,sec?sec.id:null); }
function detailPanel(){
  const dt=UI.detail; let r=dt.asset?Object.assign({id:dt.asset,source:'provider',licence:PROVIDER+' licence',restrictions:CAT[dt.asset].usageMissing?null:'No restrictions declared by the provider'},CAT[dt.asset]):R(dt.id);
  if(!r) return '';
  const p=dt.pid?P(dt.pid):null; const pr=p&&!dt.asset?p.refs.find(x=>x.id===r.id):null; const ctx=dt.asset?'preview':pr?'project':'library';
  const existing=dt.asset&&Object.values(S.refs).find(x=>x.assetId===dt.asset);
  const col=colOf(r); const uses=dt.asset?(existing?usedIn(existing.id):[]):usedIn(r.id);
  const lab={preview:'Preview',project:'In '+(p?p.title:''),library:'Library view'}[ctx];
  return `<div class="panelscrim" data-act="closeDetail"></div><aside class="panel" role="dialog" aria-modal="true" aria-label="Reference detail">
  <div class="phd"><button class="iconbtn" data-act="closeDetail" aria-label="Close" autofocus>${ic('x')}</button><b class="grow">Reference</b><span class="tag">${esc(lab)}</span>${an('C16 · '+ctx)}</div>
  <div class="pbd stack-16">${ph(r)}
   <div class="row" style="gap:8px;flex-wrap:wrap">${srcBadge(r)}${r.source==='provider'&&r.usageMissing?`<span class="badge warn">${ic('info',12)} Usage info missing</span>`:''}</div>
   <h2>${esc(r.title)}</h2>
   ${r.unavailable?`<div class="banner outline">${ic('image')}<div class="grow small">No longer available from ${PROVIDER}. Details, notes and colours are kept. ${an('Arch 3.5')}</div></div>`:''}
   ${r.source==='provider'?`<div class="small">${r.usageMissing?`<span class="muted">Attribution not provided by ${PROVIDER}.</span>`:`Photo by <a href="javascript:void(0)" data-act="viewSource">${esc(r.creator)}</a> on <a href="javascript:void(0)" data-act="viewSource">${PROVIDER}</a>`}</div><a class="btn sm ghost" href="javascript:void(0)" data-act="viewSource">${ic('link',16)} View at source</a>`
     :`<div class="small">Uploaded by you${r.rightsAt?' '+ago(r.rightsAt):''}. You confirmed you have the right to use it.<div class="muted">${esc(r.filename||'')}</div></div>`}
   <div class="usage ${r.source==='provider'&&r.usageMissing?'missing':''}"><div class="section-title" style="margin-bottom:8px">Usage</div>
    ${r.source==='provider'?(r.usageMissing?`<p class="small"><b>Usage information not provided.</b> Check the source before using this image.</p>`
      :`<p class="small" style="margin-bottom:10px">Check the licence before using this image outside this project.</p><dl class="kv"><dt>Licence</dt><dd>${esc(r.licence)} · <a href="javascript:void(0)" data-act="viewSource">View licence</a></dd><dt>Restrictions</dt><dd>${esc(r.restrictions||'None declared')}</dd><dt>Attribution</dt><dd>Required (format depends on ${PROVIDER}, A20)</dd></dl>`)
      :`<p class="small">Your upload. ${r.credit?'Credit: '+esc(r.credit):'No credit note.'}</p>`}
    <p class="muted small" style="margin-top:8px">ATLAS shows what the source provides. It never marks an image as cleared.</p></div>
   <div><div class="section-title" style="margin-bottom:8px">Colours</div>${col?`<div class="palette">${col.map(c=>swatchHTML(c)).join('')}</div>`:`<p class="muted small">Colour information isn't available for this image. It depends on ${PROVIDER}'s terms, which are not evaluated yet (A18).</p>`}</div>
   ${ctx==='project'?`<div><div class="row between"><label class="lbl" for="refnote" style="margin:0">Note for ${esc(p.title)}</label><span class="savestate" id="nsave">${ic('check',14)} Saved</span></div><textarea class="textarea" id="refnote" data-bind="note:${p.id}:${r.id}" rows="3" placeholder="Why does this reference matter? (text only)">${esc(pr.note)}</textarea></div>`:''}
   ${ctx==='library'?`<div><div class="section-title" style="margin-bottom:8px">Notes</div>${S.projects.filter(x=>x.refs.some(y=>y.id===r.id&&y.note)).map(x=>`<p class="small"><b>${esc(x.title)}:</b> ${esc(x.refs.find(y=>y.id===r.id).note)}</p>`).join('')||'<p class="muted small">No notes.</p>'}<p class="muted small">Notes are edited inside a project.</p></div>`:''}
   <div><div class="section-title" style="margin-bottom:8px">Used in</div>${uses.length?`<div class="chips">${uses.map(u=>`<a class="chip" href="${u.k==='p'?`#/p/${u.id}/inspiration/saved`:`#/collections/${u.id}`}">${ic(u.k==='p'?'projects':'collections',14)} ${esc(u.name)}</a>`).join('')}</div>`:'<p class="muted small">Not saved yet.</p>'}</div>
  </div>
  <div class="pft">${ctx==='preview'?(dt.pid?`<span class="split"><button class="btn primary" data-act="saveAsset" data-id="${r.id}" data-dest="p:${dt.pid}">Save to ${esc(P(dt.pid).title)}</button><button class="btn primary" data-act="picker" data-ctx="collections" data-asset="${r.id}" aria-label="Save to a collection">${ic('down',16)}</button></span>`:`<button class="btn primary" data-act="picker" data-ctx="explore" data-asset="${r.id}">Save…</button>`)
    :ctx==='project'?`<button class="btn" data-act="picker" data-ctx="collectionsOne" data-refs="${r.id}">${ic('collections',16)} Add to collection</button><button class="btn text" data-act="removeRefs" data-pid="${p.id}" data-ids="${r.id}">${ic('trash',16)} Remove from project</button>`
    :`<button class="btn primary" data-act="picker" data-ctx="addToProject" data-refs="${r.id}">${ic('plus',16)} Add to project</button><button class="btn" data-act="picker" data-ctx="collectionsOne" data-refs="${r.id}">Add to collection</button>`}</div></aside>`;
}
function modalHTML(){
  const m=UI.modal; const dlg=(title,body,foot,wide)=>`<div class="scrim" data-act="closeModalBg"><div class="dialog ${wide?'wide':''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="dh"><h2>${title}</h2><button class="iconbtn sm" data-act="closeModal" aria-label="Close">${ic('x',18)}</button></div><div class="db">${body}</div>${foot?`<div class="df">${foot}</div>`:''}</div></div>`;
  if(m.t==='picker') return pickerHTML(m,dlg);
  if(m.t==='ai') return dlg('Before ATLAS uses AI',`<p>To suggest searches, group your board, find patterns and write a direction, ATLAS sends your brief and references to an AI service.</p><ul class="muted" style="padding-left:18px"><li>It only runs when you ask.</li><li>Results are drafts you can edit, keep or discard.</li><li>Images whose terms don't allow analysis are left out and listed.</li></ul><p class="muted small">Placeholder wording: AI provider and terms are not decided (A2, UX-A3).</p>${an('C30 · O6')}`,`<button class="btn" data-act="closeModal">Not now</button><button class="btn primary" data-act="aiAccept" autofocus>Continue</button>`);
  if(m.t==='rights') return dlg('Confirm your rights',`<p>Before your first upload: please confirm you have the right to use these images in your project.</p><label class="row" style="margin-top:16px;align-items:flex-start"><input type="checkbox" class="chk" id="rightsChk"> <span>I have the right to use these images in my project.</span></label><p class="muted small" style="margin-top:12px">Wording needs legal review (A14). Asked once.</p>${an('C14 · O2')}`,`<button class="btn" data-act="closeModal">Cancel</button><button class="btn primary" data-act="rightsOK">Continue upload</button>`);
  if(m.t==='newProject') return dlg('New project',`<form data-form="newProject" class="stack-16"><div><label class="lbl" for="np">What are you creating?</label><input class="input" id="np" name="t" placeholder="e.g. Packaging for a small-batch olive oil" autofocus></div>${m.err?`<p class="small" role="alert">${esc(m.err)}</p>`:''}<div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-act="closeModal">Cancel</button><button class="btn primary">Create project</button></div></form>${an('F2 · project switcher / Projects page')}`);
  if(m.t==='newCollection') return dlg('New collection',`<form data-form="newCollection" class="stack-16"><div><label class="lbl" for="nc">Name</label><input class="input" id="nc" name="n" placeholder="e.g. Warm interiors" autofocus></div><div><label class="lbl" for="ncd">Description (optional)</label><input class="input" id="ncd" name="d"></div><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-act="closeModal">Cancel</button><button class="btn primary">Create collection</button></div></form>`);
  if(m.t==='rename') return dlg('Rename project',`<form data-form="rename" data-id="${m.id}" class="stack-16"><input class="input" id="rn" name="t" value="${esc(P(m.id).title)}" autofocus><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-act="closeModal">Cancel</button><button class="btn primary">Save</button></div></form>`);
  if(m.t==='caption') return dlg('Edit caption',`<form data-form="caption" data-pid="${m.pid}" data-id="${m.id}" class="stack-16"><input class="input" id="cap" name="t" value="${esc(P(m.pid).board.captions[m.id]||'')}" placeholder="Text only" autofocus><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-act="closeModal">Cancel</button><button class="btn primary">Save</button></div></form>`);
  if(m.t==='confirm') return dlg(m.title,`<p>${m.body}</p>${m.list?`<ul style="padding-left:18px;color:var(--g700)">${m.list.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${m.note?`<p class="muted small">${m.note}</p>`:''}`,`<button class="btn" data-act="closeModal">Cancel</button><button class="btn primary" data-act="confirmYes">${esc(m.yes)}</button>`);
  if(m.t==='proposal') return dlg('Suggested sections',`<p class="muted small" style="margin-bottom:12px">From your ${plural(m.groups.reduce((a,g)=>a+g.items.length,0),'unsorted reference')}. Rename anything, then accept. Nothing is applied until you do. ${an('C19')}</p>${m.groups.map((g,i)=>`<div class="card flat" style="margin-bottom:10px;padding:14px"><input class="input" id="pg-${i}" data-bind="pgname:${i}" value="${esc(g.name)}" aria-label="Section name"><div class="thumbs" style="margin-top:10px">${g.items.map(id=>`<div class="thumb">${ph(R(id),{square:true})}</div>`).join('')}</div></div>`).join('')}`,`<button class="btn" data-act="closeModal">Discard</button><button class="btn primary" data-act="acceptProposal" data-pid="${m.pid}">${ic('check',18)} Accept sections</button>`,true);
  if(m.t==='export'){ const p=P(m.pid); const txt=exportText(p,m.fmt); const miss=credits(p.dir.cur.secs).filter(c=>c.missing);
    return dlg('Export direction',`<div class="seg" style="margin-bottom:12px"><button class="${m.fmt==='md'?'on':''}" data-act="expFmt" data-v="md">Markdown</button><button class="${m.fmt==='txt'?'on':''}" data-act="expFmt" data-v="txt">Plain text</button></div>
      ${miss.length?`<div class="banner" style="margin-bottom:12px">${ic('alert')}<div class="grow small"><b>${plural(miss.length,'reference')} without attribution information.</b> You can still export; check the source before using these images: ${miss.map(c=>esc(c.r.title)).join(', ')}.</div></div>`:''}
      <textarea class="textarea" readonly rows="12" aria-label="Export preview" style="font-family:ui-monospace,Menlo,monospace;font-size:12px">${esc(txt)}</textarea><p class="muted small" style="margin-top:8px">Includes Credits. PDF export comes later (A8). ${an('C24 · O7')}</p>`,
      `<button class="btn" data-act="closeModal">Cancel</button><button class="btn" data-act="copyExport">${ic('copy',18)} Copy</button><button class="btn primary" data-act="downloadExport">${ic('download',18)} Download</button>`,true); }
  return '';
}
function pickerHTML(m,dlg){
  const ctx=m.ctx; const projects=S.projects.slice().sort((a,b)=>b.updated-a.updated); const showP=['explore','addToProject','upload'].includes(ctx); const showC=ctx!=='addToProject';
  const title={explore:'Save to…',collections:'Save to a collection',collectionsBulk:'Add to a collection',collectionsOne:'Add to a collection',addToProject:'Add to a project',upload:'Where should these images go?'}[ctx];
  const row=(dest,name,sub,refsForThumb)=>`<button class="pickrow" data-act="pick" data-dest="${dest}"><span class="pthumb">${refsForThumb&&refsForThumb[0]&&R(refsForThumb[0])?ph(R(refsForThumb[0]),{square:true}):ic(dest[0]==='p'?'projects':'collections')}</span><span class="grow"><span class="t">${esc(name)}</span><div class="muted small">${sub}</div></span>${ic('right',18)}</button>`;
  const creating=m.creating;
  const createRow=(k,l)=>creating===k?`<form class="pickrow create" data-form="pickCreate" data-k="${k}" style="cursor:default"><span class="pthumb">${ic('plus',18)}</span><input class="input" id="pc-${k}" name="n" placeholder="${k==='project'?'What are you creating?':'Collection name'}" autofocus><button class="btn primary sm">Create</button></form>`
    :`<button class="pickrow create" data-act="pickCreate" data-k="${k}"><span class="pthumb">${ic('plus',18)}</span><span class="grow"><span class="t">${l}</span><div class="muted small">Create it and save here in one step</div></span></button>`;
  const body=`<p class="muted small" style="margin-bottom:12px">Choose one destination. ${an('O1 · UXD4 · UXD10 · UXD11')}</p>
    ${showP?`<div class="section-title" style="margin:8px 0 4px">Projects</div>${projects.map(p=>row('p:'+p.id,p.title,plural(p.refs.length,'reference')+' · '+ago(p.updated),pIds(p))).join('')}${createRow('project','New project')}`:''}
    ${showC?`<div class="section-title" style="margin:16px 0 4px">Collections</div>${S.collections.map(c=>row('c:'+c.id,c.name,plural(c.refs.length,'reference'),c.refs)).join('')}${createRow('collection','New collection')}`:''}`;
  return dlg(title,body,`<button class="btn" data-act="closeModal">Cancel</button>`);
}

/* ---------- data actions ---------- */
function linkState(refId,dest){ const [k,id]=dest.split(':'); if(k==='p'){ const p=P(id); return !!p&&p.refs.some(x=>x.id===refId); } const c=C(id); return !!c&&c.refs.includes(refId); }
function link(refId,dest){ const [k,id]=dest.split(':'); if(linkState(refId,dest)) return 'exists'; if(k==='p'){ const p=P(id); p.refs.push({id:refId,note:'',at:Date.now()}); touch(p); } else C(id).refs.push(refId); return 'added'; }
function unlink(refId,dest){ const [k,id]=dest.split(':'); if(k==='p'){ const p=P(id); if(!p) return; p.refs=p.refs.filter(x=>x.id!==refId); p.board.sections.forEach(s=>s.items=s.items.filter(i=>i!==refId)); } else { const c=C(id); if(c) c.refs=c.refs.filter(i=>i!==refId); } }
function refForAsset(assetId){ let r=Object.values(S.refs).find(x=>x.assetId===assetId); if(!r){ const id=uid('r'); r=provRef(id,assetId); S.refs[id]=r; } return r; }
function saveAsset(assetId,dest){ const r=refForAsset(assetId); const res=link(r.id,dest); save(); render();
  if(res==='exists') toast(`Already saved to ${destName(dest)}`);
  else toast(`Saved to ${destName(dest)}`,[{label:'Undo',fn:()=>{unlink(r.id,dest); save(); render(); toast('Save undone');}},{label:'Open',fn:()=>go(destHref(dest))}]); }
function linkMany(ids,dest){ let n=0; ids.forEach(id=>{ if(link(id,dest)==='added') n++; }); save(); render();
  toast(n?`Added ${plural(n,'reference')} to ${destName(dest)}`:`Already in ${destName(dest)}`,n?[{label:'Undo',fn:()=>{ids.forEach(id=>unlink(id,dest)); save(); render();}},{label:'Open',fn:()=>go(destHref(dest))}]:[]); }
function createProject(text,stay){
  const t=text.trim(); const words=t.replace(/^(a|an|the)\s+/i,'').split(/\s+/); let title=words.slice(0,5).join(' '); title=title.charAt(0).toUpperCase()+title.slice(1); if(title.length>42) title=title.slice(0,40)+'…';
  const kw=tokens(t).filter(w=>!['premium','inspired','brand','for','and','the','with','small'].includes(w)).slice(0,3);
  const p={id:uid('p'),title,updated:Date.now(),brief:{description:t,audience:'',mood:'',avoid:'',industry:'',edited:Date.now()},refs:[],board:{sections:[],captions:{}},sugg:kw.length?kw.concat(kw.length>1?[kw.slice(0,2).join(' ')]:[]):['interior','texture'],ins:{cur:null,draft:null,prev:[]},dir:{cur:null,draft:null,prev:[]}};
  S.projects.push(p); save(); if(!stay) go(`#/p/${p.id}/overview`); return p;
}
function usedInfo(p,ids){
  const out=[]; ids.forEach(id=>{ const r=R(id); const sec=p.board.sections.find(s=>s.items.includes(id)); if(sec) out.push(`"${r.title}" is on the moodboard in ${sec.name}`);
    const n=p.ins.cur?p.ins.cur.items.filter(i=>i.ev.includes(id)).length:0; if(n) out.push(`"${r.title}" is cited by ${plural(n,'insight')}`);
    if(p.dir.cur&&p.dir.cur.secs.some(s=>(s.ev||[]).includes(id))) out.push(`"${r.title}" is used in the creative direction`); });
  return out;
}
function doRemove(p,ids){
  const before={refs:JSON.parse(JSON.stringify(p.refs)),secs:JSON.parse(JSON.stringify(p.board.sections))};
  ids.forEach(id=>unlink(id,'p:'+p.id)); touch(p); UI.sel=[]; UI.detail=null; save(); render();
  toast(`Removed ${plural(ids.length,'reference')} from ${p.title}`,[{label:'Undo',fn:()=>{ p.refs=before.refs; p.board.sections=before.secs; save(); render(); toast('Restored'); }}]);
}
function acceptDraft(kind,p){
  if(kind==='ins'){ const cur=p.ins.cur, d=p.ins.draft; const kept=cur.items.filter(i=>(i.edited||i.pinned)&&UI.keep[i.id]!==false).map(i=>Object.assign({},i,{id:uid('i'),kept:true}));
    p.ins.prev.unshift(cur); p.ins.cur=Object.assign({},d,{items:d.items.concat(kept)}); p.ins.draft=null; UI.keep={};
    toast('New version accepted. The previous version is kept.',[{label:'View previous',fn:()=>{UI.insView='prev0'; render();}}]); }
  else { const cur=p.dir.cur, d=p.dir.draft; let keptAny=false;
    const secs=d.secs.map(ds=>{ const cs=cur.secs.find(x=>x.k===ds.k); const pick=UI.secPick[ds.k]||(cs&&cs.edited?'cur':'draft'); if(pick==='cur'&&cs){ keptAny=true; return Object.assign({},cs); } return ds; });
    p.dir.prev.unshift(cur); p.dir.cur=Object.assign({},d,{secs,keptNotice:keptAny}); p.dir.draft=null; UI.secPick={};
    toast('New version accepted. The previous version is kept.'); }
  UI.review=null; touch(p); save(); render();
}

/* ---------- prototype controls (outside the product) ---------- */
function renderProto(){
  let el=$('#proto'); if(!el){ el=document.createElement('div'); el.id='proto'; document.body.appendChild(el); }
  const d=S.demo; const seg=(key,opts)=>`<div class="seg">${opts.map(([v,l])=>`<button class="${String(d[key])===String(v)?'on':''}" data-act="demo" data-k="${key}" data-v="${v}">${l}</button>`).join('')}</div>`;
  el.innerHTML=`<button class="pbtn" data-act="protoToggle" aria-expanded="${UI.proto}">${ic('gear',16)}<span class="plbl">Prototype controls</span></button>${UI.proto?`<div class="ppanel" role="dialog" aria-label="Prototype controls"><p class="pnote"><b>Not part of ATLAS.</b> Switch viewports, data and simulated conditions to review states.</p>
   <h4>Viewport</h4>${seg('viewport',[['fit','Fit window'],['1440','Desktop 1440'],['834','Tablet 834'],['390','Mobile 390']])}
   <h4>Workspace</h4><div class="row wrap" style="gap:6px"><button class="btn sm" data-act="loadSample">Sample workspace</button><button class="btn sm" data-act="loadEmpty">New user (empty)</button></div>
   <h4>Image provider status</h4>${seg('provider',[['ok','Available'],['rate','Rate-limited'],['down','Unavailable'],['error','Error']])}<p class="pnote">Affects searches only. Never makes AI output stale.</p>
   <h4>Provider colour metadata (A18)</h4>${seg('provColours',[['true','Available'],['false','Not permitted']])}
   <h4>Provider images in AI (A2/A18)</h4>${seg('provAI',[['true','Allowed'],['false','Excluded']])}
   <h4>Next AI run</h4>${seg('aiFail',[['false','Succeeds'],['total','Fails'],['partial','Partly fails']])}
   <h4>Sign-in service</h4><div class="seg"><button class="${!UI.authDown?'on':''}" data-act="authDown" data-v="0">Up</button><button class="${UI.authDown?'on':''}" data-act="authDown" data-v="1">Unavailable</button></div>
   <h4>Annotations</h4>${seg('annot',[['false','Off'],['true','Show flow/component tags']])}
   <h4>Reset</h4><button class="btn sm" data-act="resetAll">Reset prototype</button></div>`:''}`;
}
function applyViewport(){
  const v=S.demo.viewport, st=$('#stage'), wrap=$('#devwrap'), fr=$('#frame');
  document.body.classList.toggle('fitmode',v==='fit');
  if(v==='fit'){ st.className='fit'; wrap.style.cssText=''; fr.style.cssText=''; $('#devlabel').textContent=''; return; }
  const W=+v, H={1440:900,834:1112,390:844}[v]; const avail=window.innerWidth-48; const sc=Math.min(1,avail/W);
  st.className=''; wrap.style.width=(W*sc)+'px'; wrap.style.height=(H*sc)+'px'; fr.style.width=W+'px'; fr.style.height=H+'px'; fr.style.transform=`scale(${sc})`;
  $('#devlabel').textContent=`${{1440:'Desktop',834:'Tablet',390:'Mobile'}[v]} · ${W} × ${H}${sc<1?` · shown at ${Math.round(sc*100)}%`:''}`;
}

/* ---------- events ---------- */
const H={
  nav:d=>go(d.href),
  menu:(d,el,e)=>{ e.stopPropagation(); if(UI.menu===d.menu){ UI.menu=null; } else { UI.menu=d.menu; const app=$('.app'); if(app){ const ar=app.getBoundingClientRect(), br=el.getBoundingClientRect(), sc=(ar.width/app.offsetWidth)||1; let top=(br.bottom-ar.top)/sc+4; if(top>app.offsetHeight-320) top=Math.max(8,(br.top-ar.top)/sc-320); const W=app.offsetWidth; let right=Math.max(8,Math.round((ar.right-br.right)/sc)); right=Math.min(right,W-248);
      UI.menuPos=W<600?{sheet:true}:{top:Math.round(top),right}; } } render(); },
  newProject:()=>{ UI.menu=null; UI.modal={t:'newProject'}; render(); },
  example:d=>{ const i=$('#homeBrief'); if(i){ i.value=d.text; i.focus(); } },
  dismissHow:()=>{ S.prefs.howDismissed=true; save(); render(); },
  guideStart:()=>{ S.guide=1; save(); const rp=S.projects.slice().sort((a,b)=>b.updated-a.updated)[0]; if(rp&&S.projects.length) go(`#/p/${rp.id}/overview`); else { render(); const i=$('#homeBrief'); if(i) i.focus(); } },
  guideNext:d=>{ S.guide=+d.step; save(); go(d.href); },
  guideEnd:()=>{ S.guide=null; save(); render(); toast('Guide closed. You can start it again from Home.'); },
  renameProject:d=>{ UI.menu=null; UI.modal={t:'rename',id:d.id}; render(); },
  deleteProject:d=>{ UI.menu=null; const p=P(d.id); UI.modal={t:'confirm',title:'Delete this project?',body:`"${esc(p.title)}" and its brief, moodboard, insights and direction will be deleted.`,list:['References also saved elsewhere stay in your library','Unused uploads are removed after a grace period (A3)'],yes:'Delete project',fn:()=>{ const idx=S.projects.indexOf(p); S.projects.splice(idx,1); save(); go('#/projects'); toast(`Deleted ${p.title}`,[{label:'Undo',fn:()=>{S.projects.splice(idx,0,p); save(); render();}}]); }}; render(); },
  clearPFilter:()=>{ UI.pfilter=''; render(); },
  togglePref:d=>{ S.prefs[d.k]=!S.prefs[d.k]; save(); render(); },
  suggest:d=>needAI(()=>{ const p=P(d.id); simulate('sg'+p.id,900,()=>{ const base=tokens(p.brief.description+' '+p.brief.mood).filter(w=>w.length>3).slice(0,4); const extra=['natural light','handmade texture','quiet interiors','paper packaging']; p.sugg=[...new Set(base.concat(extra))].slice(0,6); toast('Search directions updated'); }); }),
  findq:d=>{ const p=P(d.pid); runSearch(UI.find[p.id],d.q); },
  orient:d=>{ const st=UI.find[d.pid]; st.orient=d.o; if(st.q) runSearch(st,st.q); else render(); },
  retrySearch:d=>{ const st=d.ctx==='find'?UI.find[d.pid]:UI.explore; runSearch(st,st.q,st.cat?CATEGORIES.find(c=>c[0]===st.cat)[1]:null); },
  morePage:d=>{ const st=d.ctx==='find'?UI.find[d.pid]:UI.explore; st.page++; render(); },
  cat:d=>{ const st=UI.explore; st.cat=d.c; runSearch(st,d.c,CATEGORIES.find(c=>c[0]===d.c)[1]); },
  exq:d=>{ UI.explore.cat=null; runSearch(UI.explore,d.q); },
  openAsset:d=>{ UI.detail={asset:d.id,pid:d.pid||null}; UI.menu=null; render(); },
  openRef:d=>{ UI.detail={id:d.id,pid:d.ctx==='library'?null:(d.pid||null)}; UI.menu=null; render(); },
  closeDetail:()=>{ UI.detail=null; render(); },
  viewSource:()=>toast(`Would open the image page on ${PROVIDER} (simulated)`),
  saveAsset:d=>saveAsset(d.id,d.dest),
  picker:d=>{ UI.menu=null; UI.modal={t:'picker',ctx:d.ctx,asset:d.asset||null,refs:d.refs?d.refs.split(','):(d.ctx==='collectionsBulk'?UI.sel.slice():null),creating:null}; render(); },
  pickCreate:d=>{ UI.modal.creating=d.k; render(); },
  pick:d=>doPick(d.dest),
  toastAct:d=>{ const t=UI.toasts.find(x=>x.id===d.id); if(!t) return; UI.toasts=UI.toasts.filter(x=>x.id!==d.id); const a=t.actions[+d.i]; render(); a&&a.fn(); },
  closeModal:()=>{ UI.modal=null; render(); },
  closeModalBg:(d,el,e)=>{ if(e.target===el){ UI.modal=null; render(); } },
  confirmYes:()=>{ const f=UI.modal.fn; UI.modal=null; f(); },
  aiAccept:()=>{ S.consentAI=true; S.consentAt=Date.now(); UI.modal=null; save(); const cb=UI.aiCb; UI.aiCb=null; render(); cb&&cb(); },
  rightsOK:()=>{ if(!$('#rightsChk').checked){ toast('Tick the box to confirm, or cancel.'); return; } S.rightsOK=true; const m=UI.modal; UI.modal=null; save(); startUpload(m.dest,m.files); },
  sampleUpload:d=>startUpload(d.dest,[{name:'roastery_window.jpg',size:3.1},{name:'bean_closeup.png',size:2.2},{name:'kyoto_storefront.jpg',size:2.4},{name:'brand_brief.pdf',size:0.4,type:'application/pdf'},{name:'hero_shoot_raw.jpg',size:48},{name:'cups_on_shelf.jpg',size:4.0,sim:'fail'}]),
  retryUpload:d=>{ const x=UI.queue.find(q=>q.id===d.id); x.retried=true; x.msg=''; processQ(x); },
  retryAll:d=>UI.queue.filter(q=>q.dest===d.dest&&q.status==='failed').forEach(x=>{ x.retried=true; x.msg=''; processQ(x); }),
  removeQ:d=>{ UI.queue=UI.queue.filter(q=>q.id!==d.id); render(); },
  clearQueue:d=>{ UI.queue=UI.queue.filter(q=>q.dest!==d.dest||['checking','uploading','processing','failed'].includes(q.status)); render(); },
  gotoQueue:()=>{ const q=UI.queue.find(x=>['checking','uploading','processing'].includes(x.status)); if(q) go(q.dest[0]==='p'?`#/p/${q.dest.slice(2)}/inspiration/upload`:`#/collections/${q.dest.slice(2)}?upload=1`); },
  srcF:d=>{ const st=d.key[0]==='p'?UI.saved[d.key.slice(2)]:UI.cf[d.key.slice(2)]; st.src=d.src; st.colour=null; render(); },
  colourF:d=>{ const st=d.key[0]==='p'?UI.saved[d.key.slice(2)]:UI.cf[d.key.slice(2)]; st.colour=st.colour===d.c?null:d.c; render(); },
  clearF:d=>{ const st=d.key[0]==='p'?UI.saved[d.key.slice(2)]:UI.cf[d.key.slice(2)]; st.src='all'; st.colour=null; render(); },
  selectMode:()=>{ UI.selectMode=!UI.selectMode; UI.sel=[]; render(); },
  toggleSel:d=>{ UI.sel=UI.sel.includes(d.id)?UI.sel.filter(x=>x!==d.id):UI.sel.concat(d.id); render(); },
  clearSel:()=>{ UI.sel=[]; UI.selectMode=false; render(); },
  removeRefs:d=>{ const p=P(d.pid); const ids=d.ids?d.ids.split(','):UI.sel.slice(); if(!ids.length) return; const info=usedInfo(p,ids);
    if(info.length){ UI.modal={t:'confirm',title:`Remove ${plural(ids.length,'reference')} from ${esc(p.title)}?`,body:'This is used elsewhere in the project:',list:info,note:'Moodboard items are removed. Insights and direction are marked out of date, not changed. The image stays in your library if it is used elsewhere. You can undo.',yes:'Remove',fn:()=>{ UI.selectMode=false; doRemove(p,ids); }}; render(); }
    else { UI.selectMode=false; doRemove(p,ids); } },
  removeFromColl:d=>{ unlink(d.id,'c:'+d.cid); save(); render(); toast(`Removed from ${C(d.cid).name}`,[{label:'Undo',fn:()=>{link(d.id,'c:'+d.cid); save(); render();}}]); },
  collUpload:d=>{ UI.collUpload[d.id]=!UI.collUpload[d.id]; render(); },
  deleteCollection:d=>{ const c=C(d.id); UI.modal={t:'confirm',title:'Delete this collection?',body:`"${esc(c.name)}" will be deleted. References stay in any project or collection that uses them.`,yes:'Delete collection',fn:()=>{ const i=S.collections.indexOf(c); S.collections.splice(i,1); save(); go('#/collections'); toast(`Deleted ${c.name}`,[{label:'Undo',fn:()=>{S.collections.splice(i,0,c); save(); render();}}]); }}; render(); },
  newCollection:()=>{ UI.modal={t:'newCollection'}; render(); },
  mbBadges:()=>{ UI.mbBadges=!UI.mbBadges; render(); },
  addSection:d=>{ const p=P(d.pid); const s={id:uid('s'),name:'New section',note:'',items:[]}; p.board.sections.push(s); UI.edit='sec:'+s.id; touch(p); save(); render(); },
  editSec:d=>{ UI.menu=null; UI.edit='sec:'+d.sid; render(); },
  editSecNote:d=>{ UI.menu=null; UI.edit='note:'+d.sid; render(); },
  deleteSec:d=>{ UI.menu=null; const p=P(d.pid); const i=p.board.sections.findIndex(s=>s.id===d.sid); const s=p.board.sections[i]; p.board.sections.splice(i,1); touch(p); save(); render();
    toast(`Deleted section "${s.name}". ${plural(s.items.length,'image')} moved to Unsorted.`,[{label:'Undo',fn:()=>{p.board.sections.splice(i,0,s); save(); render();}}]); },
  moveTo:d=>{ UI.menu=null; const p=P(d.pid); moveItem(p,d.id,d.sid,null); if(d.sid==='tray') toast('Removed from the board. Still saved in the project.'); },
  moveBy:d=>{ UI.menu=null; const p=P(d.pid); const s=p.board.sections.find(x=>x.items.includes(d.id)); const i=s.items.indexOf(d.id), j=i+(+d.d); if(j<0||j>=s.items.length) return render(); s.items.splice(i,1); s.items.splice(j,0,d.id); touch(p); save(); render(); },
  caption:d=>{ UI.menu=null; UI.modal={t:'caption',pid:d.pid,id:d.id}; render(); },
  groupForMe:d=>needAI(()=>{ const p=P(d.pid); const on=onBoard(p); const tray=pIds(p).filter(i=>!on.has(i));
    if(!tray.length){ toast('Everything is already on the board.'); return; }
    simulate('mb'+p.id,1100,()=>{ const names={interior:'Interiors',ceramic:'Ceramics',cup:'Cups and rituals',packaging:'Packaging',texture:'Textures',type:'Type and lettering',botanical:'Botanicals',light:'Light'}; const g={}; tray.forEach(id=>{ const k=R(id).kind; (g[k]=g[k]||[]).push(id); });
      UI.modal={t:'proposal',pid:p.id,groups:Object.keys(g).map(k=>({name:names[k]||'Other',items:g[k]}))}; }); }),
  acceptProposal:d=>{ const p=P(d.pid); UI.modal.groups.forEach(g=>{ const ex=p.board.sections.find(s=>s.name.toLowerCase()===g.name.toLowerCase()); if(ex) ex.items.push(...g.items); else p.board.sections.push({id:uid('s'),name:g.name||'Section',note:'',items:g.items}); }); UI.modal=null; touch(p); save(); render(); toast('Sections added. Your existing sections were not changed.'); },
  genIns:d=>needAI(()=>{ const p=P(d.pid); const partial=S.demo.aiFail==='partial'; if(partial) S.demo.aiFail=false;
    simulate('ins'+p.id,1500,()=>{ const s=genInsights(p,0); if(partial){ s.items=s.items.filter(i=>i.type!=='gap'); s.partial=true; } p.ins.cur=s; touch(p); if(S.guide===4){} }); }),
  retryPartial:d=>{ const p=P(d.pid); simulate('ins'+p.id,900,()=>{ const full=genInsights(p,p.ins.cur.v||0); p.ins.cur.items=p.ins.cur.items.concat(full.items.filter(i=>i.type==='gap')); p.ins.cur.partial=false; }); },
  updIns:d=>{ const p=P(d.pid); const go2=()=>needAI(()=>simulate('ins'+p.id,1500,()=>{ p.ins.draft=genInsights(p,(p.ins.prev.length+1)); touch(p); toast('Draft ready to review',[{label:'Review',fn:()=>{UI.review='ins'; render();}}]); }));
    if(p.ins.draft){ UI.modal={t:'confirm',title:'Replace the waiting draft?',body:'A draft is already waiting for review. Creating a new one replaces it. Your current version is not affected.',yes:'Replace draft',fn:go2}; render(); } else go2(); },
  review:d=>{ UI.review=d.kind; UI.cmp='sbs'; render(); $('#content').scrollTop=0; },
  closeReview:()=>{ UI.review=null; render(); },
  cmp:d=>{ UI.cmp=d.v; render(); },
  keep:(d,el)=>{ UI.keep[d.id]=el.checked; },
  pick:d=>{ if(d.k){ UI.secPick[d.k]=d.v; render(); } else doPick(d.dest); },
  accept:d=>acceptDraft(d.kind,P(d.pid)),
  discard:d=>{ const p=P(d.pid); const key=d.kind==='ins'?'ins':'dir'; const dr=p[key].draft; p[key].draft=null; UI.review=null; save(); render(); toast('Draft discarded. Your current version is unchanged.',[{label:'Undo',fn:()=>{p[key].draft=dr; save(); render();}}]); },
  vsel:d=>{ if(d.kind==='ins') UI.insView=d.v; else UI.dirView=d.v; render(); },
  pinIns:d=>{ const it=P(d.pid).ins.cur.items.find(i=>i.id===d.id); it.pinned=!it.pinned; save(); render(); },
  dismissIns:d=>{ const p=P(d.pid); const it=p.ins.cur.items.find(i=>i.id===d.id); it.dismissed=!it.dismissed; save(); render(); if(it.dismissed) toast('Insight dismissed. It will not be used in the direction.',[{label:'Undo',fn:()=>{it.dismissed=false; save(); render();}}]); },
  editIns:d=>{ UI.edit='ins:'+d.id; render(); },
  cancelEdit:()=>{ UI.edit=null; render(); },
  genDir:d=>needAI(()=>{ const p=P(d.pid); simulate('dir'+p.id,1600,()=>{ p.dir.cur=genDirection(p,0); touch(p); }); }),
  updDir:d=>{ const p=P(d.pid); const go2=()=>needAI(()=>simulate('dir'+p.id,1600,()=>{ p.dir.draft=genDirection(p,p.dir.prev.length+1); touch(p); toast('Draft ready to review',[{label:'Review',fn:()=>{UI.review='dir'; render();}}]); }));
    if(p.dir.draft){ UI.modal={t:'confirm',title:'Replace the waiting draft?',body:'A draft is already waiting for review. Creating a new one replaces it.',yes:'Replace draft',fn:go2}; render(); } else go2(); },
  editSecDir:d=>{ UI.edit='dsec:'+d.k; UI.secProp=null; render(); },
  secProp:d=>needAI(()=>{ const p=P(d.pid); const s=p.dir.cur.secs.find(x=>x.k===d.k); simulate('sp'+p.id,800,()=>{ UI.secProp={k:d.k,text:altSection(p,d.k,s.text)}; }); }),
  keepSec:()=>{ UI.secProp=null; render(); toast('Kept your current text.'); },
  useSec:d=>{ const p=P(d.pid); const cur=p.dir.cur; p.dir.prev.unshift(JSON.parse(JSON.stringify(cur))); const s=cur.secs.find(x=>x.k===UI.secProp.k); s.text=UI.secProp.text; s.edited=false; cur.at=Date.now(); UI.secProp=null; save(); render(); toast('Section replaced. The previous version is kept.'); },
  dismissKept:d=>{ P(d.pid).dir.cur.keptNotice=false; save(); render(); },
  export:d=>{ UI.modal={t:'export',pid:d.pid,fmt:'md'}; render(); },
  expFmt:d=>{ UI.modal.fmt=d.v; render(); },
  copyExport:()=>{ const t=exportText(P(UI.modal.pid),UI.modal.fmt); (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('Copied to clipboard'),()=>toast("Copy isn't available here. Select the text and copy it instead.")); },
  downloadExport:()=>{ const p=P(UI.modal.pid), f=UI.modal.fmt; try{ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([exportText(p,f)],{type:'text/plain'})); a.download=p.title.replace(/\W+/g,'-').toLowerCase()+'-direction.'+(f==='md'?'md':'txt'); document.body.appendChild(a); a.click(); a.remove(); UI.modal=null; render(); toast('Exported with credits'); }catch(e){ toast("Couldn't export. Use Copy instead."); } },
  showAll:d=>{ UI.showAll[d.g]=!UI.showAll[d.g]; render(); },
  signOut:()=>{ S.signedIn=false; UI.menu=null; UI.detail=null; save(); go('#/login'); },
  loginTab:d=>{ UI.loginTab=d.v; UI.loginErr=''; render(); },
  verified:()=>{ const name=UI.verifyName; S=emptyState(S); if(name) S.user.name=name; S.user.email=UI.verify; S.signedIn=true; UI.verify=false; save(); go('#/home'); },
  backToLogin:()=>{ UI.verify=false; render(); },
  scrollTo:d=>{ const el=document.getElementById(d.id); if(el) el.scrollIntoView({behavior:'smooth',block:'start'}); },
  revokeAI:()=>{ S.consentAI=false; save(); render(); toast('AI disclosure revoked. You will be asked again before any AI action.'); },
  resetRights:()=>{ S.rightsOK=false; save(); render(); },
  protoToggle:()=>{ UI.proto=!UI.proto; renderProto(); },
  demo:d=>{ let v=d.v; if(v==='true') v=true; else if(v==='false') v=false; S.demo[d.k]=v; save(); if(d.k==='viewport') applyViewport(); render(); },
  authDown:d=>{ UI.authDown=d.v==='1'; render(); },
  loadSample:()=>{ const v=S.demo.viewport,a=S.demo.annot; S=sampleState(); S.demo.viewport=v; S.demo.annot=a; resetUI(); save(); go('#/home'); },
  loadEmpty:()=>{ S=emptyState(S); resetUI(); save(); go('#/home'); },
  resetAll:()=>{ try{localStorage.removeItem(KEY);}catch(e){} S=sampleState(); resetUI(); save(); applyViewport(); go('#/home'); }
};
function resetUI(){ Object.assign(UI,{modal:null,detail:null,menu:null,find:{},explore:{q:'',cat:null,status:'idle',page:1,results:[]},saved:{},cf:{},sel:[],selectMode:false,queue:[],gen:{},err:{},review:null,keep:{},secPick:{},insView:'current',dirView:'current',edit:null,secProp:null}); }
function doPick(dest){
  const m=UI.modal; UI.modal=null;
  if(m.ctx==='upload'){ render(); go(dest[0]==='p'?`#/p/${dest.slice(2)}/inspiration/upload`:`#/collections/${dest.slice(2)}?upload=1`); return; }
  if(m.asset){ saveAsset(m.asset,dest); return; }
  if(m.refs){ UI.selectMode=false; UI.sel=[]; linkMany(m.refs,dest); return; }
  render();
}

document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');
  if(UI.menu&&!e.target.closest('.menu')&&!(el&&el.dataset.act==='menu')){ UI.menu=null; if(!el){ render(); return; } }
  if(!el) return;
  const act=el.dataset.act;
  if(act==='closeModalBg'&&e.target!==el) return; // clicks inside a dialog are not backdrop clicks
  if(act!=='keep'&&!(el.type==='radio'||el.type==='checkbox')) e.preventDefault();
  const fn=H[act]; if(fn) fn(el.dataset,el,e);
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.matches('input[type=file][data-upload]')){ const files=[...t.files].map(f=>({name:f.name,size:f.size/1048576,type:f.type,blob:f.type.startsWith('image/')?URL.createObjectURL(f):null})); if(files.length) startUpload(t.dataset.upload,files); t.value=''; return; }
  if(t.dataset.act==='pick'&&t.dataset.k){ UI.secPick[t.dataset.k]=t.dataset.v; render(); }
  if(t.dataset.bind&&t.dataset.bind.startsWith('brief:')) render();
});
let saveT;
function savedState(id,txt){ const el=document.getElementById(id); if(el) el.innerHTML=txt; }
document.addEventListener('input',e=>{
  const t=e.target, b=t.dataset.bind; if(!b) return;
  const parts=b.split(':');
  if(b==='pfilter'){ UI.pfilter=t.value; clearTimeout(saveT); saveT=setTimeout(render,250); return; }
  if(parts[0]==='pgname'){ UI.modal.groups[+parts[1]].name=t.value; return; }
  let ind=null;
  if(parts[0]==='brief'){ const p=P(parts[1]); p.brief[parts[2]]=t.value; p.brief.edited=Date.now(); touch(p); ind='bsave'; }
  if(parts[0]==='note'){ const p=P(parts[1]); const x=p.refs.find(y=>y.id===parts[2]); if(x) x.note=t.value; ind='nsave'; }
  if(parts[0]==='dsec'){ const p=P(parts[1]); const s=p.dir.cur.secs.find(x=>x.k===parts[2]); s.text=t.value; s.edited=true; ind='dsave'; }
  if(parts[0]==='user'){ S.user[parts[1]]=t.value; ind='usave'; }
  if(ind){ savedState(ind,`<span class="spinner" style="width:12px;height:12px;border-width:2px"></span> Saving…`); clearTimeout(saveT); saveT=setTimeout(()=>{ save(); savedState(ind,`${ic('check',14)} Saved`); },500); }
});
document.addEventListener('submit',e=>{
  e.preventDefault(); const f=e.target, fd=new FormData(f), k=f.dataset.form;
  if(k==='gsearch'){ const q=(fd.get('q')||'').trim(); if(q) go('#/search?q='+encodeURIComponent(q)); return; }
  if(k==='home'){ const t=(fd.get('brief')||'').trim(); if(!t){ toast('Tell us a little about what you are creating.'); $('#homeBrief').focus(); return; } createProject(t); return; }
  if(k==='newProject'){ const t=(fd.get('t')||'').trim(); if(!t){ UI.modal.err='Tell us a little about what you are creating.'; render(); return; } UI.modal=null; createProject(t); return; }
  if(k==='newCollection'){ const n=(fd.get('n')||'').trim(); if(!n) return; const c={id:uid('c'),name:n,desc:(fd.get('d')||'').trim(),refs:[],at:Date.now()}; S.collections.push(c); UI.modal=null; save(); go('#/collections/'+c.id); toast(`Created ${n}`); return; }
  if(k==='rename'){ const t=(fd.get('t')||'').trim(); if(t){ P(f.dataset.id).title=t; save(); } UI.modal=null; render(); return; }
  if(k==='caption'){ const p=P(f.dataset.pid); const t=(fd.get('t')||'').trim(); if(t) p.board.captions[f.dataset.id]=t; else delete p.board.captions[f.dataset.id]; UI.modal=null; save(); render(); return; }
  if(k==='renameSec'){ const p=P(f.dataset.pid); const s=p.board.sections.find(x=>x.id===f.dataset.sid); s.name=(fd.get('name')||'').trim()||s.name; UI.edit=null; save(); render(); return; }
  if(k==='secNote'){ const p=P(f.dataset.pid); const s=p.board.sections.find(x=>x.id===f.dataset.sid); s.note=(fd.get('note')||'').trim(); UI.edit=null; save(); render(); return; }
  if(k==='editIns'){ const p=P(f.dataset.pid); const it=p.ins.cur.items.find(i=>i.id===f.dataset.id); const t=(fd.get('t')||'').trim(); if(t&&t!==it.headline){ it.headline=t; it.edited=true; } UI.edit=null; save(); render(); return; }
  if(k==='find'){ const p=P(f.dataset.pid); const q=(fd.get('q')||'').trim(); if(q) runSearch(UI.find[p.id],q); return; }
  if(k==='explore'){ const q=(fd.get('q')||'').trim(); if(q){ UI.explore.cat=null; runSearch(UI.explore,q); } return; }
  if(k==='pickCreate'){ const n=(fd.get('n')||'').trim(); if(!n) return; const m=UI.modal; let dest;
    if(f.dataset.k==='project'){ const p=createProject(n,true); dest='p:'+p.id; } else { const c={id:uid('c'),name:n,desc:'',refs:[],at:Date.now()}; S.collections.push(c); dest='c:'+c.id; }
    save(); doPick(dest); return; }
  if(k==='login'){ const em=(fd.get('email')||'').trim(); if(UI.authDown){ UI.loginErr="We can't sign you in right now. Try again shortly."; render(); return; }
    if(!/^\S+@\S+\.\S+$/.test(em)){ UI.loginErr='Enter a valid email address.'; render(); return; }
    if(UI.loginTab==='up'){ if(em==='taken@example.com'){ UI.loginErr='That account already exists. Sign in instead.'; render(); return; } UI.loginErr=''; UI.verify=em; UI.verifyName=(fd.get('name')||'').trim(); render(); return; }
    UI.loginErr=''; S.signedIn=true; save(); go('#/home'); return; }
});
['dragstart','dragend','dragover','dragleave','drop'].forEach(ev=>document.addEventListener(ev,e=>{
  if(ev==='dragstart'){ const t=e.target.closest&&e.target.closest('[data-drag]'); if(!t) return; UI.dragId=t.dataset.drag; try{ e.dataTransfer.setData('text/plain',t.dataset.drag); e.dataTransfer.effectAllowed='move'; }catch(x){} t.classList.add('dragging'); return; }
  if(ev==='dragend'){ document.querySelectorAll('.dragging,.over').forEach(x=>x.classList.remove('dragging','over')); setTimeout(()=>{ UI.dragId=null; },0); return; }
  const z=e.target.closest&&e.target.closest('[data-drop],[data-dropzone]'); if(!z) return;
  if(ev==='dragover'){ e.preventDefault(); z.classList.add('over'); return; }
  if(ev==='dragleave'){ if(!z.contains(e.relatedTarget)) z.classList.remove('over'); return; }
  if(ev==='drop'){ e.preventDefault(); z.classList.remove('over');
    if(z.dataset.dropzone){ const files=[...(e.dataTransfer.files||[])].map(f=>({name:f.name,size:f.size/1048576,type:f.type,blob:f.type.startsWith('image/')?URL.createObjectURL(f):null})); if(files.length) startUpload(z.dataset.dropzone,files); return; }
    const id=(e.dataTransfer&&e.dataTransfer.getData('text/plain'))||UI.dragId; const r=route(); const p=P(r.pid); if(!p||!id) return; const before=e.target.closest('[data-drag]');
    moveItem(p,id,z.dataset.drop,before&&before.dataset.drag!==id?before.dataset.drag:null); }
}));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){ if(UI.modal){ UI.modal=null; render(); } else if(UI.detail){ UI.detail=null; render(); } else if(UI.menu){ UI.menu=null; render(); } else if(UI.proto){ UI.proto=false; renderProto(); } }
  if((e.key==='Enter'||e.key===' ')&&e.target.matches('.ph[data-act],label.btn')){ e.preventDefault(); e.target.click(); }
});
window.addEventListener('hashchange',()=>{ UI.detail=null; UI.menu=null; UI.review=null; UI.edit=null; UI.secProp=null; UI.insView='current'; UI.dirView='current'; if(!location.hash.includes('/inspiration/saved')){ UI.selectMode=false; UI.sel=[]; } render(); });
window.addEventListener('beforeunload',e=>{ if(UI.queue.some(q=>['checking','uploading','processing'].includes(q.status))){ e.preventDefault(); e.returnValue=''; } });
window.addEventListener('resize',applyViewport);

/* ---------- boot ---------- */
S=load()||sampleState();
if(!location.hash) history.replaceState(null,'','#/home');
applyViewport(); render();
