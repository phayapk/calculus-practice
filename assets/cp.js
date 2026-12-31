/* =====================================================================
   Calculus Practice v5.5 — ไฟล์กลางของทุกหน้าแบบฝึกหัด
   1) แสดงสูตรด้วย KaTeX แทน MathJax (รับคำสั่งแบบ MathJax ได้เหมือนเดิม)
   2) ปุ่มบ้านหน้าหัวเรื่อง (จอแคบ: ปุ่มชิดซ้าย หัวเรื่องอยู่กลาง)
   3) จอกว้าง: ย่อหัวเรื่องอัตโนมัติให้อยู่บรรทัดเดียว
   4) จัดสูตรไม่ให้ล้นการ์ด: ขั้นจัดรูปตัดบรรทัดที่ "=" → เปลี่ยนเป็น 1 คอลัมน์ → ย่อตัวอักษร
   5) dif_xn_upv: เอากรอบแสดงวิธีทำออก / จัดรูปอยู่เหนือหาอนุพันธ์ / โหมด 1 คอลัมน์แบ่งซ้าย-ขวา
   6) ตอนพิมพ์: วัดสูตรเทียบความกว้างกระดาษ A4 ก่อนตัดสินใจ
   7) ไอคอนแท็บ
   ต้องโหลด katex.min.js ก่อนไฟล์นี้ และต้องอยู่ก่อน window.MathJax = {...} ของหน้า
   ===================================================================== */
(function () {
  "use strict";
  var d = document, root = d.documentElement, W = window;
  var HOME = "../index.html";
  var MAX_HIDE = 1500;     /* ซ่อนหน้านานสุด 1.5 วินาที (ปกติไม่ถึง 0.1 วินาที) */
  var MIN_SCALE = 0.5;     /* หัวเรื่องจอกว้าง: ย่อได้ต่ำสุด 50% */
  var MIN_FIT = 0.35;      /* สูตรในการ์ด: ย่อได้ต่ำสุด 35% */
  var PRINT_W = "186mm";   /* ความกว้างพื้นที่พิมพ์ของกระดาษ A4 */

  /* ---------- 0) CSS ---------- */
  var CSS = [
    "html.cp-wait body{visibility:hidden!important}",
    ":where(mjx-container.cp-k){display:inline;line-height:normal}",
    ":where(mjx-container.cp-k[display=\"true\"]){display:block;text-align:var(--cp-dalign,center);margin:.5em 0}",
    "mjx-container.cp-k[display=\"true\"]{max-width:100%}",
    "mjx-container.cp-k .katex{font-size:calc(1.1em * var(--cp-scale,1) * var(--cp-fit,1));text-indent:0;color:inherit}",
    "mjx-container.cp-k .katex-display{margin:0!important;text-align:inherit!important}",
    "mjx-container.cp-k .katex-display>.katex{text-align:inherit!important}",
    "mjx-container.cp-k .katex svg{height:inherit!important;width:100%!important;max-width:none!important;max-height:none!important;fill:currentColor!important}",

    /* ข้อที่สูตรล้น: เปลี่ยนจาก 2 คอลัมน์เป็น 1 คอลัมน์ */
    ".cp-1col{display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-auto-flow:row!important}",
    ".cp-1col>*{grid-column:auto!important;grid-row:auto!important;width:auto!important;min-width:0!important;max-width:100%!important}",
    ".cp-1col>.sx-col{display:contents!important}",
    ".cp-1col .sx-ref-main,.cp-1col .sx-ref-cont{order:9}",
    "@supports selector(:has(a)){.cp-1col>.sx-col>:has(.sx-ref-main),.cp-1col>.sx-col>:has(.sx-ref-cont){order:9}}",

    /* dif_xn_upv: เอากรอบ "แสดงวิธีทำ" ออก + จัดวางซ้าย-ขวา */
    ".sol.cp-flat{border:0!important;background:none!important;padding:0!important;box-shadow:none!important}",
    ".sol.cp-flat>.sol-title{display:none!important}",
    ".cp-sgrid{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;align-items:start}",
    ".problems:not(.cols-2) .cp-sgrid:not(.cp-sone){grid-template-columns:minmax(0,1.35fr) minmax(0,1fr)}",
    ".cp-sl,.cp-sr{min-width:0;display:flex;flex-direction:column;gap:10px}",
    ".cp-sl>*,.cp-sr>*{margin-top:0!important;margin-bottom:0!important}",
    ".prep-flow.cp-merged{display:block!important;text-align:center!important;white-space:normal!important}",
    ".prep-flow.cp-merged>mjx-container{margin:.15em 0!important}",

    /* ตอนพิมพ์: ให้หน้าจอกว้างเท่ากระดาษชั่วคราว เพื่อวัดสูตรให้ตรงกับที่พิมพ์จริง */
    "@media screen{html.cp-printing .paper{width:" + PRINT_W + "!important;max-width:" + PRINT_W + "!important;min-width:0!important;flex:0 0 auto!important}" +
      "html.cp-printing body.print-has-sol .problems.c2>.problem{width:100%!important;flex:none!important}}",

    /* ปุ่มบ้าน */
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

    /* จอกว้าง: หัวเรื่องบรรทัดเดียว */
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

    /* int_arc (#hdr / #htitle) */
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
    c._cpTex = String(tex); c._cpCur = c._cpTex; c._cpDisp = !!disp;
    c.innerHTML = texHTML(tex, disp);
    scheduleFit();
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

  /* ---- ปรับโครงสร้างก่อนวาดสูตร (dif_xn_upv) ---- */
  function qsa(e, sel){
    var out = [];
    if (e.nodeType === 1 && e.closest){ var up = e.closest(sel); if (up) out.push(up); }
    if (e.querySelectorAll) out.push.apply(out, [].slice.call(e.querySelectorAll(sel)));
    return out;
  }
  function stripD(s){
    s = String(s).trim();
    var m = /^\\\(([\s\S]*)\\\)$/.exec(s) || /^\\\[([\s\S]*)\\\]$/.exec(s) || /^\$\$([\s\S]*)\$\$/.exec(s);
    return m ? m[1].trim() : null;
  }
  function mergeFlow(f){   /* กรอบจัดรูป: รวมสูตรย่อย y = … , = … เป็นสูตรเดียว */
    var its = f.querySelectorAll(".prep-item"); if (its.length < 2) return;
    var parts = [];
    for (var i = 0; i < its.length; i++){
      var mc = its[i].querySelector("mjx-container.cp-k");
      var tx = mc ? mc._cpTex : stripD(its[i].textContent);
      if (tx == null) return;
      if (/\S/.test(tx)) parts.push(tx.trim());
    }
    if (parts.length < 2) return;
    var c = mk(parts.join(" "), true);
    while (f.firstChild) f.removeChild(f.firstChild);
    f.appendChild(c); f.classList.add("cp-merged");
  }
  function mkDiv(cls){ var e = d.createElement("div"); e.className = cls; return e; }
  /* วิธีทำ: ซ้าย = จัดรูป → หาอนุพันธ์ → คำตอบ / ขวา = สูตรอ้างอิง */
  function wrapDeriv(s){
    var kids = [].slice.call(s.children), m = null, i;
    for (i = 0; i < kids.length; i++){
      if (kids[i].classList.contains("cp-sgrid")) return;
      if (!m && kids[i].classList.contains("sol-math")) m = kids[i];
    }
    if (!m) return;
    s.classList.add("cp-flat");
    var grid = mkDiv("cp-sgrid"), L = mkDiv("cp-sl"), R = mkDiv("cp-sr");
    var w = mkDiv("sol-prep cp-dstep"), tt = mkDiv("sol-ptitle");
    tt.textContent = /ปริพันธ์/.test(d.title) ? "✏️ หาปริพันธ์" : "✏️ หาอนุพันธ์";
    w.appendChild(tt);
    var after = [];
    for (i = 0; i < kids.length; i++){
      var k = kids[i];
      if (k.classList.contains("sol-title")) continue;
      if (k.classList.contains("sol-math")) w.appendChild(k);
      else if (k.classList.contains("sol-fbox")) R.appendChild(k);
      else after.push(k);
    }
    var preps = w.querySelectorAll(".sol-prep");   /* ย้ายการ์ดจัดรูปออกมาไว้ด้านบน */
    for (i = 0; i < preps.length; i++) L.appendChild(preps[i]);
    L.appendChild(w);
    for (i = 0; i < after.length; i++) L.appendChild(after[i]);
    grid.appendChild(L);
    if (R.firstChild) grid.appendChild(R); else grid.classList.add("cp-sone");
    s.appendChild(grid);
  }
  function fixups(e){
    try {
      qsa(e, ".prep-flow").forEach(mergeFlow);
      qsa(e, ".sol").forEach(wrapDeriv);
    } catch (err){ console.error(err); }
  }

  function typeset(els){
    if (!W.katex) return;
    var L = toList(els), texts = [];
    for (var i = 0; i < L.length; i++){
      var e = L[i];
      if (e && e.nodeType === 9) e = e.body;
      if (!e) continue;
      if (e.nodeType === 1 || e.nodeType === 11) fixups(e);
      if (e.nodeType === 3){ if (hasOpen(e.nodeValue) && !blocked(e)) texts.push(e); }
      else if (e.nodeType === 11) collect(e, texts);
      else if (e.nodeType === 1 && !blocked(e)) collect(e, texts);
    }
    for (var j = 0; j < texts.length; j++) if (texts[j].parentNode) processText(texts[j]);
  }
  function printing(){ return root.classList.contains("cp-printing"); }
  function fitNowIfPrinting(){ if (printing()){ fitForce = true; try { fitAll(); } catch (e){ console.error(e); } } }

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
    _cpKaTeX: "5.5",
    startup: startup,
    typeset: function(els){ typeset(els); fitNowIfPrinting(); },
    typesetPromise: function(els){ try { typeset(els); fitNowIfPrinting(); return Promise.resolve(); } catch (e){ return Promise.reject(e); } },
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

  function isMJScript(n){ return !!(n && n.nodeName === "SCRIPT" && /mathjax/i.test(n.src || n.getAttribute("src") || "")); }
  ["appendChild", "insertBefore"].forEach(function(fn){
    var orig = Node.prototype[fn];
    Node.prototype[fn] = function(n){ return isMJScript(n) ? n : orig.apply(this, arguments); };
  });

  /* ---------- 3) จัดสูตรไม่ให้ล้นการ์ด ---------- */
  var fitQueued = false, fitForce = false, forceNow = false, marked = [], boxCache = null;
  var seen = (typeof WeakSet === "function") ? new WeakSet() : null, ro = null, roHits = 0, roT = 0;
  function raf(f){ return W.requestAnimationFrame ? W.requestAnimationFrame(f) : setTimeout(f, 16); }
  function scheduleFit(force){
    if (force) fitForce = true;
    if (fitQueued) return; fitQueued = true;
    raf(function(){ fitQueued = false; try { fitAll(); } catch (e){ console.error(e); } });
  }
  if (W.ResizeObserver){
    ro = new ResizeObserver(function(es){
      var ch = false;
      for (var i = 0; i < es.length; i++){
        var w = Math.round(es[i].contentRect.width);
        if (es[i].target._cpW !== w){ es[i].target._cpW = w; ch = true; }
      }
      if (!ch) return;
      var now = Date.now();
      if (now - roT > 1000){ roT = now; roHits = 0; }
      if (++roHits <= 10) scheduleFit();
    });
  }
  function pf(v){ return parseFloat(v) || 0; }
  var FIT_CONTENT = /^(inline|inline-block|inline-flex|inline-grid|inline-table|table|table-cell|contents)$/;
  function box(p, fresh){
    if (!fresh && boxCache && boxCache.has(p)) return boxCache.get(p);
    var v = null, cs = getComputedStyle(p);
    var ok = !FIT_CONTENT.test(cs.display) && cs.cssFloat === "none" && cs.position !== "absolute" && cs.position !== "fixed";
    var pp = p.parentElement;
    if (ok && pp){
      var pcs = getComputedStyle(pp);
      if (/flex/.test(pcs.display)){
        if (/row/.test(pcs.flexDirection)) ok = false;
        else {
          var as = cs.alignSelf === "auto" ? pcs.alignItems : cs.alignSelf;
          if (!/^(normal|stretch)$/.test(as)) ok = false;
        }
      }
    }
    if (ok){
      var r = p.getBoundingClientRect();
      if (r.width > 0) v = [r.left + pf(cs.borderLeftWidth) + pf(cs.paddingLeft), r.right - pf(cs.borderRightWidth) - pf(cs.paddingRight)];
    }
    if (!fresh && boxCache) boxCache.set(p, v);
    return v;
  }
  function availW(c, fresh){
    var L = -1e9, R = 1e9;
    for (var p = c.parentNode; p && p.nodeType === 1 && p !== root; p = p.parentNode){
      var b = box(p, fresh); if (!b) continue;
      if (b[0] > L) L = b[0];
      if (b[1] < R) R = b[1];
    }
    return R - L;
  }
  function natW(c){
    var k = c.querySelector(".katex-html"); if (!k) return 0;
    var L = 1e9, R = -1e9;
    for (var x = k.firstElementChild; x; x = x.nextElementSibling){
      var r = x.getBoundingClientRect();
      if (r.width > 0){ if (r.left < L) L = r.left; if (r.right > R) R = r.right; }
    }
    return R > L ? R - L : 0;
  }
  function setTeX(c, tex){ if (c._cpCur === tex) return; c._cpCur = tex; c.innerHTML = texHTML(tex, c._cpDisp); }

  function inPrep(c){
    if (c.closest(".prep-flow")) return true;
    for (var p = c.parentElement, k = 0; p && k < 6; p = p.parentElement, k++){
      if (p === d.body || p.classList.contains("sol") || p.classList.contains("problem")) break;
      for (var x = p.firstElementChild; x; x = x.nextElementSibling){
        if (x.contains(c)) break;
        if (/จัดรูป/.test(x.textContent) && !x.querySelector("mjx-container")) return true;
      }
    }
    return false;
  }
  function scanTop(s){
    var rows = [], row = [], cur = "", depth = 0, env = 0, lr = 0, i = 0, n = s.length;
    while (i < n){
      var ch = s.charAt(i);
      if (ch === "\\"){
        var m = /^\\([A-Za-z]+|[\s\S])/.exec(s.slice(i, i + 40)), tok = m ? m[0] : "\\", name = m ? m[1] : "";
        if (name === "begin") env++; else if (name === "end") env--;
        else if (name === "left") lr++; else if (name === "right") lr--;
        if (name === "\\" && !depth && !env && !lr){
          row.push(cur); rows.push(row); row = []; cur = ""; i += 2;
          var mm = /^\s*\[[^\]]*\]/.exec(s.slice(i)); if (mm) i += mm[0].length;
          continue;
        }
        cur += tok; i += tok.length; continue;
      }
      if (ch === "{") depth++; else if (ch === "}") depth--;
      if (!depth && !env && !lr){
        if (ch === "="){ row.push(cur); cur = ""; i++; continue; }
        if (ch === "&"){ i++; continue; }
      }
      cur += ch; i++;
    }
    row.push(cur); rows.push(row);
    return rows;
  }
  function chainOf(tex, prep){
    var t = String(tex).replace(/\\require\s*\{[^}]*\}/g, "").trim(), body = t, m;
    if ((m = /^\\begin\{(aligned|align\*?|split|gathered|gather\*?|multline\*?)\}(?:\[[a-z]\])?([\s\S]*)\\end\{\1\}$/.exec(t))){
      if (!prep && /^(aligned|align\*?|split)$/.test(m[1])) return null;
      body = m[2];
    }
    else if ((m = /^\\begin\{array\}\{[^}]*\}([\s\S]*)\\end\{array\}$/.exec(t))) body = m[1];
    else if (/^\\begin\{/.test(t)) return null;
    else if ((m = /^\\displaylines\s*\{([\s\S]*)\}$/.exec(t))) body = m[1];
    var rows = scanTop(body), lhs = null, parts = [];
    for (var i = 0; i < rows.length; i++){
      var r = rows[i];
      if (r.length === 1 && !/\S/.test(r[0])) continue;
      if (lhs === null){ if (r.length < 2) return null; lhs = r[0]; parts = parts.concat(r.slice(1)); }
      else { if (r.length < 2 || /\S/.test(r[0])) return null; parts = parts.concat(r.slice(1)); }
    }
    if (lhs === null || parts.length < 2) return null;
    for (var j = 0; j < parts.length; j++) if (!/\S/.test(parts[j])) return null;
    return { lhs: lhs, parts: parts };
  }
  function buildTeX(lhs, rows){
    if (rows.length === 1) return lhs + "=" + rows[0].join("=");
    var s = "\\begin{aligned}" + lhs + "&=" + rows[0].join("=");
    for (var i = 1; i < rows.length; i++) s += "\\\\&=" + rows[i].join("=");
    return s + "\\end{aligned}";
  }
  function fitBreak(c, av){
    var ch = c._cpChain;
    if (ch === undefined){
      var prep = inPrep(c);
      ch = c._cpChain = (c._cpDisp || prep) ? chainOf(c._cpTex, prep) : null;
    }
    if (!ch){ setTeX(c, c._cpTex); return natW(c); }
    var rows = [ch.parts.slice()];
    setTeX(c, buildTeX(ch.lhs, rows));
    var w = natW(c); if (w <= av) return w;
    rows = [[ch.parts[0]]];
    for (var j = 1; j < ch.parts.length; j++){
      var last = rows[rows.length - 1];
      last.push(ch.parts[j]);
      setTeX(c, buildTeX(ch.lhs, rows));
      if (natW(c) > av){ last.pop(); rows.push([ch.parts[j]]); }
    }
    setTeX(c, buildTeX(ch.lhs, rows));
    return natW(c);
  }
  function isSide(P, ch){
    var pw = P.getBoundingClientRect().width, rc = ch.getBoundingClientRect();
    if (!pw || rc.width < pw * 0.25) return false;
    for (var s = P.firstElementChild; s; s = s.nextElementSibling){
      if (s === ch) continue;
      var rs = s.getBoundingClientRect();
      if (rs.width >= pw * 0.25 && rs.top < rc.bottom - 1 && rc.top < rs.bottom - 1 && Math.abs(rs.left - rc.left) > 20) return true;
    }
    return false;
  }
  function findSplit(c){
    for (var ch = c, P = c.parentNode; P && P.nodeType === 1 && P !== d.body; ch = P, P = P.parentNode){
      if (P.classList.contains("cp-1col") || !isSide(P, ch)) continue;
      var kids = P.children, btn = 0;
      for (var i = 0; i < kids.length; i++) if (kids[i].querySelector("button")) btn++;
      return (kids.length > 4 || btn >= 2) ? null : P;
    }
    return null;
  }
  function set1(P){
    var cs = getComputedStyle(P), g = cs.columnGap;
    P.classList.add("cp-1col");
    if (pf(g) > 0 && !(pf(cs.rowGap) > 0)) P.style.setProperty("row-gap", g, "important");
    marked.push(P);
  }
  function measure(c){
    var fs = getComputedStyle(c).fontSize, av = availW(c), key = Math.round(av) + "|" + fs;
    if (forceNow || c._cpKey !== key){
      c.style.removeProperty("--cp-fit");
      setTeX(c, c._cpTex);
      av = availW(c, true);
      c._cpNeed = fitBreak(c, av);
      c._cpAv = av;
      c._cpKey = (c._cpChain ? Math.round(availW(c, true)) : Math.round(av)) + "|" + fs;
    }
    return c._cpNeed > c._cpAv + 1;
  }
  function fitAll(){
    if (!W.katex || !d.body) return;
    forceNow = fitForce; fitForce = false;
    for (var i = 0; i < marked.length; i++){ marked[i].classList.remove("cp-1col"); marked[i].style.removeProperty("row-gap"); }
    marked = [];
    boxCache = new Map();

    var all = d.querySelectorAll("mjx-container.cp-k"), items = [], over = [];
    for (i = 0; i < all.length; i++){
      var c = all[i];
      if (c._cpTex == null || c.closest("header")) continue;
      if (ro && seen && !seen.has(c)){ seen.add(c); ro.observe(c); if (c.parentElement) ro.observe(c.parentElement); }
      if (!c.getClientRects().length) continue;
      items.push(c);
    }
    /* ขั้นที่ 1: บรรทัดเดียว หรือตัดที่ "=" */
    items.forEach(function(c){ if (measure(c)) over.push(c); });

    /* ขั้นที่ 2: ข้อที่ยังล้น เปลี่ยนเป็น 1 คอลัมน์ */
    for (var round = 0; round < 3 && over.length; round++){
      var changed = [];
      over.forEach(function(c){
        var P = findSplit(c);
        if (!P || P.classList.contains("cp-1col")) return;
        set1(P); changed.push(P);
      });
      if (!changed.length) break;
      boxCache = new Map(); over = [];
      items.forEach(function(c){
        var inside = changed.some(function(P){ return P.contains(c); });
        if (inside ? measure(c) : c._cpNeed > c._cpAv + 1) over.push(c);
      });
    }

    /* ขั้นที่ 3: ยังล้นอยู่ ย่อตัวอักษร */
    items.forEach(function(c){
      var av = c._cpAv, need = c._cpNeed;
      if (need > av + 1 && need > 0){
        var r = Math.max(MIN_FIT, Math.floor(av / need * 100) / 100);
        c.style.setProperty("--cp-fit", r);
        for (var k = 0; k < 4 && r > MIN_FIT && natW(c) > av + 1; k++){
          r = Math.max(MIN_FIT, Math.floor(r * 96) / 100);
          c.style.setProperty("--cp-fit", r);
        }
      } else c.style.removeProperty("--cp-fit");
    });
    forceNow = false;
  }

  /* ตอนพิมพ์: วัดใหม่ที่ความกว้างกระดาษ */
  function startPrint(){
    root.classList.add("cp-printing");
    fitForce = true; try { fitAll(); } catch (e){ console.error(e); }
  }
  function endPrint(){
    if (!printing()) return;
    root.classList.remove("cp-printing");
    scheduleFit(true);
  }
  W.addEventListener("resize", function(){ if (!printing()) scheduleFit(); });
  W.addEventListener("beforeprint", startPrint);
  W.addEventListener("afterprint", endPrint);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function(){ scheduleFit(true); });

  /* ---------- 4) เริ่มทำงาน ---------- */
  var revealed = false;
  function reveal(){
    if (revealed) return; revealed = true;
    root.classList.remove("cp-wait");
    if (W.__cpLayout) W.__cpLayout();
  }
  setTimeout(reveal, MAX_HIDE);
  W.addEventListener("pageshow", function(e){ if (e.persisted) reveal(); });

  function watch(){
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
      if (L.length){ typeset(L); fitNowIfPrinting(); }
    }).observe(d.body, { childList: true, subtree: true, characterData: true });

    /* ไฟล์ที่มีโหมดพิมพ์ของตัวเอง (body.printing-mode) */
    new MutationObserver(function(){
      if (d.body.classList.contains("printing-mode")) startPrint(); else endPrint();
    }).observe(d.body, { attributes: true, attributeFilter: ["class"] });
  }
  function boot(){
    if (started) return; started = true;
    var su = cfg.startup || {};
    try { if (typeof su.ready === "function") su.ready.call(startup); else startup.defaultReady(); }
    catch (e){ console.error(e); }
    if (!drCalled) fin();
    try { typeset(); } catch (e){ console.error(e); }
    try { fitAll(); } catch (e){ console.error(e); }
    watch();
    raf(reveal);
    if (!W.katex) console.warn("Calculus Practice v5.5: โหลด KaTeX ไม่สำเร็จ");
    else console.info("Calculus Practice v5.5: ใช้ KaTeX แล้ว");
  }
  W.addEventListener("DOMContentLoaded", boot);

  /* ---------- 5) ปุ่มบ้าน + จัดหัวเรื่อง ---------- */
  var hdr, t, a, queued = false;
  function build(){
    var el = d.createElement("a");
    el.className = "cp-home"; el.href = HOME;
    el.setAttribute("aria-label", "กลับหน้าหลัก"); el.title = "กลับหน้าหลัก";
    el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.2 12 3l9 7.2V20a1 1 0 0 1-1 1h-5v-6.5H9V21H4a1 1 0 0 1-1-1z"/></svg>';
    return el;
  }
  function cleanOld(){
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
    root.classList.add("cp-fit");
    var b = firstTool(), wide;
    if (!b && W.innerWidth <= 820) wide = false;
    else wide = fitFont(b, base) || (isArc() && setTight(true) && fitFont(b, base));
    if (wide) return;
    root.classList.remove("cp-fit");
    t.style.fontSize = "";
    if (isArc()) setTight(false);
    root.classList.add("cp-stack");
    if (isArc() && overflowing()) setTight(true);
    var op = a.offsetParent || hdr, r0 = op.getBoundingClientRect(), r1 = t.getBoundingClientRect();
    a.style.top = (r1.top - r0.top - op.clientTop + (r1.height - a.offsetHeight) / 2) + "px";
  }
  function schedule(){ if (queued) return; queued = true; raf(layout); }
  W.__cpLayout = schedule;
  function markShrink(){ for (var p = t; p && p !== hdr; p = p.parentNode) if (p.classList) p.classList.add("cp-shrink"); }
  function ensure(){
    var nt = findTitle(); if (!nt) return;
    t = nt;
    if (a.parentNode !== t) t.insertBefore(a, t.firstChild);
    if (!t.classList.contains("cp-title")) t.classList.add("cp-title");
    markShrink();
    var c = getComputedStyle(t).color;
    a.style.color = (c === "transparent" || /,\s*0\)$/.test(c)) ? "#fff" : "";
    schedule();
  }
  function initHome(){
    cleanOld();
    hdr = d.querySelector("header"); if (!hdr) return;
    hdr.classList.add("cp-hdr");
    var hb = hdr.querySelector(".hrow>.hbtns");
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