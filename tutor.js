/* Shape & Chance: "Ask a champion" chat panel (stage 1, text only).
   On the website it talks to /api/tutor (which holds the API key). Inside the Claude artifact it uses
   the artifact's own "ask Claude" capability instead, for testing by the account owner. */
(function () {
  'use strict';
  const CORE = window.TUTOR_CORE;
  if (!CORE) return;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* "ask Claude" inside an artifact: start asking early, it can take a while to answer */
  const samplePromise = (window.claude && typeof window.claude.use === 'function') ? window.claude.use('sample').catch(() => null) : Promise.resolve(null);

  let epN = null, champ = null, msgs = [], busy = false;

  const css = `
  #tutor{position:fixed;right:16px;bottom:16px;z-index:60;width:min(400px,calc(100vw - 32px));height:min(600px,calc(100vh - 32px));display:flex;flex-direction:column;background:#fffaf2;color:#1d1630;border:3px solid #1d1630;border-radius:14px;box-shadow:6px 6px 0 #1d1630;font:15px/1.45 "M PLUS Rounded 1c",system-ui,sans-serif}
  #tutor[hidden]{display:none}
  #tutor .th{display:flex;align-items:center;gap:10px;padding:10px 12px;background:#1d1630;color:#fff;border-radius:10px 10px 0 0}
  #tutor .th img{width:44px;height:44px;border-radius:50%;border:2px solid #ffd23f;background:#2a1a58;object-fit:cover}
  #tutor .th b{display:block;font-size:16px;color:#fff}
  #tutor .th small{color:#ffd23f;font-size:12px}
  #tutor .th button{margin-left:auto;background:#fff;color:#1d1630;border:0;border-radius:8px;padding:6px 10px;font-weight:700;cursor:pointer}
  #tutor .tlog{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px}
  #tutor .tm{max-width:86%;padding:8px 11px;border-radius:12px;white-space:pre-wrap;color:#1d1630}
  #tutor .tm.c{background:#fff;border:2px solid #1d1630;align-self:flex-start}
  #tutor .tm.u{background:#ffd23f;border:2px solid #1d1630;align-self:flex-end}
  #tutor .tm.care{background:#e8f4ff;border:2px solid #1f6fd1}
  #tutor .tm.err{background:#ffe6e6;border:2px dashed #c8102e;align-self:center;font-size:13px}
  #tutor .tm.wait{opacity:.7;font-style:italic}
  #tutor .tchips{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px 8px}
  #tutor .tchips button{background:#fff;color:#1d1630;border:2px solid #1d1630;border-radius:999px;padding:4px 10px;font-size:13px;cursor:pointer}
  #tutor form{display:flex;gap:8px;padding:10px 12px;border-top:2px solid #1d1630}
  #tutor input{flex:1;min-width:0;border:2px solid #1d1630;border-radius:8px;padding:8px;font:inherit;background:#fff;color:#1d1630}
  #tutor form button{background:#c8102e;color:#fff;border:0;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer}
  #tutor button:disabled{opacity:.5;cursor:default}
  #tutor .tnote{padding:0 12px 10px;font-size:11.5px;color:#5a5070}
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const box = document.createElement('div');
  box.id = 'tutor'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Ask a champion');
  box.innerHTML = `<div class="th"><img alt=""><div><b></b><small>AI tutor</small></div><button type="button" id="tclose">Close</button></div>
    <div class="tlog" id="tlog" aria-live="polite"></div>
    <div class="tchips" id="tchips"></div>
    <form id="tform" autocomplete="off"><input id="tin" maxlength="${CORE.MAX_CHARS}" placeholder="Type your question…" aria-label="Your message"><button id="tsend">Send</button></form>
    <div class="tnote">This champion is an AI, not a real person, and can make mistakes. Check anything important with your teacher.</div>`;
  document.body.appendChild(box);

  function icon(id) {
    try { if (window.S80 && S80.portrait) { const p = S80.portrait(id); if (typeof p === 'string') return p; } } catch (e) { }
    return id === 'akane' ? 'art/akano_icon.png' : `art/${id}_icon.png`;
  }

  function context() {
    const q = window.QUEST && QUEST.tutorCtx && QUEST.tutorCtx();
    if (!q || !q.ep) return null;
    const ep = q.ep;
    const notes = ep.sc.filter(s => s.w === 'A').map(s => '- ' + s.s + (s.l ? ' [board: ' + s.l.map(l => String(l[0]).replace(/^[!>]/, '')).join('; ') + ']' : '')).join('\n');
    const yt = q.yt ? {
      q: q.yt.c.q,
      steps: q.yt.c.steps.map(s => Array.isArray(s) ? s[0] + '___' + s[2] : s).join(' | '),
      answer: String(q.yt.ans), attempts: q.yt.att || [], done: q.yt.done
    } : null;
    return { champ, episode: ep.name, technique: ep.tech, notes, scene: q.scene && q.scene.s, yourTurn: yt };
  }

  function add(kind, text) {
    const d = document.createElement('div');
    let t = text;
    if (kind === 'c' && /^\s*\[CARE\]/.test(t)) { t = t.replace(/^\s*\[CARE\]\s*/, ''); d.className = 'tm c care'; }
    else d.className = 'tm ' + kind;
    d.textContent = t;
    $('tlog').appendChild(d); $('tlog').scrollTop = $('tlog').scrollHeight;
    return d;
  }

  function chips() {
    const ctx = context(), hasYT = ctx && ctx.yourTurn && !ctx.yourTurn.done;
    const list = hasYT ? ['Give me a hint', 'Why is my answer wrong?', 'Explain the key idea again'] : ['Explain the key idea again', 'Show me an example', 'Give me a question to try'];
    $('tchips').innerHTML = list.map(c => `<button type="button">${esc(c)}</button>`).join('');
  }

  async function ask(messages, ctx) {
    const sample = await Promise.race([samplePromise, new Promise(r => setTimeout(() => r(null), 1500))]);
    if (sample) {
      const input = messages.map((m, i) => ({ role: m.role, content: i === 0 ? `<tutoring_rules>\n${CORE.buildSystem(ctx)}\n</tutoring_rules>\n\nThe student says: ${m.content}` : m.content }));
      const r = await sample(input, {
        modelTier: 'quick', cache: false,
        tools: [{ name: 'calculate', description: CORE.TOOLS[0].description, inputSchema: CORE.TOOLS[0].input_schema, execute: inp => CORE.runTool('calculate', inp) }]
      });
      return r.text;
    }
    const r = await fetch('api/tutor', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages, context: ctx }) });
    let j = {}; try { j = await r.json(); } catch (e) { }
    if (!r.ok) throw new Error(j.error || 'The tutor isn\'t available here yet.');
    return j.text;
  }

  async function send(text) {
    text = String(text || '').trim().slice(0, CORE.MAX_CHARS);
    if (!text || busy) return;
    if (msgs.filter(m => m.role === 'user').length >= CORE.MAX_TURNS) { add('err', 'That\'s a lot of questions for one go. Take a break, then come back to it.'); return; }
    const ctx = context(); if (!ctx) return;
    busy = true; $('tsend').disabled = true;
    msgs.push({ role: 'user', content: text }); add('u', text);
    const w = add('c wait', CORE.CHAMPS[champ].name + ' is thinking…');
    try {
      const reply = (await ask(msgs, ctx) || '').trim() || 'Can you ask me that another way?';
      w.remove(); msgs.push({ role: 'assistant', content: reply }); add('c', reply);
    } catch (e) {
      w.remove(); msgs.pop();
      add('err', (e && e.code === 'not_granted') ? 'The tutor needs permission to ask Claude. Try again and allow it.' : (e && e.message) || 'Something went wrong. Try again.');
    }
    busy = false; $('tsend').disabled = false; chips(); $('tin').focus();
  }

  function open(prefill) {
    const q = window.QUEST && QUEST.tutorCtx && QUEST.tutorCtx();
    if (!q || !q.ep || !CORE.EPISODES[q.ep.n]) return;
    if (epN !== q.ep.n) {
      epN = q.ep.n; champ = CORE.EPISODES[epN]; msgs = [];
      const c = CORE.CHAMPS[champ];
      box.querySelector('.th img').src = icon(champ);
      box.querySelector('.th b').textContent = 'Ask ' + c.name;
      $('tlog').innerHTML = '';
      add('c', `I'm ${c.name}, or an AI version of me. Ask me anything about "${q.ep.name}". I'll help you work it out rather than just tell you.`);
    }
    box.hidden = false; chips();
    if (prefill) send(prefill); else $('tin').focus();
  }

  $('tclose').addEventListener('click', () => { box.hidden = true; });
  $('tform').addEventListener('submit', e => { e.preventDefault(); const v = $('tin').value; $('tin').value = ''; send(v); });
  $('tchips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) send(b.textContent); });
  document.addEventListener('click', e => {
    if (e.target.closest('#qask')) open();
    else if (e.target.closest('#ytask')) open('Give me a hint');
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) box.hidden = true; });

  window.TUTOR = {
    on: n => !!CORE.EPISODES[n],
    name: n => CORE.EPISODES[n] ? CORE.CHAMPS[CORE.EPISODES[n]].name : '',
    /* called by the episode player whenever the scene changes */
    onScene(n) { const b = $('qask'); if (b) { b.hidden = !CORE.EPISODES[n]; b.textContent = 'Ask ' + (CORE.EPISODES[n] ? CORE.CHAMPS[CORE.EPISODES[n]].name : ''); } },
    open, close: () => { box.hidden = true; }
  };
})();
