/* Shape & Chance tutor server (Vercel serverless function): POST /api/tutor
   Keeps the Anthropic API key on the server. Builds the tutoring rules itself, runs the calculator tool,
   and returns the champion's reply. Needs the environment variable ANTHROPIC_API_KEY.

   Protecting the key's budget:
   - only pages on this same site may call it (Origin check);
   - what each episode teaches is read here (_episodes.json), not taken from the browser;
   - each address gets a limited number of replies a minute and a day, and each server copy has a daily ceiling.
   The counters live in memory, so Vercel can reset them. Set a monthly spend limit in the Anthropic Console as well. */
const CORE = require('../tutor-core.js');
const EPISODES = require('./_episodes.json');

const API_URL = 'https://api.anthropic.com/v1/messages';
const MAX_TOOL_ROUNDS = 4, PER_MINUTE = 8, PER_DAY = 80, ALL_PER_DAY = +process.env.TUTOR_DAILY_LIMIT || 600, MAX_BODY = 24000;

function bad(res, code, msg) { res.status(code).json({ error: msg }); }

const hits = new Map(); let day = '', total = 0;
function limited(ip, now) {
  const d = new Date(now).toISOString().slice(0, 10);
  if (d !== day) { day = d; total = 0; hits.clear(); }
  if (hits.size > 5000) hits.clear();
  const h = hits.get(ip) || { n: 0, t: [] };
  h.t = h.t.filter(t => now - t < 60000);
  if (total >= ALL_PER_DAY) return 'The tutor has had a busy day and is resting. Try again tomorrow.';
  if (h.n >= PER_DAY) return 'That’s a lot of questions for one day! Try again tomorrow.';
  if (h.t.length >= PER_MINUTE) return 'Slow down a little: give it a minute, then ask again.';
  h.t.push(now); h.n++; total++; hits.set(ip, h); return '';
}
function sameSite(req) {
  const o = req.headers && req.headers.origin; if (!o) return false;
  try { return new URL(o).host === (req.headers['x-forwarded-host'] || req.headers.host); } catch (e) { return false; }
}

function cleanMessages(list) {
  if (!Array.isArray(list) || !list.length || list.length > CORE.MAX_TURNS * 2) return null;
  const out = [];
  for (const m of list) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string') return null;
    const text = m.content.trim().slice(0, m.role === 'user' ? CORE.MAX_CHARS : 2000);
    if (!text) return null;
    out.push({ role: m.role, content: text });
  }
  if (out[0].role !== 'user' || out[out.length - 1].role !== 'user') return null;
  for (let i = 1; i < out.length; i++) if (out[i].role === out[i - 1].role) return null;
  return out;
}

/* one line of plain text, so nothing from the browser can pose as a new section of the rules */
const line = (s, n) => (typeof s === 'string' || typeof s === 'number') ? String(s).replace(/[\r\n\u2028\u2029]+/g, ' ').replace(/<[^>]*>/g, '').slice(0, n) : '';
function cleanContext(c) {
  const ep = c && Object.prototype.hasOwnProperty.call(EPISODES, String(c.n)) && EPISODES[String(c.n)]; if (!ep) return null;
  const y = c.yourTurn;
  return {
    champ: CORE.STRANDS[ep.t], episode: ep.name, technique: ep.tech, notes: ep.notes, scene: line(c.scene, 300),
    yourTurn: y && typeof y === 'object' ? { q: line(y.q, 300), steps: line(y.steps, 400), answer: line(y.answer, 40), attempts: Array.isArray(y.attempts) ? y.attempts.slice(0, 5).map(a => line(a, 20)) : [], done: !!y.done } : null
  };
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return bad(res, 405, 'POST only');
  if (!sameSite(req)) return bad(res, 403, 'The tutor only works from the Shape & Chance site.');
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return bad(res, 503, 'The tutor is not set up yet: the server has no API key.');
  let body = req.body;
  if (typeof body === 'string') { if (body.length > MAX_BODY) return bad(res, 413, 'too long'); try { body = JSON.parse(body); } catch (e) { return bad(res, 400, 'bad JSON'); } }
  const messages = cleanMessages(body && body.messages), ctx = cleanContext(body && body.context);
  if (!messages || !ctx) return bad(res, 400, 'bad request');
  if (messages.filter(m => m.role === 'user').length > CORE.MAX_TURNS) return bad(res, 429, 'Session limit reached. Time for a break!');
  const ip = String((req.headers && (req.headers['x-real-ip'] || req.headers['x-forwarded-for'])) || '?').split(',')[0].trim();
  const stop = limited(ip, Date.now()); if (stop) return bad(res, 429, stop);

  const system = [{ type: 'text', text: CORE.buildSystem(ctx), cache_control: { type: 'ephemeral' } }];
  const convo = messages.slice();
  try {
    for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
      const r = await fetch(API_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model: CORE.MODEL, max_tokens: 500, system, tools: CORE.TOOLS, messages: convo })
      });
      if (!r.ok) { const t = await r.text(); console.error('anthropic', r.status, t.slice(0, 300)); return bad(res, 502, 'The tutor could not answer just now. Try again in a moment.'); }
      const data = await r.json();
      const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
      const calls = (data.content || []).filter(b => b.type === 'tool_use');
      if (data.stop_reason !== 'tool_use' || !calls.length || round === MAX_TOOL_ROUNDS) {
        return res.status(200).json({ text: text || 'Hmm, let me think about that differently. Can you ask me again?' });
      }
      convo.push({ role: 'assistant', content: data.content });
      convo.push({ role: 'user', content: calls.map(c => ({ type: 'tool_result', tool_use_id: c.id, content: JSON.stringify(CORE.runTool(c.name, c.input)) })) });
    }
  } catch (e) {
    console.error(e);
    return bad(res, 500, 'The tutor hit a problem. Try again in a moment.');
  }
};
