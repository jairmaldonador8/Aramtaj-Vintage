'use strict';
/* Aram Taj — Post Studio · Designed for Aram Taj by VANTA Creative Lab */

/* ============================== constants ============================== */
const PAL = [['Ink','#1C1814'],['Onyx','#100D0B'],['Cream','#F2EDE2'],['Marfil','#EFE6D6'],['Sand','#E9E1D2'],['Line','#D6CBB9'],['Muted','#6B6156'],['Bronze','#7A5C24'],['Arena','#DAC293'],['Rouge','#8C0F24'],['Cognac','#9A5B2E'],['White','#FFFFFF']];
const C = {ink:'#1C1814',onyx:'#100D0B',cream:'#F2EDE2',marfil:'#EFE6D6',sand:'#E9E1D2',line:'#D6CBB9',muted:'#6B6156',bronze:'#7A5C24',arena:'#DAC293',rouge:'#8C0F24',cognac:'#9A5B2E',white:'#FFFFFF'};
const FORMATS = {
  post:{name:'Post 4:5 · 1080×1350',w:1080,h:1350},
  square:{name:'Square 1:1 · 1080×1080',w:1080,h:1080},
  story:{name:'Story / Reel 9:16 · 1080×1920',w:1080,h:1920},
  wa:{name:'WhatsApp status · 1080×1920',w:1080,h:1920},
  pin:{name:'Pinterest 2:3 · 1000×1500',w:1000,h:1500}
};
const FONTS = {
  cg:{css:'"Cormorant Garamond", Georgia, "Times New Roman", serif',name:'Cormorant Garamond',weights:[300,400,500],italic:true,min:20},
  jost:{css:'Jost, "Helvetica Neue", Arial, sans-serif',name:'Jost',weights:[400,500],italic:false,min:8}
};
const WNAME = {300:'Light',400:'Regular',500:'Medium'};
const RATIO = {logo:264.37/1174.64,wordmark:163.09/1174.64,iso:2772/2976.4};
const MARKS = {logo:'Logo',wordmark:'Wordmark',iso:'Isotipo'};
const LS_AUTO = 'atps.autosave.v1', LS_DESIGNS = 'atps.designs.v1', LS_SEEN = 'atps.seenhelp';
const HAS_LS = 'letterSpacing' in CanvasRenderingContext2D.prototype;
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const clamp = (v,a,b) => Math.min(b, Math.max(a, v));
const esc = s => String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const ic = n => `<svg class="i" aria-hidden="true"><use href="#ic-${n}"/></svg>`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const params = new URLSearchParams(location.search);
let _id = 0; const nid = () => 'e' + (++_id) + Math.random().toString(36).slice(2,5);
const today = () => new Date().toISOString().slice(0,10);
const slug = s => String(s||'design').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'design';
function toast(msg, ms=2600){ const t=$('#toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(toast._t); toast._t=setTimeout(()=>t.classList.remove('show'),ms); }
function safeLS(fn){ try{ return fn(); }catch(e){ return undefined; } }

/* ============================== brand marks ============================== */
const SPR = {};   // kind -> {vb:[x,y,w,h], paths:[{d, rule, p2d}]}
function parseSprites(){
  for(const [kind,id] of [['logo','at-logo'],['wordmark','at-wordmark'],['iso','at-iso']]){
    const sym = document.getElementById(id); if(!sym) continue;
    const vb = sym.getAttribute('viewBox').split(/[\s,]+/).map(Number);
    const paths = $$('path', sym).map(p => ({d:p.getAttribute('d'), rule:p.getAttribute('fill-rule')||'nonzero', p2d:new Path2D(p.getAttribute('d'))}));
    SPR[kind] = {vb, paths};
  }
}
function drawMark(ctx, kind, x, y, w, color){
  const s = SPR[kind]; if(!s) return;
  const k = w / s.vb[2];
  ctx.save(); ctx.translate(x,y); ctx.scale(k,k); ctx.translate(-s.vb[0], -s.vb[1]); ctx.fillStyle = color;
  for(const p of s.paths) ctx.fill(p.p2d, p.rule);
  ctx.restore();
}
/* frame for a mark: transparent = fitted; with background = clear space (logo/wordmark 12% of width each side, isotipo square with 25% each side) */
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

/* ============================== images ============================== */
const IMG = {};            // demo images (HTMLImageElement) by name
const UP = {};             // uploaded images id -> dataURL (this session + loaded designs)
const imgEls = new Map();  // key -> HTMLImageElement
const fxCache = new Map();
function srcURL(key){ if(!key) return null; if(key.startsWith('demo:')) return DEMO[key.slice(5)]; if(key.startsWith('u:')) return UP[key.slice(2)]; return null; }
function getImg(key){
  if(!key) return null;
  let im = imgEls.get(key);
  if(im) return im.complete && im.naturalWidth ? im : null;
  const url = srcURL(key); if(!url) return null;
  im = new Image(); im.onload = () => { requestRender(); renderThumbsSoon(); }; im.src = url; imgEls.set(key, im);
  return im.complete && im.naturalWidth ? im : null;
}
const FX0 = () => ({warm:0,bright:0,contrast:0,bw:0});
const fxIsNeutral = f => !f || (!f.warm && !f.bright && !f.contrast && !f.bw);
function filtered(key, fx, maxDim){
  const im = getImg(key); if(!im) return null;
  if(fxIsNeutral(fx) && !maxDim) return im;
  const nw = im.naturalWidth, nh = im.naturalHeight, k = maxDim && Math.max(nw,nh) > maxDim ? maxDim/Math.max(nw,nh) : 1;
  if(fxIsNeutral(fx) && k===1) return im;
  const ck = [key,fx.warm,fx.bright,fx.contrast,fx.bw,maxDim||0].join('|');
  let c = fxCache.get(ck); if(c) return c;
  c = document.createElement('canvas'); c.width = Math.round(nw*k); c.height = Math.round(nh*k);
  const x = c.getContext('2d', {willReadFrequently:true}); x.drawImage(im,0,0,c.width,c.height);
  if(!fxIsNeutral(fx)){
    const id = x.getImageData(0,0,c.width,c.height), d = id.data;
    const br = fx.bright/100, ct = fx.contrast/100, wm = fx.warm/100, bw = fx.bw/100;
    const lut = new Uint8ClampedArray(256);
    for(let i=0;i<256;i++){ let v = i*(1+br*0.55); v = (v-128)*(1+ct*0.8)+128; lut[i] = v; }
    for(let i=0;i<d.length;i+=4){
      let r = lut[d[i]], g = lut[d[i+1]], b = lut[d[i+2]];
      if(wm){ r += wm*24; g += wm*5; b -= wm*28; }
      if(bw){ const l = .299*r+.587*g+.114*b; r += (l-r)*bw; g += (l-g)*bw; b += (l-b)*bw; }
      d[i] = r; d[i+1] = g; d[i+2] = b;
    }
    x.putImageData(id,0,0);
  }
  fxCache.set(ck,c); if(fxCache.size>20) fxCache.delete(fxCache.keys().next().value);
  return c;
}
async function readFileToKey(file){
  if(!file || !file.type.startsWith('image/')) throw new Error('Please choose an image file (JPG, PNG or WebP).');
  const url = await new Promise((res,rej)=>{ const r = new FileReader(); r.onload=()=>res(r.result); r.onerror=()=>rej(new Error('Could not read that file.')); r.readAsDataURL(file); });
  const im = await new Promise((res,rej)=>{ const i = new Image(); i.onload=()=>res(i); i.onerror=()=>rej(new Error('That image could not be opened.')); i.src = url; });
  const MAX = 2160, k = Math.min(1, MAX/Math.max(im.naturalWidth, im.naturalHeight));
  let out = url;
  if(k<1 || file.size > 1.6e6){
    const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth*k); c.height = Math.round(im.naturalHeight*k);
    c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    out = file.type === 'image/png' && file.size < 4e6 ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .88);
  }
  const id = 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2,5);
  UP[id] = out; return 'u:' + id;
}

/* ============================== text layout ============================== */
const mctx = document.createElement('canvas').getContext('2d');
const fontStr = el => `${el.italic && FONTS[el.font].italic ? 'italic ' : ''}${el.weight} ${el.size}px ${FONTS[el.font].css}`;
function setCtxText(ctx, el){ ctx.font = fontStr(el); if(HAS_LS) ctx.letterSpacing = (el.ls*el.size) + 'px'; }
function tw(ctx, el, str){
  const ls = el.ls*el.size;
  if(HAS_LS) return Math.max(0, ctx.measureText(str).width - (str.length ? ls : 0));
  let w = 0; for(const ch of str) w += ctx.measureText(ch).width + ls; return Math.max(0, w - (str.length ? ls : 0));
}
function layoutText(ctx, el){
  setCtxText(ctx, el);
  const txt = el.upper ? String(el.text).toUpperCase() : String(el.text), lines = [];
  for(const para of txt.split('\n')){
    const words = para.split(' '); let cur = '';
    for(const w of words){ const t = cur ? cur+' '+w : w; if(cur && tw(ctx,el,t) > el.w){ lines.push(cur); cur = w; } else cur = t; }
    lines.push(cur);
  }
  return lines;
}
function autoH(el){ if(el.type!=='text') return; const l = layoutText(mctx, el); el.h = l.length*el.size*el.lh; return l; }
function drawText(ctx, el){
  const lines = layoutText(ctx, el), LH = el.size*el.lh; el.h = lines.length*LH;
  const m = ctx.measureText('Hxg'), asc = m.fontBoundingBoxAscent ?? el.size*.85, desc = m.fontBoundingBoxDescent ?? el.size*.25;
  ctx.fillStyle = el.color; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  lines.forEach((ln,i)=>{
    const w = tw(ctx, el, ln);
    let x = el.x; if(el.align==='center') x = el.x + (el.w - w)/2; else if(el.align==='right') x = el.x + el.w - w;
    const y = el.y + i*LH + (LH - (asc+desc))/2 + asc;
    if(HAS_LS || !el.ls) ctx.fillText(ln, x, y);
    else { let cx = x; for(const ch of ln){ ctx.fillText(ch, cx, y); cx += ctx.measureText(ch).width + el.ls*el.size; } }
  });
}

/* ============================== drawing ============================== */
function hexA(hex, a){ const n = parseInt(hex.slice(1),16); return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`; }
function framePath(ctx, el){
  ctx.beginPath();
  if(el.shape==='circle') ctx.ellipse(el.x+el.w/2, el.y+el.h/2, el.w/2, el.h/2, 0, 0, Math.PI*2);
  else if(el.shape==='arch'){ const r = el.w/2; ctx.moveTo(el.x, el.y+el.h); ctx.lineTo(el.x, el.y+r); ctx.arc(el.x+r, el.y+r, r, Math.PI, 0); ctx.lineTo(el.x+el.w, el.y+el.h); ctx.closePath(); }
  else ctx.rect(el.x, el.y, el.w, el.h);
}
function drawImageEl(ctx, el, o){
  const hasSrc = !!el.src;
  const im = hasSrc ? filtered(el.src, el.fx, o.full ? 0 : 1500) : null;
  if(!im){
    ctx.save(); framePath(ctx, el); ctx.fillStyle = hasSrc ? C.sand : C.sand; ctx.fill(); ctx.clip();
    if(o.ui){
      ctx.strokeStyle = C.bronze; ctx.globalAlpha = .55; ctx.setLineDash([14,10]); ctx.lineWidth = 2.5;
      framePath(ctx, el); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
      const s = clamp(Math.min(el.w, el.h)/9, 16, 40);
      ctx.fillStyle = C.bronze; ctx.font = `500 ${s}px Jost, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if(HAS_LS) ctx.letterSpacing = (s*.2)+'px';
      ctx.fillText(hasSrc ? 'LOADING…' : 'DROP A PHOTO', el.x+el.w/2, el.y+el.h/2 - s*.7);
      ctx.font = `400 ${s*.7}px Jost, sans-serif`; if(HAS_LS) ctx.letterSpacing = '0px';
      if(!hasSrc) ctx.fillText('or click to upload', el.x+el.w/2, el.y+el.h/2 + s*.7);
    }
    ctx.restore(); return;
  }
  const iw = im.width || im.naturalWidth, ih = im.height || im.naturalHeight;
  const s = Math.max(el.w/iw, el.h/ih) * el.zoom, vw = el.w/s, vh = el.h/s;
  const sx = clamp(el.cx*iw - vw/2, 0, Math.max(0, iw-vw)), sy = clamp(el.cy*ih - vh/2, 0, Math.max(0, ih-vh));
  ctx.save(); framePath(ctx, el); ctx.clip(); ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(im, sx, sy, vw, vh, el.x, el.y, el.w, el.h); ctx.restore();
}
function drawBadge(ctx, el){
  ctx.save();
  ctx.beginPath();
  if(el.shape==='circle') ctx.ellipse(el.x+el.w/2, el.y+el.h/2, el.w/2, el.h/2, 0, 0, Math.PI*2);
  else if(el.shape==='pill'){ const r = el.h/2; ctx.moveTo(el.x+r, el.y); ctx.arcTo(el.x+el.w, el.y, el.x+el.w, el.y+el.h, r); ctx.arcTo(el.x+el.w, el.y+el.h, el.x, el.y+el.h, r); ctx.arcTo(el.x, el.y+el.h, el.x, el.y, r); ctx.arcTo(el.x, el.y, el.x+el.w, el.y, r); ctx.closePath(); }
  else ctx.rect(el.x, el.y, el.w, el.h);
  if(el.outline){ ctx.strokeStyle = el.bg; ctx.lineWidth = Math.max(2, el.size*.06); ctx.save(); ctx.translate(0,0); ctx.stroke(); ctx.restore(); }
  else { ctx.fillStyle = el.bg; ctx.fill(); }
  const t = {...el, x:el.x, w:el.w, align:'center', lh:1, color:el.fg};
  const lines = layoutText(ctx, {...t, w:1e6}); // single line, no wrap
  setCtxText(ctx, t);
  const LH = el.size, m = ctx.measureText('Hxg'), asc = m.fontBoundingBoxAscent ?? el.size*.85, desc = m.fontBoundingBoxDescent ?? el.size*.25;
  ctx.fillStyle = el.fg; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  const txt = lines.join(' ');
  const w = tw(ctx, t, txt), x = el.x + (el.w - w)/2, y = el.y + (el.h - (asc+desc))/2 + asc;
  if(HAS_LS || !el.ls) ctx.fillText(txt, x, y); else { let cx = x; for(const ch of txt){ ctx.fillText(ch,cx,y); cx += ctx.measureText(ch).width + el.ls*el.size; } }
  ctx.restore();
}
function drawEl(ctx, el, o){
  if(o.hideId === el.id && el.type==='text') return;
  ctx.save(); ctx.globalAlpha = el.op ?? 1;
  switch(el.type){
    case 'text': drawText(ctx, el); break;
    case 'image': drawImageEl(ctx, el, o); break;
    case 'brand': drawMark(ctx, el.kind, el.x, el.y, el.w, el.color); break;
    case 'line': ctx.fillStyle = el.color; ctx.fillRect(el.x, el.y, el.w, el.h); break;
    case 'shape':
      if(el.shape==='circle'){ ctx.fillStyle = el.color; ctx.beginPath(); ctx.ellipse(el.x+el.w/2, el.y+el.h/2, el.w/2, el.h/2, 0, 0, Math.PI*2); ctx.fill(); }
      else if(el.shape==='fade'){ const g = ctx.createLinearGradient(0, el.y, 0, el.y+el.h); g.addColorStop(0, hexA(el.color,0)); g.addColorStop(.45, hexA(el.color,.55)); g.addColorStop(1, hexA(el.color,1)); ctx.fillStyle = g; ctx.fillRect(el.x, el.y, el.w, el.h); }
      else if(el.shape==='fadetop'){ const g = ctx.createLinearGradient(0, el.y, 0, el.y+el.h); g.addColorStop(0, hexA(el.color,1)); g.addColorStop(.55, hexA(el.color,.55)); g.addColorStop(1, hexA(el.color,0)); ctx.fillStyle = g; ctx.fillRect(el.x, el.y, el.w, el.h); }
      else { ctx.fillStyle = el.color; ctx.fillRect(el.x, el.y, el.w, el.h); }
      break;
    case 'badge': drawBadge(ctx, el); break;
  }
  ctx.restore();
}
function drawDoc(ctx, d, o={}){
  ctx.save(); ctx.fillStyle = d.bg; ctx.fillRect(0,0,FORMATS[d.fmt].w,FORMATS[d.fmt].h);
  for(const el of d.elements) drawEl(ctx, el, o);
  ctx.restore();
}

/* ============================== templates ============================== */
const T_ = (text,x,y,w,o={}) => ({id:nid(),type:'text',text,x,y,w,h:0,font:'cg',size:64,weight:400,italic:false,align:'left',ls:0,lh:1.1,color:C.ink,upper:false,op:1,lock:false,...o});
const I_ = (src,x,y,w,h,o={}) => ({id:nid(),type:'image',src,x,y,w,h,zoom:1,cx:.5,cy:.5,fx:FX0(),shape:'rect',op:1,lock:false,...o});
const B_ = (kind,x,y,w,color,o={}) => ({id:nid(),type:'brand',kind,x,y,w,h:w*RATIO[kind],color,op:1,lock:false,...o});
const L_ = (x,y,w,color,th=2,o={}) => ({id:nid(),type:'line',x,y,w,h:th,color,op:1,lock:false,...o});
const S_ = (shape,x,y,w,h,color,op=1,o={}) => ({id:nid(),type:'shape',shape,x,y,w,h,color,op,lock:false,...o});
const BD_ = (text,x,y,w,h,o={}) => ({id:nid(),type:'badge',text,x,y,w,h,shape:'circle',outline:true,bg:C.arena,fg:C.arena,font:'cg',italic:true,weight:400,size:44,ls:.02,upper:false,op:1,lock:false,...o});

function tplCtx(W,H){
  const u = W/1080, m = 72*u, by = n => H - n*u, tall = H/W > 1.5;
  const eb = (text,x,y,w,color,align='left',o={}) => T_(text,x,y,w,{font:'jost',weight:500,size:Math.round(22*u),ls:.3,upper:true,color,align,lh:1.3,...o});
  const hd = (text,x,y,w,size,color,o={}) => T_(text,x,y,w,{size:Math.round(size*u),weight:300,lh:1.0,color,...o});
  const sub = (text,x,y,w,color,o={}) => T_(text,x,y,w,{font:'jost',weight:400,size:Math.round(28*u),lh:1.45,color,...o});
  return {W,H,u,m,by,tall,eb,hd,sub};
}
const TEMPLATES = [
 {id:'new-drop', name:'New drop · Just in', build(W,H){ const {u,m,by,eb,hd,sub} = tplCtx(W,H);
  return [I_('demo:pearl',0,0,W,H,{cy:.45}), S_('fade',0,H*.42,W,H*.58,C.onyx,.94,{lock:true}),
   B_('wordmark',m,m*.9,340*u,C.marfil),
   eb('New in · 01',m,by(560),W-2*m,C.arena),
   hd('Just in',m,by(520),W-2*m,168,C.marfil),
   hd('the new drop',m,by(340),W-2*m,92,C.arena,{italic:true}),
   L_(m,by(205),W-2*m,C.marfil,2,{op:.45}),
   sub('Designer · 1980s',m,by(178),W*.6,C.marfil,{weight:500,size:Math.round(30*u)}),
   sub('$— USD',W-m-300*u,by(178),300*u,C.marfil,{align:'right',weight:500,size:Math.round(30*u)}),
   eb('Ask about this piece  →',m,by(110),W-2*m,C.arena)]; }},
 {id:'piece-week', name:'Piece of the week', build(W,H){ const {u,m,by,eb,hd,sub,tall} = tplCtx(W,H);
  const ih = tall ? H*.5 : H*.5, iy = m+56*u;
  return [S_('rect',0,0,W,H,C.marfil,1,{lock:true}),
   eb('Piece of the week',m,m,W*.6,C.bronze),
   eb('1 of 1',W-m-300*u,m,300*u,C.bronze,'right'),
   I_('demo:chain',m,iy,W-2*m,ih,{cx:.6}),
   BD_('1 of 1',W-m-190*u,iy+28*u,160*u,160*u,{outline:false,bg:C.onyx,fg:C.arena,size:Math.round(40*u)}),
   hd('Designer Name',m,iy+ih+36*u,W-2*m,100,C.ink),
   L_(m,by(318),W-2*m,C.line,2), eb('01',m,by(290),80*u,C.bronze), sub('1980s · Europe',m+100*u,by(300),W-2*m-100*u,C.ink,{size:Math.round(30*u)}),
   L_(m,by(236),W-2*m,C.line,2), eb('02',m,by(208),80*u,C.bronze), sub('Gold-tone · signed',m+100*u,by(218),W-2*m-100*u,C.ink,{size:Math.round(30*u)}),
   L_(m,by(154),W-2*m,C.line,2), eb('03',m,by(126),80*u,C.bronze), sub('$— USD',m+100*u,by(136),W-2*m-100*u,C.ink,{size:Math.round(30*u),weight:500}),
   B_('wordmark',W-m-300*u,by(m/u+26),300*u,C.ink)]; }},
 {id:'sold', name:'Sold', build(W,H){ const {u,m,by,eb,hd,sub} = tplCtx(W,H);
  return [I_('demo:brooch',0,0,W,H), S_('rect',0,0,W,H,C.onyx,.66,{lock:true}),
   B_('iso',W/2-55*u,H*.17,110*u,C.arena),
   eb('1 of 1',m,H*.34,W-2*m,C.arena,'center'),
   hd('Sold',m,H*.37,W-2*m,320,C.marfil,{italic:true,align:'center'}),
   L_(W/2-40*u,H*.37+330*u,80*u,C.arena,2),
   T_('Gone to its new home.\nThank you.',m,H*.37+372*u,W-2*m,{size:Math.round(44*u),color:C.marfil,align:'center',lh:1.2}),
   eb('Follow for the next drop',m,by(m/u+40),W-2*m,C.arena,'center')]; }},
 {id:'reserved', name:'Reserved', build(W,H){ const {u,m,by,eb,hd,sub} = tplCtx(W,H);
  const ih = H*.55;
  return [S_('rect',0,0,W,H,C.marfil,1,{lock:true}),
   I_('demo:pearls2',0,0,W,ih,{cx:.45}),
   S_('rect',0,ih,W,12*u,C.rouge,1,{lock:true}),
   BD_('RESERVED',m,ih-46*u,300*u,92*u,{shape:'rect',outline:false,bg:C.rouge,fg:C.marfil,font:'jost',italic:false,weight:500,size:Math.round(26*u),ls:.3}),
   eb('1 of 1',W-m-300*u,ih+44*u,300*u,C.bronze,'right'),
   hd('Reserved',m,ih+84*u,W-2*m,150,C.ink),
   sub('This piece is being closed on WhatsApp.',m,ih+84*u+170*u,W-2*m,C.muted),
   B_('wordmark',m,by(m/u+26),300*u,C.ink)]; }},
 {id:'christmas', name:'Christmas in vintage', build(W,H){ const {u,m,by,eb,hd,sub,tall} = tplCtx(W,H);
  const aw = W*.58, ah = Math.min(aw*1.42, H*.46), ay = m+56*u;
  return [S_('rect',0,0,W,H,C.rouge,1,{lock:true}),
   eb('The Winter Season',m,m,W-2*m,C.arena,'center'),
   I_('demo:edit',(W-aw)/2,ay,aw,ah,{shape:'arch',cx:.5}),
   hd('Christmas in',m,ay+ah+40*u,W-2*m,118,C.marfil,{align:'center'}),
   hd('vintage',m,ay+ah+40*u+118*u,W-2*m,132,C.arena,{align:'center',italic:true}),
   sub('For the women who collect memories, not just jewellery.',W*.15,by(190),W*.7,C.marfil,{align:'center',size:Math.round(26*u),weight:400}),
   B_('iso',W/2-34*u,by(m/u+60),68*u,C.arena)]; }},
 {id:'gift-grid', name:'Gift guide · 4 photos', build(W,H){ const {u,m,by,eb,hd,sub} = tplCtx(W,H);
  const g = 24*u, top = m+196*u, bottom = H-m-90*u, cw = (W-2*m-g)/2, rowH = (bottom-top-g)/2, capH = 56*u, ph = rowH-capH;
  const cell = (n,i,src,label)=>{ const x = m+(i%2)*(cw+g), y = top+Math.floor(i/2)*(rowH+g);
    return [I_(src,x,y,cw,ph), eb('0'+n,x,y+ph+14*u,60*u,C.bronze,'left',{size:Math.round(20*u)}), sub(label,x+56*u,y+ph+9*u,cw-56*u,C.ink,{size:Math.round(24*u)})]; };
  return [S_('rect',0,0,W,H,C.marfil,1,{lock:true}),
   eb('Christmas in vintage',m,m,W-2*m,C.bronze),
   hd('Gift guide',m,m+44*u,W-2*m,108,C.ink),
   ...cell(1,0,'demo:pearl','Designer · $— USD'), ...cell(2,1,'demo:turq','Designer · $— USD'),
   ...cell(3,2,'demo:brooch','Designer · $— USD'), ...cell(4,3,'demo:chain','Designer · $— USD'),
   L_(m,H-m-60*u,W-2*m,C.line,2),
   B_('wordmark',m,H-m-38*u,280*u,C.ink),
   eb('Ask about any piece',W-m-400*u,H-m-30*u,400*u,C.bronze,'right',{size:Math.round(18*u)})]; }},
 {id:'manifesto', name:'Manifesto · onyx & arena', build(W,H){ const {u,m,by,eb,hd,sub} = tplCtx(W,H);
  return [S_('rect',0,0,W,H,C.onyx,1,{lock:true}),
   B_('iso',W/2-60*u,m+10*u,120*u,C.arena),
   eb('Aram Taj Vintage',m,H*.30,W-2*m,C.arena,'center',{op:.8}),
   T_('For the women who collect memories, not just jewellery.',m,H*.30+70*u,W-2*m,{size:Math.round(112*u),weight:300,color:C.arena,align:'center',lh:1.08}),
   L_(W/2-50*u,by(250),100*u,C.arena,2,{op:.7}),
   eb('1 of 1 · signed vintage',m,by(215),W-2*m,C.marfil,'center',{op:.7}),
   B_('wordmark',W/2-170*u,by(m/u+22),340*u,C.arena)]; }},
 {id:'meet-aram', name:'Meet Aram', build(W,H){ const {u,m,by,eb,hd,sub,tall} = tplCtx(W,H);
  if(tall) return [S_('rect',0,0,W,H,C.marfil,1,{lock:true}), I_('demo:aram',0,0,W,H*.55,{cy:.35}),
   eb('Meet Aram Taj',m,H*.55+60*u,W-2*m,C.bronze),
   hd('Meet',m,H*.55+110*u,W-2*m,130,C.ink), hd('Aram',m,H*.55+110*u+130*u,W-2*m,150,C.bronze,{italic:true}),
   sub('Some pieces are simply too special…',m,H*.55+440*u,W-2*m,C.muted,{font:'cg',size:Math.round(44*u),weight:400,lh:1.2,italic:true}),
   B_('wordmark',m,by(m/u+26),300*u,C.ink)];
  return [S_('rect',0,0,W,H,C.marfil,1,{lock:true}), I_('demo:aram',0,0,W*.5,H,{cy:.35}),
   eb('Meet Aram Taj',W*.5+m*.7,m,W*.5-m*1.7,C.bronze),
   hd('Meet',W*.5+m*.7,H*.28,W*.5-m*1.7,128,C.ink), hd('Aram',W*.5+m*.7,H*.28+128*u,W*.5-m*1.7,150,C.bronze,{italic:true}),
   L_(W*.5+m*.7,H*.28+330*u,70*u,C.bronze,2),
   T_('Some pieces are simply too special…',W*.5+m*.7,H*.28+372*u,W*.5-m*1.7,{size:Math.round(44*u),weight:400,italic:true,color:C.ink,lh:1.2}),
   eb('Vintage Bijoux by Aram Taj',W*.5+m*.7,by(m/u+20),W*.5-m*1.7,C.muted,'left',{size:Math.round(17*u)})]; }},
 {id:'story-ask', name:'Story · Ask about this piece', build(W,H){ const {u,m,by,eb,hd,sub,tall} = tplCtx(W,H);
  const b = tall ? 330 : 190;
  return [I_('demo:model',0,0,W,H,{cy:.5}), S_('fadetop',0,0,W,H*.22,C.onyx,.55,{lock:true}), S_('fade',0,H*.5,W,H*.5,C.onyx,.9,{lock:true}),
   B_('wordmark',W/2-170*u,tall?260*u:m,340*u,C.marfil),
   eb('Available in Stories',m,by(b+400),W-2*m,C.arena,'center'),
   hd('Designer',m,by(b+360),W-2*m,120,C.marfil,{align:'center'}),
   hd('Name',m,by(b+360)+114*u,W-2*m,120,C.arena,{align:'center',italic:true}),
   sub('1980s · $— USD',m,by(b+120),W-2*m,C.marfil,{align:'center',weight:500,size:Math.round(28*u)}),
   BD_('Ask about this piece',W/2-300*u,by(b),600*u,96*u,{shape:'pill',outline:true,bg:C.marfil,fg:C.marfil,font:'jost',italic:false,weight:500,size:Math.round(26*u),ls:.2,upper:true}),
   eb('→ WhatsApp',m,by(b-122),W-2*m,C.arena,'center',{size:Math.round(18*u)})]; }},
 {id:'join-circle', name:'Join the Circle · 10% off', build(W,H){ const {u,m,by,eb,hd,sub} = tplCtx(W,H);
  return [S_('rect',0,0,W,H,C.arena,1,{lock:true}),
   B_('iso',W/2-52*u,m+10*u,104*u,C.ink),
   eb('The Circle',m,H*.27,W-2*m,C.bronze,'center',{color:C.ink,op:.7}),
   hd('Join the',m,H*.27+56*u,W-2*m,170,C.ink,{align:'center'}),
   hd('Circle',m,H*.27+56*u+160*u,W-2*m,230,C.bronze,{align:'center',italic:true}),
   L_(W/2-50*u,H*.27+500*u,100*u,C.ink,2,{op:.6}),
   T_('10% off your first piece',m,H*.27+540*u,W-2*m,{size:Math.round(60*u),weight:400,color:C.ink,align:'center'}),
   BD_('Link in bio',W/2-210*u,by(m/u+200),420*u,92*u,{shape:'pill',outline:false,bg:C.onyx,fg:C.arena,font:'jost',italic:false,weight:500,size:Math.round(24*u),ls:.25,upper:true}),
   B_('wordmark',W/2-170*u,by(m/u+22),340*u,C.ink)]; }},
 {id:'signature', name:'Signature close-up', build(W,H){ const {u,m,by,eb,hd,sub} = tplCtx(W,H);
  const f = 34*u, lc = C.marfil;
  return [I_('demo:pearls2',0,0,W,H,{zoom:1.25,cx:.5,cy:.5}), S_('fade',0,H*.55,W,H*.45,C.onyx,.9,{lock:true}),
   L_(f,f,W-2*f,lc,2,{op:.6}), L_(f,H-f-2*u,W-2*f,lc,2,{op:.6}), L_(f,f,2,lc,0,{op:.6,h:H-2*f,w:2}), L_(W-f-2,f,2,lc,0,{op:.6,h:H-2*f,w:2}),
   eb('The signature',m+10*u,by(380),W-2*m,C.arena),
   hd('Designer Name',m+10*u,by(340),W-2*m-20*u,124,C.marfil),
   sub('Signed · 1980s · 1 of 1',m+10*u,by(150),W-2*m,C.marfil,{weight:500,size:Math.round(26*u),op:.9}),
   B_('iso',W-m-70*u,by(m/u+70),70*u,C.arena)]; }},
 {id:'carousel-cover', name:'Carousel · cover', build(W,H){ const {u,m,by,eb,hd,sub} = tplCtx(W,H);
  return [I_('demo:edit',0,0,W,H), S_('rect',0,0,W,H,C.onyx,.42,{lock:true}), S_('fade',0,H*.4,W,H*.6,C.onyx,.85,{lock:true}),
   eb('01 / 05',m,m,W*.5,C.arena), B_('iso',W-m-64*u,m-14*u,64*u,C.arena),
   hd('The Winter',m,by(520),W-2*m,160,C.marfil), hd('Edit',m,by(520)+150*u,W-2*m,190,C.arena,{italic:true}),
   sub('Signed vintage, 1 of 1.',m,by(190),W-2*m,C.marfil,{size:Math.round(30*u)}),
   L_(m,by(m/u+70),W-2*m,C.marfil,2,{op:.4}),
   eb('Swipe  →',m,by(m/u+40),W-2*m,C.arena,'right')]; }},
 {id:'carousel-inner', name:'Carousel · inner slide', build(W,H){ const {u,m,by,eb,hd,sub,tall} = tplCtx(W,H);
  const ih = tall ? H*.62 : H*.5;
  return [S_('rect',0,0,W,H,C.marfil,1,{lock:true}),
   eb('02 / 05',m,m,W*.5,C.bronze), B_('iso',W-m-64*u,m-14*u,64*u,C.ink),
   hd('02',m,m+60*u,260*u,210,C.bronze,{italic:true}),
   hd('Piece name',m+250*u,m+104*u,W-2*m-250*u,76,C.ink),
   sub('Designer · 1980s · $— USD',m+250*u,m+196*u,W-2*m-250*u,C.muted,{size:Math.round(26*u)}),
   L_(m,H-ih-m-30*u,W-2*m,C.line,2),
   I_('demo:pearl',m,H-ih-m+4*u,W-2*m,ih-8*u,{cy:.5}),
   eb('→',W-m-100*u,H-m+6*u-0,100*u,C.bronze,'right',{size:Math.round(18*u),op:0})]; }},
{id:'usa', name:'Moving to the USA', build(W,H){ const {u,m,by,eb,hd,sub,tall} = tplCtx(W,H); const base = tall?600:660;
  return [I_('demo:herotall',0,0,W,H,{cy:.12}), S_('rect',0,0,W,H,C.onyx,.5,{lock:true}), S_('fade',0,H*.45,W,H*.55,C.onyx,.8,{lock:true}),
   B_('wordmark',W/2-170*u,m,340*u,C.marfil),
   eb('Coming soon',m,by(base+40),W-2*m,C.arena,'center'),
   hd('Moving to the',m,by(base),W-2*m,120,C.marfil,{align:'center'}),
   hd('USA',m,by(base)+104*u,W-2*m,210,C.arena,{align:'center',italic:true}),
   sub('Launching in the USA soon.',m,by(base-300),W-2*m,C.marfil,{align:'center',size:Math.round(32*u)}),
   BD_('Join the list',W/2-210*u,by(m/u+110),420*u,92*u,{shape:'pill',outline:true,bg:C.arena,fg:C.arena,font:'jost',italic:false,weight:500,size:Math.round(24*u),ls:.25,upper:true})]; }},
 {id:'blank', name:'Blank · marfil', build(W,H){ return [S_('rect',0,0,W,H,C.marfil,1,{lock:true})]; }}
];
const TPL_BG = {'new-drop':C.onyx,'sold':C.onyx,'manifesto':C.onyx,'christmas':C.rouge,'join-circle':C.arena,'usa':C.onyx,'signature':C.onyx,'carousel-cover':C.onyx,'story-ask':C.onyx};
function buildDoc(tplId, fmt){
  const t = TEMPLATES.find(x=>x.id===tplId) || TEMPLATES[0], f = FORMATS[fmt];
  const els = t.build(f.w, f.h);
  els.forEach(e => { if(e.type==='text') autoH(e); });
  return {name:t.name, template:t.id, fmt, bg:TPL_BG[t.id]||C.marfil, elements:els};
}

/* ============================== state & history ============================== */
let doc = null, selId = null, editing = null, V = 1, zoomMul = 1;
let hist = [], hi = -1, histBusy = false;
const cv = $('#cv'), cx2 = cv.getContext('2d'), cwrap = $('#cwrap'), overlay = $('#overlay'), stage = $('#stage');
const el$ = id => doc.elements.find(e => e.id === id);
const sel = () => selId ? el$(selId) : null;
const snapshot = () => JSON.stringify({fmt:doc.fmt,bg:doc.bg,name:doc.name,template:doc.template,elements:doc.elements});
function pushHist(){ if(histBusy) return; const s = snapshot(); if(hist[hi]===s) return; hist = hist.slice(0,hi+1); hist.push(s); if(hist.length>120) hist.shift(); hi = hist.length-1; updateUndoUI(); scheduleSave(); }
function restore(s){ const o = JSON.parse(s); histBusy = true; Object.assign(doc, o); if(!el$(selId)) selId = null; histBusy = false; applyView(); buildSel(); renderInspector(); renderLayers(); requestRender(); scheduleSave(); }
function undo(){ if(editing) endEdit(); if(hi>0){ hi--; restore(hist[hi]); updateUndoUI(); } }
function redo(){ if(editing) endEdit(); if(hi<hist.length-1){ hi++; restore(hist[hi]); updateUndoUI(); } }
function updateUndoUI(){ $('#btnUndo').disabled = hi<=0; $('#btnRedo').disabled = hi>=hist.length-1; }
let commitT = null;
function commitSoon(){ clearTimeout(commitT); commitT = setTimeout(pushHist, 350); }
function commit(){ clearTimeout(commitT); pushHist(); }

function setDoc(d, resetHist=true){
  doc = d; selId = null; editing = null; removeTA();
  if(resetHist){ hist = []; hi = -1; }
  $('#fmtSel').value = doc.fmt;
  applyView(); buildSel(); renderInspector(); renderLayers(); renderTemplates(); requestRender();
  if(resetHist) pushHist();
}
function newFromTemplate(id, keepPhotos=true){
  const userPhotos = doc ? doc.elements.filter(e=>e.type==='image' && e.src && e.src.startsWith('u:')).map(e=>({src:e.src,cx:e.cx,cy:e.cy,zoom:e.zoom,fx:{...e.fx}})) : [];
  const nd = buildDoc(id, doc ? doc.fmt : 'post');
  if(keepPhotos && userPhotos.length){ const frames = nd.elements.filter(e=>e.type==='image'); userPhotos.slice(0,frames.length).forEach((p,i)=>Object.assign(frames[i], p)); }
  setDoc(nd, false); pushHist();
  if(innerWidth<=960) $('#left').classList.remove('open');
}

/* ---- format change: keep content ---- */
function changeFormat(fmt){
  if(fmt===doc.fmt) return; if(editing) endEdit();
  const a = FORMATS[doc.fmt], b = FORMATS[fmt], sx = b.w/a.w, sy = b.h/a.h, sf = Math.min(sx,sy);
  for(const e of doc.elements){
    const cxm = e.x + e.w/2, cym = e.y + (e.h||0)/2;
    if(e.type==='text'){ e.x *= sx; e.y *= sy; e.w *= sx; e.size = Math.max(FONTS[e.font].min, +(e.size*sf).toFixed(1)); }
    else if(e.type==='brand'){ e.w *= sf; e.h = e.w*RATIO[e.kind]; e.x = cxm*sx - e.w/2; e.y = cym*sy - e.h/2; }
    else if(e.type==='badge'){ const nw = e.w*sf, nh = e.h*sf; e.size = +(e.size*sf).toFixed(1); e.x = cxm*sx - nw/2; e.y = cym*sy - nh/2; e.w = nw; e.h = nh; }
    else if(e.type==='line'){ e.x *= sx; e.y *= sy; e.w *= sx; if(e.h>6 && e.w<8){ e.h *= sy; } }
    else { e.x *= sx; e.y *= sy; e.w *= sx; e.h *= sy; }
  }
  doc.fmt = fmt; $('#fmtSel').value = fmt; doc.elements.forEach(autoH); applyView(); renderTemplates(); requestRender(); commit(); renderInspector();
}

/* ============================== persistence ============================== */
function serialize(){
  const used = {}; doc.elements.forEach(e => { if(e.type==='image' && e.src && e.src.startsWith('u:')){ const id = e.src.slice(2); if(UP[id]) used[id] = UP[id]; } });
  return {app:'aramtaj-post-studio', v:1, name:doc.name, template:doc.template, fmt:doc.fmt, bg:doc.bg, elements:doc.elements, images:used, saved:Date.now()};
}
function loadSerialized(o){
  if(!o || !Array.isArray(o.elements) || !FORMATS[o.fmt]) throw new Error('This file is not a Post Studio design.');
  Object.assign(UP, o.images || {});
  const d = {name:o.name||'Untitled', template:o.template||'custom', fmt:o.fmt, bg:o.bg||C.marfil, elements:o.elements};
  d.elements.forEach(e => { if(!e.id) e.id = nid(); if(e.type==='image'){ e.fx = e.fx || FX0(); e.zoom = e.zoom || 1; } });
  return d;
}
let saveT = null, warned = false;
function scheduleSave(){ clearTimeout(saveT); saveT = setTimeout(autosave, 700); setSaveState('Saving…'); }
function setSaveState(t, warn){ const s = $('#saveState'); s.textContent = t; s.classList.toggle('warn', !!warn); }
/* ---- storage: IndexedDB first, then localStorage, then a warning ---- */
let idbP = null;
function idb(){
  if(idbP) return idbP;
  idbP = new Promise(res => { try{
    const r = indexedDB.open('atps', 1);
    r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('kv'); d.createObjectStore('designs', {keyPath:'id'}); };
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
async function storeAuto(rec){
  try{ await tx('kv','readwrite', s => s.put(rec, 'autosave')); return 'idb'; }catch(e){}
  try{ localStorage.setItem(LS_AUTO, JSON.stringify(rec)); return 'ls'; }catch(e){}
  return null;
}
async function loadAutoRec(){
  try{ const v = await tx('kv','readonly', s => s.get('autosave')); if(v) return v; }catch(e){}
  try{ const raw = localStorage.getItem(LS_AUTO); return raw ? JSON.parse(raw) : null; }catch(e){ return null; }
}
const getDesignsLS = () => safeLS(() => JSON.parse(localStorage.getItem(LS_DESIGNS) || '[]')) || [];
function setDesignsLS(a){ try{ localStorage.setItem(LS_DESIGNS, JSON.stringify(a)); return true; }catch(e){ return false; } }
async function listDesigns(){
  let a = []; try{ a = await tx('designs','readonly', s => s.getAll()) || []; }catch(e){}
  const seen = new Set(a.map(d => d.id)); getDesignsLS().forEach(d => { if(!seen.has(d.id)) a.push(d); });
  return a.sort((x,y) => y.updated - x.updated);
}
async function putDesign(rec){
  try{ await tx('designs','readwrite', s => s.put(rec)); return true; }catch(e){}
  const l = getDesignsLS().filter(d => d.id!==rec.id); l.unshift(rec); return setDesignsLS(l);
}
async function delDesign(id){
  try{ await tx('designs','readwrite', s => s.delete(id)); }catch(e){}
  setDesignsLS(getDesignsLS().filter(d => d.id!==id));
}
async function autosave(){
  const where = await storeAuto(serialize());
  if(where){ setSaveState('Autosaved ' + new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})); warned = false; }
  else { setSaveState('Not autosaved — storage full', true); if(!warned){ warned = true; toast('This browser could not store your design. Use My designs → Download project file to keep it.', 5200); } }
}
async function thumbOf(d){
  const f = FORMATS[d.fmt], w = 240, h = Math.round(w*f.h/f.w), c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); x.scale(w/f.w, w/f.w); drawDoc(x, d, {full:false}); return c.toDataURL('image/jpeg', .7);
}

/* ============================== view / rendering ============================== */
let rafId = 0;
function requestRender(){ if(rafId) return; rafId = requestAnimationFrame(() => { rafId = 0; render(); }); }
function applyView(){
  const f = FORMATS[doc.fmt], pad = innerWidth<=960 ? 32 : 56;
  const aw = Math.max(120, stage.clientWidth - pad), ah = Math.max(120, stage.clientHeight - pad);
  const fit = Math.min(aw/f.w, ah/f.h); V = fit * zoomMul;
  const cssW = Math.round(f.w*V), cssH = Math.round(f.h*V), dpr = Math.min(2, devicePixelRatio||1);
  cwrap.style.width = cssW+'px'; cwrap.style.height = cssH+'px';
  const pw = Math.round(cssW*dpr), ph = Math.round(cssH*dpr);
  if(cv.width!==pw || cv.height!==ph){ cv.width = pw; cv.height = ph; }
  $('#zVal').textContent = zoomMul===1 ? 'Fit' : Math.round(zoomMul*100)+'%';
  stage.style.alignItems = cssH > ah+pad ? 'flex-start' : 'center';
  requestRender(); positionSel();
}
function render(){
  if(!doc) return;
  const f = FORMATS[doc.fmt], k = cv.width/f.w;
  cx2.setTransform(k,0,0,k,0,0); cx2.clearRect(0,0,f.w,f.h);
  drawDoc(cx2, doc, {ui:true, hideId: editing});
  cv.setAttribute('aria-label', `Design canvas, ${f.w} by ${f.h} pixels, ${doc.elements.length} elements`);
  positionSel();
}

/* ---- selection overlay ---- */
const selbox = document.createElement('div'); selbox.id = 'selbox';
function handlesFor(e){
  if(e.lock) return [];
  if(e.type==='line') return ['e','w'];
  if(e.type==='text') return ['nw','ne','se','sw','e','w'];
  if(e.type==='brand' || e.type==='badge') return ['nw','ne','se','sw'];
  return ['nw','n','ne','e','se','s','sw','w'];
}
function buildSel(){
  const e = sel(); selbox.innerHTML = '';
  if(!e){ selbox.style.display = 'none'; return; }
  selbox.style.display = 'block';
  handlesFor(e).forEach(h => { const d = document.createElement('div'); d.className = 'h'; d.dataset.h = h; selbox.appendChild(d); });
  if(!e.lock){ const g = document.createElement('div'); g.className = 'grip'; g.id = 'grip'; g.title = 'Drag to move'; g.innerHTML = ic('move'); selbox.appendChild(g); }
  positionSel();
}
function positionSel(){
  const e = sel(); if(!e || !selbox.isConnected) return;
  const pad = e.type==='line' ? 3 : 0;
  selbox.style.left = (e.x*V - pad) + 'px'; selbox.style.top = (e.y*V - pad) + 'px';
  selbox.style.width = (e.w*V + pad*2) + 'px'; selbox.style.height = (Math.max(e.h,1)*V + pad*2) + 'px';
  selbox.classList.toggle('edit', editing===e.id);
  const ta = $('#ta'); if(ta && editing===e.id) { ta.style.left = e.x*V+'px'; ta.style.top = e.y*V+'px'; }
}
overlay.appendChild(selbox);
function select(id){
  if(id===selId) return; selId = id; buildSel(); renderInspector(); renderLayers();
  announce(id ? `${el$(id).type} selected` : 'Selection cleared');
}
function announce(t){ cv.setAttribute('data-sel', t); }

/* ---- text editing ---- */
function removeTA(){ const t = $('#ta'); if(t) t.remove(); }
function startEdit(e, selectAll=true){
  if(e.lock && false) return;
  editing = e.id; removeTA();
  const ta = document.createElement('textarea'); ta.id = 'ta'; ta.value = e.text; ta.setAttribute('aria-label','Edit text'); ta.spellcheck = false;
  overlay.appendChild(ta); styleTA(ta, e);
  ta.addEventListener('input', () => { e.text = ta.value; autoH(e); styleTA(ta, e); positionSel(); requestRender(); commitSoon(); });
  ta.addEventListener('keydown', ev => { if(ev.key==='Escape'){ ev.preventDefault(); endEdit(); } ev.stopPropagation(); if((ev.ctrlKey||ev.metaKey) && ev.key.toLowerCase()==='z'){ /* native undo inside textarea */ } });
  ta.addEventListener('blur', () => { setTimeout(() => { if(editing===e.id && document.activeElement!==ta) endEdit(); }, 120); });
  requestRender(); ta.focus(); if(selectAll) ta.select(); positionSel();
}
function styleTA(ta, e){
  const f = FONTS[e.font];
  Object.assign(ta.style, {
    left:e.x*V+'px', top:e.y*V+'px', width:e.w*V+'px', fontFamily:f.css, fontSize:(e.size*V)+'px', fontWeight:e.weight,
    fontStyle:(e.italic&&f.italic)?'italic':'normal', lineHeight:e.lh, letterSpacing:(e.ls*e.size*V)+'px', textAlign:e.align,
    textTransform:e.upper?'uppercase':'none', color:e.color, textShadow:'none'
  });
  ta.style.height = '0px'; ta.style.height = Math.max(ta.scrollHeight, e.size*e.lh*V) + 'px';
}
function endEdit(){
  if(!editing) return; const e = el$(editing); editing = null; removeTA();
  if(e){ if(!String(e.text).trim()){ doc.elements = doc.elements.filter(x=>x.id!==e.id); selId = null; buildSel(); renderInspector(); } else autoH(e); }
  commit(); renderLayers(); requestRender(); positionSel();
}

/* ---- hit test ---- */
function hitTest(p){
  for(let i=doc.elements.length-1;i>=0;i--){
    const e = doc.elements[i]; if(e.lock) continue;
    const padY = e.type==='line' ? 14 : 0;
    if(p.x>=e.x && p.x<=e.x+e.w && p.y>=e.y-padY && p.y<=e.y+Math.max(e.h,1)+padY) return e;
  }
  return null;
}
const docPt = ev => { const r = cwrap.getBoundingClientRect(); return {x:(ev.clientX-r.left)/V, y:(ev.clientY-r.top)/V}; };

/* ---- snapping ---- */
const guides = [];
function clearGuides(){ guides.forEach(g=>g.remove()); guides.length = 0; }
function showGuide(kind, pos){ const g = document.createElement('div'); g.className = 'guide ' + kind; if(kind==='v') g.style.left = (pos*V)+'px'; else g.style.top = (pos*V)+'px'; overlay.appendChild(g); guides.push(g); }
function snapMove(e, nx, ny, free){
  clearGuides(); if(free) return {x:nx,y:ny};
  const f = FORMATS[doc.fmt], th = 9/V, mg = 72*f.w/1080;
  const xs = [[nx,0],[nx+e.w/2,e.w/2],[nx+e.w,e.w]], ys = [[ny,0],[ny+e.h/2,e.h/2],[ny+e.h,e.h]];
  const tx = [0,f.w/2,f.w,mg,f.w-mg], ty = [0,f.h/2,f.h,mg,f.h-mg];
  let bx = null, by = null;
  for(const [v] of xs) for(const t of tx){ const d = t - v; if(Math.abs(d)<th && (bx===null || Math.abs(d)<Math.abs(bx.d))) bx = {d,t}; }
  for(const [v] of ys) for(const t of ty){ const d = t - v; if(Math.abs(d)<th && (by===null || Math.abs(d)<Math.abs(by.d))) by = {d,t}; }
  if(bx){ nx += bx.d; showGuide('v', bx.t); } if(by){ ny += by.d; showGuide('h', by.t); }
  return {x:nx,y:ny};
}

/* ---- pointer interactions ---- */
let drag = null;
cwrap.addEventListener('pointerdown', ev => {
  if(ev.button!==0) return;
  if(ev.target.id==='ta') return;
  if(editing) endEdit();
  const p = docPt(ev), t = ev.target;
  if(t.dataset && t.dataset.h){ startResize(ev, t.dataset.h); return; }
  if(t.id==='grip' || t.closest('#grip')){ startMove(ev, sel(), true); return; }
  const hit = hitTest(p);
  if(!hit){ select(null); return; }
  const was = selId === hit.id; select(hit.id);
  if(hit.type==='image' && hit.src) startPan(ev, hit, was); else startMove(ev, hit, false, was);
});
function beginDrag(ev, d){ drag = {sx:ev.clientX, sy:ev.clientY, moved:false, ...d}; cwrap.setPointerCapture(ev.pointerId); ev.preventDefault(); }
function startMove(ev, e, grip, was){ if(!e) return; beginDrag(ev, {kind:'move', id:e.id, ox:e.x, oy:e.y, was, grip, locked:e.lock}); }
function startPan(ev, e, was){ beginDrag(ev, {kind:'pan', id:e.id, ocx:e.cx, ocy:e.cy, was}); }
function startResize(ev, h){ const e = sel(); if(!e) return; beginDrag(ev, {kind:'resize', id:e.id, h, o:{x:e.x,y:e.y,w:e.w,h:e.h,size:e.size}}); }
cwrap.addEventListener('pointermove', ev => {
  if(!drag){ hoverCursor(ev); return; }
  const dx = (ev.clientX-drag.sx)/V, dy = (ev.clientY-drag.sy)/V;
  if(!drag.moved && Math.hypot(ev.clientX-drag.sx, ev.clientY-drag.sy) < 3) return;
  drag.moved = true; const e = el$(drag.id); if(!e) return;
  if(drag.kind==='move'){ if(drag.locked) return; const s = snapMove(e, drag.ox+dx, drag.oy+dy, ev.altKey); e.x = s.x; e.y = s.y; }
  else if(drag.kind==='pan'){
    const im = getImg(e.src); if(!im) return; const iw = im.naturalWidth, ih = im.naturalHeight, s = Math.max(e.w/iw, e.h/ih)*e.zoom;
    e.cx = clamp(drag.ocx - dx/(s*iw), 0, 1); e.cy = clamp(drag.ocy - dy/(s*ih), 0, 1);
  } else if(drag.kind==='resize') doResize(e, drag, dx, dy, ev.shiftKey);
  requestRender();
});
function endDrag(ev){
  if(!drag) return; const d = drag; drag = null; clearGuides();
  try{ cwrap.releasePointerCapture(ev.pointerId); }catch(_){}
  const e = el$(d.id);
  if(d.moved){ commit(); renderInspector(); return; }
  if(e && e.type==='text' && d.kind==='move' && !d.grip) startEdit(e, true);
  else if(e && e.type==='image' && !e.src && d.was) pickFile();
}
cwrap.addEventListener('pointerup', endDrag); cwrap.addEventListener('pointercancel', endDrag);
cwrap.addEventListener('dblclick', ev => { const hit = hitTest(docPt(ev)); if(hit && hit.type==='image') pickFile(); else if(hit && hit.type==='badge') { select(hit.id); $('#badgeText')?.focus(); } });
function hoverCursor(ev){
  if(ev.target.dataset && (ev.target.dataset.h || ev.target.id==='grip')) return;
  const h = hitTest(docPt(ev)); cwrap.style.cursor = !h ? 'default' : h.type==='text' ? 'text' : h.type==='image' && h.src ? 'grab' : 'move';
}
function doResize(e, d, dx, dy, shift){
  const o = d.o, h = d.h, MINW = 24; let nx = o.x, ny = o.y, nw = o.w, nh = o.h;
  if(h.includes('e')) nw = o.w + dx; if(h.includes('w')){ nw = o.w - dx; nx = o.x + dx; }
  if(h.includes('s')) nh = o.h + dy; if(h.includes('n')){ nh = o.h - dy; ny = o.y + dy; }
  const corner = h.length===2, lockAspect = corner && (e.type==='brand' || e.type==='badge' || e.type==='text' || (e.type==='image' && shift) || (e.type==='shape' && shift));
  if(lockAspect){
    const k = Math.max(MINW/o.w, (nw/o.w + nh/o.h)/2); nw = o.w*k; nh = o.h*k;
    if(h.includes('w')) nx = o.x + o.w - nw; if(h.includes('n')) ny = o.y + o.h - nh;
    if(e.type==='text') e.size = Math.max(FONTS[e.font].min, +(o.size*k).toFixed(1));
    if(e.type==='badge') e.size = +(o.size*k).toFixed(1);
  }
  if(nw < MINW){ if(h.includes('w')) nx = o.x + o.w - MINW; nw = MINW; }
  if(e.type!=='line' && e.type!=='text' && nh < MINW){ if(h.includes('n')) ny = o.y + o.h - MINW; nh = MINW; }
  e.x = nx; e.w = nw; if(e.type==='brand') e.h = nw*RATIO[e.kind]; else if(e.type==='text'){ autoH(e); if(h.includes('n')) e.y = o.y + o.h - e.h; else e.y = o.y; } else if(e.type!=='line'){ e.y = ny; e.h = nh; }
  if(e.type==='text' && !corner) e.y = o.y;
}

/* ============================== panels ============================== */
let tab = 'templates';
const thumbCanvases = new Map();
function renderLeft(){
  $$('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab===tab));
  const p = $('#panel'); p.dataset.tab = tab;
  if(tab==='templates') renderTemplates(); else if(tab==='add') renderAdd(); else if(tab==='photos') renderPhotos(); else renderLayers();
}
function renderTemplates(){
  if(tab!=='templates') return; const p = $('#panel');
  p.innerHTML = `<p class="eyebrow">Choose a template</p><p class="hint" style="margin:-4px 0 14px">Your own photos move into the new template. Everything can be undone (Ctrl+Z).</p><div class="tgrid">${TEMPLATES.map(t => `<button class="tcard" data-tpl="${t.id}" ${doc && doc.template===t.id?'aria-current="true"':''} aria-label="Template: ${esc(t.name)}"><canvas data-th="${t.id}"></canvas><span>${esc(t.name)}</span></button>`).join('')}</div>`;
  renderThumbs();
}
function renderThumbs(){
  if(tab!=='templates' || !doc) return; const f = FORMATS[doc.fmt];
  $$('#panel canvas[data-th]').forEach(c => {
    const t = TEMPLATES.find(x => x.id===c.dataset.th), w = 300, h = Math.round(w*f.h/f.w);
    c.width = w; c.height = h; const x = c.getContext('2d'); x.scale(w/f.w, w/f.w);
    const d = {fmt:doc.fmt, bg:TPL_BG[t.id]||C.marfil, elements:t.build(f.w,f.h)}; drawDoc(x, d, {full:false});
  });
}
let thumbT = null; function renderThumbsSoon(){ clearTimeout(thumbT); thumbT = setTimeout(renderThumbs, 120); }
function renderAdd(){
  const p = $('#panel');
  p.innerHTML = `<p class="eyebrow">Text</p><div class="addgrid" style="grid-template-columns:1fr">
    <button class="btn" data-add="h1"><span class="add-title">Add a heading</span></button>
    <button class="btn" data-add="h2"><span class="add-title" style="font-style:italic">Add an accent title</span></button>
    <button class="btn" data-add="eyebrow">Small label · Eyebrow</button>
    <button class="btn" data-add="body">Body text</button></div>
   <p class="eyebrow">Brand</p><div class="addgrid">
    <button class="btn" data-add="logo">${ic('plus')}Logo</button><button class="btn" data-add="wordmark">${ic('plus')}Wordmark</button>
    <button class="btn" data-add="iso">${ic('plus')}Isotipo</button><button class="btn" data-add="line">${ic('plus')}Line</button></div>
   <p class="eyebrow">Shapes</p><div class="addgrid">
    <button class="btn" data-add="rect">${ic('plus')}Rectangle</button><button class="btn" data-add="circle">${ic('plus')}Circle</button>
    <button class="btn" data-add="fade">${ic('plus')}Fade (bottom)</button><button class="btn" data-add="frame">${ic('plus')}Photo frame</button></div>
   <p class="eyebrow">Badges</p><div class="addgrid">
    <button class="btn" data-add="b1of1">${ic('plus')}1 of 1</button><button class="btn" data-add="bsold">${ic('plus')}SOLD</button>
    <button class="btn" data-add="breserved">${ic('plus')}RESERVED</button><button class="btn" data-add="bnew">${ic('plus')}NEW</button></div>`;
}
function addEl(kind){
  if(editing) endEdit();
  const f = FORMATS[doc.fmt], W = f.w, H = f.h, u = W/1080; let e;
  const cxp = (w) => (W-w)/2, cyp = (h) => (H-h)/2;
  const ink = isDark(doc.bg) ? C.marfil : C.ink, acc = isDark(doc.bg) ? C.arena : C.bronze;
  if(kind==='h1'){ e = T_('Your heading', 72*u, H*.4, W-144*u, {size:Math.round(110*u), weight:300, color:ink, lh:1}); }
  else if(kind==='h2'){ e = T_('accent', 72*u, H*.4, W-144*u, {size:Math.round(120*u), weight:300, italic:true, color:acc, lh:1}); }
  else if(kind==='eyebrow'){ e = T_('Small label', 72*u, H*.4, W-144*u, {font:'jost', size:Math.round(22*u), weight:500, ls:.3, upper:true, color:acc, lh:1.3}); }
  else if(kind==='body'){ e = T_('Write something here.', 72*u, H*.4, W*.7, {font:'jost', size:Math.round(30*u), weight:400, color:ink, lh:1.45}); }
  else if(['logo','wordmark','iso'].includes(kind)){ const w = (kind==='iso'?200:kind==='logo'?460:380)*u; e = B_(kind, cxp(w), H*.4, w, acc); }
  else if(kind==='line'){ e = L_(72*u, H*.5, W-144*u, acc, 2*Math.max(1,u)); }
  else if(kind==='rect'){ e = S_('rect', cxp(400*u), cyp(300*u), 400*u, 300*u, C.arena, 1); }
  else if(kind==='circle'){ e = S_('circle', cxp(360*u), cyp(360*u), 360*u, 360*u, C.arena, 1); }
  else if(kind==='fade'){ e = S_('fade', 0, H*.5, W, H*.5, C.onyx, .9); }
  else if(kind==='frame'){ e = I_(null, cxp(560*u), cyp(700*u), 560*u, 700*u); }
  else if(kind==='b1of1'){ e = BD_('1 of 1', cxp(190*u), H*.4, 190*u, 190*u, {size:Math.round(46*u), bg:isDark(doc.bg)?C.arena:C.bronze, fg:isDark(doc.bg)?C.arena:C.bronze}); }
  else if(kind==='bsold'){ e = BD_('SOLD', cxp(300*u), H*.4, 300*u, 96*u, {shape:'rect', outline:false, bg:C.rouge, fg:C.marfil, font:'jost', italic:false, weight:500, size:Math.round(30*u), ls:.3}); }
  else if(kind==='breserved'){ e = BD_('RESERVED', cxp(380*u), H*.4, 380*u, 96*u, {shape:'rect', outline:false, bg:C.cognac, fg:C.marfil, font:'jost', italic:false, weight:500, size:Math.round(28*u), ls:.3}); }
  else if(kind==='bnew'){ e = BD_('NEW', cxp(230*u), H*.4, 230*u, 92*u, {shape:'pill', outline:false, bg:C.arena, fg:C.onyx, font:'jost', italic:false, weight:500, size:Math.round(28*u), ls:.3}); }
  if(!e) return; autoH(e); doc.elements.push(e); selId = null; select(e.id); commit(); renderLayers(); requestRender();
  if(kind==='frame') toast('Drop a photo onto the frame, or click it to upload.');
  if(innerWidth<=960) $('#left').classList.remove('open');
}
function isDark(hex){ const n = parseInt(hex.slice(1),16); return (0.299*(n>>16&255)+0.587*(n>>8&255)+0.114*(n&255)) < 120; }
function renderPhotos(){
  const p = $('#panel'), ups = Object.keys(UP);
  const demo = Object.keys(DEMO).filter(k => !['aram','hero','edit'].includes(k) || true);
  p.innerHTML = `<p class="eyebrow">Your photos</p>
    <button class="btn dark block" id="upBtn">${ic('upload')}Upload photos</button>
    <p class="hint" style="margin-bottom:14px">Or drag photos from your computer onto the canvas. Photos stay on this computer.</p>
    ${ups.length ? `<div class="photos">${ups.map(id => `<button data-photo="u:${id}" aria-label="Use this photo"><img alt="Your photo" src="${UP[id]}"></button>`).join('')}</div>` : ''}
    <p class="eyebrow" style="margin-top:22px">Sample photos</p>
    <div class="photos">${demo.map(k => `<button data-photo="demo:${k}" aria-label="Use sample photo ${k}"><img alt="Sample photo ${k}" src="${DEMO[k]}"></button>`).join('')}</div>
    <p class="hint">Click a photo to put it in the selected frame (or the first empty one).</p>`;
}
const LAYER_NAMES = {text:'Text', image:'Photo', brand:'Brand mark', line:'Line', shape:'Shape', badge:'Badge'};
function layerLabel(e){ if(e.type==='text') return e.text.replace(/\n/g,' ').slice(0,34); if(e.type==='badge') return e.text; if(e.type==='brand') return MARKS[e.kind]; if(e.type==='shape') return e.shape==='circle'?'Circle':e.shape.startsWith('fade')?'Fade':'Rectangle'; return LAYER_NAMES[e.type]; }
function renderLayers(){
  if(tab!=='layers') return; const p = $('#panel');
  p.innerHTML = `<p class="eyebrow">Layers · top to bottom</p><ul class="layers">${[...doc.elements].reverse().map((e,i) => `<li ${e.id===selId?'aria-current="true"':''}><button data-layer="${e.id}"><span class="n">${String(doc.elements.length-i).padStart(2,'0')}</span><span class="t">${esc(layerLabel(e))}</span>${e.lock?'<span class="hint" style="margin:0">locked</span>':''}</button></li>`).join('')}</ul><p class="hint">Locked items (backgrounds, overlays) can only be selected here. Unlock them in the edit panel.</p>`;
}
$('#tabs').addEventListener('click', ev => { const b = ev.target.closest('button[data-tab]'); if(!b) return; tab = b.dataset.tab; renderLeft(); });
$('#panel').addEventListener('click', async ev => {
  const t = ev.target.closest('[data-tpl],[data-add],[data-photo],[data-layer],#upBtn'); if(!t) return;
  if(t.dataset.tpl) newFromTemplate(t.dataset.tpl);
  else if(t.dataset.add) addEl(t.dataset.add);
  else if(t.dataset.photo) usePhoto(t.dataset.photo);
  else if(t.dataset.layer){ select(t.dataset.layer); }
  else if(t.id==='upBtn') pickFile('library');
});

/* ============================== photos ============================== */
let fileTarget = null;
function pickFile(mode){ fileTarget = mode || 'selected'; const f = $('#fileIn'); f.value = ''; f.click(); }
$('#fileIn').addEventListener('change', async ev => {
  const files = [...ev.target.files]; if(!files.length) return;
  for(const f of files){ try{ const key = await readFileToKey(f); if(fileTarget==='library'){ toastOnce('Photo added. Click it to place it.'); } else placeKey(key); }catch(e){ toast(e.message); } }
  if(tab==='photos') renderPhotos();
});
const toastOnce = m => toast(m);
function placeKey(key, targetEl){
  let e = targetEl || (sel() && sel().type==='image' ? sel() : null) || doc.elements.find(x => x.type==='image' && !x.src);
  if(!e){ // new frame
    const f = FORMATS[doc.fmt], u = f.w/1080, w = 600*u, h = 750*u; e = I_(null, (f.w-w)/2, (f.h-h)/2, w, h); doc.elements.push(e);
  }
  e.src = key; e.cx = .5; e.cy = .5; e.zoom = 1; select(null); selId = null; select(e.id); getImg(key);
  commit(); renderInspector(); renderLayers(); requestRender(); if(tab==='photos') renderPhotos();
}
function usePhoto(key){ placeKey(key); toast('Photo placed. Drag inside the frame to reposition it.'); if(innerWidth<=960) $('#left').classList.remove('open'); }

/* drag & drop from the computer */
let dropRing = null;
function frameAt(ev){ const p = docPt(ev); for(let i=doc.elements.length-1;i>=0;i--){ const e = doc.elements[i]; if(e.type==='image' && p.x>=e.x && p.x<=e.x+e.w && p.y>=e.y && p.y<=e.y+e.h) return e; } return null; }
const hasFiles = ev => ev.dataTransfer && [...ev.dataTransfer.types].includes('Files');
window.addEventListener('dragover', ev => { if(!hasFiles(ev)) return; ev.preventDefault(); const f = frameAt(ev); if(!dropRing){ dropRing = document.createElement('div'); dropRing.className = 'dropring'; overlay.appendChild(dropRing); }
  if(f){ Object.assign(dropRing.style, {display:'block', left:f.x*V+'px', top:f.y*V+'px', width:f.w*V+'px', height:f.h*V+'px'}); } else dropRing.style.display = 'none'; });
window.addEventListener('dragleave', ev => { if(ev.relatedTarget===null && dropRing){ dropRing.remove(); dropRing = null; } });
window.addEventListener('drop', async ev => {
  if(!hasFiles(ev)) return; ev.preventDefault(); if(dropRing){ dropRing.remove(); dropRing = null; }
  const f = frameAt(ev), files = [...ev.dataTransfer.files].filter(x => x.type.startsWith('image/'));
  if(!files.length){ toast('Please drop image files (JPG, PNG or WebP).'); return; }
  let first = true;
  for(const file of files){ try{ const key = await readFileToKey(file); placeKey(key, first ? f : null); first = false; }catch(e){ toast(e.message); } }
});

/* ============================== inspector ============================== */
function swatches(prop, cur, extra=''){
  return `<div class="swatches" role="group" aria-label="Colour ${prop}">${PAL.map(([n,h]) => `<button class="sw" style="background:${h}" data-sw="${prop}" data-v="${h}" title="${n} ${h}" aria-label="${n}" aria-pressed="${(cur||'').toLowerCase()===h.toLowerCase()}"></button>`).join('')}</div>`;
}
function range(label, prop, min, max, step, val, fmt=v=>v, extra=''){
  return `<div class="row"><label for="r_${prop}">${label}</label><input type="range" id="r_${prop}" data-r="${prop}" min="${min}" max="${max}" step="${step}" value="${val}"><span class="val" data-val="${prop}">${fmt(val)}</span></div>`;
}
function renderInspector(){
  const r = $('#right'), e = sel();
  if(!e){
    r.innerHTML = `<div class="sec"><h2>Your <em>design</em></h2><p class="hint">Click anything on the canvas to edit it. Click text to type.</p></div>
    <div class="sec"><p class="eyebrow">Design name</p><div class="row"><input class="field" type="text" id="docName" value="${esc(doc.name)}" aria-label="Design name"></div></div>
    <div class="sec"><p class="eyebrow">Background colour</p>${swatches('bg', doc.bg)}</div>
    <div class="sec"><p class="eyebrow">Save</p><div class="btns"><button class="btn sm" data-act="saveDesign">${ic('save')}Save to My designs</button><button class="btn sm" data-act="exportProject">${ic('file')}Project file</button></div><p class="hint">Autosave keeps your work on this computer. A project file is a backup you can send or reopen.</p></div>`;
    return;
  }
  const nm = {text:'Text',image:'Photo frame',brand:'Brand mark',line:'Line',shape:'Shape',badge:'Badge'}[e.type];
  let h = `<div class="sec"><h2>${nm}</h2><p class="hint">${e.type==='text'?'Click the text on the canvas to type.':e.type==='image'?'Drag inside the frame to reposition the photo.':'Drag to move, use the corner handles to resize.'}</p></div>`;
  if(e.type==='text'){
    const f = FONTS[e.font];
    h += `<div class="sec"><p class="eyebrow">Text</p>
      <div class="row"><textarea class="field" id="txtVal" rows="3" aria-label="Text content">${esc(e.text)}</textarea></div>
      <div class="row"><label for="fontSel">Font</label><select id="fontSel" data-p="font">${Object.entries(FONTS).map(([k,v]) => `<option value="${k}" ${e.font===k?'selected':''}>${v.name}</option>`).join('')}</select></div>
      <div class="row"><label for="wSel">Weight</label><select id="wSel" data-p="weight">${f.weights.map(w => `<option value="${w}" ${e.weight===w?'selected':''}>${WNAME[w]}</option>`).join('')}</select></div>
      <div class="row"><label for="sizeN">Size</label><input type="number" id="sizeN" data-p="size" min="${f.min}" max="600" value="${Math.round(e.size)}" aria-label="Font size in pixels"><input type="range" data-p="size" min="${f.min}" max="400" value="${Math.round(e.size)}" aria-label="Font size slider" style="flex:1;accent-color:var(--bronze)"></div>
      ${e.font==='cg' ? `<p class="hint" style="margin:-4px 0 10px">Cormorant is never set below 20 px.</p>`:''}
      <div class="btns"><button class="ibtn" data-act="italic" aria-pressed="${!!e.italic}" aria-label="Italic" title="Italic" ${f.italic?'':'disabled'}>${ic('italic')}</button>
        <button class="ibtn" data-act="upper" aria-pressed="${!!e.upper}" aria-label="Uppercase" title="Uppercase">${ic('caps')}</button>
        <span style="width:8px"></span>
        ${['l','c','r'].map(a => `<button class="ibtn" data-act="align" data-v="${{l:'left',c:'center',r:'right'}[a]}" aria-pressed="${e.align=={l:'left',c:'center',r:'right'}[a]}" aria-label="Align ${{l:'left',c:'center',r:'right'}[a]}" title="Align ${{l:'left',c:'center',r:'right'}[a]}">${ic('a'+a)}</button>`).join('')}</div>
      ${range('Spacing','ls',-0.04,0.6,0.01,e.ls,v=>(+v).toFixed(2)+'em')}
      ${range('Line height','lh',0.8,2.2,0.02,e.lh,v=>(+v).toFixed(2))}
      </div><div class="sec"><p class="eyebrow">Colour</p>${swatches('color', e.color)}</div>`;
  }
  if(e.type==='image'){
    h += `<div class="sec"><p class="eyebrow">Photo</p>
      <div class="btns"><button class="btn sm dark" data-act="pick">${ic('upload')}${e.src?'Replace photo':'Upload photo'}</button>${e.src?`<button class="btn sm" data-act="clearImg">Remove</button><button class="btn sm" data-act="resetPan">Reset position</button>`:''}</div>
      ${e.src ? range('Zoom','zoom',1,4,0.01,e.zoom,v=>Math.round(v*100)+'%') : '<p class="hint">Drop a photo from your computer onto this frame, or pick one in the Photos tab.</p>'}
      <div class="row"><label for="shapeSel">Frame</label><select id="shapeSel" data-p="shape">${[['rect','Rectangle'],['arch','Arch'],['circle','Circle / oval']].map(([k,n]) => `<option value="${k}" ${e.shape===k?'selected':''}>${n}</option>`).join('')}</select></div></div>
      ${e.src ? `<div class="sec"><p class="eyebrow">Look · for jewellery</p>
        <div class="chips" role="group" aria-label="Filter presets">${FX_PRESETS.map(([n,v],i) => `<button class="chip" data-act="fx" data-v="${i}" aria-pressed="${JSON.stringify(v)===JSON.stringify(e.fx)}">${n}</button>`).join('')}</div>
        ${range('Warmth','fx.warm',-100,100,1,e.fx.warm)}${range('Brightness','fx.bright',-60,60,1,e.fx.bright)}${range('Contrast','fx.contrast',-60,60,1,e.fx.contrast)}${range('B&W','fx.bw',0,100,1,e.fx.bw,v=>v+'%')}</div>`:''}`;
  }
  if(e.type==='brand'){
    h += `<div class="sec"><p class="eyebrow">Mark</p><div class="chips">${Object.entries(MARKS).map(([k,n]) => `<button class="chip" data-act="markKind" data-v="${k}" aria-pressed="${e.kind===k}">${n}</button>`).join('')}</div></div><div class="sec"><p class="eyebrow">Colour</p>${swatches('color', e.color)}<p class="hint">Main combination: arena on onyx. Logo minimum width 240 px.</p></div>`;
  }
  if(e.type==='line'){
    h += `<div class="sec"><p class="eyebrow">Line</p>${range('Thickness','h',1,24,1,e.h,v=>v+'px')}</div><div class="sec"><p class="eyebrow">Colour</p>${swatches('color', e.color)}</div>`;
  }
  if(e.type==='shape'){
    h += `<div class="sec"><p class="eyebrow">Shape</p><div class="row"><label for="shSel">Type</label><select id="shSel" data-p="shape">${[['rect','Rectangle'],['circle','Circle'],['fade','Fade ↑ (bottom)'],['fadetop','Fade ↓ (top)']].map(([k,n]) => `<option value="${k}" ${e.shape===k?'selected':''}>${n}</option>`).join('')}</select></div></div><div class="sec"><p class="eyebrow">Colour</p>${swatches('color', e.color)}</div>`;
  }
  if(e.type==='badge'){
    h += `<div class="sec"><p class="eyebrow">Badge</p>
      <div class="row"><input class="field" type="text" id="badgeText" data-p="text" value="${esc(e.text)}" aria-label="Badge text"></div>
      <div class="row"><label for="bshSel">Shape</label><select id="bshSel" data-p="shape">${[['circle','Circle'],['pill','Pill'],['rect','Rectangle']].map(([k,n]) => `<option value="${k}" ${e.shape===k?'selected':''}>${n}</option>`).join('')}</select></div>
      <div class="btns"><button class="chip" data-act="badgeOutline" aria-pressed="${!!e.outline}">Outline only</button><button class="chip" data-act="badgeItalic" aria-pressed="${!!e.italic}">Italic</button></div>
      ${range('Text size','size',14,160,1,e.size,v=>Math.round(v)+'px')}</div>
      <div class="sec"><p class="eyebrow">${e.outline?'Line':'Fill'} colour</p>${swatches('bg', e.bg)}<p class="eyebrow" style="margin-top:6px">Text colour</p>${swatches('fg', e.fg)}</div>`;
  }
  if(e.type==='shape' || e.type==='image' || e.type==='brand' || e.type==='text' || e.type==='line' || e.type==='badge'){
    h += `<div class="sec"><p class="eyebrow">Opacity</p>${range('Opacity','op',0.05,1,0.01,e.op??1,v=>Math.round(v*100)+'%')}</div>`;
  }
  h += `<div class="sec"><p class="eyebrow">Arrange</p>
    <div class="btns"><button class="ibtn" data-act="forward" aria-label="Bring forward" title="Bring forward (])">${ic('up')}</button><button class="ibtn" data-act="backward" aria-label="Send backward" title="Send backward ([)">${ic('down')}</button><button class="ibtn" data-act="front" aria-label="Bring to front" title="Bring to front">${ic('top')}</button><button class="ibtn" data-act="back" aria-label="Send to back" title="Send to back">${ic('bottom')}</button>
    <span style="width:8px"></span><button class="ibtn" data-act="centerH" aria-label="Centre horizontally" title="Centre horizontally">${ic('hc')}</button><button class="ibtn" data-act="centerV" aria-label="Centre vertically" title="Centre vertically">${ic('vc')}</button></div>
    <div class="btns"><button class="btn sm" data-act="dup">${ic('copy')}Duplicate</button><button class="btn sm" data-act="del">${ic('trash')}Delete</button><button class="chip" data-act="lock" aria-pressed="${!!e.lock}">${e.lock?'Locked':'Lock'}</button></div></div>`;
  r.innerHTML = h;
}
const FX_PRESETS = [['Original',{warm:0,bright:0,contrast:0,bw:0}],['Warm gold',{warm:32,bright:6,contrast:10,bw:0}],['Soft',{warm:12,bright:10,contrast:-12,bw:0}],['Crisp',{warm:8,bright:0,contrast:24,bw:0}],['Noir',{warm:0,bright:0,contrast:20,bw:100}]];
function setByPath(e, path, v){ if(path.startsWith('fx.')) e.fx[path.slice(3)] = v; else e[path] = v; }
function syncVal(path, v){ const el = $(`[data-val="${path}"]`); if(!el) return; const e = sel(); let t = v;
  if(path==='ls') t = (+v).toFixed(2)+'em'; else if(path==='lh') t = (+v).toFixed(2); else if(path==='zoom'||path==='op') t = Math.round(v*100)+'%'; else if(path==='fx.bw') t = v+'%'; else if(path==='h') t = v+'px'; else if(path==='size') t = Math.round(v)+'px'; el.textContent = t; }
$('#right').addEventListener('input', ev => {
  const t = ev.target, e = sel();
  if(t.id==='docName'){ doc.name = t.value; commitSoon(); return; }
  if(!e) return;
  if(t.id==='txtVal'){ e.text = t.value; autoH(e); requestRender(); positionSel(); commitSoon(); return; }
  if(t.dataset.r){ let v = +t.value; setByPath(e, t.dataset.r, v); if(t.dataset.r==='h'){ e.h = v; } syncVal(t.dataset.r, v); if(t.dataset.r==='size') { autoH(e); } if(t.dataset.r==='ls'||t.dataset.r==='lh') autoH(e); requestRender(); positionSel(); commitSoon(); return; }
  if(t.dataset.p==='size'){ let v = clamp(+t.value||e.size, 1, 600); const siblings = $$('[data-p=size]'); siblings.forEach(s => { if(s!==t) s.value = v; }); e.size = t.type==='number' ? Math.max(FONTS[e.font].min, v) : Math.max(FONTS[e.font].min, v); autoH(e); requestRender(); positionSel(); commitSoon(); return; }
  if(t.dataset.p==='text'){ e.text = t.value; requestRender(); commitSoon(); return; }
});
$('#right').addEventListener('change', ev => {
  const t = ev.target, e = sel(); if(!e) return;
  if(t.dataset.p==='font'){ e.font = t.value; const f = FONTS[e.font]; if(!f.weights.includes(e.weight)) e.weight = f.weights.includes(400) ? 400 : f.weights[0]; if(!f.italic) e.italic = false; e.size = Math.max(f.min, e.size); autoH(e); commit(); renderInspector(); requestRender(); positionSel(); }
  else if(t.dataset.p==='weight'){ e.weight = +t.value; autoH(e); commit(); requestRender(); }
  else if(t.dataset.p==='size'){ commit(); }
  else if(t.dataset.p==='shape'){ e.shape = t.value; commit(); requestRender(); }
});
$('#right').addEventListener('click', ev => {
  const t = ev.target.closest('button'); if(!t) return;
  if(t.dataset.sw){ const prop = t.dataset.sw, v = t.dataset.v; if(prop==='bg') doc.bg = v; else { const e = sel(); if(!e) return; e[prop] = v; } commit(); renderInspector(); requestRender(); return; }
  if(t.dataset.act) act(t.dataset.act, t.dataset.v);
});
$('#right').addEventListener('pointerup', ev => { if(ev.target.type==='range') commit(); });
function act(a, v){
  const e = sel();
  switch(a){
    case 'saveDesign': return openDesigns(true);
    case 'exportProject': return exportProject();
    case 'pick': return pickFile('selected');
  }
  if(!e) return; const i = doc.elements.indexOf(e);
  switch(a){
    case 'italic': e.italic = !e.italic; autoH(e); break;
    case 'upper': e.upper = !e.upper; autoH(e); break;
    case 'align': e.align = v; break;
    case 'markKind': e.kind = v; e.h = e.w*RATIO[v]; break;
    case 'badgeOutline': e.outline = !e.outline; break;
    case 'badgeItalic': e.italic = !e.italic; break;
    case 'clearImg': e.src = null; break;
    case 'resetPan': e.cx = .5; e.cy = .5; e.zoom = 1; break;
    case 'fx': e.fx = {...FX_PRESETS[+v][1]}; break;
    case 'lock': e.lock = !e.lock; buildSel(); break;
    case 'forward': if(i<doc.elements.length-1){ doc.elements.splice(i,1); doc.elements.splice(i+1,0,e); } break;
    case 'backward': if(i>0){ doc.elements.splice(i,1); doc.elements.splice(i-1,0,e); } break;
    case 'front': doc.elements.splice(i,1); doc.elements.push(e); break;
    case 'back': doc.elements.splice(i,1); doc.elements.unshift(e); break;
    case 'centerH': e.x = (FORMATS[doc.fmt].w - e.w)/2; break;
    case 'centerV': e.y = (FORMATS[doc.fmt].h - e.h)/2; break;
    case 'dup': return duplicate();
    case 'del': return deleteSel();
  }
  commit(); renderInspector(); renderLayers(); requestRender(); positionSel();
}
function duplicate(){ const e = sel(); if(!e) return; const c = JSON.parse(JSON.stringify(e)); c.id = nid(); c.x += 30; c.y += 30; c.lock = false; doc.elements.splice(doc.elements.indexOf(e)+1, 0, c); selId = null; select(c.id); commit(); renderLayers(); requestRender(); }
function deleteSel(){ const e = sel(); if(!e) return; doc.elements = doc.elements.filter(x => x.id!==e.id); selId = null; buildSel(); renderInspector(); renderLayers(); commit(); requestRender(); }

/* ============================== keyboard ============================== */
window.addEventListener('keydown', ev => {
  const t = ev.target, typing = t.matches && t.matches('input:not([type=range]),textarea,select');
  const anyModal = $$('.modal').some(m => !m.hidden);
  if(ev.key==='Escape'){ if(anyModal){ closeModals(); return; } if(editing){ endEdit(); return; } if(selId){ select(null); return; } }
  if(typing || anyModal) return;
  if(t.type==='range' && ev.key.startsWith('Arrow')) return;
  if(ev.key==='Enter' && t.tagName==='BUTTON') return;
  const mod = ev.ctrlKey || ev.metaKey, k = ev.key.toLowerCase();
  if(mod && k==='z'){ ev.preventDefault(); ev.shiftKey ? redo() : undo(); return; }
  if(mod && k==='y'){ ev.preventDefault(); redo(); return; }
  if(mod && k==='d'){ ev.preventDefault(); duplicate(); return; }
  if(mod && k==='s'){ ev.preventDefault(); autosave(); toast('Saved on this computer'); return; }
  const e = sel(); if(!e) return;
  if(ev.key==='Delete' || ev.key==='Backspace'){ ev.preventDefault(); deleteSel(); return; }
  if(ev.key==='Enter' && e.type==='text'){ ev.preventDefault(); startEdit(e, true); return; }
  if(ev.key===']'){ act('forward'); return; } if(ev.key==='['){ act('backward'); return; }
  const step = ev.shiftKey ? 10 : 1, mv = {ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[ev.key];
  if(mv && !e.lock){ ev.preventDefault(); e.x += mv[0]; e.y += mv[1]; requestRender(); positionSel(); commitSoon(); }
});

/* ============================== export ============================== */
async function ensureFonts(){
  const loads = [];
  for(const e of doc.elements){ const items = e.type==='text' ? [e] : e.type==='badge' ? [e] : []; items.forEach(x => loads.push(document.fonts.load(fontStr(x), x.text))); }
  loads.push(document.fonts.load('300 40px "Cormorant Garamond"'), document.fonts.load('italic 300 40px "Cormorant Garamond"'), document.fonts.load('500 24px Jost'));
  await Promise.race([Promise.all(loads).then(() => document.fonts.ready), sleep(5000)]);
}
async function renderExport(){
  await ensureFonts();
  for(const e of doc.elements) if(e.type==='image' && e.src){ await new Promise(r => { const im = getImg(e.src); if(im) return r(); const i2 = imgEls.get(e.src); if(!i2) return r(); i2.addEventListener('load', r, {once:true}); i2.addEventListener('error', r, {once:true}); setTimeout(r, 4000); }); }
  const f = FORMATS[doc.fmt], c = document.createElement('canvas'); c.width = f.w; c.height = f.h; const x = c.getContext('2d');
  drawDoc(x, doc, {full:true, ui:false}); return c;
}
const canvasBlob = (c, type, q) => new Promise(r => c.toBlob(r, type, q));
function downloadBlob(blob, name){ const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
function exportName(ext){ return `aramtaj-post-${slug(doc.template==='custom'?doc.name:doc.template)}-${today()}.${ext}`; }
async function doExport(type){
  if(editing) endEdit();
  const c = await renderExport(), mime = type==='jpg' ? 'image/jpeg' : 'image/png';
  const blob = await canvasBlob(c, mime, .93); if(!blob){ toast('Export failed. Try a smaller photo.'); return; }
  downloadBlob(blob, exportName(type)); toast(`Downloaded ${c.width}×${c.height} ${type.toUpperCase()}`);
}
function openExport(){
  const f = FORMATS[doc.fmt];
  $('#exportBody').innerHTML = `<header><h2 id="expT">Export <em>design</em></h2><button class="xbtn" data-close aria-label="Close">${ic('close')}</button></header>
   <div class="body"><p class="hint" style="margin:0 0 16px">Full quality, exactly ${f.w} × ${f.h} px, ready to post.</p>
   <div class="btns"><button class="btn dark" data-exp="png">${ic('download')}Download PNG</button><button class="btn" data-exp="jpg">${ic('download')}Download JPG</button></div>
   <p class="hint">File name: ${esc(exportName('png'))}</p></div>`;
  openModal('mExport');
}
$('#exportBody').addEventListener('click', ev => { const b = ev.target.closest('[data-exp]'); if(b) doExport(b.dataset.exp); });
function exportProject(){
  if(editing) endEdit();
  const blob = new Blob([JSON.stringify(serialize())], {type:'application/json'}); downloadBlob(blob, `aramtaj-project-${slug(doc.name)}-${today()}.json`); toast('Project file downloaded');
}
$('#projIn').addEventListener('change', async ev => {
  const f = ev.target.files[0]; if(!f) return;
  try{ const o = JSON.parse(await f.text()); setDoc(loadSerialized(o)); closeModals(); toast('Project opened'); }catch(e){ toast(e.message || 'Could not open that file.'); }
  ev.target.value = '';
});

/* ============================== modals ============================== */
let lastFocus = null;
function openModal(id){ lastFocus = document.activeElement; $$('.modal').forEach(m => m.hidden = true); const m = $('#'+id); m.hidden = false; const f = m.querySelector('button,[href],input'); if(f) setTimeout(() => f.focus(), 30); }
function closeModals(){ $$('.modal').forEach(m => m.hidden = true); if(lastFocus && lastFocus.focus) try{ lastFocus.focus(); }catch(_){} }
$$('.modal').forEach(m => m.addEventListener('mousedown', ev => { if(ev.target===m) closeModals(); }));
document.addEventListener('click', ev => { if(ev.target.closest('[data-close]')) closeModals(); });

/* ---- help ---- */
const HELP = {
 en:{title:'How to <em>use</em> the studio', steps:[
  ['Pick a template','Open Templates on the left and click one. Switch the format (post, square, story, Pinterest) at the top. Your text and photos stay.'],
  ['Change the photo','Drop a photo from your computer onto the photo frame, or click the frame. Drag inside the frame to reposition it and use Zoom in the right panel.'],
  ['Edit the text','Click any text on the canvas and type. Fonts, size, colour and spacing are in the right panel. Only brand fonts and brand colours are offered.'],
  ['Move and resize','Drag items to move them (they snap to the centre and margins). Use the corner handles to resize. Use the round grip above a photo to move the frame.'],
  ['Add things','Open Add to insert text, logo, isotipo, lines, shapes and badges like “1 of 1”, SOLD, RESERVED and NEW.'],
  ['Make it look right','Use the Look presets for jewellery (Warm gold, Soft, Crisp, Noir) or the sliders for warmth, brightness and contrast.'],
  ['Export','Press Export and download PNG or JPG at full size. The file name has the template and the date.'],
  ['Keep your work','It autosaves on this computer. Use My designs to keep versions, or save a project file as a backup.']],
  keys:'Shortcuts: Delete removes · arrows nudge (Shift = 10 px) · Ctrl+D duplicate · Ctrl+Z / Ctrl+Y undo / redo · [ and ] move a layer · Esc deselect.',
  credit:'Designed for Aram Taj by', other:'Español', ok:'Start designing'},
 es:{title:'Cómo <em>usar</em> el estudio', steps:[
  ['Elige una plantilla','Abre Templates a la izquierda y da clic en una. Cambia el formato (post, cuadrado, story, Pinterest) arriba. Tu texto y fotos se conservan.'],
  ['Cambia la foto','Arrastra una foto de tu computadora al marco, o da clic en el marco. Arrastra dentro del marco para reencuadrar y usa Zoom en el panel derecho.'],
  ['Edita el texto','Da clic en cualquier texto del lienzo y escribe. Fuente, tamaño, color y espaciado están en el panel derecho. Solo hay fuentes y colores de la marca.'],
  ['Mueve y cambia el tamaño','Arrastra para mover (se alinean al centro y a los márgenes). Usa las esquinas para cambiar el tamaño. El círculo sobre una foto mueve el marco.'],
  ['Agrega elementos','En Add inserta texto, logo, isotipo, líneas, formas e insignias como “1 of 1”, SOLD, RESERVED y NEW.'],
  ['Que se vea bien','Usa los looks para joyería (Warm gold, Soft, Crisp, Noir) o los controles de calidez, brillo y contraste.'],
  ['Exporta','Presiona Export y descarga PNG o JPG en tamaño completo. El nombre del archivo lleva la plantilla y la fecha.'],
  ['Guarda tu trabajo','Se guarda solo en esta computadora. Usa My designs para guardar versiones, o descarga un archivo de proyecto como respaldo.']],
  keys:'Atajos: Supr borra · flechas mueven (Shift = 10 px) · Ctrl+D duplica · Ctrl+Z / Ctrl+Y deshacer / rehacer · [ y ] cambian la capa · Esc deselecciona.',
  credit:'Diseñado para Aram Taj por', other:'English', ok:'Empezar a diseñar'}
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

/* ---- my designs ---- */
async function openDesigns(focusSave){
  const list = await listDesigns();
  $('#designsBody').innerHTML = `<header><h2 id="desT">My <em>designs</em></h2><button class="xbtn" data-close aria-label="Close">${ic('close')}</button></header>
  <div class="body"><div class="row" style="margin-top:8px"><input class="field" type="text" id="saveName" value="${esc(doc.name)}" aria-label="Name for this design" style="max-width:320px"><button class="btn dark" id="saveGo">${ic('save')}Save current design</button></div>
  <div class="btns"><button class="btn sm" id="expProj">${ic('file')}Download project file</button><button class="btn sm" id="impProj">${ic('upload')}Open project file</button></div>
  ${list.length ? `<ul class="dlist">${list.map(d => `<li><img alt="" src="${d.thumb||''}"><div><div class="nm">${esc(d.name)}</div><div class="meta">${esc(FORMATS[d.data.fmt]?.name || '')} · ${new Date(d.updated).toLocaleString([], {dateStyle:'medium', timeStyle:'short'})}</div></div><div class="btns" style="margin:0"><button class="btn sm" data-open="${d.id}">Open</button><button class="btn sm" data-del="${d.id}" aria-label="Delete ${esc(d.name)}">${ic('trash')}</button></div></li>`).join('')}</ul>` : '<p class="empty">No saved designs yet. Name this one and press “Save current design”.</p>'}
  <p class="hint">Saved designs live in this browser on this computer. Download a project file for a backup or to move to another computer.</p></div>`;
  openModal('mDesigns'); if(focusSave) setTimeout(() => $('#saveName')?.select(), 60);
}
$('#designsBody').addEventListener('click', async ev => {
  const b = ev.target.closest('button'); if(!b) return;
  if(b.id==='saveGo'){
    if(editing) endEdit(); doc.name = $('#saveName').value.trim() || doc.name; const list = await listDesigns();
    const rec = {id:'d'+Date.now().toString(36), name:doc.name, updated:Date.now(), thumb:await thumbOf(doc), data:serialize()};
    const ex = list.find(d => d.name===rec.name); if(ex) rec.id = ex.id;
    if(!(await putDesign(rec))){ toast('Browser storage is full. Use “Download project file” to keep this design.', 5200); return; }
    toast('Saved to My designs'); openDesigns(); renderInspector();
  } else if(b.id==='expProj') exportProject();
  else if(b.id==='impProj') $('#projIn').click();
  else if(b.dataset.open){ const d = (await listDesigns()).find(x => x.id===b.dataset.open); if(d){ setDoc(loadSerialized(JSON.parse(JSON.stringify(d.data)))); closeModals(); toast('Design opened'); } }
  else if(b.dataset.del){ if(confirm('Delete this saved design?')){ await delDesign(b.dataset.del); openDesigns(); } }
});

/* ---- brand kit ---- */
const COLORWAYS = [
  ['Arena on onyx · main', C.arena, C.onyx], ['Marfil on onyx', C.marfil, C.onyx], ['Ink on marfil', C.ink, C.marfil],
  ['Marfil on rouge', C.marfil, C.rouge], ['Ink on arena', C.ink, C.arena],
  ['Arena · transparent', C.arena, null], ['Ink · transparent', C.onyx, null], ['White · transparent', '#FFFFFF', null]
];
function openKit(){
  const sec = (kind) => `<h3>${MARKS[kind]==='Isotipo'?'<em>Isotipo</em> · AT monogram':MARKS[kind]==='Logo'?'Full <em>logo</em>':'<em>Wordmark</em> · ARAM TAJ'}</h3>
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
$('#fmtSel').innerHTML = Object.entries(FORMATS).map(([k,f]) => `<option value="${k}">${f.name}</option>`).join('');
$('#fmtSel').addEventListener('change', ev => changeFormat(ev.target.value));
$('#btnUndo').onclick = undo; $('#btnRedo').onclick = redo;
$('#btnHelp').onclick = openHelp; $('#btnKit').onclick = openKit; $('#btnDesigns').onclick = () => openDesigns(false); $('#btnExport').onclick = openExport;
$('#btnLeft').onclick = () => { $('#right').classList.remove('open'); $('#left').classList.toggle('open'); };
$('#btnRight').onclick = () => { $('#left').classList.remove('open'); $('#right').classList.toggle('open'); };
$('#noticeX').onclick = () => $('#notice').style.display = 'none';
$('#zIn').onclick = () => { zoomMul = clamp(+(zoomMul*1.2).toFixed(3), .3, 3); applyView(); };
$('#zOut').onclick = () => { zoomMul = clamp(+(zoomMul/1.2).toFixed(3), .3, 3); applyView(); };
$('#zFit').onclick = () => { zoomMul = 1; applyView(); };
new ResizeObserver(() => { if(doc) applyView(); }).observe(stage);
stage.addEventListener('pointerdown', ev => { if(ev.target===stage && !editing) select(null); });
document.fonts && (document.fonts.onloadingdone = () => { if(doc){ doc.elements.forEach(autoH); requestRender(); renderThumbsSoon(); } });

/* ============================== boot ============================== */
async function boot(){
  parseSprites();
  Object.keys(DEMO).forEach(k => getImg('demo:'+k));
  const fontLoads = ['300 40px "Cormorant Garamond"','italic 300 40px "Cormorant Garamond"','400 40px "Cormorant Garamond"','italic 400 40px "Cormorant Garamond"','500 24px Jost','400 24px Jost'].map(f => document.fonts.load(f));
  await Promise.race([Promise.all(fontLoads), sleep(3500)]);
  const tplParam = params.get('template'), fmtParam = params.get('format');
  let d = null;
  if(!tplParam){ const rec = await loadAutoRec(); if(rec){ try{ d = loadSerialized(rec); }catch(_){ d = null; } } }
  if(!d) d = buildDoc(tplParam && TEMPLATES.some(t=>t.id===tplParam) ? tplParam : 'new-drop', FORMATS[fmtParam] ? fmtParam : 'post');
  setDoc(d); renderLeft();
  await Promise.race([Promise.all(Object.keys(DEMO).map(k => new Promise(r => { const im = imgEls.get('demo:'+k); if(!im || im.complete) r(); else im.addEventListener('load', r, {once:true}); }))), sleep(3000)]);
  doc.elements.forEach(autoH); applyView(); renderThumbs();
  if(!params.has('nohelp') && !safeLS(() => localStorage.getItem(LS_SEEN))) openHelp();
  window.__studio = {get doc(){ return doc; }, FORMATS, TEMPLATES, setTemplate:id => newFromTemplate(id), setFormat:changeFormat, select, startEdit, renderExport, addEl, undo, redo, getSel:() => selId, V:() => V};
  if(params.has('autoexport')){
    const c = await renderExport(); window.__export = {w:c.width, h:c.height, url:c.toDataURL('image/png')}; document.title = 'EXPORTED';
  }
  document.documentElement.dataset.ready = '1';
}
boot().catch(e => { console.error(e); toast('Something went wrong starting the studio. Reload the page.'); });
