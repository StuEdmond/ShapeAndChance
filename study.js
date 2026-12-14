/* Shape & Chance: flashcards made from each episode's board notes.
   Two kinds of card: a technique card ("what are the key facts?") and fact cards from "A = B" lines ("A = ?").
   Study on screen (Again / Got it), or print them as fold-and-cut revision cards. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CH = { num: 'Riku', alg: 'Daichi', rat: 'Hikari & Kage', geo: 'Akano', pro: 'Mei', sta: 'Sora' };
  const TN = { num: 'Number', alg: 'Algebra', rat: 'Ratio', geo: 'Geometry', pro: 'Probability', sta: 'Statistics' };
  const ORDER = ['num', 'alg', 'rat', 'geo', 'pro', 'sta'];
  const eps = () => (window.QUEST && QUEST.EPS) || [];
  const prog = () => (window.QUEST && QUEST.prog && QUEST.prog()) || { w: {}, p: {} };

  function keyLines(e) {
    const out = [];
    for (const s of e.sc) for (const l of (s.l || [])) { const t = String(l[0]); if (t[0] === '!') { const v = t.slice(1).trim(); if (!out.includes(v)) out.push(v); } }
    return out;
  }
  function cardsFor(e) {
    const keys = keyLines(e); if (!keys.length) return [];
    const src = `${CH[e.t]} · ${e.side ? 'Side quest' : 'Episode'} ${e.no}: ${e.name}`;
    const cards = [{ front: e.tech, hint: 'What are the key facts?', back: keys, src, n: e.n }];
    for (const k of keys) {
      const m = k.match(/^([^=]{2,40}?)\s=\s(.{1,60})$/);
      if (m && !/^[×÷+−-]/.test(m[1])) cards.push({ front: m[1] + ' = ?', hint: e.tech, back: [m[2]], src, n: e.n });
    }
    return cards;
  }
  function deck(v) {
    let list;
    if (v === 'seen') { const P = prog(); list = eps().filter(e => P.w[e.n] || P.p[e.n]); }
    else if (v === 'all') list = eps();
    else if (v.startsWith('t:')) list = eps().filter(e => e.t === v.slice(2));
    else list = eps().filter(e => e.n === +v.slice(2));
    return list.flatMap(cardsFor);
  }
  function deckTitle(v) {
    if (v === 'seen') return 'Episodes I’ve watched';
    if (v === 'all') return 'All topics';
    if (v.startsWith('t:')) return `${TN[v.slice(2)]} (${CH[v.slice(2)]})`;
    const e = eps().find(x => x.n === +v.slice(2)); return e ? `${CH[e.t]} · ${e.name}` : '';
  }
  function options(withSeen) {
    const o = [];
    if (withSeen) o.push('<option value="seen">Episodes I’ve watched</option>');
    o.push('<option value="all">All topics</option>');
    for (const t of ORDER) {
      const list = eps().filter(e => e.t === t); if (!list.length) continue;
      o.push(`<optgroup label="${esc(TN[t])} (${esc(CH[t])})"><option value="t:${t}">All of ${esc(CH[t])}'s cards</option>`);
      for (const e of list) o.push(`<option value="e:${e.n}">${esc(e.side ? 'Side quest' : 'Episode')} ${e.no}: ${esc(e.name)}</option>`);
      o.push('</optgroup>');
    }
    return o.join('');
  }

  /* ---------- on-screen study ---------- */
  let Q = [], cur = null, flipped = false, done = 0, total = 0;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
  function start() {
    const v = $('fcSel').value; Q = shuffle(deck(v)); total = Q.length; done = 0;
    if (!total) { cur = null; paint(v === 'seen' ? 'Watch an episode first, or pick a topic above.' : 'No cards here yet.'); return; }
    next();
  }
  function next() { cur = Q.shift() || null; flipped = false; paint(); }
  function paint(msg) {
    const c = $('fcCard'); if (!c) return;
    $('fcCount').textContent = total ? `${done} of ${total} learnt` : '';
    const btns = ['fcFlip', 'fcAgain', 'fcGot'].map($);
    if (!cur) {
      c.innerHTML = `<div class="fcf"><b>${esc(msg || (total ? 'All done! Every card learnt.' : ''))}</b>${total && !msg ? '<span class="fch">Shuffle the deck to go again.</span>' : ''}</div>`;
      btns.forEach(b => b.hidden = true); $('fcRestart').hidden = false; return;
    }
    $('fcRestart').hidden = true; btns[0].hidden = flipped; btns[1].hidden = btns[2].hidden = !flipped;
    c.classList.toggle('back', flipped);
    c.innerHTML = flipped
      ? `<div class="fcb">${cur.back.length > 1 ? `<ul>${cur.back.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : `<b class="fcbig">${esc(cur.back[0])}</b>`}<span class="fcs">${esc(cur.src)}</span></div>`
      : `<div class="fcf"><b class="fcbig">${esc(cur.front)}</b><span class="fch">${esc(cur.hint)}</span><span class="fcs">${esc(cur.src)}</span></div>`;
  }
  function flip() { if (cur) { flipped = !flipped; paint(); } }

  /* ---------- printable cards ---------- */
  function printHTML(v) {
    const cards = deck(v === 'seen' && !deck('seen').length ? 'all' : v);
    const cell = (c, back) => back
      ? `<td class="b">${c.back.length > 1 ? `<ul>${c.back.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : `<div class="big">${esc(c.back[0])}</div>`}<div class="src">${esc(c.src)}</div></td>`
      : `<td class="f"><div class="big">${esc(c.front)}</div><div class="hint">${esc(c.hint)}</div><div class="src">${esc(c.src)}</div></td>`;
    let rows = '';
    for (const c of cards) rows += `<tr>${cell(c, false)}${cell(c, true)}</tr>`;
    return `<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>Shape & Chance revision cards</title><style>
      body{font-family:Arial,Helvetica,sans-serif;margin:20px;color:#111}h1{font-size:18pt;margin:0 0 4px}.sub{color:#555;margin:0 0 12px}
      table{border-collapse:collapse;width:100%}td{border:1px dashed #888;width:50%;height:120px;padding:10px 12px;vertical-align:middle;page-break-inside:avoid}
      tr{page-break-inside:avoid}.f{text-align:center}.big{font-size:15pt;font-weight:bold}.hint{color:#444;margin-top:6px}.src{color:#888;font-size:8.5pt;margin-top:8px}
      ul{margin:0;padding-left:18px}li{margin:2px 0}</style></head><body>
      <h1>Shape &amp; Chance: revision cards</h1><p class="sub">${esc(deckTitle(v))} · ${cards.length} cards · Cut along the dashed lines and fold each card in half: question on the front, answer on the back.</p>
      <table>${rows}</table></body></html>`;
  }

  function init() {
    if ($('fcSel')) {
      $('fcSel').innerHTML = options(true);
      const P = prog(); if (!eps().some(e => P.w[e.n] || P.p[e.n])) $('fcSel').value = 'all';
      $('fcSel').addEventListener('change', start);
      $('fcCard').addEventListener('click', flip);
      $('fcCard').addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } });
      $('fcFlip').addEventListener('click', flip);
      $('fcGot').addEventListener('click', () => { done++; next(); });
      $('fcAgain').addEventListener('click', () => { if (cur) Q.splice(Math.min(Q.length, 3), 0, cur); next(); });
      $('fcRestart').addEventListener('click', start);
      start();
    }
    if ($('dlCardSel')) $('dlCardSel').innerHTML = options(true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.SC_FLASH = { deck, cardsFor, printHTML, deckTitle };
})();
