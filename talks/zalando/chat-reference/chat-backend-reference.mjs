// Chat backend for the Zalando demo deck.
// Browser (deck panel) -> POST /api/chat (SSE) -> Claude -> estate scanner MCP (read-only tools).
// The Anthropic key and the scanner token stay here; the browser never sees them.
//
//   env  ANTHROPIC_API_KEY   (or an `ant auth login` profile; SDK resolves it)
//        ESTATE_MCP_URL      default http://localhost:8080/p/astronomy-shop/mcp
//        ESTATE_API          default http://localhost:8080   (for /agent/instructions)
//        ESTATE_TOKEN        read-scope project token (bearer)
//        CHAT_PORT 8787 · CHAT_MODEL claude-opus-5-5 · CHAT_MODE live|canned · DECK_ORIGINS (comma list, default localhost)
//
// CHAT_MODE=canned answers from canned.json without any network (the stage fallback).
import http from 'node:http';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import Anthropic from '@anthropic-ai/sdk';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const here = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.CHAT_PORT || 8787);
const MODEL = process.env.CHAT_MODEL || 'claude-opus-5-5';
const MODE = process.env.CHAT_MODE || 'live';
const MCP_URL = process.env.ESTATE_MCP_URL || 'http://localhost:8080/p/astronomy-shop/mcp';
const API = process.env.ESTATE_API || 'http://localhost:8080';
const TOKEN = process.env.ESTATE_TOKEN || '';
const MAX_TURNS = 8;
const MAX_TOOL_CHARS = 20000;

const canned = JSON.parse(readFileSync(join(here, 'canned.json'), 'utf8'));

// ---------- system prompt: guardrails + skills + project instructions ----------
const GUARDRAILS = `You are the estate agent in a live demo for security experts. You query one graph of code, CI/CD, Kubernetes and (where loaded) cloud for the Astronomy Shop through read-only tools.
Rules, always:
- Read-only. Propose, never act. A human decides and runs every step; command lines are templates for the owner.
- Say "weighted distance" and "possible reach". Never say "exploitable" or claim an attacker moved or did anything.
- SAST findings only. CVEs, Wiz, Dash0, SIEM and identity/IAM are outlook; never claim they are integrated or loaded.
- Cite graph elements (id or name) for every claim. If the graph does not show it, say so plainly. Never invent elements, edges, owners, topics or numbers; use tool results only.
- Unknown component means higher tier, never lower. The graph holds no secrets: name workloads and owners, never secret values.
- Order data: the database workload is labelled; do not claim table-level labels.
- Be concise: short ordered lists, one line per item, links or ids in parentheses.`;

function loadSkills() {
  const dir = join(here, '..', 'skills');
  if (!existsSync(dir)) return '';
  let out = '';
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (!statSync(p).isDirectory()) continue;
    const skill = join(p, 'SKILL.md');
    if (existsSync(skill)) out += `\n\n## Skill: ${name}\n${readFileSync(skill, 'utf8')}`;
    const ref = join(p, 'references');
    if (existsSync(ref)) {
      for (const f of readdirSync(ref)) out += `\n\n### Reference: ${name}/${f}\n${readFileSync(join(ref, f), 'utf8')}`;
    }
  }
  return out;
}

async function loadInstructions() {
  try {
    const r = await fetch(`${API}/api/v1/projects/astronomy-shop/agent/instructions`, {
      headers: TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {},
    });
    if (!r.ok) return '';
    const j = await r.json();
    return j.instructions ? `\n\n## Project instructions (from the estate scanner)\n${j.instructions}` : '';
  } catch { return ''; }
}

// ---------- MCP ----------
let mcp = null;
let toolDefs = [];
async function connectMcp() {
  if (mcp) return;
  const client = new Client({ name: 'zalando-chat', version: '0.1.0' });
  const transport = new StreamableHTTPClientTransport(new URL(MCP_URL), {
    requestInit: { headers: TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {} },
  });
  await client.connect(transport);
  const { tools } = await client.listTools();
  toolDefs = tools.map((t) => ({
    name: t.name,
    description: t.description || '',
    input_schema: t.inputSchema && t.inputSchema.type === 'object' ? t.inputSchema : { type: 'object', properties: {} },
  }));
  mcp = client;
  console.log(`MCP connected: ${toolDefs.length} tools (${toolDefs.map((t) => t.name).join(', ')})`);
}
async function callTool(name, input) {
  try {
    const res = await mcp.callTool({ name, arguments: input || {} });
    let text = (res.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('\n');
    if (text.length > MAX_TOOL_CHARS) text = text.slice(0, MAX_TOOL_CHARS) + '\n[truncated]';
    return { text: text || '(empty result)', isError: !!res.isError };
  } catch (e) {
    mcp = null; // reconnect next time
    return { text: `Tool call failed: ${e.message}`, isError: true };
  }
}

// ---------- SSE helpers ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function sse(res) {
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
  return (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

// ---------- live chat ----------
const client = new Anthropic();
let systemBlocks = null;
async function system() {
  if (!systemBlocks) {
    const text = GUARDRAILS + loadSkills() + (await loadInstructions());
    systemBlocks = [{ type: 'text', text, cache_control: { type: 'ephemeral' } }];
  }
  return systemBlocks;
}

async function liveChat(messages, send, signal) {
  await connectMcp();
  const sys = await system();
  const convo = messages.map((m) => ({ role: m.role, content: String(m.content) }));
  for (let turn = 0; turn < MAX_TURNS; turn++) {
    const stream = client.beta.messages.stream(
      {
        model: MODEL,
        max_tokens: 16000,
        system: sys,
        tools: toolDefs,
        messages: convo,
        output_config: { effort: 'medium' },
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default', // a security runbook can trip safety classifiers; fall back instead of stopping
      },
      { signal },
    );
    stream.on('text', (t) => send('text', { delta: t }));
    const msg = await stream.finalMessage();
    if (msg.stop_reason === 'refusal') {
      send('notice', { text: 'The model declined this request. Rephrase it as a question about the graph, or use the prepared question.' });
      return;
    }
    if (msg.stop_reason === 'max_tokens') { send('notice', { text: 'Answer was cut off (length). Ask for a shorter version.' }); return; }
    const uses = msg.content.filter((b) => b.type === 'tool_use');
    if (msg.stop_reason !== 'tool_use' || !uses.length) return;
    convo.push({ role: 'assistant', content: msg.content });
    const results = [];
    for (const u of uses) {
      send('tool', { name: u.name, input: u.input });
      const r = await callTool(u.name, u.input);
      send('tool_result', { name: u.name, ok: !r.isError });
      results.push({ type: 'tool_result', tool_use_id: u.id, content: r.text, ...(r.isError ? { is_error: true } : {}) });
    }
    convo.push({ role: 'user', content: results });
  }
  send('notice', { text: 'Stopped after the maximum number of tool rounds.' });
}

// ---------- canned fallback ----------
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
function findCanned(q, id) {
  return canned.find((c) => c.id === id) || canned.find((c) => norm(c.question) === norm(q)) || null;
}
async function cannedChat(question, id, send) {
  const c = findCanned(question, id);
  if (!c) { send('notice', { text: 'Offline mode: only the prepared questions are available.' }); return; }
  send('notice', { text: 'Recorded answer (offline mode).' });
  for (const t of c.tools || []) { send('tool', { name: t, input: {} }); await sleep(250); send('tool_result', { name: t, ok: true }); }
  const words = c.answer.split(/(\s+)/);
  for (let i = 0; i < words.length; i += 3) { send('text', { delta: words.slice(i, i + 3).join('') }); await sleep(25); }
}

// ---------- HTTP ----------
const allowed = (process.env.DECK_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
function cors(req, res) {
  const o = req.headers.origin;
  if (o && (allowed.includes(o) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o))) {
    res.setHeader('Access-Control-Allow-Origin', o);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'content-type');
    res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  }
}
async function readJson(req) {
  let b = '';
  for await (const c of req) { b += c; if (b.length > 1e6) throw new Error('too large'); }
  return b ? JSON.parse(b) : {};
}

http.createServer(async (req, res) => {
  cors(req, res);
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, mode: MODE, model: MODEL, mcp: MODE === 'live' ? !!mcp : null }));
  }
  if (url.pathname === '/api/chat' && req.method === 'POST') {
    let body;
    try { body = await readJson(req); } catch { res.writeHead(400); return res.end('bad request'); }
    const send = sse(res);
    const ac = new AbortController();
    res.on('close', () => ac.abort());
    try {
      const messages = (body.messages || []).filter((m) => m && (m.role === 'user' || m.role === 'assistant') && m.content);
      const last = [...messages].reverse().find((m) => m.role === 'user');
      if (!last) throw new Error('no user message');
      if (MODE === 'canned' || body.canned) await cannedChat(last.content, body.id, send);
      else await liveChat(messages, send, ac.signal);
      send('done', {});
    } catch (e) {
      if (!ac.signal.aborted) {
        const status = e instanceof Anthropic.APIError ? ` (${e.status})` : '';
        console.error('chat error:', e.message);
        send('error', { text: `Live agent unavailable${status}.` });
      }
    }
    return res.end();
  }
  res.writeHead(404); res.end('not found');
}).listen(PORT, '127.0.0.1', () => console.log(`chat backend on http://127.0.0.1:${PORT} (mode ${MODE}, model ${MODEL})`));
