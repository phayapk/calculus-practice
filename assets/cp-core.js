/*! Calculus Practice — cp-core.js v6.0.1 | แกนกลางของทุกหน้าแบบฝึกหัด */
(function () {
'use strict';
const D = document, H = D.documentElement, W = window;
const MIN_FIT = 0.5;
const qs = (s, r) => (r || D).querySelector(s);
const qsa = (s, r) => Array.from((r || D).querySelectorAll(s));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};

/* ---------- KaTeX ---------- */
const MACROS = { '\\sech': '\\operatorname{sech}', '\\csch': '\\operatorname{csch}', '\\arccot': '\\operatorname{arccot}', '\\arcsec': '\\operatorname{arcsec}', '\\arccsc': '\\operatorname{arccsc}' };
function tex(s, inline) {
  if (!W.katex) return '<code>' + esc(s) + '</code>';
  try { return W.katex.renderToString((inline ? '' : '\\displaystyle ') + s, { throwOnError: false, strict: 'ignore', macros: Object.assign({}, MACROS) }); }
  catch (e) { return '<code>' + esc(s) + '</code>'; }
}
const DOL = String.fromCharCode(36);
function rich(s) {
  return String(s).split(DOL).map((p, i) => (i % 2 === 1) ? tex(p, true) : esc(p)).join('');
}

/* ---------- ไอคอน ---------- */
const IC = {
  home: '<path d="M3 10.2 12 3l9 7.2V20a1 1 0 0 1-1 1h-5v-6.5H9V21H4a1 1 0 0 1-1-1z"/>',
  dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.3" fill="currentColor"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7c1.8 0 3.4-.5 4.8-1.3"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  print: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  save: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>'
};
const ico = n => '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[n] + '</svg>';

/* ---------- ค่าตั้งต้นที่ใช้ร่วมกันทุกหน้า ---------- */
const COMMON = { count: 10, cols: 1, ms: 100, showTitle: true, showSubTch: true, subject: 'แคลคูลัสมูลฐานสำหรับวิศวกร', teacher: 'รศ.ดร.พายัพ เกตุชั่ง', showStudent: true, showRule: true, showTags: true, workspace: false, wLines: 3, wStyle: 'dotted', withKey: true };
const WSTYLES = [['dotted', 'เส้นประจุด'], ['dashed', 'เส้นประขีด'], ['solid', 'เส้นทึบ'], ['blank', 'เว้นว่าง (ไม่มีเส้น)']];

let T, O, C, WIDE, PP = null, SPECS = [], PROBS = [], OPEN = [];
const K = s => 'cp2:' + T.id + ':' + s;

function sanitizeC(src) {
  const c = Object.assign({}, COMMON);
  Object.keys(COMMON).forEach(k => { if (src && typeof src[k] === typeof COMMON[k]) c[k] = src[k]; });
  c.count = clamp(Math.round(c.count) || 10, 1, 80);
  c.cols = c.cols === 2 ? 2 : 1;
  c.ms = clamp(c.ms, 80, 140);
  c.wLines = clamp(Math.round(c.wLines) || 3, 1, 15);
  if (!WSTYLES.some(w => w[0] === c.wStyle)) c.wStyle = 'dotted';
  return c;
}
function sanitizeO(src) {
  const o = {};
  T.options.forEach(op => {
    const keys = op.items.map(it => String(it.k)), v = src && src[op.id];
    if (op.type === 'multi') o[op.id] = Array.isArray(v) ? keys.filter(k => v.includes(k)) : op.def.slice();
    else o[op.id] = keys.includes(String(v)) ? String(v) : String(op.def);
  });
  return o;
}
const saveCommon = () => LS.set('cp2:common', C);
const saveOpt = () => LS.set(K('opt'), O);
const saveState = () => LS.set(K('state'), { v: 6, specs: SPECS });

/* ---------- โครงหน้า ---------- */
function sec(n, title, body) { return '<section class="sec"><h3><span class="n">' + n + '</span>' + esc(title) + '</h3>' + body + '</section>'; }
function tog(k, label) { return '<label class="tg"><span>' + esc(label) + '</span><input type="checkbox" data-c="' + k + '"><i aria-hidden="true"></i></label>'; }
function optHTML(op) {
  if (op.type === 'multi') {
    const bulk = op.bulk ? '<div class="mini"><button type="button" class="btn sm" data-act="bulk" data-o="' + op.id + '" data-v="1">เลือกทั้งหมด</button><button type="button" class="btn sm ghost" data-act="bulk" data-o="' + op.id + '" data-v="0">ล้างทั้งหมด</button></div>' : '';
    return bulk + '<div class="chips' + (op.cols === 2 ? ' two' : '') + '">' + op.items.map(it =>
      '<label class="chip"><input type="checkbox" data-o="' + op.id + '" value="' + esc(it.k) + '"><span class="ck" aria-hidden="true"></span>'
      + (it.tex ? '<span class="cm">' + tex(it.tex, true) + '</span>' : '') + (it.text ? '<span class="ct">' + esc(it.text) + '</span>' : '') + '</label>').join('') + '</div>';
  }
  return '<div class="seg" role="radiogroup">' + op.items.map(it =>
    '<button type="button" role="radio" data-act="seg" data-o="' + op.id + '" data-v="' + esc(it.k) + '">' + (it.tex ? tex(it.tex, true) : esc(it.text)) + '</button>').join('') + '</div>';
}
function sideHTML() {
  let n = 0;
  let h = '<div class="side-h"><b>ตั้งค่า</b><button type="button" class="ib" data-act="side" aria-label="ปิดตั้งค่า">' + ico('x') + '</button></div><div class="side-b">';
  T.options.forEach(op => { h += sec(++n, op.label, optHTML(op)); });
  h += sec(++n, 'ชุดแบบฝึกหัด',
    '<div class="row2"><label class="fld"><span>จำนวนข้อ</span><input type="number" inputmode="numeric" min="1" max="80" step="1" data-c="count"></label>'
    + '<div class="fld"><span>คอลัมน์</span><div class="seg" role="radiogroup">' + [1, 2].map(v => '<button type="button" role="radio" data-act="seg" data-c="cols" data-v="' + v + '">' + v + ' คอลัมน์</button>').join('') + '</div></div></div>'
    + '<label class="fld"><span>ขนาดสูตรบนหน้าจอ <b id="msv"></b></span><input type="range" min="80" max="140" step="5" data-c="ms"></label>');
  h += sec(++n, 'การแสดงผล',
    tog('showTitle', 'แสดงชื่อแบบฝึกหัด') + tog('showSubTch', 'แสดงวิชาและอาจารย์')
    + '<div class="sub" data-sub="showSubTch"><label class="fld"><span>วิชา</span><input type="text" data-c="subject"></label><label class="fld"><span>อาจารย์</span><input type="text" data-c="teacher"></label></div>'
    + tog('showStudent', 'แสดงช่องข้อมูลผู้เรียน') + tog('showRule', 'แสดงสูตรที่ใช้') + tog('showTags', 'แสดงชนิดของโจทย์') + tog('workspace', 'เว้นบรรทัดแสดงวิธีทำ')
    + '<div class="sub" data-sub="workspace"><div class="row2"><label class="fld"><span>จำนวนบรรทัด</span><input type="number" inputmode="numeric" min="1" max="15" step="1" data-c="wLines"></label>'
    + '<label class="fld"><span>รูปแบบเส้น</span><select data-c="wStyle">' + WSTYLES.map(w => '<option value="' + w[0] + '">' + w[1] + '</option>').join('') + '</select></label></div></div>'
    + tog('withKey', 'แสดงเฉลยท้ายแบบฝึกหัด'));
  h += sec(++n, 'บันทึกชุดแบบฝึกหัด', '<div class="saverow"><input type="text" id="setName" placeholder="ตั้งชื่อชุด (ไม่บังคับ)" maxlength="60"><button type="button" class="btn" data-act="save">' + ico('save') + '<span>บันทึก</span></button></div><div class="sets" id="sets"></div>');
  return h + '<button type="button" class="btn ghost" data-act="reset">' + ico('undo') + '<span>คืนค่าเริ่มต้น</span></button></div>';
}
function shell() {
  const rules = (T.rules || []).length ? '<section class="rulebox"><div class="cap">สูตรที่ใช้</div><div class="rl">' + T.rules.map(r => '<div class="m">' + tex(r) + '</div>').join('') + '</div></section>' : '';
  D.body.innerHTML =
    '<header class="top" id="top"><div class="top-in">'
    + '<a class="home" href="' + (T.home || '../index.html') + '" aria-label="กลับหน้าหลัก" title="กลับหน้าหลัก">' + ico('home') + '</a>'
    + '<h1 class="ttl"><span class="ttl-in">' + rich(T.heading) + '</span></h1>'
    + '<nav class="tools" aria-label="เครื่องมือ">'
    + '<button type="button" class="tb pri" data-act="gen">' + ico('dice') + '<span>สุ่มโจทย์</span></button>'
    + '<button type="button" class="tb" data-act="all" id="bAll"></button>'
    + '<div class="pm"><button type="button" class="tb" data-act="pm" id="bPm" aria-haspopup="menu" aria-expanded="false">' + ico('print') + '<span>พิมพ์</span></button>'
    + '<div class="pm-menu" role="menu" hidden>'
    + '<button type="button" role="menuitem" data-act="print" data-m="q">โจทย์อย่างเดียว</button>'
    + '<button type="button" role="menuitem" data-act="print" data-m="sol">โจทย์ + วิธีทำ</button>'
    + '<button type="button" role="menuitem" data-act="print" data-m="key">โจทย์ + เฉลยท้ายชุด</button>'
    + '</div></div>'
    + '<button type="button" class="tb" data-act="theme" id="bTheme"></button>'
    + '<button type="button" class="tb" data-act="side" aria-controls="side">' + ico('sliders') + '<span>ตั้งค่า</span></button>'
    + '</nav></div></header>'
    + '<div class="app"><main class="main"><article class="paper" id="paper">'
    + '<header class="ws-head"><div class="ws-title">' + esc(T.sheetTitle) + '</div>'
    + '<div class="ws-sub"><span id="wSubj"></span><span id="wTch"></span></div>'
    + '<div class="ws-stu">'
    + '<div class="mrow"><span class="mi g5"><b>ชื่อ–สกุล</b><i></i></span><span class="mi g1"><b>เลขที่</b><i></i></span><span class="mi g1"><b>ชั้นปีที่</b><i></i></span></div>'
    + '<div class="mrow"><span class="mi g3"><b>คณะ</b><i></i></span><span class="mi g4"><b>สาขาวิชา</b><i></i></span><span class="mi g1"><b>Sec</b><i></i></span></div>'
    + '</div></header>'
    + rules
    + '<section class="probs" id="probs"></section>'
    + '<section class="key" id="key"><h2>เฉลย</h2><div class="kg" id="kg"></div></section>'
    + '<footer class="credits"><span>Copyright 2026 Assoc. Prof. Phayap Katchang, Ph.D., RMUTL Tak. All rights reserved.</span><span>Prompt : รศ.ดร.พายัพ เกตุชั่ง มทร.ล้านนา ตาก</span><span>AI Code Generator : Claude Opus 5.5</span></footer>'
    + '</article></main>'
    + '<aside class="side" id="side" aria-label="ตั้งค่า">' + sideHTML() + '</aside></div>'
    + '<div class="scrim" data-act="side"></div>'
    + '<div class="toast" id="toast" role="status" aria-live="polite"></div>';
}

/* ---------- ซิงก์แผงตั้งค่า ---------- */
function setSeg(b, on) { b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); }
function syncSub() { qsa('#side .sub').forEach(d => { d.hidden = !C[d.dataset.sub]; }); }
function syncSide() {
  const s = qs('#side');
  T.options.forEach(op => {
    if (op.type === 'multi') qsa('input[data-o="' + op.id + '"]', s).forEach(x => { x.checked = O[op.id].includes(x.value); x.closest('.chip').classList.toggle('on', x.checked); });
    else qsa('[data-act="seg"][data-o="' + op.id + '"]', s).forEach(b => setSeg(b, b.dataset.v === String(O[op.id])));
  });
  qsa('[data-c]', s).forEach(el => {
    const v = C[el.dataset.c];
    if (el.dataset.act === 'seg') setSeg(el, el.dataset.v === String(v));
    else if (el.type === 'checkbox') el.checked = !!v;
    else el.value = v;
  });
  qs('#msv').textContent = C.ms + '%';
  syncSub();
}

/* ---------- การแสดงผลใบงาน ---------- */
const wlHTML = () => '<i></i>'.repeat(C.wLines);
function applyView() {
  const p = qs('#paper');
  p.classList.toggle('no-title', !C.showTitle);
  p.classList.toggle('no-subtch', !C.showSubTch);
  p.classList.toggle('no-stu', !C.showStudent);
  p.classList.toggle('no-rule', !C.showRule);
  p.classList.toggle('no-tags', !C.showTags);
  p.classList.toggle('ws', C.workspace);
  p.dataset.wl = C.wStyle;
  p.style.setProperty('--ms', C.ms / 100);
  qs('#probs').classList.toggle('c2', C.cols === 2);
  qs('#key').hidden = !C.withKey;
  qs('#wSubj').textContent = C.subject ? 'วิชา ' + C.subject : '';
  qs('#wTch').textContent = C.teacher ? 'อาจารย์ ' + C.teacher : '';
  const wl = wlHTML();
  qsa('#probs .wl').forEach(el => { if (el.childElementCount !== C.wLines) el.innerHTML = wl; });
}
function cardHTML(p, i, wl) {
  return '<div class="pb" id="pb' + i + '"><div class="pb-h"><span class="no">' + (i + 1) + '.</span>' + (p.tag ? '<span class="tag">' + esc(p.tag) + '</span>' : '') + '<span class="sp"></span>'
    + '<button type="button" class="pbtn" data-act="rr" data-i="' + i + '" title="สุ่มข้อนี้ใหม่">' + ico('dice') + '<span>สุ่ม</span></button>'
    + '<button type="button" class="pbtn" data-act="sol" data-i="' + i + '" aria-expanded="false">' + ico('eye') + '<span>เฉลย</span></button></div>'
    + '<div class="pb-q"><div class="m c">' + tex(p.q) + '</div></div><div class="wl">' + wl + '</div><div class="sol" hidden></div></div>';
}
const keyHTML = (p, i) => '<div class="ki" id="ki' + i + '"><b>' + (i + 1) + '.</b><div class="m">' + tex(p.ans) + '</div></div>';
function eqHTML(a, mode) {
  if (!a || !a.length) return '';
  if (a.length === 1) return '<div class="m">' + tex(a[0]) + '</div>';
  return '<div class="eq ' + mode + '"><div class="eq-l">' + tex(a[0]) + '</div><div class="eq-r">'
    + a.slice(1).map(s => '<div class="eq-s">' + tex('{}= ' + s) + '</div>').join('') + '</div></div>';
}
const cardBox = (kind, title, body) => '<section class="sc sc-' + kind + '"><h4 class="sc-t">' + esc(title) + '</h4>' + body + '</section>';
function solHTML(p) {
  const L = [];
  if (p.cards) p.cards.forEach(c => L.push(cardBox(c.kind || 'work', c.title, eqHTML(c.eq, c.mode || 'stack'))));
  else {
    if (p.simp && p.simp.length) L.push(cardBox('simp', 'จัดรูปฟังก์ชัน', eqHTML(p.simp, 'line')));
    if (p.work && p.work.length) L.push(cardBox('work', T.workTitle || 'หาอนุพันธ์', eqHTML(p.work, 'stack')));
  }
  L.push(cardBox('ans', 'คำตอบ', '<div class="m">' + tex(p.fin || p.ans) + '</div>'));
  const R = p.refs && p.refs.length ? cardBox('ref', 'สูตรอ้างอิง', '<ol class="refs">' + p.refs.map(r => '<li><div class="m">' + tex(r) + '</div></li>').join('') + '</ol>') : '';
  return '<div class="sx"><div class="sx-l">' + L.join('') + '</div>' + (R ? '<div class="sx-r">' + R + '</div>' : '') + '</div>';
}
function render(keepOpen) {
  const prev = keepOpen ? OPEN.slice() : [];
  const P = [], S = [];
  SPECS.forEach(s => { let p = null; try { p = T.build(s, O); } catch (e) { console.error(e); } if (p) { P.push(p); S.push(s); } });
  SPECS = S; PROBS = P; OPEN = P.map(() => false);
  const wl = wlHTML();
  qs('#probs').innerHTML = P.length ? P.map((p, i) => cardHTML(p, i, wl)).join('') : '<div class="empty">กด “สุ่มโจทย์” เพื่อเริ่มสร้างแบบฝึกหัด</div>';
  qs('#kg').innerHTML = P.map(keyHTML).join('');
  prev.forEach((v, i) => { if (v && i < P.length) setOpen(i, true, true); });
  applyView(); syncAllBtn(); saveState(); requestFit();
}
function setOpen(i, v, silent) {
  const pb = D.getElementById('pb' + i); if (!pb) return;
  const sol = pb.querySelector('.sol');
  if (v && !sol.firstChild) sol.innerHTML = solHTML(PROBS[i]);
  sol.hidden = !v; OPEN[i] = v; pb.classList.toggle('open', v);
  const b = pb.querySelector('[data-act="sol"]');
  b.setAttribute('aria-expanded', v ? 'true' : 'false');
  b.innerHTML = ico(v ? 'eyeOff' : 'eye') + '<span>' + (v ? 'ซ่อน' : 'เฉลย') + '</span>';
  if (!silent) { fitSol(pb); syncAllBtn(); }
}
function syncAllBtn() {
  const all = OPEN.length > 0 && OPEN.every(Boolean);
  qs('#bAll').innerHTML = ico(all ? 'eyeOff' : 'eye') + '<span>' + (all ? 'ซ่อนเฉลย' : 'แสดงเฉลย') + '</span>';
}
function toggleAll() {
  const all = OPEN.length > 0 && OPEN.every(Boolean);
  OPEN.forEach((_, i) => setOpen(i, !all, true));
  syncAllBtn(); fitAll();
}

/* ---------- วัดและจัดพอดี: 2 คอลัมน์ → 1 คอลัมน์ → ย่อ → ตัดบรรทัด → ย่อต่อ ---------- */
const WRAP_AT = 0.8;
function ratio(root) {
  let r = 1;
  const chk = (box, kid) => {
    const cw = box.clientWidth; if (!cw || !kid) return;
    const w = Math.max(kid.getBoundingClientRect().width, box.scrollWidth);
    if (w > cw + 1) r = Math.min(r, cw / w);
  };
  root.querySelectorAll('.m').forEach(m => chk(m, m.firstElementChild));
  root.querySelectorAll('.eq-r').forEach(b => { for (const k of b.children) chk(b, k); });
  return r;
}
function shrinkTo(el, floor) {
  let f = parseFloat(el.style.getPropertyValue('--fit')) || 1, r = ratio(el);
  for (let k = 0; k < 5 && r < 0.999 && f > floor; k++) {
    f = Math.max(floor, f * r * 0.99);
    el.style.setProperty('--fit', f.toFixed(3));
    r = ratio(el);
  }
  return r;
}
function fitBox(el, canWrap) {
  if (!el) return;
  el.style.setProperty('--fit', '1'); el.classList.remove('ovf', 'brk');
  let r = shrinkTo(el, canWrap ? WRAP_AT : MIN_FIT);
  if (r < 0.999 && canWrap) {
    el.classList.add('brk'); el.style.setProperty('--fit', '1');
    r = shrinkTo(el, MIN_FIT);
  }
  if (r < 0.999) el.classList.add('ovf');
}
function fitSol(pb) {
  const sx = pb.querySelector('.sx'); if (!sx) return;
  const two = C.cols === 1 && !!sx.querySelector('.sx-r');
  sx.style.setProperty('--fit', '1'); sx.classList.remove('ovf', 'brk');
  sx.classList.toggle('two', two); sx.classList.toggle('one', !two);
  if (two && ratio(sx) < 0.999) { sx.classList.remove('two'); sx.classList.add('one'); }
  fitBox(sx, true);
}
function fitTitle() {
  const h = qs('.ttl'), s = qs('.ttl-in'); if (!h || !s) return;
  h.classList.remove('wrap'); s.style.fontSize = '';
  const cw = h.clientWidth, w = s.getBoundingClientRect().width;
  if (cw && w > cw + 0.5) {
    s.style.fontSize = Math.max(0.6, cw / w * 0.99) + 'em';
    if (s.getBoundingClientRect().width > cw + 0.5) { h.classList.add('wrap'); s.style.fontSize = '0.85em'; }
  }
  H.style.setProperty('--top-h', qs('#top').offsetHeight + 'px');
}
function fitAll() {
  fitTitle();
  fitBox(qs('.rulebox'));
  qsa('#probs .pb').forEach(pb => { fitBox(pb.querySelector('.pb-q')); if (pb.classList.contains('open')) fitSol(pb); });
  qsa('#kg .ki').forEach(el => fitBox(el));
}
let rq = 0;
function requestFit() { if (rq) return; rq = requestAnimationFrame(() => { rq = 0; if (!PP) fitAll(); }); }

/* ---------- สุ่มโจทย์ ---------- */
function checkMin() {
  for (const op of T.options) if (op.type === 'multi' && (op.min || 0) > O[op.id].length) { toast(op.msg || 'กรุณาเลือก' + op.label); return false; }
  return true;
}
function generate(fromBtn, quiet) {
  if (!checkMin()) return;
  let s = [];
  try { s = T.generate(O, C.count, null) || []; } catch (e) { console.error(e); s = []; }
  if (!s.length) { toast('สร้างโจทย์ไม่สำเร็จ กรุณาปรับการตั้งค่าแล้วลองใหม่'); return; }
  SPECS = s; render(false);
  if (fromBtn) { if (!WIDE.matches) D.body.classList.remove('side-open'); W.scrollTo({ top: 0, behavior: 'smooth' }); }
  if (!quiet) toast('สุ่มโจทย์ ' + PROBS.length + ' ข้อเรียบร้อย');
}
let rgT = 0;
function regenSoon() { clearTimeout(rgT); rgT = setTimeout(() => generate(false), 350); }
function reroll(i) {
  if (!checkMin()) return;
  let s = null, p = null;
  try { s = (T.generate(O, 1, new Set(PROBS.map(x => x.q))) || [])[0]; p = s && T.build(s, O); } catch (e) { console.error(e); }
  if (!p) { toast('สุ่มข้อนี้ใหม่ไม่สำเร็จ'); return; }
  SPECS[i] = s; PROBS[i] = p; OPEN[i] = false;
  const tmp = D.createElement('div');
  tmp.innerHTML = cardHTML(p, i, wlHTML()); D.getElementById('pb' + i).replaceWith(tmp.firstElementChild);
  tmp.innerHTML = keyHTML(p, i); D.getElementById('ki' + i).replaceWith(tmp.firstElementChild);
  saveState(); syncAllBtn(); requestFit();
}

/* ---------- พิมพ์ ---------- */
function prep(mode) {
  if (PP) return;
  PP = { open: OPEN.slice() };
  H.classList.add('pp');
  if (mode) H.dataset.pmode = mode;
  if (mode === 'sol') OPEN.forEach((_, i) => setOpen(i, true, true));
  else if (mode === 'q' || mode === 'key') OPEN.forEach((_, i) => setOpen(i, false, true));
  fitAll();
}
function unprep() {
  if (!PP) return;
  const o = PP.open; PP = null;
  H.classList.remove('pp'); delete H.dataset.pmode;
  o.forEach((v, i) => setOpen(i, v, true));
  syncAllBtn(); fitAll();
}
function doPrint(mode) {
  prep(mode);
  try { W.print(); } catch (e) { unprep(); }
  if (!('onafterprint' in W)) setTimeout(unprep, 1500);
}

/* ---------- ธีม แผงตั้งค่า ข้อความแจ้ง ---------- */
function setTheme(t, init) {
  H.dataset.theme = t;
  if (!init) { try { localStorage.setItem('cp2-theme', t); } catch (e) {} }
  qs('#bTheme').innerHTML = ico(t === 'dark' ? 'sun' : 'moon') + '<span>' + (t === 'dark' ? 'สว่าง' : 'มืด') + '</span>';
}
function toggleSide() {
  if (WIDE.matches) { const off = !D.body.classList.contains('side-off'); D.body.classList.toggle('side-off', off); LS.set('cp2-side-off', off); }
  else D.body.classList.toggle('side-open');
  requestFit();
}
function pmOpen(v) { const m = qs('.pm-menu'); if (!m) return; m.hidden = !v; qs('#bPm').setAttribute('aria-expanded', v ? 'true' : 'false'); }
let tT = 0;
function toast(msg) { const t = qs('#toast'); if (!t) return; t.textContent = msg; t.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('on'), 2200); }

/* ---------- บันทึกชุด ---------- */
function renderSets() {
  const L = LS.get(K('sets'), []);
  qs('#sets').innerHTML = L.length ? L.map((s, i) =>
    '<div class="set"><button type="button" class="set-l" data-act="load" data-i="' + i + '"><b>' + esc(s.name) + '</b><small>' + esc(s.n) + ' ข้อ · ' + esc(s.at) + '</small></button>'
    + '<button type="button" class="ib" data-act="del" data-i="' + i + '" aria-label="ลบชุด ' + esc(s.name) + '">' + ico('trash') + '</button></div>').join('')
    : '<p class="hint">ยังไม่มีชุดที่บันทึกไว้</p>';
}
function saveSet() {
  if (!SPECS.length) return toast('ยังไม่มีโจทย์ให้บันทึก');
  const L = LS.get(K('sets'), []), inp = qs('#setName');
  const name = inp.value.trim() || 'ชุดที่ ' + (L.length + 1);
  L.unshift({ name: name, n: SPECS.length, at: new Date().toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }), opt: O, specs: SPECS });
  if (L.length > 30) L.length = 30;
  if (!LS.set(K('sets'), L)) return toast('บันทึกไม่สำเร็จ (พื้นที่จัดเก็บเต็ม)');
  inp.value = ''; renderSets(); toast('บันทึกชุด “' + name + '” แล้ว');
}
function loadSet(i) {
  const s = LS.get(K('sets'), [])[i]; if (!s) return;
  O = sanitizeO(s.opt); saveOpt(); syncSide();
  SPECS = Array.isArray(s.specs) ? s.specs : []; render(false);
  if (!WIDE.matches) D.body.classList.remove('side-open');
  toast('เปิดชุด “' + s.name + '” แล้ว');
}
function delSet(i) {
  const L = LS.get(K('sets'), []), s = L[i]; if (!s) return;
  if (!W.confirm('ลบชุด “' + s.name + '” ?')) return;
  L.splice(i, 1); LS.set(K('sets'), L); renderSets(); toast('ลบชุดแล้ว');
}
function resetAll() {
  if (!W.confirm('คืนค่าการตั้งค่าทั้งหมดเป็นค่าเริ่มต้น?')) return;
  C = sanitizeC(null); O = sanitizeO(null); saveCommon(); saveOpt();
  syncSide(); applyView(); generate(false);
}

/* ---------- เหตุการณ์ ---------- */
function onClick(e) {
  if (!e.target.closest('.pm')) pmOpen(false);
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act, i = +b.dataset.i;
  if (a === 'gen') generate(true);
  else if (a === 'all') toggleAll();
  else if (a === 'pm') pmOpen(qs('.pm-menu').hidden);
  else if (a === 'print') { pmOpen(false); doPrint(b.dataset.m); }
  else if (a === 'theme') setTheme(H.dataset.theme === 'dark' ? 'light' : 'dark');
  else if (a === 'side') toggleSide();
  else if (a === 'rr') reroll(i);
  else if (a === 'sol') setOpen(i, !OPEN[i]);
  else if (a === 'seg') onSeg(b);
  else if (a === 'bulk') {
    const id = b.dataset.o, on = b.dataset.v === '1';
    O[id] = on ? T.options.find(o => o.id === id).items.map(it => String(it.k)) : [];
    saveOpt(); syncSide(); if (on) regenSoon();
  }
  else if (a === 'save') saveSet();
  else if (a === 'load') loadSet(i);
  else if (a === 'del') delSet(i);
  else if (a === 'reset') resetAll();
}
function onSeg(b) {
  if (b.dataset.c) { C.cols = +b.dataset.v === 2 ? 2 : 1; saveCommon(); syncSide(); applyView(); requestFit(); return; }
  const op = T.options.find(o => o.id === b.dataset.o); if (!op) return;
  O[op.id] = b.dataset.v; saveOpt(); syncSide();
  if (op.rebuild) render(true); else regenSoon();
}
function onSideInput(e) {
  const el = e.target, ty = el.type;
  if (el.dataset.o) {
    if (e.type !== 'change') return;
    const id = el.dataset.o;
    O[id] = qsa('input[data-o="' + id + '"]', qs('#side')).filter(x => x.checked).map(x => x.value);
    el.closest('.chip').classList.toggle('on', el.checked);
    saveOpt(); regenSoon(); return;
  }
  const k = el.dataset.c; if (!k) return;
  if ((ty === 'checkbox' || ty === 'number' || el.tagName === 'SELECT') && e.type !== 'change') return;
  let v;
  if (ty === 'checkbox') v = el.checked;
  else if (k === 'count') { v = clamp(Math.round(+el.value) || COMMON.count, 1, 80); el.value = v; }
  else if (k === 'wLines') { v = clamp(Math.round(+el.value) || COMMON.wLines, 1, 15); el.value = v; }
  else if (k === 'ms') v = clamp(+el.value || 100, 80, 140);
  else v = el.value;
  C[k] = v; saveCommon();
  if (k === 'count') { generate(false); return; }
  if (k === 'ms') qs('#msv').textContent = v + '%';
  syncSub(); applyView(); requestFit();
}

/* ---------- เริ่มทำงาน ---------- */
function boot() {
  WIDE = W.matchMedia('(min-width:1100px)');
  const ac = T.accent || {};
  if (ac.a) H.style.setProperty('--acc', ac.a);
  if (ac.b) H.style.setProperty('--acc2', ac.b);
  if (ac.d) H.style.setProperty('--acc-d', ac.d);
  C = sanitizeC(LS.get('cp2:common', null));
  O = sanitizeO(LS.get(K('opt'), null));
  shell();
  if (LS.get('cp2-side-off', false)) D.body.classList.add('side-off');
  setTheme(H.dataset.theme === 'light' ? 'light' : 'dark', true);
  syncSide(); renderSets(); applyView();

  D.addEventListener('click', onClick);
  const side = qs('#side');
  side.addEventListener('input', onSideInput);
  side.addEventListener('change', onSideInput);
  D.addEventListener('keydown', e => { if (e.key === 'Escape') { pmOpen(false); D.body.classList.remove('side-open'); } });
  const onWide = () => { D.body.classList.remove('side-open'); requestFit(); };
  if (WIDE.addEventListener) WIDE.addEventListener('change', onWide); else WIDE.addListener(onWide);
  W.addEventListener('resize', requestFit);
  if (W.ResizeObserver) {
    let lw = 0;
    new ResizeObserver(en => { const w = en[0].contentRect.width; if (Math.abs(w - lw) > 0.5) { lw = w; requestFit(); } }).observe(qs('#paper'));
  }
  if (D.fonts) { D.fonts.ready.then(requestFit); if (D.fonts.addEventListener) D.fonts.addEventListener('loadingdone', requestFit); }
  W.addEventListener('beforeprint', () => prep(null));
  W.addEventListener('afterprint', () => setTimeout(unprep, 0));

  const st = LS.get(K('state'), null);
  if (st && st.v === 6 && Array.isArray(st.specs) && st.specs.length) { SPECS = st.specs; render(false); if (!PROBS.length) generate(false, true); }
  else generate(false, true);
}
function start(topic) {
  T = topic;
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot); else boot();
}
W.CP = { start: start };
})();