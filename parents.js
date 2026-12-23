/* Shape & Chance: Parents & teachers downloads.
   Builds episode scripts, question worksheets (with answer sheets) and the guide as files, in the browser,
   from the same data the app uses, so they always match it. Word files are HTML that Word opens (.doc). */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const STR = {
    num: ['Number', 'Riku'], alg: ['Algebra', 'Daichi'], rat: ['Ratio, proportion and rates of change', 'Hikari & Kage'],
    geo: ['Geometry and measures', 'Akano'], pro: ['Probability', 'Mei'], sta: ['Statistics', 'Sora']
  };
  const ORDER = ['num', 'alg', 'rat', 'geo', 'pro', 'sta'];
  const downloadsP = (window.claude && typeof window.claude.use === 'function') ? window.claude.use('downloads').catch(() => null) : Promise.resolve(null);

  const eps = () => (window.QUEST && QUEST.EPS) || [];
  const epLabel = e => `${STR[e.t][1]} · ${e.side ? 'Side quest' : 'Episode'} ${e.no}: ${e.name}`;
  const today = () => new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  /* ---------- choosing episodes ---------- */
  function fillSelect(sel, withStrands) {
    const o = ['<option value="all">All topics</option>'];
    for (const t of ORDER) {
      const list = eps().filter(e => e.t === t);
      if (!list.length) continue;
      o.push(`<optgroup label="${esc(STR[t][0])} (${esc(STR[t][1])})">`);
      if (withStrands) o.push(`<option value="t:${t}">All of ${esc(STR[t][1])}'s episodes</option>`);
      for (const e of list) o.push(`<option value="e:${e.n}">${esc(epLabel(e))}</option>`);
      o.push('</optgroup>');
    }
    sel.innerHTML = o.join('');
  }
  function chosen(v) {
    if (v === 'all') return ORDER.flatMap(t => eps().filter(e => e.t === t));
    if (v.startsWith('t:')) return eps().filter(e => e.t === v.slice(2));
    const n = +v.slice(2); return eps().filter(e => e.n === n);
  }
  const chosenTitle = v => v === 'all' ? 'All topics' : v.startsWith('t:') ? `${STR[v.slice(2)][0]} (${STR[v.slice(2)][1]})` : epLabel(chosen(v)[0]);

  /* ---------- files ---------- */
  const CSS = `body{font-family:Arial,Helvetica,sans-serif;font-size:11pt;color:#111;line-height:1.4;margin:24px}
  h1{font-size:20pt;margin:0 0 4px}h2{font-size:15pt;margin:22px 0 6px;page-break-after:avoid}h3{font-size:12pt;margin:14px 0 4px}
  .sub{color:#555;margin:0 0 14px}table{border-collapse:collapse;width:100%;margin:6px 0 12px}
  th,td{border:1px solid #bbb;padding:5px 7px;vertical-align:top;text-align:left}th{background:#eee}
  .who{white-space:nowrap;font-weight:bold}.n{color:#777;width:28px}.brd{color:#333;font-size:10pt}
  .q{margin:0 0 16px;page-break-inside:avoid}.q .num{font-weight:bold}.opts{margin:6px 0 0 22px}
  .line{border-bottom:1px solid #999;height:26px;width:60%;margin-top:6px}.fig svg{max-width:260px;height:auto;display:block;margin:6px 0}
  .pb{page-break-before:always}.ex{color:#333}.name{margin:0 0 16px}`;
  function wrapDoc(title, body) {
    return `<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${CSS}</style></head><body>${body}</body></html>`;
  }
  async function save(base, html, kind) {
    const word = kind === 'doc', filename = base.replace(/[^\w &().,-]+/g, '').replace(/\s+/g, '_') + (word ? '.doc' : '.html');
    return saveBlob(filename, new Blob(['\ufeff' + html], { type: word ? 'application/msword' : 'text/html' }));
  }
  async function saveBlob(filename, blob) {
    const d = await Promise.race([downloadsP, new Promise(r => setTimeout(() => r(null), 1500))]);
    if (d) { try { await d.save({ filename, data: blob }); return true; } catch (e) { if (e && e.code === 'not_granted') return false; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    return true;
  }
  function status(id, msg) { const s = $(id); if (s) { s.textContent = msg; clearTimeout(s._t); s._t = setTimeout(() => { s.textContent = ''; }, 6000); } }

  /* ---------- episode scripts ---------- */
  function speaker(e, s) {
    if (s.w === 'N') return 'Narrator';
    if (s.w === 'K') return 'Kuzure';
    if (s.w === 'C') return s.who || 'Villager';
    if (e.t === 'rat') return s.w === 'B' ? 'Kage' : 'Hikari';
    return STR[e.t][1];
  }
  function scriptHTML(list, title) {
    let h = `<h1>Shape &amp; Chance: episode scripts</h1><p class="sub">${esc(title)} · ${esc(today())}</p>`;
    for (const e of list) {
      h += `<h2>${esc(epLabel(e))}</h2><p class="sub">${esc(STR[e.t][0])} · Technique: ${esc(e.tech)} (${esc(e.type)})</p>`;
      h += '<table><tr><th class="n">#</th><th>Speaker</th><th>Line</th><th>On the board</th></tr>';
      let i = 0;
      for (const s of e.sc) {
        if (!s.s) continue; i++;
        const brd = (s.l || []).map(l => esc(String(l[0]).replace(/^[!>]/, ''))).join('<br>');
        const vid = s.v && s.v[0] === 'vid' ? '<br><i>[Key-idea video]</i>' : '';
        h += `<tr><td class="n">${i}</td><td class="who">${esc(speaker(e, s))}</td><td>${esc(s.s)}${vid}</td><td class="brd">${brd}</td></tr>`;
      }
      h += '</table>';
      try { const y = QUEST.YT[e.n] && QUEST.YT[e.n](); if (y) h += `<h3>Your Turn (example; the numbers change each time)</h3><p>${esc(y.q)}</p><ol>${y.steps.map(st => `<li>${Array.isArray(st) ? esc(st[0]) + '<b>' + esc(QUEST.YM ? QUEST.YM(st[1]) : st[1]) + '</b>' + esc(st[2]) : esc(st)}</li>`).join('')}</ol>`; } catch (err) { }
    }
    return wrapDoc('Shape & Chance episode scripts', h);
  }

  /* ---------- question worksheets ---------- */
  function makeQuestions(list, count, written, chal) {
    const out = [], seen = new Set();
    let tries = 0, k = 0;
    while (out.length < count && tries < count * 40) {
      tries++;
      const e = list[k++ % list.length], gens = (chal ? QUEST.CH : QUEST.QG)[e.n];
      if (!gens || !gens.length) continue;
      let q; try { q = gens[Math.floor(Math.random() * gens.length)](); } catch (err) { continue; }
      if (!q || !q.q || seen.has(q.q)) continue;
      seen.add(q.q);
      let fig = ''; try { fig = q.fig || (window.QF && QF.auto ? QF.auto(q.q) : '') || ''; } catch (err) { }
      const typedOK = written && QUEST.kindOf(q.a, e.t) && !q.list;
      out.push({ e, q, fig: /^<svg/.test(String(fig).trim()) ? fig : '', mc: !typedOK || (written && q.list) });
    }
    return out;
  }
  function worksheetHTML(v, count, written, answers, chal) {
    const list = chosen(v), qs = makeQuestions(list, count, written, chal), L = 'ABCD';
    let h = `<h1>Shape &amp; Chance: ${chal ? 'challenge' : 'practice'} questions</h1><p class="sub">${esc(chosenTitle(v))} · ${qs.length} questions · ${written ? 'write your answers' : 'multiple choice'} · ${esc(today())}</p>`;
    h += '<p class="name">Name: ______________________________ &nbsp; Date: ______________</p>';
    qs.forEach((x, i) => {
      h += `<div class="q"><div><span class="num">${i + 1}.</span> ${esc(x.q.q)}</div>`;
      if (x.fig) h += `<div class="fig">${x.fig}</div>`;
      if (x.mc && x.q.opts) h += `<div class="opts">${x.q.opts.map((o, j) => `<div>${L[j]}. ${esc(o)}</div>`).join('')}</div>`;
      else h += '<div class="line"></div>';
      h += '</div>';
    });
    if (answers) {
      h += `<h2 class="pb">Answers</h2><table><tr><th class="n">#</th><th>Answer</th><th>Worked answer</th><th>Episode</th></tr>`;
      qs.forEach((x, i) => {
        const letter = x.mc && x.q.opts ? L[x.q.opts.indexOf(x.q.a)] + '. ' : '';
        h += `<tr><td class="n">${i + 1}</td><td><b>${esc(letter + x.q.a)}</b></td><td class="ex">${esc(x.q.ex || '')}</td><td class="brd">${esc(epLabel(x.e))}</td></tr>`;
      });
      h += '</table>';
    }
    return wrapDoc('Shape & Chance practice questions', h);
  }

  /* ---------- the guide ---------- */
  function guideHTML() {
    const g = $('guideBody'); if (!g) return '';
    const c = g.cloneNode(true);
    c.querySelectorAll('details').forEach(d => { const h = document.createElement('h2'); h.textContent = d.querySelector('summary').textContent; d.querySelector('summary').remove(); d.replaceWith(h, ...d.childNodes); });
    return wrapDoc('How to use Shape & Chance', `<h1>How to use Shape &amp; Chance</h1><p class="sub">A guide for pupils, parents and teachers · ${esc(today())}</p>${c.innerHTML}`);
  }

  /* ---------- wiring ---------- */
  function init() {
    if (!$('dlScriptSel')) return;
    fillSelect($('dlScriptSel'), true); fillSelect($('dlWsSel'), true);
    document.addEventListener('click', async ev => {
      const b = ev.target.closest('[data-dl]'); if (!b) return;
      const [what, kind] = b.dataset.dl.split(':');
      b.disabled = true;
      try {
        if (what === 'script') {
          const v = $('dlScriptSel').value;
          const ok = await save('Shape and Chance scripts - ' + chosenTitle(v), scriptHTML(chosen(v), chosenTitle(v)), kind);
          status('dlScriptMsg', ok ? 'Download started.' : 'Download was not allowed.');
        } else if (what === 'ws') {
          const v = $('dlWsSel').value, n = +$('dlWsN').value, style = $('dlWsStyle').value, chal = style === 'chal', written = style !== 'mc', ans = $('dlWsAns').checked;
          const ok = await save('Shape and Chance questions - ' + chosenTitle(v), worksheetHTML(v, n, written, ans, chal), kind);
          status('dlWsMsg', ok ? 'Download started. Each download has new questions.' : 'Download was not allowed.');
        } else if (what === 'cards') {
          const v = $('dlCardSel').value, F = window.SC_FLASH;
          const ok = F ? await save('Shape and Chance revision cards - ' + F.deckTitle(v), F.printHTML(v), kind) : false;
          status('dlCardMsg', ok ? 'Download started.' : 'Download was not allowed.');
        } else if (what === 'guide') {
          const ok = await save('How to use Shape and Chance', guideHTML(), kind);
          status('dlGuideMsg', ok ? 'Download started.' : 'Download was not allowed.');
        }
      } catch (e) { console.error(e); status(what === 'ws' ? 'dlWsMsg' : what === 'script' ? 'dlScriptMsg' : 'dlGuideMsg', 'Sorry, that download failed. Try again.'); }
      b.disabled = false;
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.SC_DOWNLOADS = { saveBlob, scriptHTML, worksheetHTML, guideHTML, chosen };
})();
