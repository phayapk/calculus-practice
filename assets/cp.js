/* =====================================================================
   Calculus Practice v5.2 — ไฟล์กลางของทุกหน้าแบบฝึกหัด
   1) แสดงสูตรด้วย KaTeX แทน MathJax (รับคำสั่งแบบ MathJax ได้เหมือนเดิม)
   2) ปุ่มบ้านหน้าหัวเรื่อง (จอแคบ: ปุ่มชิดซ้าย หัวเรื่องอยู่กลาง)
   3) จอกว้าง: ย่อหัวเรื่องอัตโนมัติให้อยู่บรรทัดเดียว
   4) ไอคอนแท็บ
   ต้องโหลด katex.min.js ก่อนไฟล์นี้ และต้องอยู่ก่อน window.MathJax = {...} ของหน้า
   ===================================================================== */
(function () {
  "use strict";
  var d = document, root = d.documentElement, W = window;
  var HOME = "../index.html";
  var MAX_HIDE = 1500;     /* ซ่อนหน้านานสุด 1.5 วินาที (ปกติไม่ถึง 0.1 วินาที) */
  var MIN_SCALE = 0.5;     /* จอกว้าง: ย่อหัวเรื่องได้ต่ำสุด 50% ถ้าต้องเล็กกว่านี้จะเปลี่ยนเป็นแบบจอแคบ */

  /* ---------- 0) CSS ---------- */
  var CSS = [
    "html.cp-wait body{visibility:hidden!important}",
    ":where(mjx-container.cp-k){display:inline;line-height:normal}",
    ":where(mjx-container.cp-k[display=\"true\"]){display:block;text-align:var(--cp-dalign,center);margin:.5em 0}",
    "mjx-container.cp-k .katex{font-size:calc(1.1em * var(--cp-scale,1));text-indent:0;color:inherit}",
    "mjx-container.cp-k .katex-display{margin:0!important;text-align:inherit!important}",
    "mjx-container.cp-k .katex-display>.katex{text-align:inherit!important}",
    "mjx-container.cp-k .katex svg{height:inherit!important;width:100%!important;max-width:none!important;max-height:none!important;fill:currentColor!important}",

    /* ปุ่มบ้าน: จอกว้างอยู่หน้าหัวเรื่อง */
    ":where(.cp-hdr){position:relative}",
    ".cp-home{display:inline-flex!important;align-items:center;justify-content:center;vertical-align:middle;flex:0 0 auto;" +
      "width:46px;height:46px;margin:0 12px 0 0;padding:0;border-radius:50%;box-sizing:border-box;" +
      "color:inherit;text-decoration:none;line-height:1;cursor:pointer;-webkit-tap-highlight-color:transparent;" +
      "background:rgba(127,127,127,.16);background:color-mix(in srgb,currentColor 14%,transparent);" +
      "border:1.5px solid rgba(127,127,127,.4);border-color:color-mix(in srgb,currentColor 38%,transparent);" +
      "transition:transform .3s cubic-bezier(.2,.8,.2,1),border-color .3s,box-shadow .3s}",
    ".cp-home svg{width:26px!important;height:26px!important;display:block;flex-shrink:0}",
    "@media (hover:hover) and (pointer:fine){.cp-home:hover{transform:translateY(-2px) scale(1.06);border-color:currentColor;box-shadow:0 8px 20px -6px rgba(0,0,0,.45)}}",
    ".cp-home:active{transform:scale(.92)}",
    ".cp-home:focus-visible{outline:3px solid #22d3ee;outline-offset:3px}",

    /* จอกว้าง: หัวเรื่องบรรทัดเดียว (ขนาดตัวอักษรคำนวณด้วย JavaScript) */
    "html.cp-fit .cp-title{white-space:nowrap!important}",
    ".cp-shrink{min-width:0!important}",
    ".cp-row>.htitle{flex:1 1 auto!important}",
    ".cp-row>.hbtns{flex:0 0 auto}",

    /* จอแคบ: ปุ่มบ้านชิดซ้าย หัวเรื่องอยู่กลาง */
    "html.cp-stack .cp-home{position:absolute!important;right:auto!important;left:max(10px,env(safe-area-inset-left))!important;margin:0!important;width:36px;height:36px;z-index:5}",
    "html.cp-stack .cp-home svg{width:21px!important;height:21px!important}",
    "html.cp-stack .cp-title{padding-left:46px!important;padding-right:46px!important;box-sizing:border-box}",
    "@media (max-width:360px){html.cp-stack .cp-home{width:32px;height:32px;left:6px!important}" +
      "html.cp-stack .cp-home svg{width:18px!important;height:18px!important}" +
      "html.cp-stack .cp-title{padding-left:40px!important;padding-right:40px!important}}",

    /* int_arc (#hdr / #htitle): ขยายแถบหัวเรื่องไม่ให้ปุ่มถูกตัด */
    "#hdr #htitle{max-height:none!important;margin-top:0!important;margin-bottom:0!important}",
    "html:not(.cp-stack) #hdr #htitle{min-height:52px}",
    "html:not(.cp-stack) #hdr{padding-top:max(6px,env(safe-area-inset-top))!important;padding-bottom:6px!important}",
    ".cp-hide{display:none!important}",

    "@media print{.cp-home{display:none!important}html.cp-stack .cp-title{padding-left:0!important;padding-right:0!important}html.cp-wait body{visibility:visible!important}}"
  ].join("\n");
  var st = d.createElement("style"); st.id = "cp-style"; st.textContent = CSS;
  (d.head || root).appendChild(st);
  root.classList.add("cp-wait");

  /* ไอคอนแท็บ (แก้ favicon.ico 404) */
  if (!d.querySelector('link[rel~="icon"]')){
    var ic = d.createElement("link"); ic.rel = "icon";
    ic.href = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%23a855f7'/%3E%3Cstop offset='1' stop-color='%2322d3ee'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='64' rx='16' fill='url(%23g)'/%3E%3Ctext x='32' y='46' font-size='40' text-anchor='middle' fill='white' font-family='Georgia,serif' font-style='italic'%3E%E2%88%82%3C/text%3E%3C/svg%3E";
    (d.head || root).appendChild(ic);
  }

  /* ---------- 1) ตัวแปลงสูตร: รับคำสั่งแบบ MathJax แล้วใช้ KaTeX วาด ---------- */
  function noop(){}
  var cfg = {};
  var MACROS = {
    "\\sech": "\\operatorname{sech}", "\\csch": "\\operatorname{csch}",
    "\\arccot": "\\operatorname{arccot}", "\\arcsec": "\\operatorname{arcsec}", "\\arccsc": "\\operatorname{arccsc}",
    "\\class": "\\htmlClass{#1}{#2}", "\\style": "\\htmlStyle{#1}{#2}", "\\cssId": "\\htmlId{#1}{#2}"
  };
  var DELIMS = [];
  function setDelims(inl, dsp){
    DELIMS = [];
    (dsp || []).forEach(function(p){ DELIMS.push({ l: p[0], r: p[1], d: true }); });
    (inl || []).forEach(function(p){ DELIMS.push({ l: p[0], r: p[1], d: false }); });
    DELIMS.sort(function(a, b){ return b.l.length - a.l.length; });
  }
  setDelims([["\\(", "\\)"]], [["$", "$"], ["\\[", "\\]"]]);

  var SKIP = { SCRIPT:1, NOSCRIPT:1, STYLE:1, TEXTAREA:1, PRE:1, CODE:1, OPTION:1, SELECT:1, INPUT:1, SVG:1, MATH:1, "MJX-CONTAINER":1 };
  var IGNORE = ["tex2jax_ignore", "mathjax_ignore", "katex", "cp-k"], IGN_RE;
  function buildIgn(){ IGN_RE = new RegExp("(^|\\s)(" + IGNORE.join("|") + ")(\\s|$)"); }
  buildIgn();

  function escH(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
  function texHTML(tex, disp){
    tex = String(tex).replace(/\\require\s*\{[^}]*\}/g, "");
    if (!W.katex) return escH(tex);
    try {
      return W.katex.renderToString(tex, { displayMode: !!disp, throwOnError: false, strict: "ignore", trust: true, macros: MACROS, output: "html" });
    } catch (e) {
      return '<span style="color:#e11d48" title="' + escH(e.message) + '">' + escH(tex) + "</span>";
    }
  }
  function mk(tex, disp){
    var c = d.createElement("mjx-container");
    c.className = "MathJax cp-k";
    c.setAttribute("jax", "SVG");
    if (disp) c.setAttribute("display", "true");
    c.innerHTML = texHTML(tex, disp);
    return c;
  }

  function hasOpen(s){
    if (!s || s.length < 2) return false;
    for (var k = 0; k < DELIMS.length; k++) if (s.indexOf(DELIMS[k].l) > -1) return true;
    return false;
  }
  function nextOpen(s, from){
    var best = null, bi = -1;
    for (var k = 0; k < DELIMS.length; k++){
      var i = s.indexOf(DELIMS[k].l, from);
      if (i > -1 && (bi < 0 || i < bi)){ bi = i; best = DELIMS[k]; }
    }
    return best ? { i: bi, D: best } : null;
  }
  function findEnd(s, i, r){
    var depth = 0, n = s.length;
    while (i < n){
      if (depth <= 0 && s.substr(i, r.length) === r) return i;
      var ch = s.charAt(i);
      if (ch === "\\"){ i += 2; continue; }
      if (ch === "{") depth++; else if (ch === "}") depth--;
      i++;
    }
    return -1;
  }
  function processText(tn){
    var s = tn.nodeValue, p = tn.parentNode;
    if (!p || !s) return;
    var pos = 0, last = 0, frag = null, m;
    while ((m = nextOpen(s, pos))){
      var a = m.i + m.D.l.length, end = findEnd(s, a, m.D.r);
      if (end < 0){ pos = a; continue; }
      if (!frag) frag = d.createDocumentFragment();
      if (m.i > last) frag.appendChild(d.createTextNode(s.slice(last, m.i)));
      frag.appendChild(mk(s.slice(a, end), m.D.d));
      last = pos = end + m.D.r.length;
    }
    if (!frag) return;
    if (last < s.length) frag.appendChild(d.createTextNode(s.slice(last)));
    p.replaceChild(frag, tn);
  }
  function skipEl(e){
    if (SKIP[e.nodeName.toUpperCase()]) return true;
    var c = e.getAttribute && e.getAttribute("class");
    return !!(c && IGN_RE.test(c));
  }
  function blocked(n){
    for (var p = n.nodeType === 1 ? n : n.parentNode; p && p.nodeType === 1; p = p.parentNode)
      if (skipEl(p)) return true;
    return false;
  }
  function collect(node, out){
    for (var c = node.firstChild; c; c = c.nextSibling){
      if (c.nodeType === 3){
        while (c.nextSibling && c.nextSibling.nodeType === 3 && /[\\$]/.test(c.nodeValue + c.nextSibling.nodeValue)){
          c.nodeValue += c.nextSibling.nodeValue; node.removeChild(c.nextSibling);
        }
        if (hasOpen(c.nodeValue)) out.push(c);
      } else if (c.nodeType === 1 && !skipEl(c)) collect(c, out);
    }
  }
  function toList(els){
    if (els == null) return [d.body];
    if (typeof els === "string") return [].slice.call(d.querySelectorAll(els));
    if (els.nodeType) return [els];
    var out = [];
    for (var i = 0; i < els.length; i++){
      var e = els[i];
      if (typeof e === "string") out.push.apply(out, [].slice.call(d.querySelectorAll(e)));
      else if (e) out.push(e);
    }
    return out;
  }
  function typeset(els){
    if (!W.katex) return;
    var L = toList(els), texts = [];
    for (var i = 0; i < L.length; i++){
      var e = L[i];
      if (e && e.nodeType === 9) e = e.body;
      if (!e) continue;
      if (e.nodeType === 3){ if (hasOpen(e.nodeValue) && !blocked(e)) texts.push(e); }
      else if (e.nodeType === 11) collect(e, texts);
      else if (e.nodeType === 1 && !blocked(e)) collect(e, texts);
    }
    for (var j = 0; j < texts.length; j++) if (texts[j].parentNode) processText(texts[j]);
  }

  /* ---------- 2) วัตถุ MathJax จำลอง ---------- */
  var docStub = { math: [] };
  ["clear","updateDocument","reset","render","rerender","state","findMath","compile","getMetrics","typeset","updateElements","addRenderAction"]
    .forEach(function(k){ docStub[k] = function(){ return docStub; }; });
  var resolveStart, finished = false, drCalled = false, started = false;
  function fin(){ if (finished) return; finished = true; resolveStart(); }
  var startup = {
    promise: new Promise(function(r){ resolveStart = r; }),
    document: docStub,
    output: { clearCache: noop },
    getComponents: noop,
    toMML: function(){ return ""; },
    defaultReady: function(){
      drCalled = true;
      var su = cfg.startup || {}, p;
      try { p = (typeof su.pageReady === "function") ? su.pageReady.call(startup) : startup.defaultPageReady(); }
      catch (e){ console.error(e); }
      Promise.resolve(p).then(fin, fin);
    },
    defaultPageReady: function(){
      if ((cfg.startup || {}).typeset !== false) typeset();
      return Promise.resolve();
    }
  };
  function tex2node(t, o){ return mk(t, !(o && o.display === false)); }
  var MJ = {
    version: "3.2.2",
    _cpKaTeX: "5.2",
    startup: startup,
    typeset: function(els){ typeset(els); },
    typesetPromise: function(els){ try { typeset(els); return Promise.resolve(); } catch (e){ return Promise.reject(e); } },
    typesetClear: noop, texReset: noop,
    tex2svg: tex2node, tex2chtml: tex2node,
    tex2svgPromise: function(t, o){ return Promise.resolve(tex2node(t, o)); },
    tex2chtmlPromise: function(t, o){ return Promise.resolve(tex2node(t, o)); },
    svgStylesheet: function(){ return d.createElement("style"); },
    chtmlStylesheet: function(){ return d.createElement("style"); },
    getMetricsFor: function(){ return {}; },
    loader: { load: function(){ return Promise.resolve(); }, ready: function(){ return Promise.resolve(); }, preLoad: noop, checkVersion: noop }
  };
  Object.defineProperty(MJ, "config", { get: function(){ return cfg; }, enumerable: true });
  Object.freeze(MJ);

  /* รับค่าตั้ง window.MathJax = {...} ของแต่ละหน้า (คำสั่งที่ตั้งเอง ตัวคั่นสูตร ready) */
  function applyConfig(c){
    if (!c || typeof c !== "object" || c === MJ || c.version || c._) return;
    cfg = c;
    var t = c.tex || {};
    if (t.inlineMath || t.displayMath)
      setDelims(t.inlineMath || [["\\(", "\\)"]], t.displayMath || [["$", "$"], ["\\[", "\\]"]]);
    var m = t.macros || {};
    for (var k in m) if (Object.prototype.hasOwnProperty.call(m, k)){
      var v = m[k]; if (Array.isArray(v)) v = v[0];
      if (typeof v === "string") MACROS["\\" + k.replace(/^\\/, "")] = v;
    }
    var o = c.options || {};
    if (Array.isArray(o.skipHtmlTags)) o.skipHtmlTags.forEach(function(n){ if (typeof n === "string") SKIP[n.toUpperCase()] = 1; });
    if (typeof o.ignoreHtmlClass === "string" && o.ignoreHtmlClass){ IGNORE.push(o.ignoreHtmlClass); buildIgn(); }
    var out = c.svg || c.chtml || {};
    if (out.scale) root.style.setProperty("--cp-scale", String(out.scale));
    if (out.displayAlign) root.style.setProperty("--cp-dalign", out.displayAlign);
  }
  try {
    Object.defineProperty(W, "MathJax", { configurable: false, enumerable: true, get: function(){ return MJ; }, set: applyConfig });
  } catch (e) { W.MathJax = MJ; }

  /* ไม่ให้หน้าเว็บโหลด MathJax ตัวจริงซ้ำ (กันตัวโหลดสำรองที่ค้างอยู่ในไฟล์) */
  function isMJScript(n){ return !!(n && n.nodeName === "SCRIPT" && /mathjax/i.test(n.src || n.getAttribute("src") || "")); }
  ["appendChild", "insertBefore"].forEach(function(fn){
    var orig = Node.prototype[fn];
    Node.prototype[fn] = function(n){ return isMJScript(n) ? n : orig.apply(this, arguments); };
  });

  /* ---------- 3) เริ่มทำงาน: แปลงสูตรทั้งหน้า แล้วเปิดหน้าทันที ---------- */
  var revealed = false;
  function reveal(){
    if (revealed) return; revealed = true;
    root.classList.remove("cp-wait");
    if (W.__cpLayout) W.__cpLayout();
  }
  setTimeout(reveal, MAX_HIDE);
  W.addEventListener("pageshow", function(e){ if (e.persisted) reveal(); });

  function watch(){   /* สูตรที่เพิ่มเข้ามาภายหลัง (สุ่มโจทย์ แสดงเฉลย) แปลงให้อัตโนมัติก่อนขึ้นจอ */
    if (!W.MutationObserver || !d.body) return;
    new MutationObserver(function(recs){
      var L = [];
      for (var i = 0; i < recs.length; i++){
        var r = recs[i];
        if (r.type === "characterData") L.push(r.target);
        else for (var j = 0; j < r.addedNodes.length; j++){
          var n = r.addedNodes[j];
          if (n.nodeType === 1 || n.nodeType === 3) L.push(n);
        }
      }
      if (L.length) typeset(L);
    }).observe(d.body, { childList: true, subtree: true, characterData: true });
  }
  function boot(){
    if (started) return; started = true;
    var su = cfg.startup || {};
    try { if (typeof su.ready === "function") su.ready.call(startup); else startup.defaultReady(); }
    catch (e){ console.error(e); }
    if (!drCalled) fin();
    try { typeset(); } catch (e){ console.error(e); }
    watch();
    if (W.requestAnimationFrame) W.requestAnimationFrame(reveal); else setTimeout(reveal, 16);
    if (!W.katex) console.warn("Calculus Practice v5.2: โหลด KaTeX ไม่สำเร็จ");
    else console.info("Calculus Practice v5.2: ใช้ KaTeX แล้ว");
  }
  W.addEventListener("DOMContentLoaded", boot);

  /* ---------- 4) ปุ่มบ้าน + จัดหัวเรื่อง ---------- */
  var hdr, t, a, queued = false;
  function build(){
    var el = d.createElement("a");
    el.className = "cp-home"; el.href = HOME;
    el.setAttribute("aria-label", "กลับหน้าหลัก"); el.title = "กลับหน้าหลัก";
    el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.2 12 3l9 7.2V20a1 1 0 0 1-1 1h-5v-6.5H9V21H4a1 1 0 0 1-1-1z"/></svg>';
    return el;
  }
  function cleanOld(){   /* ลบปุ่มบ้านรุ่นเก่า (rh-) ถ้ายังค้างในไฟล์ */
    var w = d.querySelectorAll(".rh-titlewrap");
    for (var i = 0; i < w.length; i++){
      var p = w[i].parentNode;
      while (w[i].firstChild) p.insertBefore(w[i].firstChild, w[i]);
      p.removeChild(w[i]);
    }
    var o = d.querySelectorAll("a.rh-home");
    for (var j = 0; j < o.length; j++) o[j].parentNode.removeChild(o[j]);
  }
  function findTitle(){
    return hdr.querySelector("h1") || hdr.querySelector("#htitle,.htitle,.app-title,.apptitle,.bd,.brand");
  }
  function firstTool(){
    var bs = hdr.querySelectorAll("button");
    for (var i = 0; i < bs.length; i++){
      if (t && t.contains(bs[i])) continue;
      if (bs[i].getBoundingClientRect().height > 0) return bs[i];
    }
    return null;
  }

  /* int_arc: ซ่อนสูตรในหัวเรื่อง เหลือแค่ข้อความ */
  function isArc(){ return t && t.id === "htitle"; }
  function setTight(on){
    for (var c = t.firstChild; c; c = c.nextSibling){
      if (c === a) continue;
      if (c.nodeType === 3){
        if (!/\S/.test(c.nodeValue)) continue;
        var s = d.createElement("span"); s.className = "cp-x";
        t.insertBefore(s, c); s.appendChild(c); c = s;
      }
      if (c.nodeType === 1 && !c.classList.contains("tt")) c.classList.toggle("cp-hide", on);
    }
    return true;
  }
  function overflowing(){ return t.clientWidth > 0 && t.scrollWidth > t.clientWidth + 1; }
  function toolsBelow(b){ return !!b && b.getBoundingClientRect().top >= t.getBoundingClientRect().bottom - 4; }
  function fits(b){ return !overflowing() && !toolsBelow(b); }

  /* จอกว้าง: หาขนาดตัวอักษรใหญ่สุดที่หัวเรื่องอยู่บรรทัดเดียว และปุ่มยังอยู่แถวเดียวกัน */
  function fitFont(b, base){
    var hi = base, lo = Math.max(12, base * MIN_SCALE);
    t.style.fontSize = hi + "px"; if (fits(b)) return true;
    t.style.fontSize = lo + "px"; if (!fits(b)) return false;
    for (var k = 0; k < 8; k++){
      var m = (lo + hi) / 2;
      t.style.fontSize = m + "px";
      if (fits(b)) lo = m; else hi = m;
    }
    t.style.fontSize = (Math.floor(lo * 10) / 10) + "px";
    return true;
  }

  function layout(){
    queued = false;
    if (!t || !a || !a.parentNode) return;
    root.classList.remove("cp-stack");
    a.style.top = "";
    t.style.fontSize = "";
    if (isArc()) setTight(false);
    var base = parseFloat(getComputedStyle(t).fontSize) || 16;

    /* ลองแบบจอกว้างก่อน */
    root.classList.add("cp-fit");
    var b = firstTool(), wide;
    if (!b && W.innerWidth <= 820) wide = false;
    else wide = fitFont(b, base) || (isArc() && setTight(true) && fitFont(b, base));
    if (wide) return;

    /* จอแคบ: 2 แถว ขนาดตัวอักษรเดิม */
    root.classList.remove("cp-fit");
    t.style.fontSize = "";
    if (isArc()) setTight(false);
    root.classList.add("cp-stack");
    if (isArc() && overflowing()) setTight(true);
    var op = a.offsetParent || hdr, r0 = op.getBoundingClientRect(), r1 = t.getBoundingClientRect();
    a.style.top = (r1.top - r0.top - op.clientTop + (r1.height - a.offsetHeight) / 2) + "px";
  }
  function schedule(){
    if (queued) return; queued = true;
    if (W.requestAnimationFrame) W.requestAnimationFrame(layout); else setTimeout(layout, 16);
  }
  W.__cpLayout = schedule;
  function markShrink(){   /* ให้หัวเรื่องและกล่องที่ครอบหดได้ */
    for (var p = t; p && p !== hdr; p = p.parentNode) if (p.classList) p.classList.add("cp-shrink");
  }
  function ensure(){
    var nt = findTitle(); if (!nt) return;
    t = nt;
    if (a.parentNode !== t) t.insertBefore(a, t.firstChild);
    if (!t.classList.contains("cp-title")) t.classList.add("cp-title");
    markShrink();
    var c = getComputedStyle(t).color;   /* หัวเรื่องตัวอักษรไล่สี ให้ไอคอนเป็นสีขาว */
    a.style.color = (c === "transparent" || /,\s*0\)$/.test(c)) ? "#fff" : "";
    schedule();
  }
  function initHome(){
    cleanOld();
    hdr = d.querySelector("header"); if (!hdr) return;
    hdr.classList.add("cp-hdr");
    var hb = hdr.querySelector(".hrow>.hbtns");   /* dif_uv_udv, dif_un, int_un */
    if (hb) hb.parentNode.classList.add("cp-row");
    a = build();
    ensure();
    if (W.MutationObserver) new MutationObserver(ensure).observe(hdr, { childList: true, subtree: true });
    W.addEventListener("resize", schedule);
    W.addEventListener("orientationchange", schedule);
    if (W.ResizeObserver) new ResizeObserver(schedule).observe(hdr);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(schedule);
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", initHome); else initHome();
})();