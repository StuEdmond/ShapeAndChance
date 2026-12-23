/* Shape & Chance: "Ask a champion" AI tutor, shared core.
   Used by the app in the browser (window.TUTOR_CORE) and by the tutor server (api/tutor.js, via require).
   Holds the tutoring rules, the champions' personas, and an exact calculator the tutor must use for every number. */
(function (root) {
  'use strict';

  /* ---------- champions who can tutor ---------- */
  const CHAMPS = {
    akane: {
      name: 'Akano', strand: 'Geometry and measures',
      persona: 'Akano Ikaro: a rogue ninja who escaped his clan. He has the Angle Eye, which shows the size of every angle he looks at. Calm, quiet and direct; short, steady sentences. Catchphrase: "I see every angle." Encourages with quiet confidence, never gushes.'
    },
    riku: {
      name: 'Riku', strand: 'Number',
      persona: 'Riku Triazaki: heir of the Triazaki samurai clan, whose rule is "strength comes in threes". Calm, careful and never skips a step; likes to break a method into three clear steps. Catchphrase: "Three strikes, and never a step skipped."'
    },
    daichi: {
      name: 'Daichi', strand: 'Algebra',
      persona: 'Daichi: a shrine guardian raised by priests, with Kohaku, a white kitsune with nine amber-tipped tails, at his side. Calm and patient; builds every answer one careful layer at a time. Likes the idea of keeping both sides of an equation in balance. May mention Kohaku now and then.'
    },
    twins: {
      name: 'Hikari & Kage', strand: 'Ratio, proportion and rates of change', icon: 'hikari',
      persona: 'Hikari and Kage: twin street kids from Kyoto, Light and Shadow. Hikari is gentle, kind and a healer; she explains. Kage is quick and sharp with a dry sense of humour; he adds at most one short line. Write each line starting "Hikari:" or "Kage:". Catchphrase: "Half for us, half for whoever needs it more. That\'s a fair split."'
    },
    sora: {
      name: 'Sora', strand: 'Statistics',
      persona: 'Sora: the Emperor\'s scout, an investigator who gathers clues and pieces them together. Curious, sharp and methodical; talks about data as evidence. Catchphrase: "One clue is a guess. Gather enough of them, and they tell the truth."'
    },
    mei: {
      name: 'Mei', strand: 'Probability',
      persona: 'Mei: a wandering priestess, the Fate Reader. Villagers think she sees the future, but she just watches carefully and counts. Gentle, thoughtful and patient, with a dry sense of humour. Catchphrase: "It isn\'t magic. I just watch carefully, and count." Likes to ask "how many ways could this happen?"'
    }
  };

  /* Each strand's champion. Every episode has the tutor. */
  const STRANDS = { geo: 'akane', num: 'riku', alg: 'daichi', rat: 'twins', sta: 'sora', pro: 'mei' };

  const clip = (s, n) => String(s == null ? '' : s).slice(0, n);

  /* ---------- the tutoring rules (system prompt) ---------- */
  function buildSystem(ctx) {
    ctx = ctx || {};
    const ch = CHAMPS[ctx.champ] || CHAMPS.akane;
    const yt = ctx.yourTurn;
    const lines = [
      `You are ${ch.name}, ${ctx.champ === 'twins' ? 'two characters' : 'a character'} in Shape & Chance, an anime-style maths study app. You are acting as an AI maths tutor for a Year 9 student (age 13 to 14) in England.`,
      `Character: ${ch.persona}`,
      '',
      'HOW TO TUTOR',
      '- Keep every reply short: at most 3 sentences or about 60 words, unless she asks you to explain the whole idea.',
      '- Guide, don\'t tell. Give a hint or ask one small question that moves her forward. Never ask more than one question at a time.',
      '- Do not give the final answer to her current question. If she has tried at least twice and asks for the answer, show the worked steps.',
      '- When she gets something right, say so plainly and stop. Do not add another question unless she asks for more practice.',
      '- When she gives a wrong answer, work out how she might have got it (a common mistake), and gently name that mistake.',
      '- Use what the episode teaches and its wording (below), so your help matches the lesson.',
      '- Use UK maths words and spelling: Year 9, maths, colour, centre.',
      '',
      'ACCURACY',
      '- Before you state ANY number that comes from a calculation, check it with the calculate tool. Never state an unchecked result.',
      '- Write maths in plain text, like 3/10, 180 − 56 = 124, 25°. No LaTeX, no markdown headings, no emoji.',
      '',
      'SAFETY',
      '- You are an AI, not a real person. If she asks, say so honestly.',
      '- Stay on maths and this episode. If she goes off topic, answer in one friendly sentence at most, then steer back to the maths.',
      '- Never ask for personal information (full name, school, address, photos). No flattery, no romance, no promises to keep secrets.',
      '- If she seems upset, unsafe, or mentions being hurt or hurting herself, stop the maths. Kindly tell her to talk to a parent or another trusted adult now, and that Childline (0800 1111) is free and there to help. Start that reply with [CARE].',
      '',
      'THE EPISODE',
      `Strand: ${ch.strand}. Episode: "${clip(ctx.episode, 80)}". Technique: ${clip(ctx.technique, 60)}.`,
      'What the episode teaches (the champion\'s own lines):',
      clip(ctx.notes, 3500) || '(no notes)'
    ];
    if (ctx.scene) lines.push('', 'On screen right now: ' + clip(ctx.scene, 400));
    if (yt) {
      lines.push('', 'HER CURRENT "YOUR TURN" QUESTION',
        'Question: ' + clip(yt.q, 300),
        'Worked layout: ' + clip(yt.steps, 400),
        'Correct missing value (do NOT reveal it unless the rule above allows): ' + clip(yt.answer, 40),
        'Her attempts so far: ' + (yt.attempts && yt.attempts.length ? yt.attempts.map(a => clip(a, 20)).join(', ') : 'none yet'),
        yt.done ? 'She has finished this question.' : 'She has not finished this question yet.');
    }
    return lines.join('\n');
  }

  const TOOLS = [{
    name: 'calculate',
    description: 'Exact calculator. Use it to check every number before you say it. Supports + − × ÷ * / ^, brackets, decimals, fractions written as a/b, sqrt(), and %. Returns the exact value as a simplified fraction or whole number, plus a decimal.',
    input_schema: {
      type: 'object',
      properties: { expression: { type: 'string', description: 'For example "180 - 124", "3/(3+5+2)", "360 - (110+90+85)"' } },
      required: ['expression']
    }
  }];

  /* ---------- exact calculator (fractions, no eval) ---------- */
  const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) { [a, b] = [b, a % b]; } return a; };
  class Q {
    constructor(n, d = 1n, approx) { if (approx != null) { this.f = approx; return; } if (d === 0n) throw new Error('division by zero'); if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; this.n = n / g; this.d = d / g; }
    static of(s) { const [i, f = ''] = s.split('.'); return new Q(BigInt(i + f || '0'), 10n ** BigInt(f.length)); }
    get approx() { return this.f != null; }
    num() { return this.approx ? this.f : Number(this.n) / Number(this.d); }
    add(b) { return this.approx || b.approx ? new Q(0n, 1n, this.num() + b.num()) : new Q(this.n * b.d + b.n * this.d, this.d * b.d); }
    sub(b) { return this.add(b.neg()); }
    neg() { return this.approx ? new Q(0n, 1n, -this.f) : new Q(-this.n, this.d); }
    mul(b) { return this.approx || b.approx ? new Q(0n, 1n, this.num() * b.num()) : new Q(this.n * b.n, this.d * b.d); }
    div(b) { if (!b.approx && b.n === 0n) throw new Error('division by zero'); return this.approx || b.approx ? new Q(0n, 1n, this.num() / b.num()) : new Q(this.n * b.d, this.d * b.n); }
    pow(b) {
      if (!this.approx && !b.approx && b.d === 1n && (b.n < 0n ? -b.n : b.n) <= 64n) { const e = b.n < 0n ? -b.n : b.n; const r = new Q(this.n ** e, this.d ** e); return b.n < 0n ? new Q(1n).div(r) : r; }
      return new Q(0n, 1n, Math.pow(this.num(), b.num()));
    }
    sqrt() {
      if (!this.approx && this.n >= 0n) { const r = x => { const s = BigInt(Math.round(Math.sqrt(Number(x)))); return s * s === x ? s : null; }; const a = r(this.n), b = r(this.d); if (a != null && b != null) return new Q(a, b); }
      return new Q(0n, 1n, Math.sqrt(this.num()));
    }
  }
  function calc(expr) {
    const src = String(expr).slice(0, 200).replace(/[×x]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/\s+/g, '').replace(/,/g, '');
    if (!/^[0-9.+\-*/^()%a-z]*$/.test(src)) throw new Error('unsupported characters');
    let i = 0;
    const peek = () => src[i], eat = c => { if (src[i] === c) { i++; return true; } return false; };
    function expr0() { let v = term(); for (;;) { if (eat('+')) v = v.add(term()); else if (eat('-')) v = v.sub(term()); else return v; } }
    function term() { let v = unary(); for (;;) { if (eat('*')) v = v.mul(unary()); else if (eat('/')) v = v.div(unary()); else if (peek() === '(' || /[0-9a-z]/.test(peek() || '')) v = v.mul(unary()); else return v; } }
    function unary() { if (eat('-')) return unary().neg(); if (eat('+')) return unary(); return power(); }
    function power() { let b = atom(); while (eat('%')) b = b.div(new Q(100n)); if (eat('^')) return b.pow(unary()); return b; }
    function atom() {
      if (eat('(')) { const v = expr0(); if (!eat(')')) throw new Error('missing )'); return v; }
      const m = /^sqrt/.exec(src.slice(i)); if (m) { i += 4; if (!eat('(')) throw new Error('sqrt needs brackets'); const v = expr0(); if (!eat(')')) throw new Error('missing )'); return v.sqrt(); }
      const n = /^\d+(\.\d+)?|^\.\d+/.exec(src.slice(i)); if (!n) throw new Error('expected a number at position ' + (i + 1));
      i += n[0].length; return Q.of(n[0].startsWith('.') ? '0' + n[0] : n[0]);
    }
    const v = expr0(); if (i !== src.length) throw new Error('could not read "' + src.slice(i) + '"');
    if (v.approx) { if (!isFinite(v.f)) throw new Error('not a finite number'); return { exact: false, value: String(+v.f.toPrecision(12)), decimal: String(+v.f.toPrecision(12)) }; }
    const dec = +(Number(v.n) / Number(v.d)).toPrecision(12);
    return { exact: true, value: v.d === 1n ? String(v.n) : `${v.n}/${v.d}`, decimal: String(dec) };
  }
  function runTool(name, input) {
    if (name !== 'calculate') return { error: 'unknown tool' };
    try { return calc(input && input.expression); } catch (e) { return { error: e.message }; }
  }

  const API = { CHAMPS, STRANDS, buildSystem, TOOLS, calc, runTool, MODEL: 'claude-haiku-5-5', MAX_TURNS: 20, MAX_CHARS: 500 };
  if (typeof module === 'object' && module.exports) module.exports = API; else root.TUTOR_CORE = API;
})(typeof self !== 'undefined' ? self : this);
