'use strict';
/* =====================================================================
   Aram Taj — Stationery Studio · Designed for Aram Taj by VANTA Creative Lab
   Architecture follows Post Studio (autosave in IndexedDB, My documents,
   brand kit, help EN/ES). Pages are real HTML (WYSIWYG, contenteditable);
   print and PNG render clones of those same pages.
   ===================================================================== */
const PAL = [['Ink','#1C1814'],['Onyx','#100D0B'],['Cream','#F2EDE2'],['Marfil','#EFE6D6'],['Sand','#E9E1D2'],['Line','#D6CBB9'],['Muted','#6B6156'],['Bronze','#7A5C24'],['Arena','#DAC293'],['Rouge','#8C0F24'],['Cognac','#9A5B2E'],['White','#FFFFFF']];
const C = {ink:'#1C1814',onyx:'#100D0B',cream:'#F2EDE2',marfil:'#EFE6D6',sand:'#E9E1D2',line:'#D6CBB9',muted:'#6B6156',bronze:'#7A5C24',arena:'#DAC293',rouge:'#8C0F24',cognac:'#9A5B2E',white:'#FFFFFF'};
const LS_DOCS = 'atss.docs.v1', LS_AUTO = 'atss.current.v1', LS_SEEN = 'atss.seenhelp';
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const clamp = (v,a,b) => Math.min(b, Math.max(a, v));
const esc = s => String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const ic = n => `<svg class="i" aria-hidden="true"><use href="#ic-${n}"/></svg>`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const params = new URLSearchParams(location.search);
const today = () => new Date().toISOString().slice(0,10);
const slug = s => String(s||'document').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'document';
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2,6);
function toast(msg, ms=2600){ const t=$('#toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(toast._t); toast._t=setTimeout(()=>t.classList.remove('show'),ms); }
function safeLS(fn){ try{ return fn(); }catch(e){ return undefined; } }
const canvasBlob = (c, type, q) => new Promise(r => c.toBlob(r, type, q));
function downloadBlob(blob, name){ const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); }
const isDark = hex => { const n=parseInt(hex.slice(1),16); return (0.299*(n>>16&255)+0.587*(n>>8&255)+0.114*(n&255)) < 120; };

/* ============================== brand marks ============================== */
const SPR = {};
function parseSprites(){
  for(const [kind,id] of [['logo','at-logo'],['wordmark','at-wordmark'],['iso','at-iso']]){
    const sym = document.getElementById(id); if(!sym) continue;
    const vb = sym.getAttribute('viewBox').split(/[\s,]+/).map(Number);
    const paths = $$('path', sym).map(p => ({d:p.getAttribute('d'), rule:p.getAttribute('fill-rule')||'evenodd', p2d:new Path2D(p.getAttribute('d'))}));
    SPR[kind] = {vb, paths};
  }
}
/* inline marks (no <use>) so the pages stay self-contained for print and PNG */
function mark(kind, cls){
  const s = SPR[kind];
  return `<svg class="${cls||''}" viewBox="${s.vb.join(' ')}" aria-hidden="true" focusable="false">${s.paths.map(p=>`<path fill="currentColor" fill-rule="${p.rule}" d="${p.d}"/>`).join('')}</svg>`;
}
function markFrame(kind, withBg){
  const [vx,vy,vw,vh] = SPR[kind].vb;
  if(!withBg) return {x:vx,y:vy,w:vw,h:vh};
  if(kind==='iso'){ const side = Math.max(vw,vh)*1.5; return {x:vx+vw/2-side/2, y:vy+vh/2-side/2, w:side, h:side}; }
  const p = vw*0.12; return {x:vx-p,y:vy-p,w:vw+2*p,h:vh+2*p};
}
function markSVG(kind, color, bg){
  const f = markFrame(kind, !!bg), s = SPR[kind];
  const body = s.paths.map(p=>`<path fill="${color}" fill-rule="${p.rule}" d="${p.d}"/>`).join('');
  const rect = bg ? `<rect x="${f.x.toFixed(2)}" y="${f.y.toFixed(2)}" width="${f.w.toFixed(2)}" height="${f.h.toFixed(2)}" fill="${bg}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f.x.toFixed(2)} ${f.y.toFixed(2)} ${f.w.toFixed(2)} ${f.h.toFixed(2)}">${rect}${body}</svg>`;
}
function markCanvas(kind, color, bg, W){
  const f = markFrame(kind, !!bg), H = Math.round(W*f.h/f.w);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const ctx = c.getContext('2d');
  if(bg){ ctx.fillStyle = bg; ctx.fillRect(0,0,W,H); }
  const k = W/f.w; const s = SPR[kind];
  ctx.scale(k,k); ctx.translate(-f.x,-f.y); ctx.fillStyle = color;
  for(const p of s.paths) ctx.fill(p.p2d, p.rule);
  return c;
}

/* ============================== catalogue of documents ============================== */
const GEO = {
  letter:{w:816,h:1056,css:'8.5in 11in',W:2550,H:3300,label:'Letter 8.5 × 11 in'},
  a4:{w:793.7,h:1122.52,css:'210mm 297mm',W:2480,H:3508,label:'A4 210 × 297 mm'},
  card57:{w:480,h:672,css:'5in 7in',W:1500,H:2100,label:'5 × 7 in'},
  thx46:{w:384,h:576,css:'4in 6in',W:1200,H:1800,label:'4 × 6 in'},
  thx64:{w:576,h:384,css:'6in 4in',W:1800,H:1200,label:'6 × 4 in'}
};
const PG = 28, MAXP = 12;
const geoKey = d => d.type==='card' ? 'card57' : d.type==='thanks' ? (d.orient==='land' ? 'thx64' : 'thx46') : d.size;
const TYPES = {
  letter:{name:'Letterhead', es:'Hoja membretada', blurb:'Letters on Aram Taj paper. The text flows onto as many pages as you need.'},
  piece:{name:'Piece record', es:'Ficha de pieza', blurb:'One sheet per piece: numbered fields, 1 to 3 photos and boxes to tick.'},
  card:{name:'Piece card', es:'Tarjeta de pieza', blurb:'A 5 × 7 in card to go with the piece: name, designer, decade, code and “1 of 1”.'},
  thanks:{name:'Thank-you card', es:'Tarjeta de agradecimiento', blurb:'A 4 × 6 in gift card with room to write by hand.'}
};
const VARIANTS = {classic:'Classic ivory', band:'Onyx band', rouge:'Rouge accent', minimal:'Minimal isotipo'};
const DEF = {
  ft1:{letter:'aramtajvintage.com &nbsp;·&nbsp; @vintagebijouxbyaramtaj &nbsp;·&nbsp; vintagebijouxbyaramtaj@gmail.com', card:'aramtajvintage.com &nbsp;·&nbsp; @vintagebijouxbyaramtaj'},
  ft2:'Signed vintage jewellery &nbsp;·&nbsp; 1 of 1 &nbsp;·&nbsp; Monterrey, México'
};
DEF.ft1.piece = DEF.ft1.letter; DEF.ft1.thanks = DEF.ft1.card;
const DEF_BODY = '<p data-s="lbl">Date</p><p data-ph="Write the date"><br></p><p data-s="lbl">To</p><p data-ph="Name and address"><br></p>'
  + '<p data-s="d" data-ph="Title of the letter"><br></p><p data-ph="Dear …"><br></p><p data-ph="Write your letter here."><br></p>'
  + '<p data-s="lead"><i>With love,</i></p><p data-s="h">Aram Taj</p>';
const PF = [
  {k:'code',l:'Code / SKU',v:'VB-'},
  {k:'title',l:'Title (designer first)',v:'',ph:'Designer, piece'},
  {k:'designer',l:'Designer / signature',w:1,v:'',ph:'Designer name',o:[['signed','Signed'],['attr','Attributed'],['unsigned','Unsigned']]},
  {k:'decade',l:'Decade',v:'',ph:'e.g. 1970s'},
  {k:'origin',l:'Origin',v:''},
  {k:'cat',l:'Category',w:1,o:[['necklace','Necklace'],['earrings','Earrings'],['bracelet','Bracelet'],['ring','Ring'],['brooch','Brooch']]},
  {k:'ear',l:'Earring type',o:[['clip','Clip'],['pierced','Pierced']]},
  {k:'mat',l:'Materials',v:''},
  {k:'meas',l:'Measurements (cm)',v:''},
  {k:'clasp',l:'Clasp',v:''},
  {k:'cond',l:'Condition',w:1,o:[['exc','Excellent'],['vg','Very good'],['good','Good']],v:'',ph:'Notes'},
  {k:'price',l:'Price (USD)',v:'$'},
  {k:'photos',l:'Photos taken',o:[['front','Front'],['sig','Signature'],['det','Detail'],['scale','Scale'],['video','Video']]},
  {k:'status',l:'Status',w:1,o:[['avail','Available'],['res','Reserved'],['sold','Sold']]},
  {k:'story',l:'The story of this piece',story:1}
];
const STYLES = [['body','Default'],['lbl','Label'],['sm','Small'],['lead','Lead'],['h','Heading'],['d','Display']];
const S_OK = new Set(STYLES.map(s=>s[0]).filter(s=>s!=='body')), A_OK = new Set(['left','center','right']);
const PAPERS = [['Cream','#F2EDE2'],['Marfil','#EFE6D6'],['Sand','#E9E1D2'],['White','#FFFFFF'],['Onyx','#100D0B']];

/* ============================== theme ============================== */
function lum(h){ const n=parseInt(h.slice(1),16); const f=v=>{ v/=255; return v<=.03928 ? v/12.92 : Math.pow((v+.055)/1.055,2.4); }; return .2126*f(n>>16&255)+.7152*f(n>>8&255)+.0722*f(n&255); }
const darkPaper = d => lum(d.paper) < .1;
const accentsFor = d => darkPaper(d) ? [['Arena','#DAC293'],['Marfil','#EFE6D6'],['Cognac','#9A5B2E']] : [['Bronze','#7A5C24'],['Rouge','#8C0F24'],['Cognac','#9A5B2E'],['Ink','#1C1814']];
function accentOf(d){ return accentsFor(d).some(a=>a[1]===d.accent) ? d.accent : (darkPaper(d) ? '#DAC293' : '#7A5C24'); }
function themeVars(d){
  const dk = darkPaper(d);
  return `--paper:${d.paper};--txt:${dk?'#EFE6D6':'#1C1814'};--mut:${dk?'rgba(239,230,214,.66)':'#6B6156'};--ln:${dk?'rgba(239,230,214,.26)':'#D6CBB9'};--acc:${accentOf(d)};--logo:${dk?'#DAC293':'#100D0B'};--band:${dk?'#1C1814':'#100D0B'}`;
}

/* ============================== document model ============================== */
const PH = {};   // photo id -> dataURL (kept outside history snapshots)
const CORE = ['id','name','type','size','variant','orient','paper','accent','wm','lines','printBg','photoN','qr','hidden','fields','fs','checks','photos','pos','showFt1','showFt2'];
function newDoc(type){
  return {id:uid('d'), name:TYPES[type].name, type, size:'letter', variant:'classic', orient:'port', paper:C.cream, accent:C.bronze,
    wm:type==='letter'||type==='piece', lines:false, printBg:true, photoN:2, qr:false, hidden:[], fields:{}, fs:{}, checks:{}, photos:{}, pos:{},
    showFt1:true, showFt2:true, dirty:false};
}
function serialize(d){
  const o = {v:1}; CORE.forEach(k => o[k] = JSON.parse(JSON.stringify(d[k])));
  o.photoData = {}; Object.values(d.photos).forEach(id => { if(PH[id]) o.photoData[id] = PH[id]; });
  return o;
}
function loadSerialized(o){
  if(!o || !TYPES[o.type]) throw new Error('This file is not a Stationery Studio document.');
  const d = newDoc(o.type);
  CORE.forEach(k => { if(o[k] !== undefined) d[k] = JSON.parse(JSON.stringify(o[k])); });
  if(!GEO[d.size] || d.size==='card57') d.size = 'letter';
  if(!VARIANTS[d.variant]) d.variant = 'classic';
  if(!PAPERS.some(p=>p[1]===d.paper)) d.paper = C.cream;
  d.photoN = clamp(+d.photoN||0, 0, 3);
  Object.keys(d.fields).forEach(k => { d.fields[k] = sanitize(String(d.fields[k]), k==='body'); });
  Object.entries(o.photoData||{}).forEach(([id,u]) => { if(typeof u==='string' && u.startsWith('data:image/')) PH[id] = u; });
  d.dirty = false; return d;
}

/* ---- sanitising: only brand-safe inline formatting survives ---- */
const BLOCK = new Set(['P','DIV','H1','H2','H3','H4','LI','UL','OL','BLOCKQUOTE']);
function inl(n){
  if(n.nodeType===3) return n.nodeValue.replace(/[&<>]/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[m])).replace(/ /g,'&nbsp;');
  if(n.nodeType!==1) return '';
  const tag = n.tagName, kids = [...n.childNodes].map(inl).join('');
  if(tag==='B'||tag==='STRONG') return kids ? `<b>${kids}</b>` : '';
  if(tag==='I'||tag==='EM') return kids ? `<i>${kids}</i>` : '';
  if(tag==='SPAN' && n.classList.contains('acc')) return kids ? `<span class="acc">${kids}</span>` : '';
  if(tag==='BR') return '<br>';
  if(BLOCK.has(tag)) return kids + '<br>';
  return kids;
}
function blk(n){
  let inner = [...n.childNodes].map(inl).join('').replace(/(.)<br>$/,'$1'); if(!inner) inner = '<br>';
  const s = n.getAttribute('data-s'), a = n.getAttribute('data-a'), ph = n.getAttribute('data-ph');
  return `<p${S_OK.has(s)?` data-s="${s}"`:''}${A_OK.has(a)?` data-a="${a}"`:''}${ph && inner==='<br>' ? ` data-ph="${esc(ph).slice(0,80)}"`:''}>${inner}</p>`;
}
function sanitize(html, flow){
  const root = document.createElement('div'); root.innerHTML = html;
  if(!flow) return [...root.childNodes].map(inl).join('').replace(/(<br>)+$/,'');
  let out = '', run = '';
  const flush = () => { if(run){ out += `<p>${run}</p>`; run = ''; } };
  root.childNodes.forEach(n => { if(n.nodeType===1 && BLOCK.has(n.tagName)){ flush(); out += blk(n); } else run += inl(n); });
  flush(); return out || '<p><br></p>';
}

/* ============================== page builders ============================== */
/* editable field: contenteditable element whose HTML is stored under doc.fields[key] */
function E(d, key, def, o={}){
  const tag = o.tag || 'div', val = d.fields[key] !== undefined ? d.fields[key] : def, fs = d.fs[key] || {};
  return `<${tag} class="${o.cls||''}" contenteditable="true" spellcheck="true" role="textbox" aria-label="${esc((o.label||o.ph||key).replace(/<[^>]*>/g,'').replace(/&[a-z]+;/g,' ').slice(0,60))}" data-f="${esc(key)}" ${o.multi?'data-multi':'data-single'}${o.ph?` data-ph="${esc(o.ph)}"`:''}${fs.s?` data-s="${fs.s}"`:''}${fs.a?` data-a="${fs.a}"`:''}>${val}</${tag}>`;
}
function slotHTML(d, key, i){
  const id = d.photos[key], src = id && PH[id], pos = d.pos[key] || [50,50];
  return `<div class="slot${src?' has':''}" data-photo="${key}" tabindex="0" role="button" aria-label="Photo ${i}: ${src?'replace photo':'add a photo'}">${src?`<img alt="" draggable="false" src="${src}" style="object-position:${pos[0]}% ${pos[1]}%">`:''}<span class="sl">Photo ${i}</span><span class="add ui-only">+ Add photo</span>${src?`<button class="x ui-only" type="button" data-rm="${key}" aria-label="Remove photo ${i}">×</button>`:''}</div>`;
}
function optsHTML(d, pre, list){
  return `<div class="opts">${list.map(([k,t]) => `<span class="opt"><span class="cb" role="checkbox" tabindex="0" aria-checked="${!!d.checks[pre+'.'+k]}" aria-label="${esc(t)}" data-cb="${pre}.${k}"></span>${E(d,'o.'+pre+'.'+k,t,{tag:'span',cls:'ot'})}</span>`).join('')}</div>`;
}
function rowHTML(d, f){
  return `<div class="fr${f.w?' w':''}"><span class="n"></span><div>${E(d,'l.'+f.k,f.l,{cls:'k'})}${f.o?optsHTML(d,f.k,f.o):''}${f.v!==undefined?E(d,'v.'+f.k,f.v,{cls:'v',ph:f.ph,label:f.l}):''}</div></div>`;
}
function pieceBody(d){
  const hid = new Set(d.hidden), n = d.photoN;
  const slots = [...Array(n)].map((_,i) => slotHTML(d,'p'+(i+1),i+1)).join('');
  const rows = PF.filter(f => !f.story && !hid.has(f.k)).map(f => rowHTML(d,f)).join('');
  const story = hid.has('story') ? '' : `<div class="fr story"><span class="n"></span><div>${E(d,'l.story','The story of this piece',{cls:'k'})}${E(d,'v.story','',{cls:'v',multi:1,label:'The story of this piece'})}</div></div>`;
  const qr = d.qr ? `<div class="qr"><div class="qbox" aria-hidden="true">QR</div><div style="flex:1;min-width:0">${E(d,'l.qr','Link to piece',{cls:'k'})}${E(d,'qr','',{cls:'v',ph:'aramtajvintage.com/…',label:'Link to piece'})}</div></div>` : '';
  return `<div class="bd pr">${E(d,'eb','Piece record &nbsp;·&nbsp; Ficha de pieza',{cls:'eb'})}${E(d,'h','One piece, <span class="acc">one story</span>',{cls:'ttl',label:'Title'})}`
    + E(d,'intro','Fill one sheet per piece before you shoot it. These are the same fields the website shows, so the listing is ready the moment the photos are.',{cls:'intro',multi:1,label:'Introduction'})
    + `<div class="pt">${n?`<div class="phs">${slots}</div>`:''}<div class="mt"><div class="recno">${E(d,'l.rec','Record No.',{cls:'k'})}${E(d,'rec','001',{cls:'rn',label:'Record number'})}</div>${qr}</div></div>`
    + `<div class="gr">${rows}</div>${story}</div>`;
}
function cardBody(d){
  return `<div class="bd cd"><div class="grp">${E(d,'eb','Piece card',{cls:'eb'})}${E(d,'name','',{cls:'cname',ph:'Piece name',label:'Piece name'})}</div>`
    + `<div class="grp">${E(d,'l.designer','Designer / signature',{cls:'lab'})}${E(d,'designer','',{cls:'dv',ph:'Designer',label:'Designer'})}${optsHTML(d,'cd',[['signed','Signed'],['attr','Attributed']])}</div>`
    + `<div class="two"><div>${E(d,'l.decade','Decade',{cls:'lab'})}${E(d,'decade','',{cls:'vv',ph:'e.g. 1970s',label:'Decade'})}</div><div>${E(d,'l.code','Code',{cls:'lab'})}${E(d,'code','VB-',{cls:'vv',label:'Code'})}</div></div>`
    + `<div class="one">${E(d,'one','1 of 1',{tag:'span'})}</div>`
    + `<div class="grp">${E(d,'cur','Curated by Aram Taj',{cls:'cur'})}<div class="sigline">${E(d,'sig','Signature',{tag:'span'})}</div></div></div>`;
}
function thanksBody(d){
  return `<div class="bd tk">${E(d,'big','Every piece has a <span class="acc">story</span>.',{cls:'big',label:'Message'})}${E(d,'note','',{cls:'writing',multi:1,ph:'A few words by hand, or type them here',label:'Handwriting area'})}`
    + `<div class="sg">${E(d,'wl','<i>With love,</i>',{})}${E(d,'nm','Aram Taj',{cls:'nm'})}</div></div>`;
}
function leafHTML(d, k){
  const v = d.variant, letterish = d.type==='letter' || d.type==='piece';
  const hr = letterish ? E(d,'hr','Signed vintage jewellery &nbsp;·&nbsp; 1 of 1',{cls:'hr',label:'Header line'}) : '';
  const hd = v==='band' ? `<div class="hd">${mark('logo','logo')}${hr}</div>`
    : v==='minimal' ? `<div class="hd"><div class="in">${mark('iso','iso')}${mark('wordmark','wordmark')}</div></div>`
    : `<div class="hd"><div class="in">${mark('logo','logo')}</div></div>`;
  const ft = `<div class="ft">${d.showFt1!==false ? E(d,'ft1',DEF.ft1[d.type],{cls:'c',label:'Contact line'}) : ''}${d.showFt2!==false ? E(d,'ft2',DEF.ft2,{cls:'s',label:'Tagline'}) : ''}<div class="pn"></div></div>`;
  const body = d.type==='piece' ? pieceBody(d) : d.type==='card' ? cardBody(d) : d.type==='thanks' ? thanksBody(d) : '';
  return `<section class="leaf" data-v="${v}" data-k="${k}" style="--k:${k}"><div class="wm">${mark('iso','')}</div><div class="rl"></div>${hd}${body}${ft}</section>`;
}
function flowHTML(d){
  let sp = ''; for(let i=0;i<MAXP;i++) sp += '<div class="sp"></div><div class="sp b"></div>';
  const body = d.fields.body !== undefined ? d.fields.body : DEF_BODY;
  return `<div class="flowwrap">${sp}<div class="fl" contenteditable="true" spellcheck="true" role="textbox" aria-multiline="true" aria-label="Letter text" data-f="body" data-flow>${body}</div></div>`;
}

/* ---- build a whole document into a root element (live, offstage thumbnails, export) ---- */
function buildStack(d, root){
  const g = GEO[geoKey(d)];
  root.className = 'stack'; root.dataset.t = d.type; root.dataset.wm = d.wm ? 1 : 0; root.dataset.rl = d.lines ? 1 : 0; root.dataset.o = d.orient || 'port';
  root.classList.toggle('nobg', !d.printBg);
  root.style.cssText = `${themeVars(d)};--pw:${g.w}px;--ph:${g.h}px;--pg:${PG}px;--ct:150px;--cb:110px;--ch:${g.h-260}px;--gapf:${260+PG}px;width:${g.w}px;height:${g.h}px`;
  root.innerHTML = leafHTML(d,0) + (d.type==='letter' ? flowHTML(d) : '');
  const st = {root, g, n:1, fl:root.querySelector('.fl'), d};
  measureFrame(st); paginate(st); return st;
}
function measureFrame(st){
  const leaf = st.root.querySelector('.leaf'), hd = leaf.querySelector('.hd'), ft = leaf.querySelector('.ft');
  const gt = parseFloat(getComputedStyle(st.root).getPropertyValue('--gt')) || 30;
  const ct = Math.round(hd.offsetHeight + gt), cb = Math.round(st.g.h - ft.offsetTop + (st.d.type==='letter' ? 26 : 14));
  const ch = st.g.h - ct - cb, s = st.root.style;
  s.setProperty('--ct', ct+'px'); s.setProperty('--cb', cb+'px'); s.setProperty('--ch', ch+'px'); s.setProperty('--gapf', (st.g.h + PG - ch)+'px');
  st.ct = ct; st.cb = cb; st.ch = ch;
}
function paginate(st){
  const g = st.g, d = st.d; let n = 1;
  if(d.type==='letter' && st.fl){ const H = st.fl.offsetHeight; n = clamp(Math.floor((H-0.5)/(g.h+PG))+1, 1, MAXP); }
  const leaves = $$('.leaf', st.root), first = leaves[0];
  while(leaves.length < n){ const c = first.cloneNode(true), k = leaves.length; c.style.setProperty('--k', k); c.dataset.k = k; st.root.insertBefore(c, st.root.querySelector('.flowwrap')); leaves.push(c); }
  while(leaves.length > n){ leaves.pop().remove(); }
  leaves.forEach((l,i) => { const pn = $('.pn', l); if(pn) pn.textContent = n>1 ? `Page ${i+1} of ${n}` : ''; });
  st.n = n; st.root.style.height = (n*g.h + (n-1)*PG) + 'px';
}
/* a static clone of page k: used for print, PNG export and thumbnails */
function makePageBox(st, k, o={}){
  const root = st.root, g = st.g, box = document.createElement('div');
  box.className = 'pbox' + (root.classList.contains('nobg') ? ' nobg' : '');
  ['t','wm','rl','o'].forEach(a => { if(root.dataset[a] !== undefined) box.dataset[a] = root.dataset[a]; });
  ['--paper','--txt','--mut','--ln','--acc','--logo','--band','--pw','--ph','--pg','--ct','--cb','--ch','--gapf'].forEach(p => box.style.setProperty(p, root.style.getPropertyValue(p)));
  const leaf = $$('.leaf', root)[k].cloneNode(true); leaf.style.setProperty('--k','0'); leaf.removeAttribute('data-k'); box.append(leaf);
  const fw = $('.flowwrap', root);
  if(fw){ const clip = document.createElement('div'); clip.className = 'clip'; const c = fw.cloneNode(true); c.style.top = (-k*(g.h+PG)) + 'px'; clip.append(c); box.append(clip); }
  $$('[contenteditable]', box).forEach(e => { ['contenteditable','spellcheck','role','aria-multiline'].forEach(a => e.removeAttribute(a)); });
  $$('[tabindex]', box).forEach(e => e.removeAttribute('tabindex'));
  $$('.ui-only', box).forEach(e => e.remove());
  if(!o.keepPh) $$('[data-ph]', box).forEach(e => e.removeAttribute('data-ph'));
  return box;
}

/* ============================== live state ============================== */
let doc = null, S = null, Z = 1, V = 1, curField = null, savedRange = null, curPage = 0;
let hist = [], hi = -1, histBusy = false, lastSnap = '';
const stack = $('#stack'), stage = $('#stage'), zwrap = $('#zwrap');
function offstage(){ let o = $('.offstage'); if(!o){ o = document.createElement('div'); o.className = 'offstage'; document.body.appendChild(o); } return o; }

function renderDoc(){
  S = buildStack(doc, stack);
  $('#pageStyle').textContent = `@page{size:${S.g.css};margin:0}`;
  applyView(); observe(); updateChrome(); schedulePrint();
}
let ro = null, roRaf = 0;
function observe(){
  if(ro) ro.disconnect();
  ro = new ResizeObserver(() => { if(roRaf) return; roRaf = requestAnimationFrame(() => { roRaf = 0; if(!S) return; measureFrame(S); paginate(S); applyView(); schedulePrint(); }); });
  const leaf = $('.leaf', stack); ['.hd','.ft'].forEach(s => { const e = $(s, leaf); if(e) ro.observe(e); });
  if(S.fl) ro.observe(S.fl);
}
function applyView(){
  if(!S) return;
  const g = S.g, availW = stage.clientWidth - (innerWidth<=960 ? 32 : 56), availH = stage.clientHeight - 40;
  let fit = availW / g.w; if(doc.type==='card' || doc.type==='thanks') fit = Math.min(fit, availH / g.h);
  fit = clamp(fit, .2, 1.6); V = fit * Z;
  stack.style.transform = `scale(${V})`;
  zwrap.style.width = (g.w*V) + 'px'; zwrap.style.height = (S.n*g.h + (S.n-1)*PG)*V + 'px';
  $('#zVal').textContent = Z===1 ? 'Fit' : Math.round(V*100) + '%';
  updatePageState();
}
function updatePageState(){
  if(!S) return; const per = (S.g.h + PG) * V, top = zwrap.offsetTop;
  curPage = clamp(Math.floor((stage.scrollTop + stage.clientHeight/3 - top) / per), 0, S.n-1);
  const el = $('#pageState'); let t = S.n>1 ? `Page ${curPage+1} of ${S.n}` : '1 page', warn = false;
  if(doc.type==='piece'){ const bd = $('.bd', stack); if(bd && bd.scrollHeight > bd.clientHeight + 1){ t += ' · Too much for one page: hide a photo or a field'; warn = true; } }
  if(S.n >= MAXP) { t += ' · Page limit reached'; warn = true; }
  el.textContent = '· ' + t; el.classList.toggle('warn', warn);
}
stage.addEventListener('scroll', () => { updatePageState(); }, {passive:true});

/* ============================== history + autosave ============================== */
const snapshot = () => JSON.stringify(CORE.reduce((o,k) => (o[k]=doc[k], o), {}));
function collect(){
  if(!S) return;
  const f = {}; $$('[data-f]', stack).forEach(el => { const k = el.dataset.f; if(f[k] !== undefined) return; f[k] = sanitize(el.innerHTML, el.hasAttribute('data-flow')); });
  if(S.d !== doc) return;
  Object.keys(doc.fields).forEach(k => { if(f[k] === undefined) f[k] = doc.fields[k]; });   // keep text of hidden rows
  doc.fields = f;
  $$('.cb[data-cb]', stack).forEach(c => { doc.checks[c.dataset.cb] = c.getAttribute('aria-checked') === 'true'; });
}
function pushHist(){
  if(histBusy || !doc) return; collect(); const s = snapshot(); if(hist[hi] === s) return;
  hist = hist.slice(0,hi+1); hist.push(s); if(hist.length > 100) hist.shift(); hi = hist.length-1; doc.dirty = true; updateUndoUI(); scheduleSave();
}
function restore(s){
  const o = JSON.parse(s); histBusy = true; CORE.forEach(k => doc[k] = o[k]); histBusy = false; doc.dirty = true; renderDoc(); renderLeft(); scheduleSave();
}
function undo(){ if(hi>0){ commitNow(); hi--; restore(hist[hi]); updateUndoUI(); } }
function redo(){ if(hi<hist.length-1){ hi++; restore(hist[hi]); updateUndoUI(); } }
function updateUndoUI(){ $('#btnUndo').disabled = hi<=0; $('#btnRedo').disabled = hi>=hist.length-1; }
let commitT = null;
const commitSoon = () => { clearTimeout(commitT); commitT = setTimeout(pushHist, 350); };
const commitNow = () => { clearTimeout(commitT); pushHist(); };
function setDoc(d){
  doc = d; hist = []; hi = -1; Z = 1; curField = null; savedRange = null;
  renderDoc(); hist = [snapshot()]; hi = 0; updateUndoUI(); renderLeft(); stage.scrollTop = 0;
}
/* storage: IndexedDB first, then localStorage */
let saveT = null, warned = false;
function scheduleSave(){ clearTimeout(saveT); saveT = setTimeout(autosave, 700); setSaveState('Saving…'); }
function setSaveState(t, warn){ const s = $('#saveState'); s.textContent = t; s.classList.toggle('warn', !!warn); }
let idbP = null;
function idb(){
  if(idbP) return idbP;
  idbP = new Promise(res => { try{
    const r = indexedDB.open('atss', 1);
    r.onupgradeneeded = () => { const db = r.result; db.createObjectStore('kv'); db.createObjectStore('docs', {keyPath:'id'}); };
    r.onsuccess = () => res(r.result); r.onerror = () => res(null); r.onblocked = () => res(null);
  }catch(e){ res(null); } });
  return idbP;
}
function tx(store, mode, fn){
  return idb().then(db => !db ? Promise.reject(new Error('IndexedDB unavailable')) : new Promise((res, rej) => {
    const t = db.transaction(store, mode); let rq;
    try{ rq = fn(t.objectStore(store)); }catch(e){ rej(e); return; }
    t.oncomplete = () => res(rq && rq.result); t.onerror = t.onabort = () => rej(t.error || new Error('Transaction failed'));
  }));
}
const getDocsLS = () => safeLS(() => JSON.parse(localStorage.getItem(LS_DOCS) || '[]')) || [];
function setDocsLS(a){ try{ localStorage.setItem(LS_DOCS, JSON.stringify(a)); return true; }catch(e){ return false; } }
async function listDocs(){
  let a = []; try{ a = await tx('docs','readonly', s => s.getAll()) || []; }catch(e){}
  const seen = new Set(a.map(d => d.id)); getDocsLS().forEach(d => { if(!seen.has(d.id)) a.push(d); });
  return a.sort((x,y) => y.updated - x.updated);
}
async function putDoc(rec){
  try{ await tx('docs','readwrite', s => s.put(rec)); return true; }catch(e){}
  const l = getDocsLS().filter(d => d.id!==rec.id); l.unshift(rec); return setDocsLS(l);
}
async function delDoc(id){
  try{ await tx('docs','readwrite', s => s.delete(id)); }catch(e){}
  setDocsLS(getDocsLS().filter(d => d.id!==id));
}
async function setCurrent(id){
  try{ await tx('kv','readwrite', s => s.put(id,'current')); return; }catch(e){}
  safeLS(() => localStorage.setItem(LS_AUTO, id));
}
async function getCurrent(){
  try{ const v = await tx('kv','readonly', s => s.get('current')); if(v) return v; }catch(e){}
  return safeLS(() => localStorage.getItem(LS_AUTO));
}
async function autosave(){
  if(!doc || !doc.dirty) return; collect();
  const ok = await putDoc({id:doc.id, name:doc.name, type:doc.type, updated:Date.now(), data:serialize(doc)});
  if(ok){ await setCurrent(doc.id); setSaveState('Autosaved ' + new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})); warned = false; }
  else { setSaveState('Not autosaved — storage full', true); if(!warned){ warned = true; toast('This browser could not store your document. Use My documents → Download to keep it.', 5200); } }
}
const flushSave = async () => { clearTimeout(saveT); commitNow(); await autosave(); };
async function nextRec(){
  const n = (await listDocs()).filter(r => r.type==='piece').map(r => parseInt(String(r.data?.fields?.rec||'').replace(/\D/g,''),10)).filter(Number.isFinite);
  return String((n.length ? Math.max(...n) : 0) + 1).padStart(3,'0');
}
async function openNew(type){
  await flushSave(); const d = newDoc(type); if(type==='piece') d.fields.rec = await nextRec();
  setDoc(d); toast(`New ${TYPES[type].name.toLowerCase()}`); if(innerWidth<=960) $('#left').classList.remove('open');
}

/* ============================== editing ============================== */
try{ document.execCommand('defaultParagraphSeparator', false, 'p'); }catch(e){}
const fieldOf = n => { const el = n && (n.nodeType===3 ? n.parentElement : n); const f = el && el.closest && el.closest('[data-f]'); return f && stack.contains(f) ? f : null; };
document.addEventListener('selectionchange', () => {
  const s = getSelection(); if(!s.rangeCount) return;
  const f = fieldOf(s.getRangeAt(0).commonAncestorContainer); if(!f) return;
  curField = f; savedRange = s.getRangeAt(0).cloneRange(); syncFmt();
});
stack.addEventListener('focusin', ev => { const f = fieldOf(ev.target); if(f && f.isContentEditable){ curField = f; syncFmt(); } });
const blockOf = (fl, node) => { let n = node && (node.nodeType===3 ? node.parentElement : node); while(n && n.parentElement !== fl) n = n.parentElement; return n; };
function normFlow(fl){
  [...fl.childNodes].forEach(n => {
    if(n.nodeType===3 || (n.nodeType===1 && !BLOCK.has(n.tagName))){
      const s = getSelection(), a = s.anchorNode, ao = s.anchorOffset, p = document.createElement('p'); fl.insertBefore(p, n); p.appendChild(n);
      if(a && fl.contains(a)){ try{ s.collapse(a, ao); }catch(e){} }
    }
  });
  if(!fl.firstChild){ fl.innerHTML = '<p><br></p>'; const r = document.createRange(); r.setStart(fl.firstChild,0); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
}
stack.addEventListener('input', ev => {
  const f = fieldOf(ev.target); if(!f) return;
  if(f.hasAttribute('data-flow')){
    normFlow(f);
    if(ev.inputType === 'insertParagraph'){
      const b = blockOf(f, getSelection().anchorNode);
      if(b){ b.removeAttribute('data-ph'); const prev = b.previousElementSibling; if(prev && ['h','d','lbl'].includes(prev.dataset.s)) b.removeAttribute('data-s'); }
    }
  } else if(!f.textContent.trim() && !f.querySelector('img')){ if(f.innerHTML) f.innerHTML = ''; }
  const k = f.dataset.f;
  if(!f.hasAttribute('data-flow')) $$(`[data-f="${CSS.escape(k)}"]`, stack).forEach(o => { if(o !== f && o.innerHTML !== f.innerHTML) o.innerHTML = f.innerHTML; });
  commitSoon(); schedulePrint();
});
stack.addEventListener('beforeinput', ev => { if(ev.inputType==='historyUndo'){ ev.preventDefault(); undo(); } else if(ev.inputType==='historyRedo'){ ev.preventDefault(); redo(); } });
stack.addEventListener('keydown', ev => {
  const f = fieldOf(ev.target);
  if(ev.key==='Enter' && f && f.hasAttribute('data-single')){ ev.preventDefault(); return; }
  const cb = ev.target.closest && ev.target.closest('.cb');
  if(cb && (ev.key===' ' || ev.key==='Enter')){ ev.preventDefault(); toggleCb(cb); return; }
  const slot = ev.target.closest && ev.target.closest('.slot');
  if(slot && ev.target===slot && (ev.key==='Enter' || ev.key===' ')){ ev.preventDefault(); pickPhoto(slot.dataset.photo); }
});
stack.addEventListener('paste', ev => {
  const f = fieldOf(ev.target); if(!f) return; ev.preventDefault();
  let t = (ev.clipboardData || window.clipboardData).getData('text/plain').replace(/\r/g,'');
  if(f.hasAttribute('data-single')) t = t.replace(/\s*\n\s*/g,' ');
  t.split('\n').forEach((l,i) => { if(i) document.execCommand('insertParagraph'); if(l) document.execCommand('insertText', false, l); });
});
function toggleCb(cb){ cb.setAttribute('aria-checked', cb.getAttribute('aria-checked')==='true' ? 'false' : 'true'); commitNow(); schedulePrint(); }
stack.addEventListener('click', ev => {
  const cb = ev.target.closest('.cb'); if(cb){ toggleCb(cb); return; }
  const rm = ev.target.closest('[data-rm]'); if(rm){ ev.stopPropagation(); mutate(() => { delete doc.photos[rm.dataset.rm]; }); return; }
});

/* ---- formatting (toolbar in the right panel; buttons keep the text selection) ---- */
function focusField(){
  const f = curField; if(!f || !f.isConnected){ toast('Click on some text first.'); return null; }
  if(document.activeElement !== f){ f.focus(); if(savedRange && f.contains(savedRange.commonAncestorContainer)){ const s = getSelection(); s.removeAllRanges(); s.addRange(savedRange); } }
  return f;
}
const blocksIn = f => {
  if(!f.hasAttribute('data-flow')) return [f];
  const s = getSelection(); if(!s.rangeCount) return []; const r = s.getRangeAt(0);
  return [...f.children].filter(c => r.intersectsNode(c));
};
function applyFs(f, o){ ['s','a'].forEach(a => o[a] ? f.setAttribute('data-'+a, o[a]) : f.removeAttribute('data-'+a)); }
function setAttrOn(f, a, v){
  if(f.hasAttribute('data-flow')){ blocksIn(f).forEach(b => { (v==='body'||v==='') ? b.removeAttribute('data-'+a) : b.setAttribute('data-'+a, v); }); }
  else { const o = (doc.fs[f.dataset.f] = doc.fs[f.dataset.f] || {}); if(v==='body'||v==='') delete o[a]; else o[a] = v; applyFs(f, o); $$(`[data-f="${CSS.escape(f.dataset.f)}"]`, stack).forEach(x => applyFs(x, o)); }
}
function fmt(a, v){
  const f = focusField(); if(!f) return;
  if(a==='bold') document.execCommand('bold');
  else if(a==='italic') document.execCommand('italic');
  else if(a==='accent') toggleAccent(f);
  else if(a==='clear'){ document.execCommand('removeFormat'); $$('.acc', f).forEach(sp => sp.replaceWith(...sp.childNodes)); blocksIn(f).forEach(b => { b.removeAttribute('data-s'); b.removeAttribute('data-a'); }); if(!f.hasAttribute('data-flow')){ delete doc.fs[f.dataset.f]; applyFs(f, {}); } }
  else if(a==='style') setAttrOn(f, 's', v);
  else if(a==='align') setAttrOn(f, 'a', v);
  else if(a==='addp') addParagraph(f);
  else if(a==='delp') delParagraph(f);
  f.dispatchEvent(new Event('input', {bubbles:true})); commitNow(); syncFmt();
}
function toggleAccent(f){
  const s = getSelection(); if(!s.rangeCount || s.isCollapsed){ toast('Select a word first.'); return; }
  const r = s.getRangeAt(0), an = (r.commonAncestorContainer.nodeType===3 ? r.commonAncestorContainer.parentElement : r.commonAncestorContainer).closest('.acc');
  if(an && f.contains(an)){ an.replaceWith(...an.childNodes); return; }
  const tmp = document.createElement('div'); tmp.appendChild(r.cloneContents());
  document.execCommand('insertHTML', false, `<span class="acc">${sanitize(tmp.innerHTML)}</span>`);
}
function addParagraph(f){
  if(!f.hasAttribute('data-flow')){ toast('Paragraphs can be added in the letter text.'); return; }
  const b = blockOf(f, getSelection().anchorNode), p = document.createElement('p'); p.innerHTML = '<br>';
  b ? b.after(p) : f.append(p);
  const r = document.createRange(); r.setStart(p,0); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
}
function delParagraph(f){
  if(!f.hasAttribute('data-flow')){ toast('Paragraphs can be removed in the letter text.'); return; }
  const b = blockOf(f, getSelection().anchorNode); if(!b) return;
  const nx = b.nextElementSibling || b.previousElementSibling; b.remove(); normFlow(f);
  const t = nx && nx.isConnected ? nx : f.firstElementChild, r = document.createRange(); r.selectNodeContents(t); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
}
function syncFmt(){
  const r = $('#right'); if(!r) return;
  const set = (sel, on) => $$(sel, r).forEach(b => b.setAttribute('aria-pressed', on ? 'true' : 'false'));
  let bold = false, ital = false;
  if(curField && curField.isConnected){ try{ bold = document.queryCommandState('bold'); ital = document.queryCommandState('italic'); }catch(e){} }
  $$('[data-f="bold"]', r).forEach(b => b.setAttribute('aria-pressed', bold)); $$('[data-f="italic"]', r).forEach(b => b.setAttribute('aria-pressed', ital));
  let s = 'body', a = '';
  if(curField && curField.isConnected){ const b = blocksIn(curField)[0]; if(b){ s = b.dataset.s || 'body'; a = b.dataset.a || ''; } }
  $$('[data-a="fmt-style"]', r).forEach(b => b.setAttribute('aria-pressed', b.dataset.v===s));
  $$('[data-a="fmt-align"]', r).forEach(b => b.setAttribute('aria-pressed', b.dataset.v===a));
}

/* ============================== photos ============================== */
let fileTarget = null;
function pickPhoto(key){ fileTarget = key; const f = $('#fileIn'); f.value = ''; f.click(); }
async function readPhoto(file){
  if(!file || !file.type.startsWith('image/')) throw new Error('Please choose an image file.');
  const bmp = await createImageBitmap(file), k = Math.min(1, 1400/Math.max(bmp.width,bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width*k); c.height = Math.round(bmp.height*k);
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(bmp,0,0,c.width,c.height);
  return c.toDataURL('image/jpeg', .86);
}
async function placePhoto(file, key){
  try{
    const url = await readPhoto(file), id = uid('ph'); PH[id] = url;
    mutate(() => { if(doc.type!=='piece') return; if(!key){ for(let i=1;i<=3;i++) if(!doc.photos['p'+i]){ key = 'p'+i; break; } key = key || 'p1'; }
      const idx = +key.slice(1); if(doc.photoN < idx) doc.photoN = idx; doc.photos[key] = id; doc.pos[key] = [50,50]; });
    toast('Photo added. Drag inside it to reposition.');
  }catch(e){ toast(e.message || 'Could not read that photo.'); }
}
$('#fileIn').addEventListener('change', ev => { const f = ev.target.files[0]; if(f && fileTarget) placePhoto(f, fileTarget); ev.target.value = ''; });
/* click vs. drag on a photo slot (drag repositions the picture inside the frame) */
let pan = null;
stack.addEventListener('pointerdown', ev => {
  const slot = ev.target.closest('.slot'); if(!slot || ev.target.closest('[data-rm]') || ev.button) return;
  const key = slot.dataset.photo, img = $('img', slot);
  pan = {slot, key, img, sx:ev.clientX, sy:ev.clientY, moved:false, pos:(doc.pos[key]||[50,50]).slice()};
  if(img) slot.setPointerCapture(ev.pointerId);
});
stack.addEventListener('pointermove', ev => {
  if(!pan || !pan.img) return; const dx = (ev.clientX-pan.sx)/V, dy = (ev.clientY-pan.sy)/V;
  if(!pan.moved && Math.hypot(dx,dy) < 4) return; pan.moved = true;
  const w = pan.slot.offsetWidth, h = pan.slot.offsetHeight, nw = pan.img.naturalWidth, nh = pan.img.naturalHeight, sc = Math.max(w/nw, h/nh);
  const rx = nw*sc - w, ry = nh*sc - h;
  const x = rx>1 ? clamp(pan.pos[0] - dx/rx*100, 0, 100) : 50, y = ry>1 ? clamp(pan.pos[1] - dy/ry*100, 0, 100) : 50;
  pan.img.style.objectPosition = `${x}% ${y}%`; pan.cur = [x,y];
});
stack.addEventListener('pointerup', ev => {
  if(!pan) return; const p = pan; pan = null;
  if(p.moved){ if(p.cur){ doc.pos[p.key] = p.cur; commitNow(); schedulePrint(); } p.slot.dataset.noclick = '1'; setTimeout(() => delete p.slot.dataset.noclick, 0); }
});
stack.addEventListener('click', ev => {
  const slot = ev.target.closest('.slot'); if(!slot || ev.target.closest('[data-rm]') || slot.dataset.noclick) return; pickPhoto(slot.dataset.photo);
});
/* drop photos anywhere: onto a slot, or into the next free slot */
const hasFiles = ev => ev.dataTransfer && [...ev.dataTransfer.types].includes('Files');
document.addEventListener('dragover', ev => { if(hasFiles(ev)) ev.preventDefault(); });
document.addEventListener('drop', ev => {
  if(!hasFiles(ev)) return; ev.preventDefault();
  const f = [...ev.dataTransfer.files].find(x => x.type.startsWith('image/')); if(!f) return;
  if(doc.type!=='piece'){ toast('Photos can be added to the Piece record.'); return; }
  const slot = ev.target.closest && ev.target.closest('.slot'); placePhoto(f, slot ? slot.dataset.photo : null);
});

/* ============================== changes that rebuild the page ============================== */
function mutate(fn){ collect(); fn(); doc.dirty = true; renderDoc(); renderLeft(); commitNow(); }

/* ============================== printing + PNG ============================== */
function buildPrintRoot(){
  if(!S) return; const pr = $('#printRoot'); pr.innerHTML = '';
  for(let k=0;k<S.n;k++) pr.append(makePageBox(S,k));
}
let printT = null; const schedulePrint = () => { clearTimeout(printT); printT = setTimeout(buildPrintRoot, 200); };
window.addEventListener('beforeprint', () => { clearTimeout(printT); buildPrintRoot(); });
function doPrint(){ closeModals(); clearTimeout(printT); buildPrintRoot(); setTimeout(() => window.print(), 80); }
async function pageCanvas(k){
  collect(); const box = makePageBox(S,k), g = S.g, W = Math.round(GEO[geoKey(doc)].W), H = Math.round(GEO[geoKey(doc)].H);
  await Promise.race([document.fonts.ready, sleep(3000)]);
  const css = $('#fontcss').textContent + $('#sheetcss').textContent;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${g.w}" height="${g.h}" viewBox="0 0 ${g.w} ${g.h}"><foreignObject x="0" y="0" width="${g.w}" height="${g.h}"><div xmlns="http://www.w3.org/1999/xhtml" style="width:${g.w}px;height:${g.h}px;overflow:hidden"><style><![CDATA[${css}]]></style>${new XMLSerializer().serializeToString(box)}</div></foreignObject></svg>`;
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  const draw = async () => {
    const img = new Image(); img.decoding = 'sync';
    await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error('Could not render the page.')); img.src = url; });
    try{ await img.decode(); }catch(e){}
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = box.style.getPropertyValue('--paper') || '#fff'; x.fillRect(0,0,W,H);
    x.drawImage(img, 0, 0, W, H); return c;
  };
  await draw();            // first pass warms the embedded fonts inside the SVG image
  await sleep(60); return draw();
}
const pngName = k => `aramtaj-${slug(doc.name)}-${doc.variant}${S.n>1?'-p'+(k+1):''}-${today()}.png`;
async function exportPNG(k){
  try{
    toast('Preparing PNG…', 8000); const c = await pageCanvas(k), blob = await canvasBlob(c, 'image/png');
    if(!blob) throw new Error('Export failed.'); downloadBlob(blob, pngName(k)); toast(`Downloaded ${c.width}×${c.height} PNG`);
    return {w:c.width, h:c.height, blob};
  }catch(e){ toast(e.message || 'Export failed.'); }
}
function openExport(){
  collect(); const k = curPage, g = GEO[geoKey(doc)];
  $('#exportBody').innerHTML = `<header><h2 id="expT">Print / <em>export</em></h2><button class="xbtn" data-close aria-label="Close">${ic('close')}</button></header>
   <div class="body"><p class="hint" style="margin:0 0 14px">${g.label} · ${S.n} page${S.n>1?'s':''}</p>
   <div class="expgrid"><button class="btn dark" data-exp="print">${ic('print')}Print / Save as PDF</button>
   <p class="note" style="margin:-2px 0 6px">In the print window choose <b>Save as PDF</b> (or your printer), margins <b>None</b>, scale <b>100%</b>. The page size is set for you.</p>
   ${S.n>1 ? `<div class="pickrow" role="group" aria-label="Page for PNG">${[...Array(S.n)].map((_,i)=>`<button class="chip" data-pg="${i}" aria-pressed="${i===k}">Page ${i+1}</button>`).join('')}</div>` : ''}
   <button class="btn" data-exp="png" data-k="${k}">${ic('download')}Download PNG${S.n>1?` · page <span id="pgNo">${k+1}</span>`:''} · ${g.W} × ${g.H} px</button>
   ${S.n>1 ? `<button class="btn" data-exp="pngall">${ic('download')}Download all ${S.n} pages as PNG</button>` : ''}</div>
   <p class="hint" style="margin-top:14px">PNG at 300 dpi. File name: ${esc(pngName(k))}</p></div>`;
  openModal('mExport');
}
$('#exportBody').addEventListener('click', async ev => {
  const p = ev.target.closest('[data-pg]'); if(p){ $$('[data-pg]', $('#exportBody')).forEach(b => b.setAttribute('aria-pressed', b===p)); const b = $('[data-exp=png]', $('#exportBody')); b.dataset.k = p.dataset.pg; const n = $('#pgNo'); if(n) n.textContent = +p.dataset.pg+1; return; }
  const b = ev.target.closest('[data-exp]'); if(!b) return;
  if(b.dataset.exp==='print') doPrint();
  else if(b.dataset.exp==='png') exportPNG(+b.dataset.k);
  else if(b.dataset.exp==='pngall'){ for(let k=0;k<S.n;k++){ await exportPNG(k); await sleep(350); } }
});

/* ============================== left panel ============================== */
let tab = 'docs'; const THUMBS = new Map();
function thumbFor(d, w, cache){
  const key = cache ? [d.type,d.variant,d.size,d.orient,d.paper,d.accent,d.wm,d.photoN,w].join('|') : null;
  if(key && THUMBS.has(key)) return THUMBS.get(key);
  const root = document.createElement('div'); offstage().appendChild(root);
  const st = buildStack(d, root), box = makePageBox(st, 0, {keepPh:true}), sc = w/st.g.w;
  box.style.transform = `scale(${sc})`;
  const html = `<div class="thumb" style="width:${w}px;height:${Math.round(st.g.h*sc)}px">${box.outerHTML}</div>`;
  root.remove(); if(key) THUMBS.set(key, html); return html;
}
function renderLeft(){
  $$('#tabs [role=tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab===tab));
  const p = $('#panel'); if(!doc) return;
  if(tab==='docs'){
    p.innerHTML = `<div class="tgrid">${Object.keys(TYPES).map(t => { const d = newDoc(t);
      return `<button class="tcard" data-new="${t}" aria-current="${doc.type===t}" aria-label="New ${TYPES[t].name}">${thumbFor(d, t==='letter'||t==='piece'?112:t==='card'?100:84, true)}<b>${TYPES[t].name}</b><small>${TYPES[t].es}</small></button>`; }).join('')}</div>
      <p class="hint" style="margin-top:16px">Pick a document to start a new one. Everything you write is saved by itself and kept in <b>My documents</b>.</p>`;
  } else {
    collect(); const names = Object.keys(VARIANTS);
    p.innerHTML = `<p class="hint" style="margin:0 0 14px">Same text, different look. Your words and photos stay.</p><div class="tgrid">${names.map(v => `<button class="tcard" data-variant="${v}" aria-current="${doc.variant===v}" aria-label="${VARIANTS[v]} layout">${thumbFor({...doc, variant:v}, doc.type==='letter'||doc.type==='piece'?112:doc.type==='card'?100:84, false)}<b>${VARIANTS[v]}</b></button>`).join('')}</div>`;
  }
}
$('#tabs').addEventListener('click', ev => { const b = ev.target.closest('[data-tab]'); if(b){ tab = b.dataset.tab; renderLeft(); } });
$('#panel').addEventListener('click', ev => {
  const n = ev.target.closest('[data-new]'); if(n){ openNew(n.dataset.new); return; }
  const v = ev.target.closest('[data-variant]'); if(v) setVariant(v.dataset.variant);
});
function setVariant(v){
  mutate(() => { doc.variant = v; if(v==='rouge' && accentsFor(doc).some(a=>a[1]===C.rouge)) doc.accent = C.rouge; else if(v!=='rouge' && doc.accent===C.rouge) doc.accent = C.bronze; if(v==='minimal') doc.wm = false; });
  if(innerWidth<=960) $('#left').classList.remove('open');
}

/* ============================== right panel ============================== */
function swatches(list, cur, act){ return `<div class="swatches">${list.map(([n,h]) => `<button class="sw${lum(h)>.8?' line':''}" style="background:${h}" aria-label="${n} ${h}" title="${n}" aria-pressed="${h.toLowerCase()===cur.toLowerCase()}" data-a="${act}" data-v="${h}"></button>`).join('')}</div>`; }
const chk = (a, label, on, dis) => `<label class="chk${dis?' dis':''}"><input type="checkbox" data-a="${a}" ${on?'checked':''}><span>${label}</span></label>`;
function renderInspector(){
  const d = doc, t = TYPES[d.type], r = $('#right'), letterish = d.type==='letter'||d.type==='piece';
  r.innerHTML = `
  <div class="sec"><p class="eyebrow">Document</p><h2>${t.name.replace(/(\S+)$/,'<em>$1</em>')}</h2><p class="hint" style="margin:0 0 12px">${t.es}</p>
    <div class="row"><label for="docName">Name</label><input class="field" id="docName" type="text" value="${esc(d.name)}" maxlength="80"></div>
    ${letterish ? `<div class="seg full" role="group" aria-label="Paper size"><button data-a="size" data-v="letter" aria-pressed="${d.size==='letter'}">Letter</button><button data-a="size" data-v="a4" aria-pressed="${d.size==='a4'}">A4</button></div>` : ''}
    ${d.type==='thanks' ? `<div class="seg full" role="group" aria-label="Orientation"><button data-a="orient" data-v="port" aria-pressed="${d.orient!=='land'}">Portrait 4 × 6</button><button data-a="orient" data-v="land" aria-pressed="${d.orient==='land'}">Landscape 6 × 4</button></div>` : ''}
    ${d.type==='card' ? `<p class="hint">Fixed size: 5 × 7 in.</p>` : ''}
    <div class="btns" style="margin-top:12px"><button class="btn sm" data-a="reset">Start this page over</button></div></div>
  <div class="sec"><p class="eyebrow">Text</p><p class="hint" style="margin:0 0 10px">Click any text on the page and type. Select words to format them.</p>
    <div class="stylechips fmt" role="group" aria-label="Text style">${STYLES.map(([k,n]) => `<button class="chip" data-a="fmt-style" data-v="${k}" aria-pressed="false">${n}</button>`).join('')}</div>
    <div class="fmt" role="group" aria-label="Text format">
      <button class="ibtn" data-f="bold" data-a="fmt" data-v="bold" aria-label="Bold" title="Bold (Ctrl+B)" aria-pressed="false">${ic('bold')}</button>
      <button class="ibtn" data-f="italic" data-a="fmt" data-v="italic" aria-label="Italic" title="Italic (Ctrl+I)" aria-pressed="false">${ic('italic')}</button>
      <button class="ibtn" data-a="fmt" data-v="accent" aria-label="Accent word: italic in the accent colour" title="Accent word">${ic('accent')}</button>
      <button class="ibtn" data-a="fmt-align" data-v="left" aria-label="Align left" aria-pressed="false">${ic('al')}</button>
      <button class="ibtn" data-a="fmt-align" data-v="center" aria-label="Align centre" aria-pressed="false">${ic('ac')}</button>
      <button class="ibtn" data-a="fmt-align" data-v="right" aria-label="Align right" aria-pressed="false">${ic('ar')}</button>
      <button class="ibtn" data-a="fmt" data-v="clear" aria-label="Clear formatting" title="Clear formatting">${ic('clear')}</button>
    </div>
    ${d.type==='letter' ? `<div class="btns"><button class="btn sm" data-a="fmt" data-v="addp">${ic('addp')}Add paragraph</button><button class="btn sm" data-a="fmt" data-v="delp">${ic('delp')}Remove paragraph</button></div>` : ''}
    <p class="help-line">Bold uses the Medium weight and italics the serif italic, so type stays on brand.</p></div>
  <div class="sec"><p class="eyebrow">Colour &amp; look</p>
    <p class="lab" style="margin:0 0 6px">Paper</p>${swatches(PAPERS, d.paper, 'paper')}
    <p class="lab" style="margin:4px 0 6px">Accent</p>${swatches(accentsFor(d), accentOf(d), 'accent')}
    ${chk('wm','Watermark (isotipo)',d.wm)}
    ${d.type==='letter' ? chk('lines','Ruled lines, for writing by hand',d.lines) : ''}
    ${chk('printBg','Print the paper colour',d.printBg)}
    <p class="help-line">Leave this off to save ink on a coloured paper, or when printing on your own stock. PNG always keeps the colour.</p></div>
  ${d.type==='piece' ? `<div class="sec"><p class="eyebrow">Photos &amp; fields</p>
    <p class="lab" style="margin:0 0 6px">Photo slots</p><div class="seg full" role="group" aria-label="Photo slots">${[0,1,2,3].map(n => `<button data-a="photoN" data-v="${n}" aria-pressed="${d.photoN===n}">${n}</button>`).join('')}</div>
    <p class="help-line" style="margin-bottom:12px">Click a photo slot to choose a picture, or drop one on it. Drag inside to reposition.</p>
    ${chk('qr','Show “Link to piece” field (QR placeholder)',d.qr)}
    <p class="lab" style="margin:12px 0 6px">Fields shown</p><div class="fieldlist">${PF.map(f => `<label class="chk" style="margin-bottom:6px"><input type="checkbox" data-a="field" data-v="${f.k}" ${d.hidden.includes(f.k)?'':'checked'}><span>${esc(d.fields['l.'+f.k] ? d.fields['l.'+f.k].replace(/<[^>]*>/g,'') : f.l)}</span></label>`).join('')}</div>
    <p class="help-line">Numbers (01, 02…) follow the fields that are showing.</p></div>` : ''}
  <div class="sec"><p class="eyebrow">Footer</p>
    ${chk('ft1','Contact line',d.showFt1!==false)}${chk('ft2','Tagline',d.showFt2!==false)}
    <p class="help-line">Click the footer text on the page to change it. It repeats on every page.</p>
    <div class="btns" style="margin-top:8px"><button class="btn sm" data-a="resetft">Restore footer text</button></div></div>`;
  syncFmt();
}
const rightEl = $('#right');
rightEl.addEventListener('mousedown', ev => { if(ev.target.closest('[data-a^=fmt]')) ev.preventDefault(); });
rightEl.addEventListener('click', ev => {
  const b = ev.target.closest('button[data-a]'); if(!b) return; const a = b.dataset.a, v = b.dataset.v;
  if(a==='fmt') fmt(v);
  else if(a==='fmt-style') fmt('style', v);
  else if(a==='fmt-align') fmt('align', v);
  else if(a==='size') mutate(() => { doc.size = v; });
  else if(a==='orient') mutate(() => { doc.orient = v; });
  else if(a==='paper') mutate(() => { doc.paper = v; if(!accentsFor(doc).some(x=>x[1]===doc.accent)) doc.accent = accentsFor(doc)[0][1]; if(lum(v)<.1 && doc.variant==='rouge') doc.accent = '#DAC293'; });
  else if(a==='accent') mutate(() => { doc.accent = v; });
  else if(a==='photoN') mutate(() => { doc.photoN = +v; });
  else if(a==='reset'){ if(confirm('Start this page over? Your text and photos on this page will be cleared.')) mutate(() => { doc.fields = {}; doc.fs = {}; doc.checks = {}; doc.photos = {}; doc.pos = {}; if(doc.type==='piece') nextRec().then(n => { doc.fields.rec = n; renderDoc(); }); }); }
  else if(a==='resetft') mutate(() => { ['ft1','ft2','hr'].forEach(k => delete doc.fields[k]); doc.showFt1 = doc.showFt2 = true; });
});
rightEl.addEventListener('change', ev => {
  const i = ev.target.closest('input[data-a]'); if(!i) return; const a = i.dataset.a, on = i.checked;
  if(a==='wm') mutate(() => { doc.wm = on; });
  else if(a==='lines') mutate(() => { doc.lines = on; });
  else if(a==='printBg') mutate(() => { doc.printBg = on; });
  else if(a==='qr') mutate(() => { doc.qr = on; });
  else if(a==='ft1') mutate(() => { doc.showFt1 = on; });
  else if(a==='ft2') mutate(() => { doc.showFt2 = on; });
  else if(a==='field') mutate(() => { const s = new Set(doc.hidden); on ? s.delete(i.dataset.v) : s.add(i.dataset.v); doc.hidden = [...s]; });
});
rightEl.addEventListener('input', ev => { if(ev.target.id==='docName'){ doc.name = ev.target.value; commitSoon(); } });
function updateChrome(){
  const sel = $('#sizeSel'); const letterish = doc.type==='letter'||doc.type==='piece';
  sel.value = doc.size; sel.disabled = !letterish; sel.title = letterish ? '' : 'This card has a fixed size';
  renderInspector(); updateUndoUI();
}
$('#sizeSel').addEventListener('change', ev => mutate(() => { doc.size = ev.target.value; }));

/* ============================== modals ============================== */
let lastFocus = null;
function openModal(id){ lastFocus = document.activeElement; $$('.modal').forEach(m => m.hidden = true); const m = $('#'+id); m.hidden = false; const f = m.querySelector('button,[href],input'); if(f) setTimeout(() => f.focus(), 30); }
function closeModals(){ $$('.modal').forEach(m => m.hidden = true); if(lastFocus && lastFocus.focus) try{ lastFocus.focus(); }catch(_){} }
$$('.modal').forEach(m => m.addEventListener('mousedown', ev => { if(ev.target===m) closeModals(); }));
document.addEventListener('click', ev => { if(ev.target.closest('[data-close]')) closeModals(); });

/* ---- help ---- */
const HELP = {
 en:{title:'How to <em>use</em> the studio', steps:[
  ['Choose a document','Open Documents on the left: Letterhead, Piece record, Piece card or Thank-you card. Letters and records switch between Letter and A4 at the top.'],
  ['Write on the page','Click any text on the page and type, exactly as it will print. Select words to make them bold, italic or an accent word. Pick a text style (Label, Lead, Heading…) on the right.'],
  ['Add pages','On the letter, keep writing. The text flows onto page 2, 3… and the header and footer repeat. Use Add paragraph and Remove paragraph on the right.'],
  ['Photos and boxes','On the Piece record, click a photo slot to choose a picture (or drop one on it) and drag inside to reposition. Click the small boxes to tick them. Choose 0 to 3 photo slots and which fields show.'],
  ['Change the look','Layouts on the left: classic ivory, onyx band, rouge accent, minimal isotipo. On the right choose the paper, the accent colour, the watermark and ruled lines. Only brand colours are offered.'],
  ['Footer','Click the contact line or the tagline at the bottom of the page to edit them. They repeat on every page.'],
  ['Print or export','Press Print / Export. “Print / Save as PDF” prints the pages at the exact paper size, with no menus. “Download PNG” saves a 300 dpi picture of a page.'],
  ['Keep your work','Everything saves by itself on this computer. Open My documents to find earlier work, or download a file as a backup and open it on another computer.']],
  keys:'Shortcuts: Ctrl+B bold · Ctrl+I italic · Ctrl+Z / Ctrl+Y undo / redo · Ctrl+P print · Esc closes windows.',
  credit:'Designed for Aram Taj by', other:'Español', ok:'Start writing'},
 es:{title:'Cómo <em>usar</em> el estudio', steps:[
  ['Elige un documento','Abre Documents a la izquierda: hoja membretada, ficha de pieza, tarjeta de pieza o tarjeta de agradecimiento. Las hojas y fichas cambian entre Letter y A4 arriba.'],
  ['Escribe en la página','Da clic en cualquier texto de la página y escribe, tal como se va a imprimir. Selecciona palabras para ponerlas en negrita, cursiva o palabra de acento. Elige un estilo de texto (Label, Lead, Heading…) a la derecha.'],
  ['Agrega páginas','En la carta, sigue escribiendo. El texto pasa a la página 2, 3… y el encabezado y el pie se repiten. Usa Add paragraph y Remove paragraph a la derecha.'],
  ['Fotos y casillas','En la ficha de pieza, da clic en un espacio de foto para elegir una imagen (o suéltala encima) y arrastra dentro para reencuadrar. Da clic en las casillas para marcarlas. Elige de 0 a 3 fotos y qué campos se muestran.'],
  ['Cambia el estilo','En Layouts a la izquierda: marfil clásico, banda ónix, acento rouge, isotipo minimalista. A la derecha elige el papel, el color de acento, la marca de agua y las líneas. Solo hay colores de la marca.'],
  ['Pie de página','Da clic en la línea de contacto o en la frase del pie para editarlas. Se repiten en todas las páginas.'],
  ['Imprime o exporta','Presiona Print / Export. “Print / Save as PDF” imprime las páginas en el tamaño exacto del papel, sin menús. “Download PNG” guarda una imagen de 300 dpi de una página.'],
  ['Guarda tu trabajo','Todo se guarda solo en esta computadora. En My documents encuentras tus trabajos anteriores, o descarga un archivo de respaldo y ábrelo en otra computadora.']],
  keys:'Atajos: Ctrl+B negrita · Ctrl+I cursiva · Ctrl+Z / Ctrl+Y deshacer / rehacer · Ctrl+P imprimir · Esc cierra ventanas.',
  credit:'Diseñado para Aram Taj por', other:'English', ok:'Empezar a escribir'}
};
let helpLang = 'en';
function openHelp(){
  const t = HELP[helpLang];
  $('#helpBody').innerHTML = `<header><h2 id="helpT">${t.title}</h2><div style="display:flex;gap:8px"><button class="btn sm" data-lang="${helpLang==='en'?'es':'en'}">${t.other}</button><button class="xbtn" data-close aria-label="Close help">${ic('close')}</button></div></header>
   <div class="body"><ol class="steps">${t.steps.map(([a,b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol>
   <p class="hint" style="margin-top:18px">${t.keys}</p>
   <div class="credit-box"><span>${t.credit} <b>VANTA Creative Lab</b></span><button class="btn dark sm" data-close>${t.ok}</button></div></div>`;
  openModal('mHelp'); safeLS(() => localStorage.setItem(LS_SEEN, '1'));
}
$('#helpBody').addEventListener('click', ev => { const b = ev.target.closest('[data-lang]'); if(b){ helpLang = b.dataset.lang; openHelp(); } });

/* ---- my documents ---- */
function exportDocs(all){
  collect(); const run = async () => {
    await flushSave(); const list = all ? (await listDocs()).map(r => r.data) : [serialize(doc)];
    const blob = new Blob([JSON.stringify({app:'aramtaj-stationery-studio', version:1, docs:list})], {type:'application/json'});
    downloadBlob(blob, all ? `aramtaj-stationery-all-${today()}.json` : `aramtaj-stationery-${slug(doc.name)}-${today()}.json`); toast(all ? 'All documents downloaded' : 'Document downloaded');
  }; run();
}
async function openDocs(){
  await flushSave(); const list = await listDocs();
  $('#docsBody').innerHTML = `<header><h2 id="desT">My <em>documents</em></h2><button class="xbtn" data-close aria-label="Close">${ic('close')}</button></header>
  <div class="body"><div class="btns" style="margin-top:8px"><button class="btn sm" id="expDoc">${ic('file')}Download this document</button><button class="btn sm" id="expAll">${ic('download')}Download all</button><button class="btn sm" id="impDoc">${ic('upload')}Open a file</button></div>
  ${list.length ? `<ul class="dlist">${list.map(r => { let th = ''; try{ const d = loadSerialized(JSON.parse(JSON.stringify(r.data))); th = thumbFor(d, 64, false); }catch(e){}
    return `<li><div>${th}</div><div><div class="nm">${esc(r.name)}</div><div class="meta">${esc(TYPES[r.type]?.name || '')} · ${new Date(r.updated).toLocaleString([], {dateStyle:'medium', timeStyle:'short'})}${r.id===doc.id?' · open now':''}</div></div><div class="btns" style="margin:0"><button class="btn sm" data-open="${r.id}">Open</button><button class="btn sm" data-dup="${r.id}" aria-label="Duplicate ${esc(r.name)}">${ic('copy')}</button><button class="btn sm" data-del="${r.id}" aria-label="Delete ${esc(r.name)}">${ic('trash')}</button></div></li>`; }).join('')}</ul>` : '<p class="empty">Nothing saved yet. Start writing and your document appears here by itself.</p>'}
  <p class="hint">Documents live in this browser on this computer. Download a file for a backup or to move to another computer.</p></div>`;
  openModal('mDocs');
}
$('#docsBody').addEventListener('click', async ev => {
  const b = ev.target.closest('button'); if(!b) return;
  if(b.id==='expDoc') exportDocs(false); else if(b.id==='expAll') exportDocs(true); else if(b.id==='impDoc') $('#projIn').click();
  else if(b.dataset.open){ const r = (await listDocs()).find(x => x.id===b.dataset.open); if(r){ await flushSave(); setDoc(loadSerialized(JSON.parse(JSON.stringify(r.data)))); closeModals(); toast('Document opened'); } }
  else if(b.dataset.dup){ const r = (await listDocs()).find(x => x.id===b.dataset.dup); if(r){ const d = loadSerialized(JSON.parse(JSON.stringify(r.data))); d.id = uid('d'); d.name += ' copy'; await putDoc({id:d.id,name:d.name,type:d.type,updated:Date.now(),data:serialize(d)}); openDocs(); } }
  else if(b.dataset.del){ if(confirm('Delete this document? This cannot be undone.')){ await delDoc(b.dataset.del); if(b.dataset.del===doc.id){ doc.dirty = false; setDoc(newDoc('letter')); } openDocs(); } }
});
$('#projIn').addEventListener('change', async ev => {
  const f = ev.target.files[0]; if(!f) return;
  try{
    const o = JSON.parse(await f.text()), arr = Array.isArray(o.docs) ? o.docs : [o], ids = new Set((await listDocs()).map(r => r.id)); let first = null;
    for(const x of arr){ const d = loadSerialized(x); if(ids.has(d.id) && !confirm(`"${d.name}" already exists. Replace it? (Cancel keeps both)`)) d.id = uid('d'); first = first || d; await putDoc({id:d.id,name:d.name,type:d.type,updated:Date.now(),data:serialize(d)}); }
    if(!first) throw new Error('No documents found in that file.'); await flushSave(); setDoc(first); closeModals(); toast(`${arr.length} document${arr.length>1?'s':''} opened`);
  }catch(e){ toast(e.message || 'Could not open that file.'); }
  ev.target.value = '';
});

/* ---- brand kit (same panel as Post Studio, updated for the new logo and rouge) ---- */
const COLORWAYS = [
  ['Arena on onyx · main', C.arena, C.onyx], ['Marfil on onyx', C.marfil, C.onyx], ['Ink on marfil', C.ink, C.marfil],
  ['Marfil on rouge', C.marfil, C.rouge], ['Ink on arena', C.ink, C.arena],
  ['Arena · transparent', C.arena, null], ['Ink · transparent', C.onyx, null], ['White · transparent', '#FFFFFF', null]
];
function openKit(){
  const sec = kind => `<h3>${kind==='iso'?'<em>Isotipo</em> · AT monogram':kind==='logo'?'Full <em>logo</em>':'<em>Wordmark</em> · ARAM TAJ'}</h3>
    <p class="lead">${kind==='logo'?'Use the full logo at 240 px wide or larger. Below that, use the wordmark or the isotipo.':kind==='wordmark'?'ARAM TAJ without “Vintage Bijoux”. For narrow spaces and signatures.':'The interlaced A and T. Very fine strokes: keep it on a solid background and at 48 px or larger.'}</p>
    <div class="kgrid">${COLORWAYS.map((c,i) => { const [n,fg,bg] = c, prevBg = bg || (isDark(fg) ? C.marfil : C.onyx), svg = markSVG(kind, fg, null);
      return `<div class="kcard"><div class="kprev" style="background:${prevBg}"><div style="width:${kind==='iso'?'96px':'80%'}">${svg.replace('<svg ','<svg style="width:100%;height:auto;display:block" ')}</div></div>
      <div class="kmeta"><div class="nm">${n}</div><div class="btns"><button class="btn sm" data-dl="svg" data-k="${kind}" data-c="${i}">SVG</button><button class="btn sm" data-dl="png" data-n="1080" data-k="${kind}" data-c="${i}">PNG 1080</button><button class="btn sm" data-dl="png" data-n="2048" data-k="${kind}" data-c="${i}">PNG 2048</button></div></div></div>`; }).join('')}</div>`;
  $('#kitBody').innerHTML = `<header><h2 id="kitT">Brand <em>kit</em></h2><button class="xbtn" data-close aria-label="Close">${ic('close')}</button></header>
  <div class="body"><p class="lead" style="margin:6px 0 0">Everything for Instagram, WhatsApp and print: marks in every colourway, palette, fonts and rules. Coloured versions include the clear space; “transparent” ones are cropped tight.</p>
  ${sec('logo')}${sec('wordmark')}${sec('iso')}
  <h3>Colour <em>palette</em></h3><p class="lead">Click a colour to copy its code.</p>
  <div class="pal">${PAL.map(([n,h]) => `<button data-copy="${h}" aria-label="Copy ${n} ${h}"><i style="background:${h}"></i><span><b>${n}</b>${h}</span></button>`).join('')}</div>
  <h3><em>Typography</em></h3><div class="fonts">
   <div><p class="eyebrow">Titles · piece names</p><div class="spec" style="font-family:var(--serif);font-weight:300">Cormorant <em>Garamond</em></div><p class="hint">Light 300 · Regular 400 · Medium 500 + italic. Never below 20 px. One italic accent word per title.</p><a href="https://fonts.google.com/specimen/Cormorant+Garamond" target="_blank" rel="noopener">fonts.google.com/specimen/Cormorant+Garamond</a></div>
   <div><p class="eyebrow">Interface · labels · prices</p><div class="spec" style="font-family:var(--sans);font-weight:400;font-size:34px;letter-spacing:.02em">Jost Regular 400 / <b style="font-weight:500">Medium 500</b></div><p class="hint">Small labels in capitals with wide spacing (about 0.3 em).</p><a href="https://fonts.google.com/specimen/Jost" target="_blank" rel="noopener">fonts.google.com/specimen/Jost</a></div></div>
  <h3>Usage <em>rules</em></h3><ul class="rules">
   <li>Main combination: arena #DAC293 on onyx #100D0B.</li><li>Clear space: at least the height of the “A” of ARAM on every side.</li>
   <li>Full logo: minimum 240 px wide. Smaller: wordmark or isotipo.</li><li>Isotipo: minimum 48 px, always on a solid background.</li>
   <li>Never stretch, rotate, outline or add shadows to the marks.</li><li>Never separate the A and the T or change their interlacing.</li>
   <li>Only use brand colours. No gradients on the marks.</li><li>Photography first, thin lines, numbered lists in bronze (01, 02), one italic accent per title.</li></ul>
  <div class="credit-box"><span>Designed for Aram Taj by <b>VANTA Creative Lab</b></span></div></div>`;
  openModal('mKit');
}
$('#kitBody').addEventListener('click', async ev => {
  const b = ev.target.closest('button'); if(!b) return;
  if(b.dataset.copy){ try{ await navigator.clipboard.writeText(b.dataset.copy); }catch(_){ const t = document.createElement('textarea'); t.value = b.dataset.copy; document.body.appendChild(t); t.select(); try{ document.execCommand('copy'); }catch(__){} t.remove(); } toast(`${b.dataset.copy} copied`); return; }
  if(!b.dataset.dl) return; const [n,fg,bg] = COLORWAYS[+b.dataset.c], kind = b.dataset.k, base = `aramtaj-${kind}-${slug(n)}`;
  if(b.dataset.dl==='svg') downloadBlob(new Blob([markSVG(kind, fg, bg)], {type:'image/svg+xml'}), base+'.svg');
  else { const c = markCanvas(kind, fg, bg, +b.dataset.n), blob = await canvasBlob(c, 'image/png'); downloadBlob(blob, `${base}-${b.dataset.n}.png`); }
  toast('Downloaded');
});

/* ============================== top-level wiring ============================== */
$('#btnUndo').onclick = undo; $('#btnRedo').onclick = redo;
$('#btnHelp').onclick = openHelp; $('#btnKit').onclick = openKit; $('#btnDocs').onclick = openDocs; $('#btnExport').onclick = openExport;
$('#btnLeft').onclick = () => { $('#right').classList.remove('open'); $('#left').classList.toggle('open'); };
$('#btnRight').onclick = () => { $('#left').classList.remove('open'); $('#right').classList.toggle('open'); };
$('#noticeX').onclick = () => $('#notice').style.display = 'none';
$('#zIn').onclick = () => { Z = clamp(+(Z*1.2).toFixed(3), .4, 3); applyView(); };
$('#zOut').onclick = () => { Z = clamp(+(Z/1.2).toFixed(3), .4, 3); applyView(); };
$('#zFit').onclick = () => { Z = 1; applyView(); };
new ResizeObserver(() => { if(S) applyView(); }).observe(stage);
document.fonts && (document.fonts.onloadingdone = () => { if(S){ measureFrame(S); paginate(S); applyView(); } });
document.addEventListener('keydown', ev => {
  if(ev.key==='Escape'){ if($$('.modal').some(m => !m.hidden)) closeModals(); return; }
  const mod = ev.ctrlKey || ev.metaKey, k = ev.key.toLowerCase();
  if(mod && k==='p'){ ev.preventDefault(); doPrint(); return; }
  if(mod && k==='s'){ ev.preventDefault(); flushSave().then(() => toast('Saved on this computer')); return; }
  const t = ev.target; if(t.tagName==='INPUT' && t.type==='text') return;
  if(mod && k==='z'){ ev.preventDefault(); ev.shiftKey ? redo() : undo(); }
  else if(mod && k==='y'){ ev.preventDefault(); redo(); }
});
window.addEventListener('pagehide', () => { if(doc && doc.dirty){ collect(); autosave(); } });
document.addEventListener('visibilitychange', () => { if(document.hidden && doc && doc.dirty) autosave(); });

/* ============================== boot ============================== */
async function boot(){
  parseSprites();
  const loads = ['300 40px "Cormorant Garamond"','italic 300 40px "Cormorant Garamond"','400 40px "Cormorant Garamond"','italic 400 40px "Cormorant Garamond"','500 24px Jost','400 24px Jost'].map(f => document.fonts.load(f));
  await Promise.race([Promise.all(loads), sleep(3500)]);
  let d = null; const tp = params.get('type');
  if(tp && TYPES[tp]){ d = newDoc(tp); if(tp==='piece') d.fields.rec = await nextRec(); }
  else { const id = await getCurrent(); if(id){ const r = (await listDocs()).find(x => x.id===id); if(r){ try{ d = loadSerialized(r.data); }catch(_){ d = null; } } } }
  if(!d) d = newDoc('letter');
  setDoc(d);
  if(!params.has('nohelp') && !safeLS(() => localStorage.getItem(LS_SEEN))) openHelp();
  window.__studio = {get doc(){ return doc; }, get S(){ return S; }, get V(){ return V; }, GEO, TYPES, openNew, setDoc, newDoc, exportPNG, pageCanvas, flushSave, buildPrintRoot, listDocs, collect, mutate};
  document.documentElement.dataset.ready = '1';
}
boot().catch(e => { console.error(e); toast('Something went wrong starting the studio. Reload the page.'); });
