/* Shape & Chance tutor server (Vercel serverless function): POST /api/tutor
   Keeps the Anthropic API key on the server. Builds the tutoring rules itself, runs the calculator tool,
   and returns the champion's reply. Needs the environment variable ANTHROPIC_API_KEY. */
const CORE = require('../tutor-core.js');

const API_URL = 'https://api.anthropic.com/v1/messages';
const MAX_TOOL_ROUNDS = 4;

function bad(res, code, msg) { res.status(code).json({ error: msg }); }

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

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return bad(res, 405, 'POST only');
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return bad(res, 503, 'The tutor is not set up yet: the server has no API key.');
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { return bad(res, 400, 'bad JSON'); } }
  const messages = cleanMessages(body && body.messages);
  const ctx = body && body.context;
  if (!messages || !ctx || !CORE.CHAMPS[ctx.champ]) return bad(res, 400, 'bad request');
  if (messages.filter(m => m.role === 'user').length > CORE.MAX_TURNS) return bad(res, 429, 'Session limit reached. Time for a break!');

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
