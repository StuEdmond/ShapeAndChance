/* Shape & Chance: finding a starting point, badges, the progress code, and the curriculum map. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), Q = window.QUEST; if (!Q) return;
  const ORD = ['num', 'alg', 'rat', 'geo', 'pro', 'sta'], TN = { num: 'Number', alg: 'Algebra', rat: 'Ratio', geo: 'Geometry', pro: 'Probability', sta: 'Statistics' };
  const P = () => Q.prog(), main = t => Q.EPS.filter(e => e.t === t && !e.side);

  /* ---------- find my starting point: 18 questions, 3 from each topic, from early to late in the quest ---------- */
  let RES = [];
  function checkQs() {
    const out = []; for (let k = 0; k < 3; k++) for (const t of ORD) { const L = main(t), e = L[Math.min(L.length - 1, Math.floor(L.length * [.05, .45, .85][k]))]; let q; for (let i = 0; i < 40; i++) { q = Q.QG[e.n][Math.floor(Math.random() * Q.QG[e.n].length)](); if (!q.def && !/stretch/.test(q.q)) break; } out.push(Object.assign(q, { tech: e.tech, n: e.n, tp: t, champ: Q.TP[t].champ })); }
    return out;
  }
  function placement() {
    RES = [];
    SC.startBattle('riku', { quiz: true, champ: Q.TP.num.champ, n: 18, dmgC: 6, dmgK: 4, title: 'Find my starting point', make: () => { RES = []; return checkQs(); },
      onAnswer: (q, ok) => { Q.logAns(q, ok); RES.push({ t: q.tp, n: q.n, ok }); },
      endHtml: () => {
        const p = P(); p.sp = { d: Q.today(), t: {} };
        const rows = ORD.map(t => { const r = RES.filter(x => x.t === t), miss = r.find(x => !x.ok), L = main(t), i = miss ? L.findIndex(e => e.n === miss.n) : L.length - 1, st = miss ? L[Math.max(0, i === 0 ? 0 : L.findIndex(e => e.n === (r[r.indexOf(miss) - 1] || r[0]).n) + 1)] : L[L.length - 1], n = r.filter(x => x.ok).length; p.sp.t[t] = st.n; return { t, n, st, all: !miss }; });
        const worst = [...rows].sort((a, b) => a.n - b.n)[0]; p.sp.f = worst.t; Q.save();
        return `<div class="dg big">HERE’S YOUR MAP</div><p>${RES.filter(r => r.ok).length} of ${RES.length} right. This isn’t a score to worry about: it just shows where to begin.</p><table class="ttab"><tr><th>Topic</th><th>Right</th><th>Start with</th></tr>${rows.map(r => `<tr><td><b>${TN[r.t]}</b></td><td>${r.n} / 3</td><td><button class="ghost" data-play="${r.st.n}">Ep ${r.st.no}: ${r.st.name}</button></td></tr>`).join('')}</table><div class="row"><button data-play="${worst.st.n}">Start with ${TN[worst.t]}</button><button class="ghost" data-backq>Done</button></div>`;
      } });
  }

  /* ---------- badges ---------- */
  const cnt = o => Object.values(o || {}).filter(Boolean).length;
  const totals = () => { let r = 0, w = 0; Object.values(P().st || {}).forEach(s => { r += s.r || 0; w += s.w || 0; }); return { r, w }; };
  const BAD = [
    ['First steps', 'Watch your first episode', () => cnt(P().w), 1], ['First strike', 'Master your first technique', () => cnt(P().p), 1], ['Ten techniques', 'Master 10 techniques', () => cnt(P().p), 10], ['Halfway up', 'Master 29 techniques', () => cnt(P().p), 29], ['Every scroll', 'Master all 58 techniques', () => cnt(P().p), 58],
    ['Okuden', 'Clear Level 3 on any technique', () => Object.values(P().lv || {}).filter(v => v >= 3).length, 1], ['Okuden ten', 'Clear Level 3 on 10 techniques', () => Object.values(P().lv || {}).filter(v => v >= 3).length, 10],
    ['Hundred strikes', '100 answers right first time', () => totals().r, 100], ['Thousand strikes', '1000 answers right first time', () => totals().r, 1000], ['Three in a row', 'Daily 5 on 3 days running', () => Math.max(Q.d5Streak(), P().bs || 0), 3], ['Full week', 'Daily 5 on 7 days running', () => Math.max(Q.d5Streak(), P().bs || 0), 7],
    ['Challenger', 'Win a challenge battle', () => P().cw || 0, 1], ['Summit', 'Win 10 challenge battles', () => P().cw || 0, 10], ['Explorer', 'Try 5 labs', () => cnt(P().lb), 5], ['Inventor', 'Try every lab', () => cnt(P().lb), window.LABS ? LABS.LIST.length : 32],
    ['All-rounder', 'Master something in all six topics', () => ORD.filter(t => Q.EPS.some(e => e.t === t && P().p[e.n])).length, 6], ['Demon chaser', 'Win a main battle', () => cnt(P().m), 1], ['Seven gates', 'Win all seven main battles', () => cnt(P().m), 7], ['Test day', 'Score 12 or more in a topic test', () => Math.max(0, ...Object.values(P().tt || {}).map(t => t.best || 0)), 12], ['Tidy book', 'Pass 10 bookwork checks', () => (P().bw || {}).p || 0, 10]
  ];
  function paintBadges() {
    const h = $('badges'); if (!h) return; const p = P(), s = Q.d5Streak(); if (s > (p.bs || 0)) { p.bs = s; Q.save(); }
    const L = BAD.map(b => ({ n: b[0], d: b[1], v: Math.min(b[2](), b[3]), m: b[3] }));
    h.innerHTML = L.map(b => `<div class="badge ${b.v >= b.m ? 'got' : ''}"><span class="bi" aria-hidden="true">${b.v >= b.m ? '★' : '☆'}</span><b>${b.n}</b><small>${b.d}</small>${b.v >= b.m ? '<em>Earned</em>' : `<i class="bbar"><i style="width:${b.v / b.m * 100}%"></i></i><small>${b.v} of ${b.m}</small>`}</div>`).join('');
  }

  /* ---------- progress code: move progress between devices, or keep a copy ---------- */
  const b64 = u => { let s = ''; u.forEach(c => { s += String.fromCharCode(c); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const pipe = async (u, S) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer());
  async function makeCode() { const u = new TextEncoder().encode(JSON.stringify(P())); if (window.CompressionStream) { try { return 'SC1.' + b64(await pipe(u, new CompressionStream('deflate-raw'))); } catch (e) { /* fall through */ } } return 'SC0.' + b64(u); }
  /* only plain numbers, short plain words and known keys are kept, so a code can't carry anything else */
  const KEYS = ['w', 'p', 'm', 's', 'x', 'lv', 'xp', 'pd', 'ps', 'st', 'd5', 'cf', 'tt', 'bw', 'dy', 'ch', 'cw', 'lb', 'sp', 'bs', 'lt'];
  function clean(v, d) { if (typeof v === 'number') return isFinite(v) ? v : 0; if (typeof v === 'boolean') return v; if (typeof v === 'string') return /^[\w:. -]{0,30}$/.test(v) ? v : ''; if (v && typeof v === 'object' && d < 4) { const o = Array.isArray(v) ? [] : {}; Object.keys(v).slice(0, 400).forEach(k => { if (/^\w{1,24}$/.test(k) && k !== '__proto__' && k !== 'constructor') o[k] = clean(v[k], d + 1); }); return o; } return 0; }
  async function readCode(t) {
    t = String(t).trim().replace(/\s+/g, ''); const m = t.match(/SC([01])\.([\w-]+)/); if (!m) throw new Error('That doesn’t look like a progress code. It should start with SC1.');
    let o; try { let u = un64(m[2]); if (m[1] === '1') u = await pipe(u, new DecompressionStream('deflate-raw')); o = JSON.parse(new TextDecoder().decode(u)); } catch (e) { throw new Error('That code is incomplete. Copy the whole thing and try again.'); }
    if (!o || typeof o !== 'object' || !o.w || !o.p) throw new Error('That code has no progress in it.');
    const c = {}; KEYS.forEach(k => { if (k in o) c[k] = clean(o[k], 0); }); ['w', 'p', 'm', 's', 'x', 'lv', 'st'].forEach(k => { if (typeof c[k] !== 'object' || !c[k]) c[k] = {}; }); return c;
  }
  function saveUI() {
    const h = $('saveBox'); if (!h) return;
    h.innerHTML = `<p>Progress lives in this browser on this device. Make a code to keep it safe, or to carry on somewhere else.</p>
     <div class="row"><button id="scMake">Make my progress code</button><button class="ghost" id="scFile">Download it as a file</button></div>
     <div id="scOut" hidden><label for="scTxt">Your code. Copy all of it:</label><textarea id="scTxt" rows="3" readonly></textarea><div class="row"><button class="ghost" id="scCopy">Copy</button></div></div>
     <details><summary>Put progress back from a code</summary><label for="scIn">Paste your code here</label><textarea id="scIn" rows="3" spellcheck="false"></textarea><div class="row"><button id="scLoad">Check this code</button></div></details>
     <p id="scMsg" aria-live="polite"></p>
     <div class="webonly" hidden><p><b>Use it without the internet.</b> Save every episode to this device. You can also add the site to your home screen from your browser’s menu. The AI tutor still needs a connection.</p><div class="row"><button class="ghost" id="offBtn">Save for offline</button></div><p id="offMsg" aria-live="polite"></p></div>`;
    const msg = t => { $('scMsg').textContent = t; }; let ready = null;
    $('scMake').addEventListener('click', async () => { $('scTxt').value = await makeCode(); $('scOut').hidden = false; $('scTxt').focus(); $('scTxt').select(); msg('Keep this somewhere safe, such as a note or an email to yourself. Make a new one after your next session.'); });
    $('scCopy').addEventListener('click', async () => { $('scTxt').select(); let ok = false; try { await navigator.clipboard.writeText($('scTxt').value); ok = true; } catch (e) { try { ok = document.execCommand('copy'); } catch (x) { ok = false; } } msg(ok ? 'Copied.' : 'Press and hold the code, then choose Copy.'); });
    $('scFile').addEventListener('click', async () => { const c = await makeCode(), F = window.SC_DOWNLOADS && SC_DOWNLOADS.saveBlob; const ok = F ? await F('Shape_and_Chance_progress_' + Q.today() + '.txt', new Blob(['Shape & Chance progress code, ' + Q.today() + '\r\nOpen My progress, choose "Put progress back from a code", and paste this:\r\n\r\n' + c + '\r\n'], { type: 'text/plain' })) : false; msg(ok ? 'Download started.' : 'That download wasn’t allowed. Use the code instead.'); });
    $('scIn').addEventListener('input', () => { ready = null; $('scLoad').textContent = 'Check this code'; });
    $('scLoad').addEventListener('click', async () => {
      if (ready) { try { localStorage.setItem('shapechance-quest', JSON.stringify(ready)); } catch (e) { msg('This browser won’t let the app save. Try outside a private window.'); return; } location.reload(); return; }
      try { ready = await readCode($('scIn').value); $('scLoad').textContent = 'Replace my progress with this'; msg(`This code has ${cnt(ready.p)} techniques mastered and ${ready.xp || 0} XP. You have ${cnt(P().p)} and ${P().xp || 0} XP now. Press again to replace yours.`); } catch (e) { msg(e.message); }
    });
  }

  /* ---------- curriculum map for teachers ---------- */
  const MAP = [
    ['Number', [['Place value, ordering, negative numbers', [101]], ['Primes, factors, multiples, HCF, LCM, prime factorisation', [102]], ['The four operations and the order they’re done in', [103]], ['Fractions and decimals, including converting between them', [104, 109]], ['Powers, roots and standard form', [105]], ['Percentages, including over 100%', [106]], ['Time, money and everyday measures', [107]], ['Rounding, estimating, error intervals, using a calculator', [108]]]],
    ['Algebra', [['Notation, simplifying, vocabulary', [201]], ['Expanding and factorising', [202]], ['Substituting into and rearranging formulae', [203]], ['Linear equations, including x on both sides', [204]], ['Inequalities on a number line', [205]], ['Coordinates, straight-line graphs, gradient and intercept', [206]], ['Quadratic graphs, and solving from a graph', [207]], ['Sequences and the nth term', [208]], ['Simultaneous equations', [209]], ['Reciprocal and exponential graphs', [210]]]],
    ['Ratio, proportion and rates of change', [['Converting units, including area and volume', [401, 408]], ['Ratio: simplifying, sharing, fractions of a whole', [402]], ['Scale factors, scale drawings, maps', [403]], ['Percentage change, reverse percentages, interest', [404]], ['One amount as a percentage of another', [407]], ['Direct and inverse proportion', [405]], ['Speed, density and other compound units', [406]]]],
    ['Geometry and measures', [['Angle facts', [1]], ['Angles in parallel lines', [2]], ['Triangles, quadrilaterals and polygons', [3]], ['Giving reasons in geometry', [4]], ['Constructions and loci', [5]], ['Congruence and similarity', [6]], ['Pythagoras’ theorem', [7]], ['Trigonometry in right-angled triangles', [13]], ['Perimeter, area and circles', [8, 14]], ['3-D shapes, surface area and volume', [9, 10, 15]], ['Translations, rotations, reflections', [11]], ['Enlargement', [12]], ['Bearings', [16]]]],
    ['Probability', [['The 0 to 1 scale and its vocabulary', [501]], ['Theoretical probability', [502]], ['Probabilities add up to 1', [503]], ['Experiments and expected results', [504]], ['Sample spaces', [505]], ['Sets and Venn diagrams', [506]], ['Tree diagrams, with and without replacement (beyond Key Stage 3)', [507, 508]]]],
    ['Statistics', [['Mean, median, mode and range', [301, 302]], ['Frequency tables and grouped data', [303, 307]], ['Bar charts, pie charts and other diagrams', [304]], ['Comparing two sets of data', [305]], ['Scatter graphs and correlation', [306]]]]
  ];
  function curriculum() {
    const g = $('guideBody'); if (!g || $('curMap')) return; const d = document.createElement('details'); d.id = 'curMap';
    const ep = n => { const e = Q.EPS.find(x => x.n === n); return e ? `<a href="#" data-replay="${n}">${Q.TP[e.t].champ.name.split(' ')[0].replace('Hikari', 'Twins')} ${e.side ? 'side quest' : 'ep'} ${e.no}</a>` : ''; };
    d.innerHTML = `<summary>What it covers: Key Stage 3 map</summary><p>Every episode against the subject content of the Key Stage 3 programme of study. The wording is a summary, so check your own scheme of work.</p>${MAP.map(([h, L]) => `<table class="gtab"><tr><th>${h}</th><th>Where</th></tr>${L.map(([t, n]) => `<tr><td>${t}</td><td>${n.map(ep).join(', ')}</td></tr>`).join('')}</table>`).join('')}`;
    g.appendChild(d);
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-place]')) placement(); });
  window.EXTRAS = { placement, paintBadges, saveUI, curriculum, makeCode, readCode, BAD, MAP, cnt, totals };
})();
