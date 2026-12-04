/* ATLAS prototype: sample data and pure helpers. Representative data only.
   No real provider: provider images are "[Provider]" placeholders (D14). */
'use strict';
const PROVIDER = '[Provider]';
const THRESHOLD = 6; // placeholder for A7 (minimum usable references)
const LIMIT_MB = 20; // placeholder for A14 (upload size limit)
const DAY = 864e5, HOUR = 36e5;

// Grayscale tone per colour name (lo-fi: colours are shown as named grey swatches)
const TONE = { // strictly neutral greys (R=G=B): the wireframe introduces no hue
  'Warm beige':'#D6D6D6','Cedar brown':'#848484','Off-white':'#F1F1F1','Matcha green':'#9C9C9C','Stone grey':'#A8A8A8',
  'Rice white':'#EFEFEF','Ink black':'#1C1C1C','Charcoal':'#3A3A3A','Clay':'#969696','Linen':'#DFDFDF',
  'Kraft brown':'#929292','Moss green':'#7E7E7E','Graphite':'#555555','Paper white':'#F5F5F5','Glaze blue-grey':'#919191',
  'Blossom pink':'#D4D4D4','Terracotta':'#838383'
};

// The licensed-provider catalogue (simulated search results). ids are provider_asset_ids.
const CATALOGUE = [
 ['a01','Cedar counter in a small café','interior',['wood','minimal','interior','cafe','kyoto'],['Warm beige','Cedar brown','Off-white'],'K. Tanaka',0.8],
 ['a02','Matcha whisk and bowl','ceramic',['matcha','ceramic','minimal','green'],['Matcha green','Stone grey','Off-white'],'M. Ito',1],
 ['a03','Washi paper coffee bag','packaging',['packaging','washi','minimal','paper'],['Rice white','Ink black'],'S. Mori',0.75,true],
 ['a05','Hand-thrown cup on linen','cup',['ceramic','texture','light','cup'],['Clay','Linen','Off-white'],'A. Sato',0.8],
 ['a06','Morning light through shoji','light',['light','minimal','interior','morning'],['Off-white','Warm beige'],'H. Kimura',0.66],
 ['a07','Minimal kanji signage','type',['typography','minimal','sign'],['Ink black','Off-white'],'Y. Abe',1],
 ['a09','Stone basin and moss','botanical',['stone','botanical','texture','garden'],['Moss green','Stone grey'],'R. Ono',1.33],
 ['a10','Pour-over at the counter','cup',['cafe','light','wood','coffee'],['Cedar brown','Charcoal'],'T. Fujita',0.8],
 ['a11','Earthenware texture close-up','texture',['texture','ceramic'],['Clay','Charcoal'],'N. Hayashi',1],
 ['a13','Tea house garden path','botanical',['botanical','stone','kyoto','garden'],['Moss green','Stone grey','Off-white'],'E. Nakamura',0.66],
 ['a15','Studio shelves of bisqueware','ceramic',['ceramic','studio','interior'],['Clay','Off-white'],'L. Brandt',0.8],
 ['a16','Glaze test tiles','texture',['texture','ceramic','glaze'],['Glaze blue-grey','Clay'],'P. Novak',1],
 ['a18','Kiln at dusk','light',['light','studio','ceramic'],['Charcoal','Terracotta'],'D. Okafor',1.33],
 ['a19','Clay hands at the wheel','ceramic',['ceramic','hands','people','studio'],['Clay','Linen'],'J. Silva',0.8,true],
 ['a21','Cherry blossom close-up','botanical',['botanical','spring','blossom'],['Blossom pink','Off-white'],'C. Lee',0.75],
 ['a30','Roastery floor with jute sacks','interior',['coffee','interior','texture','roastery'],['Kraft brown','Charcoal'],'F. Ruiz',1.33],
 ['a31','Single-origin label system','packaging',['packaging','typography','label','coffee'],['Off-white','Ink black'],'G. Weber',0.8],
 ['a32','Ceramic dripper on oak','cup',['ceramic','wood','coffee','minimal'],['Off-white','Cedar brown'],'I. Kato',1],
 ['a33','Quiet tasting room','interior',['interior','minimal','light','cafe'],['Warm beige','Off-white'],'B. Hughes',0.66],
 ['a34','Hand-lettered price card','type',['typography','sign','cafe','handmade'],['Paper white','Graphite'],'O. Mensah',0.75],
 ['a35','Bamboo leaves in rain','botanical',['botanical','green','texture'],['Moss green','Charcoal'],'Q. Tran',0.8],
 ['a36','Tin canisters on a shelf','packaging',['packaging','tin','coffee','minimal'],['Stone grey','Off-white'],'U. Varga',1,true],
 ['a37','Linen apron and towel','texture',['texture','linen','handmade'],['Linen','Off-white'],'V. Costa',1],
 ['a38','Tea bowl from above','ceramic',['ceramic','matcha','green','minimal'],['Matcha green','Clay'],'W. Park',1],
 ['a39','Paper lantern at dusk','light',['light','kyoto','paper'],['Warm beige','Charcoal'],'X. Mori',0.66],
 ['a40','Sans-serif menu board','type',['typography','cafe','minimal','menu'],['Off-white','Ink black'],'Z. Haddad',1.33],
 ['a41','Kraft box with wax seal','packaging',['packaging','paper','handmade'],['Kraft brown','Terracotta'],'H. Berg',0.8],
 ['a42','Gravel garden lines','texture',['texture','stone','garden','minimal'],['Stone grey','Off-white'],'K. Sato',1.33],
 ['a43','Steam over a cup at dawn','cup',['coffee','light','morning','cup'],['Charcoal','Warm beige'],'L. Ito',0.8],
 ['a44','Oak bench by a window','interior',['wood','interior','light','minimal'],['Cedar brown','Off-white'],'M. Diaz',1],
 ['a45','Indigo-dyed noren curtain','texture',['texture','kyoto','fabric'],['Charcoal','Glaze blue-grey'],'N. Abe',0.75],
 ['a46','Pressed flowers on card','botanical',['botanical','paper','spring','handmade'],['Blossom pink','Paper white'],'P. Rossi',0.8]
].map(([id,title,kind,tags,colours,creator,ar,usageMissing])=>({id,title,kind,tags,colours,creator,ar,usageMissing:!!usageMissing}));
const CAT = Object.fromEntries(CATALOGUE.map(c=>[c.id,c]));

// Explore categories: 6-8 broad visual categories, neutral placeholders until a provider is selected (UXD6)
const CATEGORIES = [
 ['Category 1',['interior']],['Category 2',['ceramic']],['Category 3',['packaging']],['Category 4',['botanical']],
 ['Category 5',['typography']],['Category 6',['texture']],['Category 7',['light']],['Category 8',['cafe','coffee']]
];

function provRef(id, assetId, extra){ const c=CAT[assetId]; return Object.assign({id,source:'provider',assetId,title:c.title,kind:c.kind,tags:c.tags.slice(),colours:c.colours.slice(),creator:c.creator,ar:c.ar,usageMissing:c.usageMissing,unavailable:false,licence:PROVIDER+' licence',restrictions:c.usageMissing?null:'No restrictions declared by the provider'}, extra||{}); }
function upRef(id, title, kind, tags, colours, filename, ar, credit){ return {id,source:'upload',title,kind,tags,colours,filename,ar,credit:credit||'',rightsAt:Date.now()-5*DAY,sizeMB:2.4,unavailable:false}; }

function sampleState(){
  const now=Date.now();
  const refs={};
  const add=r=>{refs[r.id]=r;};
  add(provRef('r1','a01')); add(provRef('r2','a02')); add(provRef('r3','a03'));
  add(upRef('r4','Kyoto café storefront (own photo)','interior',['kyoto','cafe','wood','interior'],['Charcoal','Cedar brown','Warm beige'],'kyoto_storefront.jpg',1.33,'Photo by our team, 2026'));
  add(provRef('r5','a05')); add(provRef('r6','a06')); add(provRef('r7','a07'));
  add(upRef('r8','Competitor packaging (shelf scan)','packaging',['packaging','coffee'],['Kraft brown','Ink black'],'shelf_scan_03.png',0.75));
  add(provRef('r9','a09')); add(provRef('r10','a10')); add(provRef('r11','a11'));
  add(upRef('r12','Logo direction sketches','type',['typography','sketch','handmade'],['Graphite','Paper white'],'logo_sketches.jpg',1.33));
  add(provRef('r13','a13'));
  add(upRef('r14','Ceramic cup prototypes','ceramic',['ceramic','cup','handmade'],['Clay','Off-white'],'cup_protos.jpg',1));
  add(provRef('r15','a15')); add(provRef('r16','a16'));
  add(upRef('r17','Current studio logo','type',['typography','logo'],['Ink black','Paper white'],'studio_logo_2024.png',1));
  add(provRef('r18','a18')); add(provRef('r19','a19'));
  add(upRef('r20','Market stall setup','interior',['interior','market','wood'],['Cedar brown','Linen'],'market_stall.jpg',1.33));
  add(provRef('r21','a21'));
  add(upRef('r22','Product flat lay','packaging',['packaging','spring','paper'],['Paper white','Blossom pink'],'flatlay_v2.jpg',0.8));

  const pr=(ids,base)=>ids.map((id,i)=>({id,note:'',at:base+i*60000}));
  const p1={id:'p1',title:'Japanese Coffee',updated:now-2*HOUR,
    brief:{description:'A premium Japanese-inspired coffee brand for a small roastery opening in 2027. Calm, handmade and warm rather than flashy.',audience:'Design-literate coffee drinkers, 25–45',mood:'calm, warm, crafted',avoid:'neon, glossy plastics, cartoon mascots',industry:'Food and beverage',edited:now-3*DAY},
    refs:pr(['r1','r2','r3','r4','r5','r6','r7','r8','r9','r10','r11','r12'],now-4*DAY),
    board:{sections:[{id:'s1',name:'Interiors',note:'Small, quiet, wood-led spaces.',items:['r1','r6','r4']},{id:'s2',name:'Ceramics and cups',note:'',items:['r2','r5','r11']},{id:'s3',name:'Packaging',note:'Paper first. No gloss.',items:['r3','r8']}],captions:{r1:'Counter height and grain',r3:'Washi texture'}},
    sugg:['minimal wood interiors','matcha tones','washi packaging','Kyoto cafés','ceramic cups','morning light'],
    ins:{cur:null,draft:null,prev:[]},dir:{cur:null,draft:null,prev:[]}};
  p1.refs[0].note='Love the cedar grain at counter height.';
  const p2={id:'p2',title:'Ceramics studio rebrand',updated:now-DAY,
    brief:{description:'Refresh the identity of a small ceramics studio that sells online and at markets.',audience:'Gift buyers and collectors',mood:'earthy, honest, studio-made',avoid:'corporate, glossy',industry:'Craft retail',edited:now-2*DAY},
    refs:pr(['r15','r16','r17','r18','r19','r20','r5','r11'],now-2*DAY),board:{sections:[],captions:{}},
    sugg:['studio ceramics','glaze textures','handmade logo','market stall'],ins:{cur:null,draft:null,prev:[]},dir:{cur:null,draft:null,prev:[]}};
  const p3={id:'p3',title:'Spring campaign moodboard',updated:now-6*DAY,
    brief:{description:'A light, optimistic spring campaign for a stationery shop.',audience:'',mood:'',avoid:'',industry:'',edited:now-7*DAY},
    refs:pr(['r21','r22','r6'],now-7*DAY),board:{sections:[],captions:{}},sugg:['spring botanicals','pressed flowers','flat lay packaging'],
    ins:{cur:null,draft:null,prev:[]},dir:{cur:null,draft:null,prev:[]}};

  const st={v:1,signedIn:true,user:{name:'Alex Rivera',email:'alex@studio.example'},consentAI:true,consentAt:now-5*DAY,rightsOK:true,
    prefs:{designTerms:false,stepper:true,howDismissed:false},guide:null,
    demo:{provider:'ok',provColours:true,provAI:true,aiFail:false,annot:false,viewport:'fit'},
    refs,projects:[p1,p2,p3],
    collections:[{id:'c1',name:'Warm interiors',desc:'Spaces to reference across projects',refs:['r1','r4','r6','r20'],at:now-3*DAY},
                 {id:'c2',name:'Packaging references',desc:'',refs:['r3','r8','r22'],at:now-5*DAY},
                 {id:'c3',name:'Typography',desc:'Lettering and signage',refs:['r7','r12'],at:now-9*DAY}]};
  // Seed P1 AI output from 12 references, then add 2 more and let one image disappear so it is stale (UXD1).
  window.S=st;
  const set=genInsights(p1,0); set.at=now-2*DAY;
  set.items.find(i=>i.type==='idea').pinned=true;
  const ed=set.items.find(i=>i.type==='look'); ed.headline='Calm, warm and quietly handmade'; ed.edited=true;
  p1.ins.cur=set;
  const dir=genDirection(p1,0); dir.at=now-2*DAY+HOUR;
  dir.secs[0].text='Japanese Coffee should feel like a quiet morning ritual: warm wood, hand-thrown cups and soft light. Craft over polish, always.'; dir.secs[0].edited=true;
  p1.dir.cur=dir;
  refs.r10.unavailable=true; // became permanently unavailable after generation
  p1.refs.push({id:'r13',note:'',at:now-DAY},{id:'r14',note:'Our own prototypes, round 2.',at:now-DAY+6e5});
  return st;
}
function emptyState(prev){
  const now=Date.now();
  return {v:1,signedIn:true,user:{name:'Alex Rivera',email:'alex@studio.example'},consentAI:false,consentAt:null,rightsOK:false,
    prefs:{designTerms:false,stepper:true,howDismissed:false},guide:null,
    demo:Object.assign({provider:'ok',provColours:true,provAI:true,aiFail:false,annot:false,viewport:'fit'},prev?{annot:prev.demo.annot,viewport:prev.demo.viewport}:{}),
    refs:{},projects:[],collections:[],createdAt:now};
}

// ---------- derived helpers ----------
const R=id=>S.refs[id];
const P=id=>S.projects.find(p=>p.id===id);
const C=id=>S.collections.find(c=>c.id===id);
function colOf(ref){ if(!ref) return null; if(ref.source==='provider'&&!S.demo.provColours) return null; return ref.colours&&ref.colours.length?ref.colours:null; }
function aiOK(ref){ return !!ref && !ref.unavailable && (ref.source==='upload'||S.demo.provAI); }
function pIds(p){ return p.refs.map(x=>x.id); }
function onBoard(p){ const s=new Set(); p.board.sections.forEach(sec=>sec.items.forEach(i=>s.add(i))); return s; }
function usable(p){ return p.refs.filter(x=>aiOK(R(x.id))).length; }
function snap(p){ return {refs:pIds(p),brief:p.brief.edited,gone:p.refs.filter(x=>R(x.id).unavailable).map(x=>x.id)}; }
// Staleness: brief or saved-reference changes, plus permanent image loss. Never a temporary provider outage (UXD1).
function reasons(p,sn){
  if(!sn) return [];
  const now=pIds(p), out=[];
  const add=now.filter(i=>!sn.refs.includes(i)).length, rem=sn.refs.filter(i=>!now.includes(i)).length;
  if(add) out.push(`You've added ${add} reference${add>1?'s':''} since this was made`);
  if(rem) out.push(`${rem} reference${rem>1?'s':''} used here ${rem>1?'were':'was'} removed`);
  if(p.brief.edited>sn.brief) out.push('Your brief changed');
  const gone=sn.refs.filter(i=>now.includes(i)&&R(i)&&R(i).unavailable&&!(sn.gone||[]).includes(i)).length;
  if(gone) out.push(`${gone} source image${gone>1?'s are':' is'} no longer available from ${PROVIDER}`);
  return out;
}
function usedIn(refId){
  const ps=S.projects.filter(p=>p.refs.some(x=>x.id===refId)).map(p=>({k:'p',id:p.id,name:p.title}));
  const cs=S.collections.filter(c=>c.refs.includes(refId)).map(c=>({k:'c',id:c.id,name:c.name}));
  return ps.concat(cs);
}
function libraryIds(){ const s=new Set(); S.projects.forEach(p=>p.refs.forEach(x=>s.add(x.id))); S.collections.forEach(c=>c.refs.forEach(i=>s.add(i))); return [...s].filter(id=>S.refs[id]); }

// ---------- simulated AI (no real AI integration) ----------
const THEMES={wood:['Natural wood and handmade surfaces','Materiality: untreated timber, visible grain, craft joinery'],
 ceramic:['Hand-thrown ceramics and imperfect forms','Wabi-sabi influence: irregular silhouettes, matte glazes'],
 minimal:['Quiet, uncluttered compositions','Negative space as the primary compositional device'],
 light:['Soft, low-angle natural light','Diffuse key light, long shadows, low tonal contrast'],
 texture:['Tactile textures you can almost feel','High micro-contrast surfaces; a haptic visual language'],
 botanical:['Small botanical details','Organic accents used sparingly as counterpoint'],
 packaging:['Paper-based, understated packaging','Uncoated stocks, blind emboss, minimal ink coverage'],
 typography:['Restrained lettering with generous spacing','Light weights, wide tracking, asymmetric placement'],
 cafe:['Intimate café settings','Human-scale interiors with the counter as focal point'],
 kyoto:['Traditional Kyoto references','Vernacular architecture as a cultural anchor'],
 stone:['Stone and moss','Mineral palette; aged, weathered finishes'],
 studio:['The studio as a working space','Process-led storytelling; documentary framing'],
 spring:['Fresh spring motifs','High-key exposure, airy compositions']};
let _n=0; const uid=p=>p+Date.now().toString(36).slice(-5)+(++_n);
function genInsights(p,variant){
  const refs=p.refs.map(x=>R(x.id)).filter(aiOK);
  const by={}; refs.forEach(r=>r.tags.forEach(t=>{(by[t]=by[t]||[]).push(r.id);}));
  const top=Object.keys(by).filter(t=>THEMES[t]&&by[t].length>=2).sort((a,b)=>by[b].length-by[a].length||a.localeCompare(b)).slice(variant%2?1:0,(variant%2?1:0)+3);
  const items=top.map(t=>({type:'idea',headline:THEMES[t][0],detail:THEMES[t][1],ev:by[t].slice(0,4)}));
  const withC=refs.filter(r=>colOf(r));
  if(withC.length){ const cc={}; withC.forEach(r=>colOf(r).forEach(c=>{cc[c]=(cc[c]||0)+1;})); const cols=Object.keys(cc).sort((a,b)=>cc[b]-cc[a]).slice(0,5);
    items.push({type:'colours',headline:'Main colours: '+cols.slice(0,3).join(', ').toLowerCase(),detail:'Low-saturation, warm-neutral palette'+(cols.some(c=>/green/i.test(c))?' with one muted green accent.':'.'),ev:withC.slice(0,4).map(r=>r.id),colours:cols,basis:[withC.length,refs.length]}); }
  items.push({type:'look',headline:variant%2?'Warm, calm and quietly crafted':'Calm, warm and handmade',detail:'Visual language: understated, tactile, low-contrast. Craft over polish.',ev:refs.slice(0,3).map(r=>r.id)});
  [['packaging','No references show packaging yet'],['typography','Few references show lettering or type'],['people','No references include people or hands at work']]
    .forEach(([t,h])=>{ if(!by[t]) items.push({type:'gap',headline:h,detail:'Coverage gap: consider adding references before committing to a direction.',ev:[]}); });
  return {id:uid('set'),items:items.map(i=>Object.assign({id:uid('i'),pinned:false,dismissed:false,edited:false},i)),snap:snap(p),at:Date.now(),n:refs.length,
    excluded:p.refs.filter(x=>!aiOK(R(x.id))).map(x=>x.id),v:variant};
}
const SECS=[['summary','Summary'],['themes','Visual themes'],['palette','Colour palette'],['style','Style and look and feel'],['type','Typography direction'],['imagery','Imagery and texture notes'],['questions','Open questions and next steps']];
function genDirection(p,variant){
  const set=p.ins.cur, act=set.items.filter(i=>!i.dismissed);
  const ideas=act.filter(i=>i.type==='idea'), col=act.find(i=>i.type==='colours'), look=act.find(i=>i.type==='look'), gaps=act.filter(i=>i.type==='gap');
  const t={
   summary:`${p.title} should feel ${look?look.headline.toLowerCase():'calm and considered'}. Lead with ${ideas[0]?ideas[0].headline.toLowerCase():'tactile materials'}${ideas[1]?', supported by '+ideas[1].headline.toLowerCase():''}. ${variant%2?'Keep every touchpoint understated so the product and its craft carry the story.':'Let restraint do the work: fewer elements, better materials, honest light.'}`,
   themes:ideas.length?ideas.map((i,n)=>`${n+1}. ${i.headline}`).join('\n'):'No recurring ideas were found yet.',
   palette:col?`Based on ${col.basis[0]} of ${col.basis[1]} references with colour information.\n`+col.colours.map((c,n)=>`• ${c}: ${['primary neutral','secondary neutral','accent','supporting','supporting'][n]} (role is a proposal)`).join('\n'):'Colour information is not available for these references, so no palette is proposed yet.',
   style:variant%2?'Do: matte finishes, natural fibres, asymmetry, one hero material per layout.\nDon\'t: gloss, saturated colour, busy pattern, stock-photo smiles.':'Do: natural materials, matte finishes, generous whitespace, asymmetry.\nDon\'t: gloss, saturated colour, busy patterns, mascots.',
   type:'Refined, light-weight lettering with generous spacing; one quiet serif or humanist sans for headings. Specific fonts are not chosen here.',
   imagery:variant%2?'Shoot at dawn and dusk. Favour close-ups of clay, grain and steam; show hands only when they are working.':'Soft morning light, close-up textures of ceramic and wood, hands at work where possible. Avoid staged studio gloss.',
   questions:gaps.map(g=>'• '+g.headline).concat(['• Test the palette against packaging mock-ups','• Decide how far to lean on Japanese visual references']).join('\n')};
  const ev=k=>{ if(k==='themes') return [...new Set(ideas.flatMap(i=>i.ev))].slice(0,6); if(k==='palette') return col?col.ev:[]; if(k==='summary'||k==='style') return look?look.ev:[]; if(k==='imagery') return [...new Set(act.flatMap(i=>i.ev))].slice(0,4); return []; };
  return {id:uid('dir'),set:set.id,snap:snap(p),at:Date.now(),v:variant,secs:SECS.map(([k,l])=>({k,l,text:t[k],edited:false,ev:ev(k)}))};
}
function altSection(p,k,cur){ // single-section proposal
  const alt={summary:`A quieter take: ${p.title} as a daily ritual rather than a luxury. Warm materials, slow light and honest craft, with nothing added for show.`,
    themes:cur.split('\n').reverse().map((l,i)=>l.replace(/^\d+\./,(i+1)+'.')).join('\n'),
    style:'Do: fewer elements, tactile stock, quiet grids.\nDon\'t: decoration for its own sake, high gloss, loud colour.',
    type:'One humanist sans with open spacing for everything; set headings small and confident rather than large.',
    imagery:'Natural light only. Close crops of materials, wide quiet rooms, no models looking at camera.',
    questions:cur+'\n• Who signs off the final palette?',palette:cur};
  return alt[k]||cur;
}
function credits(secs){
  const ids=[...new Set(secs.flatMap(s=>s.ev||[]))].map(R).filter(Boolean);
  return ids.map(r=>r.source==='provider'
    ? (r.usageMissing?{r,text:`${r.title}: attribution not provided by ${PROVIDER}. Check the source before using.`,missing:true}:{r,text:`${r.title}: photo by ${r.creator} on ${PROVIDER} (${r.licence})`})
    : (r.credit?{r,text:`${r.title}: ${r.credit}`}:null)).filter(Boolean);
}
