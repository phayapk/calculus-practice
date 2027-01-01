/*! dif_uv_udv — การหาอนุพันธ์ผลคูณและผลหาร (ตรรกะคณิตศาสตร์ย้ายจากไฟล์เดิมทั้งหมด) */
(function () {
'use strict';
let RANDFN = Math.random, ARC_STYLE = 'inv';
const rnd = () => RANDFN();
const RND = (a, b) => Math.floor(rnd() * (b - a + 1)) + a;
const pick = a => a[Math.floor(rnd() * a.length)];
function srand(seed) { let s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

const PICK_SIGN = [1, -1], PICK_A1 = [1, 1, 2, 3, 4, 5], PICK_A2 = [1, 1, 2, 3, 4], PICK_EXP_BASE = [2, 3, 5], PICK_SIN_COS = ['sin', 'cos'], PICK_SINH_COSH = ['sinh', 'cosh'];
const FORMKEYS = ['prod', 'quot'];
const SX_DDX = '\\dfrac{\\mathrm{d}}{\\mathrm{d}x}';
const DYDX = '\\dfrac{\\text{d}y}{\\text{d}x}';
const DUDX = '\\dfrac{\\mathrm{d}u}{\\mathrm{d}x}';

const RE_SIMPLE_ARG = /^[a-zA-Z]$/, RE_HEAD_SIGN = /^[+-]/, RE_WS_CHAR = /\s/, RE_DIGITS_ONLY = /^\d+$/;
const RE_AX_LN = /^(\d+\^\{[^}]+\})(\\ln \d+)$/, RE_LEAD_NUM = /^(\d+)(.*)$/, RE_NORM_SP = /\\,|\s+/g;
const RE_NUM_XK = /^(\d*)x(?:\^\{(\d+)\})?(.*)$/, RE_ALPHA_CHAR = /[a-zA-Z]/;
const RE_POLY_MONO = /^\d*x(?:\^\{\d+\})?$/;
const RE_EXP_MONO_1 = /^\d*(?:x(?:\^\{\d+\})?)?e\^\{.+\}$/;
const RE_EXP_MONO_2 = /^\d+\^\{x\}(?:\\ln \d+)?$/;
const RE_FUNC_HEAD = /^(?:\\(?:ln|sin|cos|tan|sec|csc|cot|sinh|cosh|tanh|coth)(?:\^\{[^}]+\})?|\\operatorname\{(?:arcsec|sech|csch)\}(?:\^\{[^}]+\})?)/;
const RE_BASE_FN = /^\\(ln|sin|cos|tan|sec|csc|cot|sinh|cosh|tanh|coth)(?:\^\{\d+\})?(?:\s+x|\\left\(([^)]+)\\right\))$/;
const RE_X_EXP = /^x(?:\^\{(\d+)\})?(.*)$/, RE_LEAD_DIGIT = /^\d/, RE_LN_HEAD = /^\\ln(?![a-z])/;

const RE_DV_P1 = /^(\d*)x\^\{(\d+)\} ([+-]) (\d+)$/;
const RE_DV_P2 = /^(\d*)x ([+-]) (\d+)$/;
const RE_DV_P3 = /^x\^\{2\} ([+-]) (\d+)x ([+-]) (\d+)$/;
const RE_DV_P4 = /^\\sqrt\{x\} \+ (\d+)$/;
const RE_DV_P5 = /^(\d*)x$/;
const RE_DV_P6 = /^(\d*)x\^\{(\d+)\}$/;
const RE_DV_E1 = /^e\^\{(\d*)x\} ([+-]) (\d+)$/;
const RE_DV_E2 = /^(\d+) - e\^\{-x\}$/;
const RE_DV_E3 = /^(\d+)\^\{x\} \+ (\d+)$/;
const RE_DV_E4 = /^e\^\{x\^\{2\}\} \+ (\d+)$/;
const RE_DV_E5 = /^e\^\{(\d*)x\}$/;
const RE_DV_L2 = /^\\ln\\left\((\d+)x \+ (\d+)\\right\)$/;
const RE_DV_L3 = /^(?:(\d+) \+ (\d*)\\ln x|(\d*)\\ln x \+ (\d+))$/;
const RE_DV_L4 = /^\\ln\\left\(x\^\{2\} \+ (\d+)\\right\)$/;
const RE_DV_L5 = /^\\ln\^\{(\d+)\} x$/;
const RE_DV_T1 = /^(?:\\(sin|cos|tan|cot|sec|sinh|cosh|tanh|coth)|\\operatorname\{(sech)\}) x$/;
const RE_DV_T2 = /^\\(sin|cos|tan|sinh|cosh)\\left\((\d+)x\\right\)$/;
const RE_DV_T3 = /^(?:(\d+) \+ (\d*)\\(sin|cos|sinh|cosh) x|(\d*)\\(sin|cos|sinh|cosh) x \+ (\d+))$/;
const RE_DV_TP1 = /^\\(sin|cos|sinh|cosh)\^\{(\d+)\} x$/;
const RE_DV_TP2 = /^\\(sin|cos|sinh|cosh)\^\{(\d+)\}\\left\((\d+)x\\right\)$/;
const RE_DV_A1 = /^(?:\\arcsin|\\sin\^\{-1\}) x$/;
const RE_DV_A2 = /^(?:\\arccos|\\cos\^\{-1\}) x$/;
const RE_DV_A3 = /^(?:\\arctan|\\tan\^\{-1\}) x$/;
const RE_DV_A4 = /^(?:\\operatorname\{arcsec\}|\\sec\^\{-1\}) x$/;
const RE_DV_A5 = /^(?:\\arctan|\\tan\^\{-1\})\\left\((\d+)x\\right\)$/;
const RE_DV_A6 = /^(?:\\arcsin|\\sin\^\{-1\})\\left\(\\dfrac\{x\}\{(\d+)\}\\right\)$/;
const SX_DR_SIMPLE = { sin: '\\cos x', cos: '-\\sin x', tan: '\\sec^{2} x', cot: '-\\csc^{2} x', sec: '\\sec x\\,\\tan x', sinh: '\\cosh x', cosh: '\\sinh x', tanh: '\\operatorname{sech}^{2} x', coth: '-\\operatorname{csch}^{2} x', sech: '-\\operatorname{sech} x\\,\\tanh x' };

const RE_DEN_MONO = /^(\d*)x(?:\^\{(\d+)\})?$/;
const RE_DEN_EXP = /^e\^\{(\d*)x\}$/;
const RE_DEN_AX = /^(\d+)\^\{x\}$/;
const RE_DEN_FN = /^(\\operatorname\{(?:sech|csch)\}|\\(?:ln|sin|cos|tan|sec|csc|cot|sinh|cosh|tanh|coth))(?:\^\{(\d+)\})?(\\left\([^)]+\\right\)|\s+[a-zA-Z0-9]+)$/;
const RE_FN_TOKEN = /^(\\operatorname\{(?:sech|csch)\}|\\(?:ln|sin|cos|tan|sec|csc|cot|sinh|cosh|tanh|coth))(?:\^\{(\d+)\})?(\\left\([^)]+\\right\)|\s+[a-zA-Z0-9]+)$/;
const FN_SORT_ORDER = { '\\ln': 1, '\\sin': 2, '\\cos': 3, '\\tan': 4, '\\cot': 5, '\\sec': 6, '\\csc': 7, '\\sinh': 8, '\\cosh': 9, '\\tanh': 10, '\\coth': 11, '\\operatorname{sech}': 12, '\\operatorname{csch}': 13 };
const RE_POW_FN = /\\(ln|sin|cos|sinh|cosh)\^\{\d+\}/;
const RE_LEFT_P = /\\left\(/;
const RE_POW_FN_CHECK = /\\(?:sin|cos|tan|cot|sec|csc|sinh|cosh|tanh|coth)\^\{\d+\}|\\operatorname\{(?:sech|csch)\}\^\{\d+\}/;
const RE_CMUL_DIFF = /(?:\d+|\\dfrac\{1\}\{\d+\})(?:\\,)?\\dfrac\{\\mathrm\{d\}|\\dfrac\{\\mathrm\{d\}\d+x/;
const RE_SUM_DIFF = /\\dfrac\{\\mathrm\{d\}[^}]*\}\{\\mathrm\{d\}x\}[^=]*[+-]\s*\\dfrac\{\\mathrm\{d\}/;
const RE_ZERO_DIFF = /[+-]\s*0(?:\s|\\|\)|\]|$)|(?:^|\s|\\left\(|\()0\s*[+-]/;
const RE_DX_DIFF = /\\left\(1\\right\)|\\left\(-1\\right\)|\(1\)|\(-1\)|\\dfrac\{\\mathrm\{d\}x\}\{\\mathrm\{d\}x\}/;
const RE_XN_DIFF = /x\^\{\d+-1\}|x\^\{\\frac\{1\}\{2\}-1\}/;
const RE_SQRTX = /x\^\{\\frac\{1\}\{2\}\}/;
const RE_NEG_FRAC = /x\^\{-\\frac/;
const RE_EXP_U = /e\^\{/, RE_AX_U = /\d\^\{x\}/, RE_LN_U = /\\ln(?![a-z])/;
const AR_KEYS = ['sec', 'sin', 'cos', 'tan'];
const AR_RE = { sec: /(?:\\arcsec|\\operatorname\{arcsec\}|\\sec\^\{-1\})/, sin: /(?:\\arcsin|\\sin\^\{-1\})/, cos: /(?:\\arccos|\\cos\^\{-1\})/, tan: /(?:\\arctan|\\tan\^\{-1\})/ };
const RE_FRAC_X = /\\dfrac\{x\}\{/;
const TR_KEYS = ['sinh', 'cosh', 'tanh', 'coth', 'sech', 'sin', 'cos', 'tan', 'cot', 'sec'];
const TR_RE = { sinh: /\\sinh(?![a-z])(?!\^\{-1\})/, cosh: /\\cosh(?![a-z])(?!\^\{-1\})/, tanh: /\\tanh(?![a-z])(?!\^\{-1\})/, coth: /\\coth(?![a-z])(?!\^\{-1\})/, sech: /\\operatorname\{sech\}(?!\^\{-1\})/, sin: /\\sin(?![a-z])(?!\^\{-1\})/, cos: /\\cos(?![a-z])(?!\^\{-1\})/, tan: /\\tan(?![a-z])(?!\^\{-1\})/, cot: /\\cot(?![a-z])(?!\^\{-1\})/, sec: /\\sec(?![a-z])(?!\^\{-1\})/ };
const RE_SIN_CHECK = /\\sin/, RE_SINH_CHECK = /\\sinh/;
const TR_MAP = {
  sinh: `${SX_DDX}\\left(\\sinh u\\right) = \\cosh u\\,${DUDX}`,
  cosh: `${SX_DDX}\\left(\\cosh u\\right) = \\sinh u\\,${DUDX}`,
  tanh: `${SX_DDX}\\left(\\tanh u\\right) = \\operatorname{sech}^{2} u\\,${DUDX}`,
  coth: `${SX_DDX}\\left(\\coth u\\right) = -\\operatorname{csch}^{2} u\\,${DUDX}`,
  sech: `${SX_DDX}\\left(\\operatorname{sech} u\\right) = -\\operatorname{sech} u\\,\\tanh u\\,${DUDX}`,
  sin: `${SX_DDX}\\left(\\sin u\\right) = \\cos u\\,${DUDX}`,
  cos: `${SX_DDX}\\left(\\cos u\\right) = -\\sin u\\,${DUDX}`,
  tan: `${SX_DDX}\\left(\\tan u\\right) = \\sec^{2} u\\,${DUDX}`,
  cot: `${SX_DDX}\\left(\\cot u\\right) = -\\csc^{2} u\\,${DUDX}`,
  sec: `${SX_DDX}\\left(\\sec u\\right) = \\sec u\\,\\tan u\\,${DUDX}`
};
const AR_MAP = {
  sec: `\\dfrac{1}{|u|\\sqrt{u^{2}-1}}\\,${DUDX}`,
  sin: `\\dfrac{1}{\\sqrt{1-u^{2}}}\\,${DUDX}`,
  cos: `-\\dfrac{1}{\\sqrt{1-u^{2}}}\\,${DUDX}`,
  tan: `\\dfrac{1}{u^{2}+1}\\,${DUDX}`
};
const CAT_POOLS_MULTI = { trig: [1, 2, 3, 4, 7, 8], hyp: [1, 2, 3, 5, 6, 7], arc: [1, 2, 3, 4, 5, 6], poly: [1, 2, 3, 4, 5, 6], exp: [1, 2, 3, 4, 5], log: [1, 2, 3, 4, 5] };
const CAT_POOLS_POLY_ONLY = { trig: [1, 2, 3, 4, 7, 8], hyp: [1, 2, 3, 5, 6, 7], arc: [1, 2, 3, 4, 5, 6], poly: [1, 2, 3, 4], exp: [1, 2, 3, 4, 5], log: [1, 2, 3, 4, 5] };

/* ---------- ตัวช่วยสร้าง TeX ---------- */
const simpleArg = a => RE_SIMPLE_ARG.test(a);
const FN = (n, a) => simpleArg(a) ? `\\${n} ${a}` : `\\${n}\\left(${a}\\right)`;
const FNP = (n, e, a) => simpleArg(a) ? `\\${n}^{${e}} ${a}` : `\\${n}^{${e}}\\left(${a}\\right)`;
const OP = (n, a) => simpleArg(a) ? `\\operatorname{${n}} ${a}` : `\\operatorname{${n}}\\left(${a}\\right)`;
const OPP = (n, e, a) => simpleArg(a) ? `\\operatorname{${n}}^{${e}} ${a}` : `\\operatorname{${n}}^{${e}}\\left(${a}\\right)`;
const AFN = (b, a) => {
  if (ARC_STYLE === 'inv') return simpleArg(a) ? `\\${b}^{-1} ${a}` : `\\${b}^{-1}\\left(${a}\\right)`;
  if (b === 'sec') return OP('arcsec', a);
  return simpleArg(a) ? `\\arc${b} ${a}` : `\\arc${b}\\left(${a}\\right)`;
};
const sg = b => b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
const paren = s => { const str = String(s || ''); return (str.includes('\\frac') || str.includes('\\dfrac') || str.includes('\\sqrt') || str.includes('\\left(') || str.includes('(')) ? `\\left(${str}\\right)` : `(${str})`; };
const needsParen = s => {
  let d = 0;
  for (let i = 0; i < s.length; i++) {
    if (s.startsWith('\\left', i)) { d++; i += 4; continue; }
    if (s.startsWith('\\right', i)) { d--; i += 5; continue; }
    const ch = s[i];
    if (ch === '\\') { let j = i + 1; while (j < s.length && RE_ALPHA_CHAR.test(s[j])) j++; i = Math.max(i, j - 1); continue; }
    if (ch === '{' || ch === '(' || ch === '[') { d++; continue; }
    if (ch === '}' || ch === ')' || ch === ']') { d--; continue; }
    if (d <= 0 && i > 0 && (ch === '+' || ch === '-')) return true;
  }
  return false;
};
const isPolyMono = s => RE_POLY_MONO.test(String(s || '').trim());
const isExpMono = s => { const t = String(s || '').trim(); return RE_EXP_MONO_1.test(t) || RE_EXP_MONO_2.test(t); };
const isFuncExpr = s => RE_FUNC_HEAD.test(String(s || '').trim());
const sxPar = s => (needsParen(s) || String(s).charAt(0) === '-') ? paren(s) : s;
const wrap = s => (needsParen(s) || RE_HEAD_SIGN.test(String(s))) ? paren(s) : s;
const mulTermStep = (fStr, dStr) => { const f = String(fStr || '').trim(); if (!needsParen(f) && isFuncExpr(f)) return `${paren(f)}${paren(dStr)}`; return `${wrap(f)}${paren(dStr)}`; };
const normTex = s => String(s || '').replace(RE_NORM_SP, m => m === '\\,' ? '' : ' ').trim();
const dedupSteps = ls => { const out = []; for (let i = 0; i < ls.length; i++) { const s = ls[i]; if (!s) continue; if (!out.length || normTex(out[out.length - 1]) !== normTex(s)) out.push(s); } return out; };
function ddxT(t) { return `\\dfrac{\\mathrm{d}${t}}{\\mathrm{d}x}`; }

/* ---------- พหุนาม ---------- */
function cleanP(p) { if (!p) return []; const r = []; for (let i = 0; i < p.length; i++) r[i] = p[i] || 0; return r; }
function mulP(p1, p2) { p1 = cleanP(p1); p2 = cleanP(p2); const r = []; for (let i = 0; i < p1.length; i++) for (let j = 0; j < p2.length; j++) if (p1[i] && p2[j]) r[i + j] = (r[i + j] || 0) + p1[i] * p2[j]; return r; }
function addP(p1, p2) { p1 = cleanP(p1); p2 = cleanP(p2); const m = Math.max(p1.length, p2.length), r = []; for (let i = 0; i < m; i++) r[i] = (p1[i] || 0) + (p2[i] || 0); return r; }
function subP(p1, p2) { p1 = cleanP(p1); p2 = cleanP(p2); const m = Math.max(p1.length, p2.length), r = []; for (let i = 0; i < m; i++) r[i] = (p1[i] || 0) - (p2[i] || 0); return r; }
function fmtP(p) { p = cleanP(p); const ts = []; for (let i = p.length - 1; i >= 0; i--) { const c = p[i]; if (c === 0) continue; let t = ''; if (i === 0) t = String(Math.abs(c)); else if (i === 1) t = (Math.abs(c) === 1 ? '' : String(Math.abs(c))) + 'x'; else t = (Math.abs(c) === 1 ? '' : String(Math.abs(c))) + `x^{${i}}`; if (ts.length === 0) ts.push(c < 0 ? '-' + t : t); else ts.push(c < 0 ? '- ' + t : '+ ' + t); } return ts.length === 0 ? '0' : ts.join(' '); }
function unopP(p1, op, p2) {
  p1 = cleanP(p1); p2 = cleanP(p2);
  const ts = [];
  const pushTerms = (p, sgn) => {
    for (let i = p.length - 1; i >= 0; i--) {
      const c = (p[i] || 0) * sgn; if (c === 0) continue;
      let t = '';
      if (i === 0) t = String(Math.abs(c));
      else if (i === 1) t = (Math.abs(c) === 1 ? '' : String(Math.abs(c))) + 'x';
      else t = (Math.abs(c) === 1 ? '' : String(Math.abs(c))) + `x^{${i}}`;
      if (ts.length === 0) ts.push(c < 0 ? '-' + t : t); else ts.push(c < 0 ? '- ' + t : '+ ' + t);
    }
  };
  pushTerms(p1, 1); pushTerms(p2, op === '-' ? -1 : 1);
  return ts.length === 0 ? '0' : ts.join(' ');
}

/* ---------- ตัวสร้างฟังก์ชัน u, v ---------- */
const GEN = {
  poly(fSub) {
    const t = fSub || RND(1, 6);
    if (t === 1) { const k = RND(2, 3), a = RND(1, 4), b = RND(1, 7) * pick(PICK_SIGN); const xp = k - 1 === 1 ? 'x' : `x^{${k - 1}}`; const P = []; P[k] = a; P[0] = b; const dP = []; dP[k - 1] = a * k; return { sub: t, u: `${a === 1 ? '' : a}x^{${k}} ${sg(b)}`, du: `${a * k}${xp}`, P, dP }; }
    if (t === 2) { const a = RND(2, 6), b = RND(1, 9) * pick(PICK_SIGN); const P = []; P[1] = a; P[0] = b; const dP = []; dP[0] = a; return { sub: t, u: `${a}x ${sg(b)}`, du: `${a}`, P, dP }; }
    if (t === 3) { const b = RND(2, 6) * pick(PICK_SIGN), c = RND(1, 9) * pick(PICK_SIGN); const P = []; P[2] = 1; P[1] = b; P[0] = c; const dP = []; dP[1] = 2; dP[0] = b; return { sub: t, u: `x^{2} ${sg(b)}x ${sg(c)}`, du: `2x ${sg(b)}`, P, dP }; }
    if (t === 4) { const b = RND(1, 5); return { sub: 4, u: `\\sqrt{x} + ${b}`, du: `\\dfrac{1}{2\\sqrt{x}}` }; }
    if (t === 5) { const a = pick(PICK_A1); const P = []; P[1] = a; const dP = []; dP[0] = a; return { sub: 5, u: `${a === 1 ? '' : a}x`, du: `${a}`, P, dP }; }
    const k = RND(2, 4), a = pick(PICK_A2); const xp = k - 1 === 1 ? 'x' : `x^{${k - 1}}`; const P = []; P[k] = a; const dP = []; dP[k - 1] = a * k;
    return { sub: 6, u: `${a === 1 ? '' : a}x^{${k}}`, du: `${a * k}${xp}`, P, dP };
  },
  exp(fSub) {
    const t = fSub || RND(1, 5);
    if (t === 1) { const a = RND(1, 4), b = RND(1, 6) * pick(PICK_SIGN), ax = a === 1 ? 'x' : `${a}x`; return { sub: t, u: `e^{${ax}} ${sg(b)}`, du: `${a === 1 ? '' : a}e^{${ax}}` }; }
    if (t === 2) { const b = RND(1, 5); return { sub: t, u: `${b} - e^{-x}`, du: `e^{-x}` }; }
    if (t === 3) { const a = pick(PICK_EXP_BASE), c = RND(1, 6); return { sub: t, u: `${a}^{x} + ${c}`, du: `${a}^{x}\\ln ${a}` }; }
    if (t === 4) { const b = RND(1, 5); return { sub: 4, u: `e^{x^{2}} + ${b}`, du: `2xe^{x^{2}}` }; }
    const a = RND(1, 5), ax = a === 1 ? 'x' : `${a}x`;
    return { sub: 5, u: `e^{${ax}}`, du: `${a === 1 ? '' : a}e^{${ax}}` };
  },
  log(fSub) {
    const t = fSub || RND(1, 5);
    if (t === 1) return { sub: t, u: `\\ln x`, du: `\\dfrac{1}{x}` };
    if (t === 2) { const a = RND(2, 5), b = RND(1, 7); return { sub: t, u: `\\ln\\left(${a}x + ${b}\\right)`, du: `\\dfrac{${a}}{${a}x + ${b}}` }; }
    if (t === 3) { const a = RND(1, 6), b = RND(2, 5); return { sub: t, u: `${b}\\ln x + ${a}`, du: `\\dfrac{${b}}{x}` }; }
    if (t === 4) { const c = RND(1, 4); return { sub: 4, u: `\\ln\\left(x^{2} + ${c}\\right)`, du: `\\dfrac{2x}{x^{2} + ${c}}` }; }
    const n = RND(2, 4), np = n - 1 === 1 ? '\\ln x' : `\\ln^{${n - 1}} x`;
    return { sub: 5, u: `\\ln^{${n}} x`, du: `\\dfrac{${n}${np}}{x}` };
  },
  trig(fSub) {
    const t = fSub || RND(1, 8), a = RND(1, 4), ax = a === 1 ? 'x' : `${a}x`;
    if (t === 1) return { sub: t, u: FN('sin', ax), du: `${a === 1 ? '' : a}${FN('cos', ax)}` };
    if (t === 2) return { sub: t, u: FN('cos', ax), du: `-${a === 1 ? '' : a}${FN('sin', ax)}` };
    if (t === 3) return { sub: t, u: FN('tan', ax), du: `${a === 1 ? '' : a}${FNP('sec', 2, ax)}` };
    if (t === 4) return { sub: t, u: FN('sec', 'x'), du: `${FN('sec', 'x')}\\,${FN('tan', 'x')}` };
    if (t === 5) { const b = RND(1, 5); return { sub: t, u: `${FN('sin', 'x')} + ${b}`, du: FN('cos', 'x') }; }
    if (t === 6) { const b = RND(1, 5), c = RND(2, 4); return { sub: 6, u: `${c}${FN('cos', 'x')} + ${b}`, du: `-${c}${FN('sin', 'x')}` }; }
    if (t === 7) return { sub: 7, u: FN('cot', 'x'), du: `-${FNP('csc', 2, 'x')}` };
    const n = RND(2, 4), fn = pick(PICK_SIN_COS), coef = n * a;
    const baseP = (n - 1 === 1) ? FN(fn, ax) : FNP(fn, n - 1, ax);
    const coFn = (fn === 'sin') ? FN('cos', ax) : FN('sin', ax);
    const sgn = (fn === 'cos') ? '-' : '';
    return { sub: 8, u: FNP(fn, n, ax), du: `${sgn}${coef}${baseP}\\,${coFn}` };
  },
  arc(fSub) {
    const t = fSub || RND(1, 6);
    if (t === 1) return { sub: t, u: AFN('sin', 'x'), du: `\\dfrac{1}{\\sqrt{1-x^{2}}}` };
    if (t === 2) return { sub: t, u: AFN('tan', 'x'), du: `\\dfrac{1}{x^{2}+1}` };
    if (t === 3) return { sub: t, u: AFN('cos', 'x'), du: `-\\dfrac{1}{\\sqrt{1-x^{2}}}` };
    if (t === 4) { const a = RND(2, 5); return { sub: t, u: AFN('tan', `${a}x`), du: `\\dfrac{${a}}{${a * a}x^{2}+1}` }; }
    if (t === 5) { const a = RND(2, 5); return { sub: t, u: AFN('sin', `\\dfrac{x}{${a}}`), du: `\\dfrac{1}{\\sqrt{${a * a}-x^{2}}}` }; }
    return { sub: 6, u: AFN('sec', 'x'), du: `\\dfrac{1}{|x|\\sqrt{x^{2}-1}}` };
  },
  hyp(fSub) {
    const t = fSub || RND(1, 7), a = RND(1, 3), ax = a === 1 ? 'x' : `${a}x`;
    if (t === 1) return { sub: t, u: FN('sinh', ax), du: `${a === 1 ? '' : a}${FN('cosh', ax)}` };
    if (t === 2) return { sub: t, u: FN('cosh', ax), du: `${a === 1 ? '' : a}${FN('sinh', ax)}` };
    if (t === 3) return { sub: t, u: FN('tanh', 'x'), du: OPP('sech', 2, 'x') };
    if (t === 4) { const b = RND(1, 5); return { sub: t, u: `${FN('cosh', 'x')} + ${b}`, du: FN('sinh', 'x') }; }
    if (t === 5) return { sub: 5, u: FN('coth', 'x'), du: `-${OPP('csch', 2, 'x')}` };
    if (t === 6) return { sub: 6, u: OP('sech', 'x'), du: `-${OP('sech', 'x')}\\,${FN('tanh', 'x')}` };
    const n = RND(2, 4), fn = pick(PICK_SINH_COSH), coef = n * a;
    const baseP = (n - 1 === 1) ? FN(fn, ax) : FNP(fn, n - 1, ax);
    const coFn = (fn === 'sinh') ? FN('cosh', ax) : FN('sinh', ax);
    return { sub: 7, u: FNP(fn, n, ax), du: `${coef}${baseP}\\,${coFn}` };
  }
};

/* ---------- จัดรูปผลคูณ / ผลหาร ---------- */
function isRedundantPair(catU, catV, u, v) {
  const uStr = String(u.u || '').trim(), vStr = String(v.u || '').trim();
  if (uStr === vStr) return true;
  if (isPolyMono(uStr) && isPolyMono(vStr)) return true;
  if (isExpMono(uStr) && isExpMono(vStr)) return true;
  if (catU === 'poly' && catV === 'poly' && (isPolyMono(uStr) || isPolyMono(vStr))) return true;
  if (catU === 'log' && catV === 'log') return true;
  const mU = uStr.match(RE_BASE_FN), mV = vStr.match(RE_BASE_FN);
  if (mU && mV && mU[1] === mV[1] && (mU[2] || 'x') === (mV[2] || 'x')) return true;
  return false;
}
function formatUVProd(uStr, vStr) {
  const uSum = needsParen(uStr), vSum = needsParen(vStr);
  const uPoly = !uSum && isPolyMono(uStr), vPoly = !vSum && isPolyMono(vStr);
  const uExp = !uSum && isExpMono(uStr), vExp = !vSum && isExpMono(vStr);
  if (uPoly && vExp) return `${uStr}${vStr}`;
  if (vPoly && uExp) return `${vStr}${uStr}`;
  if (uPoly && !vPoly) return `${uStr}${vSum ? paren(vStr) : (RE_LEAD_DIGIT.test(vStr) ? '\\cdot ' + vStr : vStr)}`;
  if (vPoly && !uPoly) return `${vStr}${uSum ? paren(uStr) : (RE_LEAD_DIGIT.test(uStr) ? '\\cdot ' + uStr : uStr)}`;
  if (uExp && !vExp) return `${uStr}${vSum ? paren(vStr) : (RE_LEAD_DIGIT.test(vStr) ? '\\cdot ' + vStr : vStr)}`;
  if (vExp && !uExp) return `${vStr}${uSum ? paren(uStr) : (RE_LEAD_DIGIT.test(uStr) ? '\\cdot ' + uStr : uStr)}`;
  const uFn = !uSum && isFuncExpr(uStr), vFn = !vSum && isFuncExpr(vStr);
  if (uFn && !vFn) return `${wrap(vStr)}${uStr}`;
  if (vFn && !uFn) return `${wrap(uStr)}${vStr}`;
  const wU = wrap(uStr), wV = wrap(vStr);
  const sep = (!uSum && !vSum) ? '\\,' : '';
  return `${wU}${sep}${wV}`;
}
function matchTopFrac(s) {
  let str = String(s || '').trim(), sgn = '';
  if (str.startsWith('-')) { sgn = '-'; str = str.slice(1).trim(); }
  let idx = 0;
  if (str.startsWith('\\dfrac{')) idx = 6; else if (str.startsWith('\\frac{')) idx = 5; else return null;
  const readGroup = start => {
    if (str[start] !== '{') return null;
    let d = 0;
    for (let i = start; i < str.length; i++) {
      if (str[i] === '{') d++;
      else if (str[i] === '}') { d--; if (d === 0) return { content: str.slice(start + 1, i), end: i + 1 }; }
    }
    return null;
  };
  const g1 = readGroup(idx); if (!g1) return null;
  let nextIdx = g1.end;
  while (nextIdx < str.length && RE_WS_CHAR.test(str[nextIdx])) nextIdx++;
  const g2 = readGroup(nextIdx);
  if (!g2 || g2.end !== str.length) return null;
  return { sgn, num: g1.content, den: g2.content };
}
function splitLeadCoef(s) {
  const str = String(s || '').trim();
  if (RE_DIGITS_ONLY.test(str)) return { c: +str, rest: '', lnTail: '' };
  const mAx = str.match(RE_AX_LN);
  if (mAx) return { c: 1, rest: mAx[1], lnTail: mAx[2] };
  const m = str.match(RE_LEAD_NUM);
  if (m && m[2] && !m[2].startsWith('^')) return { c: +m[1], rest: m[2].trim(), lnTail: '' };
  return { c: 1, rest: str, lnTail: '' };
}
function simplifyFracOverX(top, den) {
  const tStr = String(top || '').trim();
  if (den !== 'x' || needsParen(tStr)) return `\\dfrac{${tStr}}{${den}}`;
  const m = tStr.match(RE_NUM_XK);
  if (!m) return `\\dfrac{${tStr}}{${den}}`;
  const cStr = m[1] || '', k = m[2] ? +m[2] : 1, rest = (m[3] || '').trim();
  const newX = k === 1 ? '' : (k === 2 ? 'x' : `x^{${k - 1}}`);
  if (!newX && !rest) return cStr || '1';
  if (!newX) { const rClean = rest.startsWith('\\,') ? rest.slice(2).trim() : rest; return `${cStr}${rClean}`; }
  return `${cStr}${newX}${rest}`;
}
function combineLikeFuncs(s1, s2) {
  const a1 = String(s1 || '').trim().split('\\,'), a2 = String(s2 || '').trim().split('\\,');
  const parsed = [];
  for (let k = 0; k < 2; k++) {
    const arr = k === 0 ? a1 : a2;
    for (let i = 0; i < arr.length; i++) {
      const tk = arr[i].trim(); if (!tk) continue;
      const m = tk.match(RE_FN_TOKEN); if (!m) return null;
      parsed.push({ fn: m[1], exp: m[2] ? +m[2] : 1, arg: m[3] });
    }
  }
  if (parsed.length < 2) return null;
  const groups = []; let mergedAny = false;
  for (let i = 0; i < parsed.length; i++) {
    const p = parsed[i]; let g = null;
    for (let j = 0; j < groups.length; j++) if (groups[j].fn === p.fn && groups[j].arg === p.arg) { g = groups[j]; break; }
    if (g) { g.exp += p.exp; mergedAny = true; } else groups.push({ fn: p.fn, exp: p.exp, arg: p.arg });
  }
  if (!mergedAny && groups.length <= 1) return null;
  if (groups.length > 1) groups.sort((a, b) => (FN_SORT_ORDER[a.fn] || 99) - (FN_SORT_ORDER[b.fn] || 99));
  let res = '';
  for (let i = 0; i < groups.length; i++) { const g = groups[i]; if (i > 0) res += '\\,'; res += `${g.fn}${g.exp > 1 ? `^{${g.exp}}` : ''}${g.arg}`; }
  return res;
}
function stdProductTerm(aStr, bStr) {
  let sgn = 1, A = String(aStr || '').trim(), B = String(bStr || '').trim();
  if (A.startsWith('-') && !needsParen(A)) { sgn = -sgn; A = A.slice(1).trim(); }
  if (B.startsWith('-') && !needsParen(B)) { sgn = -sgn; B = B.slice(1).trim(); }
  const mfA = matchTopFrac(A), mfB = matchTopFrac(B);
  if (mfB) { if (mfB.sgn === '-') sgn = -sgn; const top = (mfB.num === '1') ? A : stdProductTerm(A, mfB.num).tex; return { sgn, tex: simplifyFracOverX(top, mfB.den) }; }
  if (mfA) { if (mfA.sgn === '-') sgn = -sgn; const top = (mfA.num === '1') ? B : stdProductTerm(mfA.num, B).tex; return { sgn, tex: simplifyFracOverX(top, mfA.den) }; }
  const aSum = needsParen(A), bSum = needsParen(B);
  const spA = aSum ? { c: 1, rest: A, lnTail: '' } : splitLeadCoef(A);
  const spB = bSum ? { c: 1, rest: B, lnTail: '' } : splitLeadCoef(B);
  const coef = spA.c * spB.c, cStr = coef === 1 ? '' : String(coef);
  const lnTail = spA.lnTail || spB.lnTail || '';
  const rA = spA.rest, rB = spB.rest;
  if (!rA && !rB) return { sgn, tex: (cStr || '1') + (lnTail ? '\\,' + lnTail : '') };
  if (!rB) {
    if (!cStr && !lnTail && aSum) return { sgn, tex: rA };
    const wA = aSum ? paren(rA) : rA;
    const cSep = (cStr && !aSum && RE_LEAD_DIGIT.test(wA)) ? '\\cdot ' : '';
    const lSep = (lnTail && !aSum) ? '\\,' : '';
    return { sgn, tex: `${cStr}${cSep}${wA}${lSep}${lnTail}` };
  }
  if (!rA) {
    if (!cStr && !lnTail && bSum) return { sgn, tex: rB };
    const wB = bSum ? paren(rB) : rB;
    const cSep = (cStr && !bSum && RE_LEAD_DIGIT.test(wB)) ? '\\cdot ' : '';
    const lSep = (lnTail && !bSum) ? '\\,' : '';
    return { sgn, tex: `${cStr}${cSep}${wB}${lSep}${lnTail}` };
  }
  if (!aSum && !bSum) {
    const mxA = rA.match(RE_X_EXP), mxB = rB.match(RE_X_EXP);
    if (mxA && mxB) {
      const kSum = (mxA[1] ? +mxA[1] : 1) + (mxB[1] ? +mxB[1] : 1);
      return { sgn, tex: `${cStr}x^{${kSum}}${mxA[2] || ''}${mxB[2] || ''}${lnTail ? '\\,' + lnTail : ''}` };
    }
    const fnCombined = combineLikeFuncs(rA, rB);
    if (fnCombined) return { sgn, tex: `${cStr}${fnCombined}${lnTail ? '\\,' + lnTail : ''}` };
  }
  const isMixedMono = str => isPolyMono(str) || isExpMono(str);
  const rank = (str, isSum) => { if (!isSum && isPolyMono(str)) return 1; if (!isSum && isExpMono(str)) return 2; if (isSum) return 3; if (RE_LN_HEAD.test(str)) return 4; return 5; };
  const rkA = rank(rA, aSum), rkB = rank(rB, bSum);
  let first = rA, firstSum = aSum, second = rB, secondSum = bSum, rkSecond = rkB;
  if (rkB < rkA) { first = rB; firstSum = bSum; second = rA; secondSum = aSum; rkSecond = rkA; }
  const w1 = firstSum ? paren(first) : first, w2 = secondSum ? paren(second) : second;
  const cSep = (cStr && !firstSum && RE_LEAD_DIGIT.test(w1)) ? '\\cdot ' : '';
  if (lnTail) {
    if (rkSecond <= 3) { const sep12 = (!firstSum && !secondSum) ? '\\,' : ''; return { sgn, tex: `${cStr}${cSep}${w1}${sep12}${w2}${lnTail}` }; }
    return { sgn, tex: `${cStr}${cSep}${w1}${lnTail}\\,${w2}` };
  }
  const noThinSpace = (isPolyMono(first) && isExpMono(second)) || firstSum || secondSum || (isMixedMono(first) && isFuncExpr(second) && second.includes('\\left(') && !first.includes('\\ln'));
  return { sgn, tex: `${cStr}${cSep}${w1}${noThinSpace ? '' : '\\,'}${w2}` };
}
function combineSignedTerms(t1, op, t2) {
  const s1 = t1.sgn < 0 ? '-' : '';
  const effSgn = (op === '+') ? t2.sgn : -t2.sgn;
  let tex2 = t2.tex;
  if (effSgn < 0 && needsParen(tex2)) tex2 = paren(tex2);
  return `${s1}${t1.tex} ${effSgn < 0 ? '-' : '+'} ${tex2}`;
}
function quotDenomPair(vStr) {
  const v = String(vStr || '').trim(), raw = `${paren(v)}^{2}`;
  let m;
  if ((m = v.match(RE_DEN_MONO))) { const a = m[1] ? +m[1] : 1, k = m[2] ? +m[2] : 1, a2 = a * a; return { raw, simp: `${a2 === 1 ? '' : a2}x^{${k * 2}}`, baseType: 'x', baseExp: k, totExp: k * 2, coef2: a2 }; }
  if ((m = v.match(RE_DEN_EXP))) { const a = m[1] ? +m[1] : 1; return { raw, simp: `e^{${a * 2}x}`, baseType: 'exp', arg: `${a}x`, totArg: `${a * 2}x` }; }
  if ((m = v.match(RE_DEN_AX))) return { raw, simp: `${m[1]}^{2x}`, baseType: 'ax', base: m[1] };
  if ((m = v.match(RE_DEN_FN))) { const fn = m[1], n = m[2] ? +m[2] : 1, arg = m[3]; return { raw, simp: `${fn}^{${n * 2}}${arg}`, baseType: 'fn', fn, arg, baseExp: n, totExp: n * 2 }; }
  return { raw, simp: raw, baseType: 'other' };
}
function divideTermByBase(tex, dp) {
  const s = String(tex || '').trim();
  if (needsParen(s)) return null;
  const mf = matchTopFrac(s);
  if (mf) { const sub = divideTermByBase(mf.num, dp); if (!sub) return null; return { pow: sub.pow, reduce: c => `${mf.sgn}\\dfrac{${sub.reduce(c)}}{${mf.den}}` }; }
  if (dp.baseType === 'fn') {
    const fn = dp.fn, arg = dp.arg;
    const escFn = fn.replace(/[\\{}]/g, '\\$&'), escArg = arg.replace(/[\\()[\]{}+*?^$.|]/g, '\\$&');
    const re = new RegExp(`^(.*?)(?:\\\\,)?${escFn}(?:\\^\\{(\\d+)\\})?${escArg}(.*)$`);
    const m = s.match(re); if (!m) return null;
    const p = m[2] ? +m[2] : 1;
    return { pow: p, reduce: c => {
      const rem = p - c;
      const mid = rem === 0 ? '' : `${fn}${rem === 1 ? '' : `^{${rem}}`}${arg}`;
      let L = (m[1] || '').trim(), R = (m[3] || '').trim();
      if (!mid) {
        if (L.endsWith('\\,')) L = L.slice(0, -2).trim();
        if (R.startsWith('\\,')) R = R.slice(2).trim();
        if (!L && !R) return '1'; if (!L) return R; if (!R) return L;
        return `${L}\\,${R}`;
      }
      return `${L ? (L.endsWith('\\,') ? L : L + '\\,') : ''}${mid}${R}`;
    } };
  }
  if (dp.baseType === 'x') {
    const m = s.match(RE_NUM_XK); if (!m) return null;
    const cStr = m[1] || '', k = m[2] ? +m[2] : 1, rest = (m[3] || '').trim();
    if (rest.startsWith('^')) return null;
    return { pow: k, reduce: c => {
      const rem = k - c, xPart = rem === 0 ? '' : (rem === 1 ? 'x' : `x^{${rem}}`);
      if (!xPart && !rest) return cStr || '1';
      if (!xPart) { const rClean = rest.startsWith('\\,') ? rest.slice(2).trim() : rest; return `${cStr}${rClean}`; }
      return `${cStr}${xPart}${rest}`;
    } };
  }
  const tailJoin = (L, R) => {
    L = (L || '').trim(); R = (R || '').trim();
    if (L.endsWith('\\,')) L = L.slice(0, -2).trim();
    if (R.startsWith('\\,')) R = R.slice(2).trim();
    if (!L && !R) return '1'; if (!L) return R; if (!R) return L;
    return `${L}${R.startsWith('(') || R.startsWith('\\') ? '' : '\\,'}${R}`;
  };
  if (dp.baseType === 'exp') {
    const escArg = dp.arg.replace(/[\\()[\]{}+*?^$.|]/g, '\\$&');
    const m = s.match(new RegExp(`^(.*?)e\\^\\{${escArg}\\}(.*)$`)); if (!m) return null;
    return { pow: 1, reduce: () => tailJoin(m[1], m[2]) };
  }
  if (dp.baseType === 'ax') {
    const m = s.match(new RegExp(`^(.*?)${dp.base}\\^\\{x\\}(.*)$`)); if (!m) return null;
    return { pow: 1, reduce: () => tailJoin(m[1], m[2]) };
  }
  return null;
}
function cancelQuotCommon(p1, p2, dp) {
  const d1 = divideTermByBase(p1.tex, dp), d2 = divideTermByBase(p2.tex, dp);
  if (!d1 || !d2) return null;
  if (dp.baseType === 'fn') {
    const c = Math.min(d1.pow, d2.pow, dp.totExp); if (c <= 0) return null;
    const top = combineSignedTerms({ sgn: p1.sgn, tex: d1.reduce(c) }, '-', { sgn: p2.sgn, tex: d2.reduce(c) });
    const fac = `${dp.fn}${c === 1 ? '' : `^{${c}}`}${dp.arg}`;
    const factored = `\\dfrac{${fac}${paren(top)}}{${dp.simp}}`;
    const rem = dp.totExp - c;
    if (rem === 0) return { factored, ans: top };
    return { factored, ans: `\\dfrac{${top}}{${dp.fn}${rem === 1 ? '' : `^{${rem}}`}${dp.arg}}` };
  }
  if (dp.baseType === 'x') {
    const c = Math.min(d1.pow, d2.pow, dp.totExp); if (c <= 0) return null;
    const top = combineSignedTerms({ sgn: p1.sgn, tex: d1.reduce(c) }, '-', { sgn: p2.sgn, tex: d2.reduce(c) });
    const factored = `\\dfrac{${c === 1 ? 'x' : `x^{${c}}`}${paren(top)}}{${dp.simp}}`;
    const rem = dp.totExp - c, c2 = dp.coef2 === 1 ? '' : dp.coef2;
    if (rem === 0) return { factored, ans: c2 ? `\\dfrac{${top}}{${c2}}` : top };
    return { factored, ans: `\\dfrac{${top}}{${c2}${rem === 1 ? 'x' : `x^{${rem}}`}}` };
  }
  if (dp.baseType === 'exp') {
    const top = combineSignedTerms({ sgn: p1.sgn, tex: d1.reduce(1) }, '-', { sgn: p2.sgn, tex: d2.reduce(1) });
    return { factored: `\\dfrac{e^{${dp.arg}}${paren(top)}}{${dp.simp}}`, ans: `\\dfrac{${top}}{e^{${dp.arg}}}` };
  }
  if (dp.baseType === 'ax') {
    const top = combineSignedTerms({ sgn: p1.sgn, tex: d1.reduce(1) }, '-', { sgn: p2.sgn, tex: d2.reduce(1) });
    return { factored: `\\dfrac{${dp.base}^{x}${paren(top)}}{${dp.simp}}`, ans: `\\dfrac{${top}}{${dp.base}^{x}}` };
  }
  return null;
}

/* ---------- ขั้นหาอนุพันธ์ของ u และ v ---------- */
function sxDv(u, du) {
  const D = SX_DDX, raw = [];
  let m;
  if ((m = u.match(RE_DV_P1))) {
    const a = m[1] ? +m[1] : 1, k = +m[2], s = m[3], b = m[4], as = a === 1 ? '' : a, xp = k - 1 === 1 ? 'x' : `x^{${k - 1}}`;
    raw.push(`${ddxT(`${as}x^{${k}}`)} ${s} ${ddxT(b)}`);
    if (a === 1) raw.push(`${k}x^{${k}-1} ${s} 0`);
    else { raw.push(`${a}\\,${ddxT(`x^{${k}}`)} ${s} 0`); raw.push(`${a}(${k}x^{${k}-1})`); raw.push(`${a}(${k}${xp})`); }
    raw.push(`${a * k}${xp}`);
  } else if ((m = u.match(RE_DV_P2))) {
    const a = m[1] ? +m[1] : 1, s = m[2], b = m[3], as = a === 1 ? '' : a;
    raw.push(`${ddxT(`${as}x`)} ${s} ${ddxT(b)}`);
    if (a > 1) { raw.push(`${a}\\,${ddxT('x')} ${s} 0`); raw.push(`${a}(1)`); } else raw.push(`1 ${s} 0`);
  } else if ((m = u.match(RE_DV_P3))) {
    const s1 = m[1], b = +m[2], s2 = m[3], c = m[4];
    raw.push(`${ddxT('x^{2}')} ${s1} ${ddxT(`${b}x`)} ${s2} ${ddxT(c)}`);
    raw.push(`2x^{2-1} ${s1} ${b}\\,${ddxT('x')} ${s2} 0`);
    raw.push(`2x ${s1} ${b}(1)`);
  } else if ((m = u.match(RE_DV_P4))) {
    const b = m[1];
    raw.push(`${D}\\left(\\sqrt{x}\\right) + ${ddxT(b)}`);
    raw.push(`${ddxT('x^{\\frac{1}{2}}')} + 0`);
    raw.push(`\\dfrac{1}{2}x^{\\frac{1}{2}-1}`);
    raw.push(`\\dfrac{1}{2}x^{-\\frac{1}{2}}`);
    raw.push(`\\dfrac{1}{2x^{\\frac{1}{2}}}`);
  } else if ((m = u.match(RE_DV_P5))) {
    const a = m[1] ? +m[1] : 1;
    if (a === 1) raw.push(`${ddxT('x')}`); else { raw.push(`${a}\\,${ddxT('x')}`); raw.push(`${a}(1)`); }
  } else if ((m = u.match(RE_DV_P6))) {
    const a = m[1] ? +m[1] : 1, k = +m[2], xp = k - 1 === 1 ? 'x' : `x^{${k - 1}}`;
    if (a === 1) raw.push(`${k}x^{${k}-1}`);
    else { raw.push(`${a}\\,${ddxT(`x^{${k}}`)}`); raw.push(`${a}(${k}x^{${k}-1})`); raw.push(`${a}(${k}${xp})`); }
  } else if ((m = u.match(RE_DV_E1))) {
    const a = m[1] ? +m[1] : 1, s = m[2], b = m[3], ax = a === 1 ? 'x' : `${a}x`;
    raw.push(`${ddxT(`e^{${ax}}`)} ${s} ${ddxT(b)}`);
    raw.push(`e^{${ax}}\\,${ddxT(ax)} ${s} 0`);
    if (a === 1) raw.push(`e^{x}(1)`); else { raw.push(`e^{${ax}}\\,${a}\\,${ddxT('x')}`); raw.push(`e^{${ax}}\\,${a}(1)`); }
  } else if ((m = u.match(RE_DV_E2))) {
    const b = m[1];
    raw.push(`${ddxT(b)} - ${ddxT('e^{-x}')}`);
    raw.push(`0 - e^{-x}\\,${D}(-x)`);
    raw.push(`-e^{-x}\\left(-${ddxT('x')}\\right)`);
    raw.push(`-e^{-x}(-1)`);
  } else if ((m = u.match(RE_DV_E3))) {
    const a = m[1], c = m[2];
    raw.push(`${ddxT(`${a}^{x}`)} + ${ddxT(c)}`);
    raw.push(`${a}^{x}\\ln ${a}\\,${ddxT('x')} + 0`);
    raw.push(`${a}^{x}\\ln ${a}(1)`);
  } else if ((m = u.match(RE_DV_E4))) {
    const b = m[1];
    raw.push(`${ddxT('e^{x^{2}}')} + ${ddxT(b)}`);
    raw.push(`e^{x^{2}}\\,${ddxT('x^{2}')} + 0`);
    raw.push(`e^{x^{2}}\\,2x^{2-1}`);
    raw.push(`e^{x^{2}}(2x)`);
  } else if ((m = u.match(RE_DV_E5))) {
    const a = m[1] ? +m[1] : 1, ax = a === 1 ? 'x' : `${a}x`;
    raw.push(`e^{${ax}}\\,${ddxT(ax)}`);
    if (a > 1) { raw.push(`e^{${ax}}\\,${a}\\,${ddxT('x')}`); raw.push(`e^{${ax}}\\,${a}(1)`); } else raw.push(`e^{x}(1)`);
  } else if (u === '\\ln x') {
    raw.push(`\\dfrac{1}{x}\\,${ddxT('x')}`);
    raw.push(`\\dfrac{1}{x}(1)`);
  } else if ((m = u.match(RE_DV_L2))) {
    const a = m[1], b = m[2];
    raw.push(`\\dfrac{1}{${a}x + ${b}}\\,${D}(${a}x + ${b})`);
    raw.push(`\\dfrac{1}{${a}x + ${b}}\\left(${ddxT(`${a}x`)} + ${ddxT(b)}\\right)`);
    raw.push(`\\dfrac{1}{${a}x + ${b}}\\left(${a}\\,${ddxT('x')} + 0\\right)`);
    raw.push(`\\dfrac{1}{${a}x + ${b}}\\,${a}(1)`);
  } else if ((m = u.match(RE_DV_L3))) {
    if (m[1] !== undefined) {
      const a = m[1], b = m[2] ? +m[2] : 1, bs = b === 1 ? '' : b;
      raw.push(`${ddxT(a)} + ${D}(${bs}\\ln x)`);
      if (b > 1) { raw.push(`0 + ${b}\\,${D}(\\ln x)`); raw.push(`${b}\\,\\dfrac{1}{x}\\,${ddxT('x')}`); }
      else raw.push(`0 + \\dfrac{1}{x}\\,${ddxT('x')}`);
      raw.push(`\\dfrac{${b}}{x}(1)`);
    } else {
      const b = m[3] ? +m[3] : 1, a = m[4], bs = b === 1 ? '' : b;
      raw.push(`${D}(${bs}\\ln x) + ${ddxT(a)}`);
      if (b > 1) { raw.push(`${b}\\,${D}(\\ln x) + 0`); raw.push(`${b}\\,\\dfrac{1}{x}\\,${ddxT('x')}`); }
      else raw.push(`\\dfrac{1}{x}\\,${ddxT('x')} + 0`);
      raw.push(`\\dfrac{${b}}{x}(1)`);
    }
  } else if ((m = u.match(RE_DV_L4))) {
    const c = m[1];
    raw.push(`\\dfrac{1}{x^{2} + ${c}}\\,${D}(x^{2} + ${c})`);
    raw.push(`\\dfrac{1}{x^{2} + ${c}}\\left(${ddxT('x^{2}')} + ${ddxT(c)}\\right)`);
    raw.push(`\\dfrac{1}{x^{2} + ${c}}\\left(2x^{2-1} + 0\\right)`);
    raw.push(`\\dfrac{1}{x^{2} + ${c}}\\,2x`);
  } else if ((m = u.match(RE_DV_L5))) {
    const n = +m[1], np = n - 1 === 1 ? '\\ln x' : `\\ln^{${n - 1}} x`;
    raw.push(`${D}\\left(\\ln x\\right)^{${n}}`);
    raw.push(`${n}(\\ln x)^{${n}-1}\\,${D}(\\ln x)`);
    raw.push(`${n}${np}\\,\\dfrac{1}{x}\\,${ddxT('x')}`);
    raw.push(`${n}${np}\\,\\dfrac{1}{x}(1)`);
  } else if ((m = u.match(RE_DV_T1))) {
    const dr = SX_DR_SIMPLE[m[1] || m[2]];
    raw.push(`${dr}\\,${ddxT('x')}`);
    raw.push(`${dr}(1)`);
  } else if ((m = u.match(RE_DV_T2))) {
    const fn = m[1], a = m[2], ax = `${a}x`;
    const dr = fn === 'sin' ? FN('cos', ax) : fn === 'cos' ? `-${FN('sin', ax)}` : fn === 'tan' ? FNP('sec', 2, ax) : fn === 'sinh' ? FN('cosh', ax) : FN('sinh', ax);
    raw.push(`${dr}\\,${ddxT(ax)}`);
    raw.push(`${dr}\\,${a}\\,${ddxT('x')}`);
    raw.push(`${dr}\\,${a}(1)`);
  } else if ((m = u.match(RE_DV_T3))) {
    if (m[1] !== undefined) {
      const b = m[1], c = m[2] ? +m[2] : 1, fn = m[3], cs = c === 1 ? '' : c, dr = SX_DR_SIMPLE[fn];
      raw.push(`${ddxT(b)} + ${D}(${cs}\\${fn} x)`);
      if (c > 1) { raw.push(`0 + ${c}\\,${D}(\\${fn} x)`); raw.push(`${c}\\,${sxPar(dr)}\\,${ddxT('x')}`); }
      else raw.push(`0 + ${dr}\\,${ddxT('x')}`);
      raw.push(`${cs ? cs + '\\,' + sxPar(dr) : dr}(1)`);
    } else {
      const c = m[4] ? +m[4] : 1, fn = m[5], b = m[6], cs = c === 1 ? '' : c, dr = SX_DR_SIMPLE[fn];
      raw.push(`${D}(${cs}\\${fn} x) + ${ddxT(b)}`);
      if (c > 1) { raw.push(`${c}\\,${D}(\\${fn} x) + 0`); raw.push(`${c}\\,${sxPar(dr)}\\,${ddxT('x')}`); }
      else raw.push(`${dr}\\,${ddxT('x')} + 0`);
      raw.push(`${cs ? cs + '\\,' + sxPar(dr) : dr}(1)`);
    }
  } else if ((m = u.match(RE_DV_TP1))) {
    const fn = m[1], n = +m[2], baseP = n - 1 === 1 ? `\\${fn} x` : `\\${fn}^{${n - 1}} x`, dr = SX_DR_SIMPLE[fn];
    raw.push(`${D}\\left(\\${fn} x\\right)^{${n}}`);
    raw.push(`${n}(\\${fn} x)^{${n}-1}\\,${D}(\\${fn} x)`);
    raw.push(`${n}${baseP}\\,${sxPar(dr)}\\,${ddxT('x')}`);
    raw.push(`${n}${baseP}\\,${sxPar(dr)}(1)`);
  } else if ((m = u.match(RE_DV_TP2))) {
    const fn = m[1], n = +m[2], a = +m[3], ax = `${a}x`;
    const baseP = n - 1 === 1 ? FN(fn, ax) : FNP(fn, n - 1, ax);
    const dr = fn === 'sin' ? FN('cos', ax) : fn === 'cos' ? `-${FN('sin', ax)}` : fn === 'sinh' ? FN('cosh', ax) : FN('sinh', ax);
    raw.push(`${D}\\left(${FN(fn, ax)}\\right)^{${n}}`);
    raw.push(`${n}\\left(${FN(fn, ax)}\\right)^{${n}-1}\\,${D}\\left(${FN(fn, ax)}\\right)`);
    raw.push(`${n}${baseP}\\,${sxPar(dr)}\\,${ddxT(ax)}`);
    raw.push(`${n}${baseP}\\,${sxPar(dr)}\\,${a}\\,${ddxT('x')}`);
    raw.push(`${n}${baseP}\\,${sxPar(dr)}\\,${a}(1)`);
  } else if (RE_DV_A1.test(u)) {
    raw.push(`\\dfrac{1}{\\sqrt{1-x^{2}}}\\,${ddxT('x')}`); raw.push(`\\dfrac{1}{\\sqrt{1-x^{2}}}(1)`);
  } else if (RE_DV_A2.test(u)) {
    raw.push(`-\\dfrac{1}{\\sqrt{1-x^{2}}}\\,${ddxT('x')}`); raw.push(`-\\dfrac{1}{\\sqrt{1-x^{2}}}(1)`);
  } else if (RE_DV_A3.test(u)) {
    raw.push(`\\dfrac{1}{x^{2}+1}\\,${ddxT('x')}`); raw.push(`\\dfrac{1}{x^{2}+1}(1)`);
  } else if (RE_DV_A4.test(u)) {
    raw.push(`\\dfrac{1}{|x|\\sqrt{x^{2}-1}}\\,${ddxT('x')}`); raw.push(`\\dfrac{1}{|x|\\sqrt{x^{2}-1}}(1)`);
  } else if ((m = u.match(RE_DV_A5))) {
    const a = +m[1];
    raw.push(`\\dfrac{1}{(${a}x)^{2}+1}\\,${ddxT(`${a}x`)}`);
    raw.push(`\\dfrac{1}{${a * a}x^{2}+1}\\,${a}\\,${ddxT('x')}`);
    raw.push(`\\dfrac{1}{${a * a}x^{2}+1}\\,${a}(1)`);
  } else if ((m = u.match(RE_DV_A6))) {
    const a = +m[1], a2 = a * a;
    raw.push(`\\dfrac{1}{\\sqrt{1-\\left(\\frac{x}{${a}}\\right)^{2}}}\\,${D}\\left(\\dfrac{x}{${a}}\\right)`);
    raw.push(`\\dfrac{1}{\\sqrt{1-\\frac{x^{2}}{${a2}}}}\\,\\dfrac{1}{${a}}\\,${ddxT('x')}`);
    raw.push(`\\dfrac{1}{\\sqrt{\\frac{${a2}}{${a2}}-\\frac{x^{2}}{${a2}}}}\\,\\dfrac{1}{${a}}(1)`);
    raw.push(`\\dfrac{1}{\\sqrt{\\frac{${a2}-x^{2}}{${a2}}}}\\,\\dfrac{1}{${a}}`);
    raw.push(`\\dfrac{1}{\\frac{\\sqrt{${a2}-x^{2}}}{\\sqrt{${a2}}}}\\,\\dfrac{1}{${a}}`);
    raw.push(`\\dfrac{1}{\\frac{\\sqrt{${a2}-x^{2}}}{${a}}}\\,\\dfrac{1}{${a}}`);
    raw.push(`\\dfrac{${a}}{\\sqrt{${a2}-x^{2}}}\\,\\dfrac{1}{${a}}`);
  }
  raw.push(du);
  const out = [];
  for (let i = 0; i < raw.length; i++) { const s = raw[i]; if (s && (!out.length || out[out.length - 1] !== s)) out.push(s); }
  return out;
}

/* ---------- สูตรอ้างอิง ---------- */
function sxRulesProdQuot(catU, catV, form, u, v, chArr) {
  const D = SX_DDX, R = [], cTxt = (chArr || []).join(' '), uvTxt = `${u.u} ${v.u}`;
  if (form === 'prod') R.push(`\\dfrac{\\text{d}}{\\text{d}x}[uv] = u\\dfrac{\\text{d}v}{\\text{d}x} + v\\dfrac{\\text{d}u}{\\text{d}x}`);
  else R.push(`\\dfrac{\\text{d}}{\\text{d}x}\\left[\\dfrac{u}{v}\\right] = \\dfrac{v\\dfrac{\\text{d}u}{\\text{d}x} - u\\dfrac{\\text{d}v}{\\text{d}x}}{v^{2}}`);
  const mPowFn = uvTxt.match(RE_POW_FN);
  if (mPowFn) {
    const fn = mPowFn[1], arg = RE_LEFT_P.test(uvTxt) ? 'u' : 'x';
    R.push(`\\${fn}^{n} ${arg} = \\left(\\${fn} ${arg}\\right)^{n}`);
    R.push(`\\dfrac{\\text{d}u^{n}}{\\text{d}x} = n u^{n-1}\\,${DUDX}`);
  }
  if (RE_POW_FN_CHECK.test(cTxt) && !mPowFn) R.push(`u^{m}\\cdot u^{n} = u^{m+n}`);
  if (RE_CMUL_DIFF.test(cTxt)) R.push(`\\dfrac{\\text{d}}{\\text{d}x}\\left[c\\,f(x)\\right] = c\\,\\dfrac{\\text{d}}{\\text{d}x}f(x)`);
  if (RE_SUM_DIFF.test(cTxt)) R.push(`\\dfrac{\\text{d}}{\\text{d}x}\\left[f(x) \\pm g(x)\\right] = \\dfrac{\\text{d}}{\\text{d}x}f(x) \\pm \\dfrac{\\text{d}}{\\text{d}x}g(x)`);
  if (RE_ZERO_DIFF.test(cTxt)) R.push(`\\dfrac{\\text{d}c}{\\text{d}x} = 0`);
  if (RE_DX_DIFF.test(cTxt)) R.push(`\\dfrac{\\text{d}x}{\\text{d}x} = 1`);
  if (RE_XN_DIFF.test(cTxt)) R.push(`\\dfrac{\\text{d}x^{n}}{\\text{d}x} = nx^{n-1}`);
  if (RE_SQRTX.test(cTxt)) R.push('\\sqrt{x} = x^{\\frac{1}{2}}');
  if (RE_NEG_FRAC.test(cTxt)) R.push('\\dfrac{1}{u^{n}} = u^{-n}');
  if (RE_EXP_U.test(uvTxt)) R.push(`\\dfrac{\\text{d}e^{u}}{\\text{d}x} = e^{u}\\,${DUDX}`);
  if (RE_AX_U.test(uvTxt)) R.push(`\\dfrac{\\text{d}a^{u}}{\\text{d}x} = a^{u}\\ln a\\,${DUDX}`);
  if (RE_LN_U.test(uvTxt)) R.push(`${D}\\left(\\ln u\\right) = \\dfrac{1}{u}\\,${DUDX}`);
  for (let i = 0; i < AR_KEYS.length; i++) { const b = AR_KEYS[i]; if (AR_RE[b].test(uvTxt)) R.push(`${D}\\left(${AFN(b, 'u')}\\right) = ${AR_MAP[b]}`); }
  if ((catU === 'arc' || catV === 'arc') && RE_FRAC_X.test(uvTxt)) R.push('\\left(\\dfrac{a}{b}\\right)^{n} = \\dfrac{a^{n}}{b^{n}},\\quad \\sqrt{\\dfrac{a}{b}} = \\dfrac{\\sqrt{a}}{\\sqrt{b}}');
  for (let i = 0; i < TR_KEYS.length; i++) { const k = TR_KEYS[i]; if (TR_RE[k].test(uvTxt)) R.push(TR_MAP[k]); }
  return R;
}

/* ---------- ลำดับขั้นวิธีทำ (เดิม sxWork: คืนเป็นรายการขั้นแทน aligned) ---------- */
function sxWork(catU, catV, form, u, v, ansTex, polySteps) {
  const ch = [DYDX];
  const prodInner = formatUVProd(u.u, v.u);
  if (form === 'prod') ch.push(`\\dfrac{\\text{d}}{\\text{d}x}\\left(${prodInner}\\right)`);
  else ch.push(`\\dfrac{\\text{d}}{\\text{d}x}\\left(\\dfrac{${u.u}}{${v.u}}\\right)`);
  const dvSteps = sxDv(v.u, v.du), duSteps = sxDv(u.u, u.du);
  const maxD = Math.max(dvSteps.length, duSteps.length);
  const lastIdx = maxD > 1 ? maxD - 1 : maxD;
  if (form === 'prod') {
    ch.push(`${wrap(u.u)}\\dfrac{\\text{d}}{\\text{d}x}${paren(v.u)} + ${wrap(v.u)}\\dfrac{\\text{d}}{\\text{d}x}${paren(u.u)}`);
    for (let s = 0; s < lastIdx; s++) {
      const dvS = dvSteps[Math.min(s, dvSteps.length - 1)], duS = duSteps[Math.min(s, duSteps.length - 1)];
      ch.push(`${mulTermStep(u.u, dvS)} + ${mulTermStep(v.u, duS)}`);
    }
  } else {
    const dp = quotDenomPair(v.u);
    ch.push(`\\dfrac{${wrap(v.u)}\\dfrac{\\text{d}}{\\text{d}x}${paren(u.u)} - ${wrap(u.u)}\\dfrac{\\text{d}}{\\text{d}x}${paren(v.u)}}{${dp.raw}}`);
    for (let s = 0; s < lastIdx; s++) {
      const duS = duSteps[Math.min(s, duSteps.length - 1)], dvS = dvSteps[Math.min(s, dvSteps.length - 1)];
      ch.push(`\\dfrac{${mulTermStep(v.u, duS)} - ${mulTermStep(u.u, dvS)}}{${dp.simp}}`);
    }
  }
  if (polySteps) for (let i = 0; i < polySteps.length; i++) ch.push(polySteps[i]);
  else if (normTex(ansTex) !== normTex(ch[ch.length - 1])) ch.push(ansTex);
  return { steps: dedupSteps(ch), fin: `\\therefore\\quad ${DYDX} = ${ansTex}`, rules: sxRulesProdQuot(catU, catV, form, u, v, ch) };
}

/* ---------- สร้างโจทย์ 1 ข้อ ---------- */
function buildDiff(catU, catV, form, fSubU, fSubV) {
  for (let att = 0; att < 60; att++) {
    const useU = att < 12 ? fSubU : undefined, useV = att < 12 ? fSubV : undefined;
    let u = GEN[catU](useU), v = GEN[catV](useV);
    if (att < 45 && isRedundantPair(catU, catV, u, v)) continue;
    if (att >= 45 && String(u.u) === String(v.u)) continue;
    if (form === 'prod') {
      const uSum = needsParen(u.u), vSum = needsParen(v.u);
      const uPoly = !uSum && isPolyMono(u.u), vPoly = !vSum && isPolyMono(v.u);
      const uExp = !uSum && isExpMono(u.u), vExp = !vSum && isExpMono(v.u);
      const uFn = !uSum && isFuncExpr(u.u), vFn = !vSum && isFuncExpr(v.u);
      const rkU = uPoly ? 1 : (uExp ? 2 : (!uFn ? 3 : 4)), rkV = vPoly ? 1 : (vExp ? 2 : (!vFn ? 3 : 4));
      if (rkV < rkU) { [u, v] = [v, u]; [catU, catV] = [catV, catU]; }
    }
    let qTex, ansTex, polySteps = null;
    if (form === 'prod') {
      qTex = `y = ${formatUVProd(u.u, v.u)}`;
      if (catU === 'poly' && catV === 'poly' && u.P && v.P) {
        const t1P = mulP(u.P, v.dP), t2P = mulP(v.P, u.dP), sumP = addP(t1P, t2P);
        const st4 = fmtP(sumP);
        polySteps = [`${mulTermStep(u.u, v.du)} + ${mulTermStep(v.u, u.du)}`, `(${fmtP(t1P)}) + (${fmtP(t2P)})`, unopP(t1P, '+', t2P), st4];
        ansTex = st4;
      } else {
        ansTex = combineSignedTerms(stdProductTerm(u.u, v.du), '+', stdProductTerm(v.u, u.du));
      }
    } else {
      qTex = `y = \\dfrac{${u.u}}{${v.u}}`;
      const dp = quotDenomPair(v.u), denom = dp.simp;
      if (catU === 'poly' && catV === 'poly' && u.P && v.P) {
        const n1P = mulP(v.P, u.dP), n2P = mulP(u.P, v.dP), numP = subP(n1P, n2P);
        const st4 = `\\dfrac{${fmtP(numP)}}{${denom}}`;
        polySteps = [`\\dfrac{${mulTermStep(v.u, u.du)} - ${mulTermStep(u.u, v.du)}}{${denom}}`, `\\dfrac{(${fmtP(n1P)}) - (${fmtP(n2P)})}{${denom}}`, `\\dfrac{${unopP(n1P, '-', n2P)}}{${denom}}`, st4];
        ansTex = st4;
      } else {
        const p1 = stdProductTerm(v.u, u.du), p2 = stdProductTerm(u.u, v.du);
        const rawAns = `\\dfrac{${combineSignedTerms(p1, '-', p2)}}{${denom}}`;
        const canceled = cancelQuotCommon(p1, p2, dp);
        if (canceled && normTex(canceled.ans) !== normTex(rawAns)) { polySteps = [rawAns, canceled.factored, canceled.ans]; ansTex = canceled.ans; }
        else ansTex = rawAns;
      }
    }
    return { catU, catV, form, subU: u.sub, subV: v.sub, tag: form === 'prod' ? 'ผลคูณ' : 'ผลหาร', u, v, q: qTex, ans: ansTex, poly: polySteps };
  }
  return null;
}
function build(catU, catV, form, c, seed, fSubU, fSubV) {
  if (!GEN[catU]) catU = 'poly';
  if (!GEN[catV]) catV = 'poly';
  if (FORMKEYS.indexOf(form) < 0) form = 'prod';
  const sd = (typeof seed === 'number' && Number.isFinite(seed)) ? (seed >>> 0) : (Math.floor(Math.random() * 4294967296) >>> 0);
  const spec = { u: catU, v: catV, f: form, su: fSubU, sv: fSubV, seed: sd };
  const prev = RANDFN, prevArc = ARC_STYLE;
  RANDFN = srand(sd); ARC_STYLE = (c && c.arcStyle === 'arc') ? 'arc' : 'inv';
  try { const r = buildDiff(catU, catV, form, fSubU, fSubV); if (!r) return null; r.seed = sd; r.spec = spec; return r; }
  catch (e) { return null; }
  finally { RANDFN = prev; ARC_STYLE = prevArc; }
}

/* ---------- สุ่มทั้งชุด (ตรรกะเดิมของ generate) ---------- */
function makeBalancedPairs(cats, forms, N) {
  const pairs = []; let cBag = [], fBag = [], cBag2 = [];
  for (let i = 0; i < N; i++) {
    if (!cBag.length) { cBag = cats.slice(); shuffle(cBag); }
    if (!cBag2.length) { cBag2 = cats.slice(); shuffle(cBag2); }
    if (!fBag.length) { fBag = forms.slice(); shuffle(fBag); }
    pairs.push([cBag.pop(), cBag2.pop(), fBag.pop()]);
  }
  return pairs;
}
function getBaseFnKey(cat, sub, uStr) {
  if (cat === 'trig') { if (sub === 1 || sub === 5) return 'sin'; if (sub === 2 || sub === 6) return 'cos'; if (sub === 3) return 'tan'; if (sub === 4) return 'sec'; if (sub === 7) return 'cot'; return RE_SIN_CHECK.test(uStr) ? 'sinPow' : 'cosPow'; }
  if (cat === 'hyp') { if (sub === 1) return 'sinh'; if (sub === 2 || sub === 4) return 'cosh'; if (sub === 3) return 'tanh'; if (sub === 5) return 'coth'; if (sub === 6) return 'sech'; return RE_SINH_CHECK.test(uStr) ? 'sinhPow' : 'coshPow'; }
  if (cat === 'arc') { if (sub === 1 || sub === 5) return 'arcsin'; if (sub === 2 || sub === 4) return 'arctan'; if (sub === 3) return 'arccos'; return 'arcsec'; }
  return String(sub);
}
function generateSpecs(o, N, avoid) {
  const c = { arcStyle: o.arcStyle };
  const pairs = makeBalancedPairs(o.cats, o.forms, N);
  const CAT_POOLS = (o.cats.length === 1) ? CAT_POOLS_POLY_ONLY : CAT_POOLS_MULTI;
  const subBags = {};
  const nextSub = cat => {
    if (!subBags[cat] || !subBags[cat].length) { const pool = (CAT_POOLS[cat] || [1, 2, 3, 4]).slice(); shuffle(pool); subBags[cat] = pool; }
    let s = subBags[cat].pop();
    if (cat === 'trig') { if (s === 1 && rnd() < 0.35) s = 5; else if (s === 2 && rnd() < 0.35) s = 6; }
    else if (cat === 'hyp') { if (s === 2 && rnd() < 0.35) s = 4; }
    return s;
  };
  const seen = new Set(avoid || []), out = [];
  const usedFnInCat = { trig: new Set(), hyp: new Set(), arc: new Set() };
  for (let i = 0; i < N; i++) {
    const [cU, cV, f] = pairs[i];
    const subU = nextSub(cU), subV = nextSub(cV);
    let p = null;
    for (let t = 0; t < 80 && !p; t++) {
      const cand = build(cU, cV, f, c, undefined, t < 18 ? subU : nextSub(cU), t < 18 ? subV : nextSub(cV));
      if (!cand) continue;
      if (seen.has(cand.q) && t < 55) continue;
      if (t < 25) {
        let dupFn = false;
        if (usedFnInCat[cand.catU]) {
          const fk = getBaseFnKey(cand.catU, cand.subU, cand.u.u);
          if (usedFnInCat[cand.catU].size >= 4) usedFnInCat[cand.catU].clear();
          if (usedFnInCat[cand.catU].has(fk)) dupFn = true;
        }
        if (!dupFn && usedFnInCat[cand.catV]) {
          const fk = getBaseFnKey(cand.catV, cand.subV, cand.v.u);
          if (usedFnInCat[cand.catV].size >= 4) usedFnInCat[cand.catV].clear();
          if (usedFnInCat[cand.catV].has(fk) || (cand.catU === cand.catV && fk === getBaseFnKey(cand.catU, cand.subU, cand.u.u))) dupFn = true;
        }
        if (dupFn) continue;
      }
      p = cand;
    }
    if (!p) p = build(cU, cV, f, c);
    if (!p) continue;
    seen.add(p.q);
    if (usedFnInCat[p.catU]) usedFnInCat[p.catU].add(getBaseFnKey(p.catU, p.subU, p.u.u));
    if (usedFnInCat[p.catV]) usedFnInCat[p.catV].add(getBaseFnKey(p.catV, p.subV, p.v.u));
    out.push(p.spec);
  }
  return shuffle(out);
}

/* ---------- ลงทะเบียนหัวข้อ ---------- */
CP.start({
  id: 'dif_uv_udv',
  accent: { a: '#4f46e5', b: '#7c3aed', d: '#a5b4fc' },
  heading: 'การหาอนุพันธ์ผลคูณและผลหาร $\\dfrac{\\text{d}}{\\text{d}x}[uv]$ และ $\\dfrac{\\text{d}}{\\text{d}x}\\left[\\dfrac{u}{v}\\right]$',
  sheetTitle: 'การหาอนุพันธ์ของฟังก์ชันผลคูณและผลหาร',
  rules: [
    '\\frac{\\text{d}}{\\text{d}x}[uv] = u\\frac{\\text{d}v}{\\text{d}x} + v\\frac{\\text{d}u}{\\text{d}x}',
    '\\frac{\\text{d}}{\\text{d}x}\\left[\\frac{u}{v}\\right] = \\frac{v\\frac{\\text{d}u}{\\text{d}x} - u\\frac{\\text{d}v}{\\text{d}x}}{v^2}'
  ],
  options: [
    { id: 'forms', label: 'รูปแบบโจทย์', type: 'multi', cols: 2, min: 1, def: ['prod', 'quot'], msg: 'กรุณาเลือกรูปแบบโจทย์อย่างน้อย 1 แบบ',
      items: [{ k: 'prod', tex: 'u \\cdot v', text: 'ผลคูณ' }, { k: 'quot', tex: '\\dfrac{u}{v}', text: 'ผลหาร' }] },
    { id: 'cats', label: 'ชนิดของฟังก์ชัน', type: 'multi', bulk: true, min: 1, def: ['poly'], msg: 'กรุณาเลือกชนิดฟังก์ชันอย่างน้อย 1 ชนิด',
      items: [
        { k: 'poly', tex: 'x^{k}', text: 'ฟังก์ชันเอกนาม / พหุนาม' },
        { k: 'exp', tex: 'e^{x}', text: 'ฟังก์ชันเอกซ์โพเนนเชียล' },
        { k: 'log', tex: '\\ln x', text: 'ฟังก์ชันลอการิทึม' },
        { k: 'trig', tex: '\\sin x', text: 'ฟังก์ชันตรีโกณมิติ' },
        { k: 'arc', tex: '\\sin^{-1} x', text: 'ฟังก์ชันตรีโกณมิติผกผัน' },
        { k: 'hyp', tex: '\\sinh x', text: 'ฟังก์ชันไฮเปอร์โบลิก' }
      ] },
    { id: 'arcStyle', label: 'รูปแบบฟังก์ชันตรีโกณมิติผกผัน', type: 'seg', def: 'inv', rebuild: true,
      items: [{ k: 'arc', tex: '\\arcsin x' }, { k: 'inv', tex: '\\sin^{-1} x' }] }
  ],
  generate: generateSpecs,
  build(spec, o) {
    const r = build(spec.u, spec.v, spec.f, { arcStyle: o.arcStyle }, spec.seed, spec.su, spec.sv);
    if (!r) return null;
    const W = sxWork(r.catU, r.catV, r.form, r.u, r.v, r.ans, r.poly);
    return { tag: r.tag, q: r.q, simp: [], work: W.steps, fin: W.fin, ans: r.ans, refs: W.rules };
  }
});
})();