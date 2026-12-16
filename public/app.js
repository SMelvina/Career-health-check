const app = document.getElementById('app');
const topMeta = document.getElementById('topMeta');
const brandBtn = document.getElementById('brandBtn');
const resetDialog = document.getElementById('resetDialog');
const cancelReset = document.getElementById('cancelReset');
const confirmReset = document.getElementById('confirmReset');
let cfg, flat = [], ans = [], i = 0, timer = null;
const el = (t, a = {}, ...c) => {
  const n = document.createElement(t);
  for (const k in a) { if (k === 'class') n.className = a[k]; else if (k.startsWith('on')) n.addEventListener(k.slice(2), a[k]); else n.setAttribute(k, a[k]); }
  n.append(...c.flat().filter(x => x != null)); return n;
};
const show = (meta, ...c) => {
  clearTimeout(timer);
  timer = null;
  if (topMeta) topMeta.textContent = meta;
  app.replaceChildren(el('section', { class: 'surface' }, ...c));
  window.scrollTo(0, 0);
  app.focus();
};
const btn = (t, f, cls = '') => el('button', { type: 'button', class: ('btn ' + cls).trim(), onclick: f }, t);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad2 = n => String(n).padStart(2, '0');

function welcome() {
  show('Welcome',
    el('p', { class: 'eyebrow' }, 'Career Performance & Growth Readiness'),
    el('h1', {}, 'Career Health Check'),
    el('p', { class: 'sub' }, 'You will answer 50 questions across ten dimensions of your career. Your results appear only after every question is answered, so earlier answers are not influenced by scores.'),
    el('div', { class: 'meta-row' },
      el('span', {}, '10 Dimensions'), el('span', { class: 'dot', 'aria-hidden': 'true' }, '\u00b7'),
      el('span', {}, '5 Questions Each'), el('span', { class: 'dot', 'aria-hidden': 'true' }, '\u00b7'),
      el('span', {}, '~10 Minutes')),
    el('div', { class: 'nav-end' }, btn('Start assessment \u2192', instructions, 'primary')));
}

const SPECTRUM = ['#f3d87d', '#e0b43b', '#c48f0b', '#9a6b00', '#6e4b00'];

function instructions() {
  const hasProgress = ans.some(x => x != null);
  show('How to Answer',
    el('p', { class: 'eyebrow' }, 'Before You Begin'),
    el('h1', {}, 'How to answer'),
    el('p', { class: 'sub' }, 'Rate how well each statement describes your career today, based on what actually happens, not what you intend.'),
    el('div', { class: 'scale-spectrum', role: 'list', 'aria-label': 'Rating scale from 1 to 5' },
      ...cfg.scale.map((s, idx) => el('div', { class: 'spec-item', role: 'listitem' },
        el('div', { class: 'spec-bar', style: `background:${SPECTRUM[idx] || SPECTRUM[SPECTRUM.length - 1]}` }),
        el('div', { class: 'spec-title' }, `${s.value} \u00b7 ${s.label}`),
        el('div', { class: 'spec-meaning' }, s.meaning)))),
    el('p', { class: 'guide-note' }, 'Answer based on where your career stands today. You can go back and change any answer before you finish.'),
    el('div', { class: 'nav' },
      btn('\u2190 Back', welcome, 'ghost'),
      btn(hasProgress ? 'Continue \u2192' : 'Begin \u2192', () => { if (!hasProgress) i = 0; question(); }, 'primary')));
}

function formatFeedback(val) {
  if (val == null) return [el('span', {}, 'Select a rating from 1 to 5')];
  const s = cfg.scale.find(x => x.value === val);
  return s ? [el('strong', {}, `${s.value} / ${cfg.scale.length} \u2014 ${s.label}: `), s.meaning] : [];
}

function milestone(dIdx) {
  const done = cfg.dimensions[dIdx], nextDim = cfg.dimensions[dIdx + 1];
  show(`Milestone \u00b7 ${dIdx + 1} of ${cfg.dimensions.length}`,
    el('div', { class: 'milestone' },
      el('p', { class: 'eyebrow' }, 'Milestone'),
      el('h1', {}, `${done.name} Completed`),
      el('div', { class: 'milestone-actions' },
        btn(`Begin ${nextDim.name} \u2192`, () => { i++; question(); }, 'primary'),
        btn('\u2190 Review last question', () => question(), 'ghost small'))));
}

function advance() {
  const q = flat[i], d = cfg.dimensions[q.d];
  if (i === flat.length - 1) return submit();
  if (q.qi === d.questions.length - 1) return milestone(q.d);
  i++;
  question();
}

function question() {
  const q = flat[i], d = cfg.dimensions[q.d];
  const err = el('p', { class: 'err', role: 'alert' });
  const feedback = el('p', { class: 'scale-feedback' }, ...formatFeedback(ans[i]));
  const setFeedback = v => feedback.replaceChildren(...formatFeedback(v));
  const opts = cfg.scale.map(s => [s.value, String(s.value), `Rating ${s.value}: ${s.label}`]);
  const first = cfg.scale[0], last = cfg.scale[cfg.scale.length - 1];

  const fs = el('fieldset', {},
    el('legend', { class: 'q-prompt' }, q.text),
    el('div', { class: 'scale-ends' },
      el('span', {}, `${first.value} = ${first.label}`),
      el('span', {}, `${last.value} = ${last.label}`)),
    el('div', { class: 'scale-grid', onmouseleave: () => setFeedback(ans[i]) },
      ...opts.map(([v, label, aria]) => el('div', { class: 'tile' },
        el('input', {
          type: 'radio', name: 'a', id: 'o' + v, value: v, 'aria-label': aria,
          ...(String(ans[i]) === String(v) ? { checked: '' } : {}),
          onmouseenter: () => setFeedback(v),
          onfocus: () => setFeedback(v),
          onblur: () => setFeedback(ans[i]),
          onchange: () => {
            ans[i] = +v;
            err.textContent = '';
            setFeedback(ans[i]);
            clearTimeout(timer);
            if (i < flat.length - 1) {
              const qi = i;
              timer = setTimeout(() => { if (i === qi) advance(); }, 1000);
            }
          }
        }),
        el('label', { for: 'o' + v }, label)))),
    feedback);

  const next = btn(i === flat.length - 1 ? 'Finish \u2192' : 'Next \u2192', () => {
    if (ans[i] == null) { err.textContent = 'Choose a rating to continue.'; return; }
    advance();
  }, 'primary');
  const prev = i === 0
    ? btn('\u2190 Instructions', instructions, 'ghost')
    : btn('\u2190 Previous', () => { i--; question(); }, 'ghost');

  show(`Area ${q.d + 1} of ${cfg.dimensions.length}`,
    el('div', { class: 'q-head' },
      el('h1', { class: 'q-dim' }, d.name),
      el('p', { class: 'q-guide' }, d.guide)),
    el('div', { class: 'q-meta' },
      el('span', { class: 'q-counter' }, `${pad2(q.d + 1)} / ${pad2(cfg.dimensions.length)}`),
      el('span', { class: 'q-substep' }, `Question ${q.qi + 1} of ${d.questions.length}`)),
    el('progress', { max: flat.length, value: i + 1, 'aria-label': 'Overall progress' }),
    el('p', { class: 'eyebrow' }, `Question ${pad2(q.n)} of ${flat.length}`),
    fs, err, el('div', { class: 'nav' }, prev, next));
}

async function submit() {
  show('Submitting\u2026',
    el('p', { class: 'eyebrow' }, 'Assessment Complete'),
    el('h1', {}, 'Preparing your results'),
    el('p', { class: 'sub' }, 'Scoring all ten career dimensions\u2026'));
  try {
    const r = await fetch('/api/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ responses: ans }) });
    const j = await r.json(); if (!r.ok) throw new Error(j.error);
    sessionStorage.setItem('rid', j.id);
    if (j.result) sessionStorage.setItem('result:' + j.id, JSON.stringify(j.result));
    results(j.id);
  } catch (e) {
    show('Submission Issue',
      el('h1', {}, 'Your results could not be prepared'),
      el('p', { class: 'sub' }, e.message + ' Your answers are still here.'),
      el('div', { class: 'actions' }, btn('Try again \u2192', submit, 'primary')));
  }
}

function wheel(ds) {
  const W = 720, H = 480, cx = W / 2, cy = H / 2, R = 150, a = 2 * Math.PI / ds.length;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Wheel chart of ${ds.length} dimension scores. The table below gives the same data.">`;
  [25, 50, 75, 100].forEach(p => s += `<circle class="ring" cx="${cx}" cy="${cy}" r="${R * p / 100}"/>`);
  ds.forEach((d, k) => {
    const a0 = -Math.PI / 2 + k * a, a1 = a0 + a, m = (a0 + a1) / 2;
    if (d.scored) {
      const r = Math.max(R * d.pct / 100, 2);
      s += `<path class="seg" fill="${d.band.color}" d="M${cx},${cy}L${cx + r * Math.cos(a0)},${cy + r * Math.sin(a0)}A${r},${r} 0 0 1 ${cx + r * Math.cos(a1)},${cy + r * Math.sin(a1)}Z"/>`;
    }
    const c = Math.cos(m);
    s += `<text x="${cx + (R + 14) * c}" y="${cy + (R + 14) * Math.sin(m)}" text-anchor="${c > .2 ? 'start' : c < -.2 ? 'end' : 'middle'}" dominant-baseline="middle">${esc(d.name)}: ${d.scored ? Math.round(d.pct) + '%' : 'not scored'}</text>`;
  });
  const w = el('div', { class: 'wheel' }); w.innerHTML = s + '</svg>'; return w;
}

async function results(id) {
  let R;
  const cached = sessionStorage.getItem('result:' + id);
  if (cached) {
    try { R = JSON.parse(cached); } catch {}
  }
  if (!R) {
    const r = await fetch('/api/results/' + id);
    if (!r.ok) { sessionStorage.removeItem('rid'); return welcome(); }
    R = await r.json();
  }
  const by = Object.fromEntries(R.dimensions.map(d => [d.id, d]));
  const li = x => el('li', {}, `${by[x].name} (${by[x].pct.toFixed(1)}%, ${by[x].band.name})`);
  const card = d => el('article', { class: 'card' }, el('h3', {}, d.name),
    el('p', { class: 'meta' }, d.scored ? `${d.pct.toFixed(1)}%, ${d.band.name}` : 'Not scored'),
    el('p', {}, d.scored ? d.band.meaning : `Fewer than ${R.minValid} applicable questions were answered, so this area has no score.`),
    ...(d.lowest.length ? [el('h4', {}, 'Lowest-rated questions'),
      el('ul', {}, ...d.lowest.map(q => el('li', {}, `Q${q.n}: ${q.text} (rated ${q.value} of 5)`))),
      el('p', {}, 'Reflect: what would need to change for these to move up one level?')] : []));
  show('Your Results',
    el('p', { class: 'eyebrow' }, 'Assessment Complete'),
    el('h1', {}, 'Your results'),
    el('p', { class: 'ok' }, `All ${flat.length} questions were recorded.`),
    wheel(R.dimensions),
    el('div', { class: 'scroll' }, el('table', {}, el('caption', {}, 'Scores by dimension'),
      el('thead', {}, el('tr', {}, ...['Dimension', 'Score', 'Classification', 'Answered'].map(h => el('th', { scope: 'col' }, h)))),
      el('tbody', {}, ...R.dimensions.map(d => el('tr', {}, el('th', { scope: 'row' }, d.name),
        el('td', {}, d.scored ? d.pct.toFixed(1) + '%' : 'Not scored'),
        el('td', {}, d.scored ? d.band.name : 'Not enough applicable questions'), el('td', {}, `${d.validCount} of 5`)))))),
    ...(R.strengths.length ? [el('h2', {}, 'Relative strengths'), el('ul', {}, ...R.strengths.map(li))] : []),
    ...(R.priority.length ? [el('h2', {}, 'Priority areas'), el('p', {}, 'Ranked by lowest score, not by proven business impact. Start with the first.'), el('ol', {}, ...R.priority.map(li))] : []),
    el('h2', {}, 'Dimension breakdown'), ...R.dimensions.map(card),
    el('div', { class: 'actions noprint' },
      btn('Print or save as PDF', () => window.print(), 'primary'),
      btn('Start again', resetAll, 'ghost')));
}

function resetAll() {
  clearTimeout(timer);
  timer = null;
  const rid = sessionStorage.getItem('rid');
  if (rid) sessionStorage.removeItem('result:' + rid);
  sessionStorage.removeItem('rid');
  ans = [];
  i = 0;
  welcome();
}

if (brandBtn && resetDialog) {
  brandBtn.addEventListener('click', () => {
    clearTimeout(timer);
    timer = null;
    if (typeof resetDialog.showModal === 'function') resetDialog.showModal();
    else if (window.confirm('Reset your current progress and start afresh?')) resetAll();
  });
  cancelReset.addEventListener('click', () => resetDialog.close());
  confirmReset.addEventListener('click', () => { resetDialog.close(); resetAll(); });
  resetDialog.addEventListener('click', e => { if (e.target === resetDialog) resetDialog.close(); });
}

(async () => {
  cfg = await (await fetch('/api/config')).json();
  cfg.dimensions.forEach((d, di) => d.questions.forEach((text, qi) => flat.push({ d: di, qi, text, n: flat.length + 1 })));
  const rid = sessionStorage.getItem('rid');
  rid ? results(rid) : welcome();
})();
