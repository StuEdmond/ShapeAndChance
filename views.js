/* Shape & Chance: screens. Turns the page's sections into separate screens with a home dashboard, a phone tab bar and settings.
   Any scrollIntoView() or #link to something on another screen opens that screen first, so older code needn't know about screens. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), Q = window.QUEST, root = document.documentElement;
  if (!Q || !$('home')) { root.classList.add('ready'); return; }
  const ORD = ['num', 'alg', 'rat', 'geo', 'pro', 'sta'], TN = { num: 'Number', alg: 'Algebra', rat: 'Ratio', geo: 'Geometry', pro: 'Probability', sta: 'Statistics' };
  const V = { home: ['home'], quest: ['quest'], num: ['num', 'numq'], alg: ['alg', 'algq'], rat: ['rat', 'ratq'], geo: ['geo', 'geoq'], pro: ['pro', 'proq'], sta: ['sta', 'staq'], training: ['training'], arena: ['arena'], explore: ['explore'], progress: ['progress'], cast: ['cast', 'cover'], kuzure: ['kuzure'], guide: ['guide'] };
  const TAB = { home: 'home', quest: 'quest', num: 'quest', alg: 'quest', rat: 'quest', geo: 'quest', pro: 'quest', sta: 'quest', training: 'training', arena: 'training', explore: 'explore', progress: 'progress', cast: 'cast', kuzure: 'cast', guide: 'guide' };
  const NAME = { home: 'Home', quest: 'Quest Map', training: 'Practise', arena: 'Battle Arena', explore: 'Explore', progress: 'My progress', cast: 'Story', kuzure: 'Villains', guide: 'Parents & teachers' };
  const OF = {}; Object.entries(V).forEach(([v, L]) => L.forEach(id => { OF[id] = v; }));
  const secs = [...document.querySelectorAll('body>section,body>header')]; let cur = null, prev = 'home';
  const reduce = () => matchMedia('(prefers-reduced-motion:reduce)').matches || root.classList.contains('calm');
  const native = Element.prototype.scrollIntoView;
  const viewOf = el => { const s = el && el.closest('body>section,body>header'); return s ? OF[s.id] : null; };

  function show(v, push) {
    if (!V[v]) v = 'home'; if (v === cur) return false;
    if (cur && cur !== 'arena') prev = cur; if (cur && viewOf($('qplayer')) !== v) Q.pausePlayer();
    if (cur === 'arena' && window.SCB && SCB.over) $('arenaBox').hidden = true;
    cur = v; secs.forEach(s => s.classList.toggle('v-off', !V[v].includes(s.id)));
    document.querySelectorAll('.topnav a,#tabs a').forEach(a => { const on = (a.closest('#tabs') ? TAB[v] : v === 'arena' ? 'arena' : TAB[v]) === a.getAttribute('href').slice(1); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
    $('subnav').hidden = TAB[v] !== 'quest'; $('subnav').querySelectorAll('a').forEach(a => { const on = a.getAttribute('href') === '#' + v; on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); if (on && a.parentNode.scrollWidth > a.parentNode.clientWidth) a.parentNode.scrollLeft = a.offsetLeft - 60; });
    document.title = (NAME[v] || TN[v]) + ' · Shape & Chance';
    if (push) { try { history.pushState(null, '', '#' + v); } catch (e) { /* no history here */ } }
    if (v === 'home') home(); if (v === 'progress') progress(); if (v === 'training') { Q.paintTrain(); cards(); }
    window.dispatchEvent(new Event('resize')); return true;
  }
  Element.prototype.scrollIntoView = function (o) { const v = viewOf(this), ch = v && show(v, true); if (ch) { o = Object.assign({}, typeof o === 'object' ? o : {}, { behavior: 'auto' }); if (V[v].includes(this.id)) { scrollTo(0, 0); return; } } native.call(this, o); };
  function route(h, push) { const id = (h || '').replace(/^#/, '') || 'home', el = $(id); if (V[id]) { show(id, push); scrollTo(0, 0); return; } const v = viewOf(el); if (v) { show(v, push); native.call(el, { block: 'start' }); } else if (!cur) show('home'); }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || a.dataset.replay || a.dataset.lab) return; const h = a.getAttribute('href'); if (h.length < 2) return;
    e.preventDefault(); const same = cur === h.slice(1); if (h === '#explore') explore('labs', true); route(h, !same); if (a.closest('#tabs,.topnav') || V[h.slice(1)]) { const m = V[cur][0] && $(V[cur][0]).querySelector('h2'); if (m) { m.tabIndex = -1; m.focus({ preventScroll: true }); } }
  });
  addEventListener('popstate', () => route(location.hash)); addEventListener('hashchange', () => { if (location.hash.slice(1) !== cur) route(location.hash); });

  /* ---------- tab bar, topic strip, settings ---------- */
  const IC = { home: '<path d="M4 11.5L12 5l8 6.5V20h-5.5v-5h-5v5H4z"/>', quest: '<path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14"/>', training: '<path d="M5 19L19 5M15 5h4v4M5 5l14 14M5 9V5h4"/>', explore: '<path d="M9 4h6M10 4v5L5 18a2 2 0 0 0 2 2.5h10A2 2 0 0 0 19 18L14 9V4M7.5 14h9"/>', progress: '<path d="M5 20V12M12 20V5M19 20V9M3 20h18"/>' };
  const tabs = document.createElement('nav'); tabs.id = 'tabs'; tabs.setAttribute('aria-label', 'Main');
  tabs.innerHTML = [['home', 'Home'], ['quest', 'Learn'], ['training', 'Practise'], ['explore', 'Explore'], ['progress', 'Progress']].map(([h, n]) => `<a href="#${h}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[h]}</svg>${n}</a>`).join(''); document.body.appendChild(tabs);
  const sub = document.createElement('nav'); sub.id = 'subnav'; sub.setAttribute('aria-label', 'Topics'); sub.innerHTML = `<div class="wrap"><a href="#quest">Quest Map</a>${ORD.map(t => `<a href="#${t}">${TN[t]}</a>`).join('')}</div>`; document.querySelector('.bar').after(sub);
  const pref = (k, v) => { try { if (v === undefined) return localStorage.getItem('shapechance-' + k); localStorage.setItem('shapechance-' + k, v); } catch (e) { /* private window */ } return null; };
  const dlg = document.createElement('dialog'); dlg.id = 'setDlg'; dlg.setAttribute('aria-label', 'Settings');
  const seg = (k, l, o) => `<fieldset><legend>${l}</legend><div class="segc">${o.map(([v, n]) => `<label><input type="radio" name="${k}" value="${v}"><span>${n}</span></label>`).join('')}</div></fieldset>`;
  dlg.innerHTML = `<div class="setin"><div class="sethead"><h2>Settings</h2><button type="button" class="ghost" data-setx>Close</button></div>${seg('size', 'Text size', [['1', 'Normal'], ['1.12', 'Large'], ['1.25', 'Largest']])}${seg('font', 'Letters', [['std', 'Standard'], ['easy', 'Easier to read']])}${seg('theme', 'Colours', [['auto', 'Automatic'], ['light', 'Light'], ['dark', 'Dark']])}${seg('anim', 'Animations', [['full', 'Full'], ['light', 'Light']])}${seg('calm', 'Battle movement', [['no', 'Normal'], ['yes', 'Calm']])}<div class="setlinks"><a href="#cast">Meet the cast</a><a href="#arena">Battle Arena</a><a href="#final">Final Battle</a><a href="#guide">Parents &amp; teachers</a><a href="#progress">My progress</a></div></div>`;
  document.body.appendChild(dlg);
  const theme0 = root.getAttribute('data-theme');
  function apply() {
    const z = pref('size') || '1'; document.body.style.zoom = z === '1' ? '' : z; root.classList.toggle('easy', pref('font') === 'easy'); root.classList.toggle('calm', pref('calm') === 'yes'); const t = pref('theme'); if (t === 'light' || t === 'dark') root.setAttribute('data-theme', t); else if (t === 'auto') theme0 ? root.setAttribute('data-theme', theme0) : root.removeAttribute('data-theme');
    const now = { size: z, font: pref('font') || 'std', theme: t || 'auto', anim: window.S80 ? S80.mode : 'full', calm: pref('calm') || 'no' }; Object.entries(now).forEach(([k, v]) => { const i = dlg.querySelector(`input[name="${k}"][value="${v}"]`); if (i) i.checked = true; });
  }
  dlg.addEventListener('change', e => { const { name, value } = e.target; if (name === 'anim') { if (window.S80 && S80.mode !== value) $('animTog').click(); } else pref(name, value); apply(); });
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-setx],a')) dlg.close(); });
  $('setBtn').addEventListener('click', () => { apply(); dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', ''); });

  /* ---------- home ---------- */
  const P = () => Q.prog(), face = f => window.S80 ? `<img src="${S80.portrait(f)}" alt="">` : SC.face(f), names = { num: 'Riku', alg: 'Daichi', rat: 'Hikari & Kage', geo: 'Akano', pro: 'Mei', sta: 'Sora' };
  const ring = (a, b) => { const c = 2 * Math.PI * 34, k = b ? a / b : 0; return `<svg class="ring" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" fill="none" stroke="currentColor" stroke-opacity=".15" stroke-width="7"/><circle cx="40" cy="40" r="34" fill="none" stroke="var(--rc)" stroke-width="7" stroke-linecap="${k ? 'round' : 'butt'}" stroke-dasharray="${(c * k).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 40 40)"/></svg>`; };
  function nextUp() {
    const p = P(), E = Q.EPS, last = E.filter(e => p.w[e.n] && !p.p[e.n]);
    if (last.length) { const e = last.sort((a, b) => ((p.st || {})[b.n] || { t: 0 }).t - ((p.st || {})[a.n] || { t: 0 }).t)[0]; return { e, k: 'Finish what you started', t: `Win the practice battle for ${e.tech}`, b: `<button data-prac="${e.n}">Practice battle</button><button class="ghost" data-play="${e.n}">Watch again</button>` }; }
    const dull = E.filter(e => p.p[e.n] && Q.sharp(e.n) === 'dull'); if (dull.length >= 3 && p.pd !== Q.today()) return { e: dull[0], k: 'Keep your blades sharp', t: `${dull.length} techniques have gone dull`, b: '<button data-patrol>Start the Daily Patrol</button>' };
    const w = p.lt && ORD.includes(p.lt) ? p.lt : (p.sp || {}).f || 'geo', list = [w, ...ORD.filter(t => t !== w)]; for (const t of list) { const s = ((p.sp || {}).t || {})[t], L = E.filter(e => e.t === t && !p.p[e.n]), e = L.find(x => s && x.n === s) || L.find(x => !x.side && (!s || x.n > s)) || L[0]; if (e) return { e, k: `Next with ${names[t]}`, t: `${e.side ? 'Side quest' : 'Episode'} ${e.no}: ${e.name}`, b: `<button data-play="${e.n}">Watch it</button><a class="btn ghostb" href="#${t}">All ${TN[t]}</a>` }; }
    return { e: E[0], k: 'Every technique mastered', t: 'Now take on the challenge battles', b: '<button data-chal="0">Mixed challenge</button>' };
  }
  function goal(done, t, s, b) { return `<li class="${done ? 'ok' : ''}"><span class="tick" aria-hidden="true">${done ? '✓' : ''}</span><span><b>${t}</b><small>${done ? 'Done' : s}</small></span>${done ? '' : b}</li>`; }
  function home() {
    const p = P(), fresh = !Object.keys(p.w || {}).length && !Object.keys(p.p || {}).length && !p.sp, d = Q.day(), five = (p.d5 || {}).d === Q.today(), st = Q.d5Streak(), n = nextUp(), f = Q.TP[n.e.t];
    const all = [five, d.q >= 10, d.e >= 1].every(Boolean); if (all && !d.b) { d.b = 1; p.xp = (p.xp || 0) + 30; Q.save(); Q.paintRank(); }
    const hero = fresh ? `<div class="hero box"><div class="hpic">${face('akane')}</div><div><span class="kick">Year 9 maths, as an anime</span><h1>Shape &amp; Chance</h1><p>Six champions. One Mistake Demon. Watch an episode, learn a technique, then use it to win a battle.</p><div class="row"><button data-play="1">Watch the first episode</button><button class="ghost" data-place>Find my starting point</button></div><small class="hnote">The first episode takes about 3 minutes. Finding your starting point is 18 quick questions.</small></div></div>`
      : `<div class="hero box ${n.e.t}"><div class="hpic">${face(f.face)}${f.face2 ? face(f.face2) : ''}</div><div><span class="kick">${n.k}</span><h1>${n.t}</h1><div class="row">${n.b}</div></div></div>`;
    $('homeBox').innerHTML = `${hero}<div class="hgrid"><div class="box today"><h2>Today</h2><ul>${goal(five, 'Daily 5', 'Five quick mixed questions', '<button class="ghost" data-d5>Start</button>')}${goal(d.q >= 10, '10 right answers', `${d.q} of 10 so far`, '<a class="btn ghostb" href="#training">Practise</a>')}${goal(d.e >= 1, 'One new thing', 'Watch an episode or master a technique', '<a class="btn ghostb" href="#quest">Learn</a>')}</ul><p class="tfoot">${all ? 'All three done: +30 XP. 見事!' : 'Do all three for 30 bonus XP.'}${st ? ` Daily 5 streak: <b>${st} day${st > 1 ? 's' : ''}</b>.` : ''}</p></div>
      <div class="box quick"><h2>Quick picks</h2><div class="qp"><button class="ghost" data-chal="0"><b>Mixed challenge</b><small>Five harder questions</small></button><a href="#explore"><b>Maths labs</b><small>Drag it, slide it, see it</small></a><a href="#flash"><b>Flashcards</b><small>The facts to know by heart</small></a>${fresh || !p.sp ? '<button class="ghost" data-place><b>Starting point</b><small>18 questions to find where to begin</small></button>' : '<a href="#arena"><b>Battle Arena</b><small>Ten questions, any champion</small></a>'}</div></div></div>
      <h2 class="hh">Your six quests</h2><div class="rings">${ORD.map(t => { const E = Q.EPS.filter(e => e.t === t), m = E.filter(e => p.p[e.n]).length, T = Q.TP[t]; return `<a class="rcard ${t}" href="#${t}"><span class="rp">${ring(m, E.length)}${face(T.face)}</span><b>${TN[t]}</b><small>${names[t]}</small><small>${m} of ${E.length} mastered</small></a>`; }).join('')}</div>
      <p class="hfoot"><a href="#cast">Meet the cast</a> · <a href="#final">The Final Battle</a> · <a href="#guide">Parents &amp; teachers</a></p>`;
  }
  function cards() {
    const c = $('chalCard'), a = $('arenaCard'), p = P(), n = Object.keys(p.ch || {}).length; if (c) c.innerHTML = `<h3>Challenge battles</h3><p>Longer questions that need more than one step, like the last page of a test. Each first-try answer earns 20 XP.</p><p>${n ? `<span class="pill sharp">✦ ${n} won</span>` : 'Master a technique to unlock its own challenge, or try a mix now.'}</p><div class="row"><button data-chal="0">Mixed challenge</button></div>`;
    if (a) a.innerHTML = '<h3>Battle Arena</h3><p>Pick any champion and fight a 10-question battle on their topic.</p><div class="row"><a class="btn" href="#arena">Go to the Arena</a></div>';
  }
  function progress() {
    const p = P(), t = EXTRAS.totals(), xp = (p.xp || 0) + Q.legacyXP(); let r = 0; Q.RANKS.forEach((k, i) => { if (xp >= k[0]) r = i; }); const nx = Q.RANKS[r + 1];
    $('pgRank').innerHTML = `<div><span class="kick">Rank ${r + 1} of ${Q.RANKS.length}</span><b class="dg">${Q.RANKS[r][1]}</b><span>${Q.RANKS[r][2]}</span></div><dl><div><dt>XP</dt><dd>${xp}</dd></div><div><dt>Mastered</dt><dd>${EXTRAS.cnt(p.p)} / ${Q.EPS.length}</dd></div><div><dt>Right first time</dt><dd>${t.r + t.w ? Math.round(t.r / (t.r + t.w) * 100) + '%' : '–'}</dd></div><div><dt>Answered</dt><dd>${t.r + t.w}</dd></div></dl><p>${nx ? `${nx[0] - xp} XP to ${nx[1]} (${nx[2]}).` : 'The highest rank there is.'}</p>`;
    Q.paintTrain(); EXTRAS.paintBadges();
  }
  function explore(k, menu) { document.querySelectorAll('[data-ex]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ex === k))); $('labsBox').hidden = k !== 'labs'; $('wordsBox').hidden = k !== 'words'; if (menu && k === 'labs') LABS.menu(); }
  document.addEventListener('click', e => { const b = e.target.closest('[data-ex]'); if (b) explore(b.dataset.ex, true); const pl = e.target.closest('[data-play],[data-prac]'); if (pl) { const ep = Q.EPS.find(x => x.n === +(pl.dataset.play || pl.dataset.prac)); if (ep) { P().lt = ep.t; Q.save(); } } });

  /* ---------- battle keys: 1 to 4 choose, Enter goes on ---------- */
  document.addEventListener('keydown', e => {
    if (cur !== 'arena' || $('arenaBox').hidden || e.ctrlKey || e.metaKey || e.altKey || !$('calc').hidden || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || dlg.open) return;
    if (/^[1-4]$/.test(e.key)) { const b = document.querySelectorAll('#opts .opt')[+e.key - 1]; if (b && !b.disabled) { e.preventDefault(); b.click(); } }
  });
  new MutationObserver(() => root.classList.toggle('fighting', !$('arenaBox').hidden)).observe($('arenaBox'), { attributes: true, attributeFilter: ['hidden'] });

  new MutationObserver(() => { if (!$('endscr').hidden && SCB.over) native.call($('arenaBox'), { block: 'start', behavior: reduce() ? 'auto' : 'smooth' }); }).observe($('endscr'), { attributes: true, attributeFilter: ['hidden'] });

  /* ---------- go ---------- */
  $('pgSG').appendChild($('sgBox')); $('pgReset').appendChild($('resetRow'));
  window.VIEWS = { show, route, explore, back() { route('#' + (prev || 'home'), true); }, get cur() { return cur; } };
  LABS.init(); WORDS.init(); EXTRAS.saveUI(); EXTRAS.curriculum(); Q.drawMap(); apply(); cards();
  root.classList.add('ready'); route(location.hash);
  document.querySelectorAll('.wrap>h2').forEach(h => { h.style.outline = 'none'; });
})();
