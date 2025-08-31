const resultEl = document.getElementById('result');
const historyEl = document.getElementById('history');

const state = {
  a: '0',
  b: null,
  op: null,
  justEval: false,
};

const clampLen = (s) => s.length > 18 ? s.slice(0, 18) : s;
const fmt = (n) => {
  if (typeof n === 'string') n = Number(n);
  if (!isFinite(n)) return 'Error';
  let s = (Math.round(n * 1e12) / 1e12).toString();
  if (s.includes('e')) return s;
  if (s.includes('.')) s = s.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
  return s;
};

function setResult(text) { resultEl.textContent = text; }
function setHistory(text) { historyEl.textContent = text || ''; }

function inputDigit(d) {
  if (state.justEval) { state.a = '0'; state.justEval = false; }
  if (state.a === '0') state.a = d; else state.a = clampLen(state.a + d);
  setResult(state.a);
}

function inputDot() {
  if (state.justEval) { state.a = '0'; state.justEval = false; }
  if (!state.a.includes('.')) state.a = state.a + '.';
  setResult(state.a);
}

function toggleSign() {
  if (state.a === '0') return;
  state.a = state.a.startsWith('-') ? state.a.slice(1) : '-' + state.a;
  setResult(state.a);
}

function clearAll() {
  state.a = '0'; state.b = null; state.op = null; state.justEval = false;
  setResult('0'); setHistory('');
}

function backspace() {
  if (state.justEval) return;
  state.a = state.a.length > 1 ? state.a.slice(0, -1) : '0';
  setResult(state.a);
}

function percent() {
  const val = Number(state.a);
  if (!isFinite(val)) return;
  state.a = fmt(val / 100);
  setResult(state.a);
}

function applyOp(op) {
  if (state.op && state.b !== null && !state.justEval) {
    const res = compute(state.b, state.a, state.op);
    state.b = res; state.a = '0';
    setResult(fmt(res));
    setHistory(`${fmt(state.b)} ${op}`);
  } else {
    state.b = Number(state.a);
    state.a = '0';
    setHistory(`${fmt(state.b)} ${op}`);
  }
  state.op = op; state.justEval = false;
}

function compute(a, b, op) {
  a = Number(a); b = Number(b);
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '*': return a * b;
    case '/': return b === 0 ? NaN : a / b;
    default: return b;
  }
}

function equals() {
  if (state.op === null) { setHistory(''); state.justEval = true; return; }
  const res = compute(state.b, state.a, state.op);
  const exp = ${fmt(state.b)} ${state.op} ${fmt(state.a)} =;
  setHistory(exp);
  setResult(fmt(res));
  state.a = String(res);
  state.b = null; state.op = null; state.justEval = true;
}

// Click handling
document.querySelectorAll('[data-num]').forEach(btn => btn.addEventListener('click', () => inputDigit(btn.textContent.trim())));
document.querySelector('[data-act="dot"]').addEventListener('click', inputDot);
document.querySelector('[data-act="sign"]').addEventListener('click', toggleSign);
document.querySelector('[data-act="clear"]').addEventListener('click', clearAll);
document.querySelector('[data-act="back"]').addEventListener('click', backspace);
document.querySelector('[data-act="percent"]').addEventListener('click', percent);
document.querySelector('[data-act="equals"]').addEventListener('click', equals);
document.querySelectorAll('[data-op]').forEach(btn => btn.addEventListener('click', () => applyOp(btn.getAttribute('data-op'))));

// Keyboard support
window.addEventListener('keydown', (e) => {
  const k = e.key;
  if (/^[0-9]$/.test(k)) inputDigit(k);
  else if (k === '.' || k === ',') inputDot();
  else if (k === 'Backspace') backspace();
  else if (k === 'Escape') clearAll();
  else if (k === '%' ) percent();
  else if (k === 'Enter' || k === '=') equals();
  else if (['+','-','*','/'].includes(k)) applyOp(k);
});