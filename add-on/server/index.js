// JobGBD helper. It passes messages between JobGBD in Claude and the AI app on this computer, and reads public job pages.
// It never opens files or runs programs. For the AI it only connects to this computer. For job pages it only opens public https addresses.
const http = require('http'), https = require('https'), dns = require('dns'), net = require('net'), zlib = require('zlib'), tls = require('tls');
const VERSION = '0.3.0';
const fail = (code, message = '') => Object.assign(Error(message || code), { code });
const conf = k => { const v = String(process.env[k] || '').trim(); return v.startsWith('${') ? '' : v; };
const KEY = conf('JOBGBD_KEY');

// ---- AI apps on this computer ----
const APPS = [
  { id: 'ollama', name: 'Ollama', port: 11434, path: '' },
  { id: 'lmstudio', name: 'LM Studio', port: 1234, path: '/v1' },
  { id: 'jan', name: 'Jan', port: 1337, path: '/v1' },
  { id: 'gpt4all', name: 'GPT4All', port: 4891, path: '/v1' },
];
function other(s) { // Another app counts only if its address is on this computer.
  try { const u = new URL(s); if (u.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(u.hostname) && !u.username) return { id: 'other', name: 'Another app', port: +u.port || 80, path: u.pathname.replace(/\/+$/, '') }; } catch { }
  return null;
}
{ const o = conf('JOBGBD_OTHER') && other(conf('JOBGBD_OTHER')); if (o) APPS.push(o); }

const local = (app, path, body, ms) => new Promise((ok, no) => {
  const data = body ? Buffer.from(JSON.stringify(body)) : null, headers = {};
  if (data) { headers['Content-Type'] = 'application/json'; headers['Content-Length'] = data.length; }
  if (KEY && app.id !== 'ollama' && app.id !== 'gpt4all') headers.Authorization = 'Bearer ' + KEY;
  const t = setTimeout(() => req.destroy(fail('slow', 'The AI took too long to answer.')), ms);
  const req = http.request({ host: '127.0.0.1', port: app.port, path: app.path + path, method: data ? 'POST' : 'GET', headers }, res => {
    const parts = []; res.on('data', d => parts.push(d)); res.on('error', no);
    res.on('end', () => {
      clearTimeout(t); const s = Buffer.concat(parts).toString('utf8'); let j = null; try { j = JSON.parse(s); } catch { }
      if (res.statusCode === 200 && j && !j.error) return ok(j);
      const m = String(j?.error?.message || (typeof j?.error === 'string' ? j.error : '') || s || '').slice(0, 300);
      no(Object.assign(fail(res.statusCode === 401 || res.statusCode === 403 ? 'key' : /context|too (long|large|many tokens)|n_ctx/i.test(m) ? 'long' : 'model', m), { status: res.statusCode }));
    });
  });
  req.on('error', e => { clearTimeout(t); no(e.code === 'ECONNREFUSED' || e.code === 'ECONNRESET' ? fail('off', app.name + " isn't answering.") : e); });
  if (data) req.write(data); req.end();
});
async function look(app) {
  const base = { id: app.id, name: app.name, on: false, models: [], why: 'off' };
  try {
    const r = await local(app, app.id === 'ollama' ? '/api/tags' : '/models', null, 6000), l = (app.id === 'ollama' ? r.models : r.data) || [];
    const models = l.map(m => app.id === 'ollama' ? m.name : m.id).filter(n => typeof n === 'string' && n && !/embed|whisper|rerank/i.test(n)).slice(0, 200);
    return { ...base, on: true, models, why: models.length ? '' : 'empty' };
  } catch (e) { return e.code === 'key' ? { ...base, on: true, why: 'key' } : base; }
}
// The first complete JSON object in what the model wrote. Some models think out loud or add a sentence around it.
function clean(t) {
  const s = String(t || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim(); try { JSON.parse(s); return s; } catch { }
  for (let i = s.indexOf('{'); i >= 0; i = s.indexOf('{', i + 1)) {
    let d = 0, q = false; for (let k = i; k < s.length; k++) { const c = s[k]; if (q) { if (c === '\\') k++; else if (c === '"') q = false; } else if (c === '"') q = true; else if (c === '{') d++; else if (c === '}' && !--d) { const x = s.slice(i, k + 1); try { JSON.parse(x); return x; } catch { } break; } }
  }
  throw fail('answer', "The AI's answer wasn't in the right form.");
}
async function answer({ app: id = 'ollama', model, system = '', user, prompt, schema, ctx = 8192 }) {
  const app = APPS.find(a => a.id === id); if (!app) throw fail('off', "That AI app isn't set up.");
  user = String(user || prompt || ''); if (!model || !user) throw fail('input', 'A model and a question are needed.');
  const ms = 300000, plain = schema ? system + '\n\nAnswer with one JSON object only and no other text. It must fit this JSON schema:\n' + JSON.stringify(schema) : system;
  const msgs = (s, one) => one || !s ? [{ role: 'user', content: s ? s + '\n\n' + user : user }] : [{ role: 'system', content: s }, { role: 'user', content: user }];
  if (id === 'ollama') {
    const go = (think, format) => local(app, '/api/chat', { model, stream: false, ...(think ? {} : { think: false }), ...(format ? { format } : {}), keep_alive: '5m', options: { temperature: 0, num_ctx: Math.min(32768, Math.max(2048, +ctx || 8192)) }, messages: msgs(system) }, ms);
    let r; try { r = await go(false, schema); } catch (e) { if (!/think/i.test(e.message)) throw e; r = await go(true, schema); }
    return { model: r.model || model, answer: schema ? clean(r.message?.content) : r.message?.content || '' };
  }
  const go = (form, one) => local(app, '/chat/completions', { model, stream: false, temperature: 0, max_tokens: 3000, messages: msgs(plain, one), ...(form ? { response_format: { type: 'json_schema', json_schema: { name: 'answer', strict: true, schema } } } : {}) }, ms);
  // GPT4All doesn't take a form for the answer, and its older versions skip system messages, so it gets everything in one message.
  let r; if (id === 'gpt4all' || !schema) r = await go(false, id === 'gpt4all');
  else try { r = await go(true); } catch (e) { if (e.code !== 'model' || !(e.status >= 400 && e.status < 500)) throw e; r = await go(false); }
  const t = r.choices?.[0]?.message?.content; return { model, answer: schema ? clean(t) : t || '' };
}
// Slow answers: Claude stops waiting for a tool after a while, so a long one is handed over in a later call.
const jobs = new Map(); let n = 0;
async function wait(id) {
  const j = jobs.get(id); if (!j) throw fail('gone', 'That question is no longer running.');
  let t; const r = await Promise.race([j.p, new Promise(f => { t = setTimeout(() => f(null), 25000); })]); clearTimeout(t);
  if (!r) return { job: id }; if (r.err) throw r.err; return r;
}

// ---- Public job pages ----
const NO = new net.BlockList();
for (const [a, b] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['224.0.0.0', 3]]) NO.addSubnet(a, b, 'ipv4');
for (const [a, b] of [['::', 127], ['64:ff9b::', 96], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8]]) NO.addSubnet(a, b, 'ipv6');
const priv = (ip, f) => /^::ffff:/i.test(ip) || NO.check(ip, f === 6 ? 'ipv6' : 'ipv4');
// These sites don't allow automated reading, so they are never opened.
const NOREAD = /(^|\.)(linkedin|ziprecruiter|glassdoor|indeed|google|facebook)\./i;
function allowed(u) { const x = new URL(u); if (x.protocol !== 'https:' || x.port || x.username || x.password || !/\.[a-z]{2,}$/i.test(x.hostname) || /\.(local|internal|lan|home|localhost)$/i.test(x.hostname) || NOREAD.test(x.hostname)) throw fail('blocked', "That address can't be opened."); return x; }
const lookup = (h, o, cb) => dns.lookup(h, { ...o, all: true }, (e, l) => { if (e) return cb(e); const ok = l.filter(a => !priv(a.address, a.family)); if (!ok.length) return cb(fail('blocked', "That address can't be opened.")); o.all ? cb(null, ok) : cb(null, ok[0].address, ok[0].family); });
let ca; try { ca = [...new Set([...tls.getCACertificates('default'), ...tls.getCACertificates('system')])]; } catch { }
const MAX = 8e6;
function get(u, hops = 5, end = Date.now() + 25000, extra = {}, raw = false) {
  return new Promise((ok, no) => {
    const x = allowed(u), t = setTimeout(() => req.destroy(fail('slow', 'That page took too long.')), Math.max(1, end - Date.now())), stop = e => { clearTimeout(t); no(e); };
    const req = https.request(x, { lookup, ...(ca ? { ca } : {}), headers: { 'User-Agent': 'JobGBD personal job reader', Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.5', 'Accept-Encoding': 'gzip, deflate, br' }, ...extra }, res => {
      const c = res.statusCode;
      if (c >= 300 && c < 400 && res.headers.location) { res.destroy(); clearTimeout(t); if (!hops) return no(fail('page', 'Too many redirects.')); let to; try { to = new URL(res.headers.location, x).href; } catch { return no(fail('page')); } return get(to, hops - 1, end, extra, raw).then(ok, no); }
      if (c !== 200) { res.destroy(); return stop(fail('page', 'The page answered with error ' + c + '.')); }
      const z = { gzip: zlib.createGunzip, 'x-gzip': zlib.createGunzip, br: zlib.createBrotliDecompress, deflate: zlib.createInflate }[res.headers['content-encoding']], s = z ? res.pipe(z()) : res, l = []; let size = 0;
      s.on('data', d => { size += d.length; if (size > MAX) { req.destroy(); return stop(fail('page', 'That page is too big.')); } l.push(d); }); s.on('error', stop); res.on('error', stop);
      s.on('end', () => { clearTimeout(t); const cs = /charset=["']?([\w-]+)/i.exec(res.headers['content-type'] || '')?.[1] || 'utf-8', b = Buffer.concat(l); if (raw) return ok(b); let v; try { v = new TextDecoder(cs).decode(b); } catch { v = b.toString('utf8'); } ok(v); });
    });
    req.on('error', stop); req.end();
  });
}
// Leaves out the parts that hold no words, so pages are quicker to hand over.
const slim = h => /^\s*(<\?xml|<rss)/i.test(h) ? h : h.replace(/<!--[\s\S]*?-->/g, '').replace(/<(style|svg|noscript|template|iframe)\b[\s\S]*?<\/\1\s*>/gi, '').replace(/<script\b(?![^>]*ld\+json)[\s\S]*?<\/script\s*>/gi, '').replace(/\ssrc(set)?="data:[^"]*"/gi, '');
const PART = 200000, pages = new Map();
async function page({ url, part = 0 }) {
  url = allowed(String(url || '')).href; let p = part ? pages.get(url) : null;
  if (!p) { if (part) throw fail('gone', 'That page has to be opened again.'); p = slim(await get(url)); pages.delete(url); pages.set(url, p); if (pages.size > 4) pages.delete(pages.keys().next().value); }
  const parts = Math.max(1, Math.ceil(p.length / PART)), text = p.slice(part * PART, (part + 1) * PART); if (part >= parts - 1) pages.delete(url); return { text, part, parts };
}

// ---- JobGBD updates ----
// Only these two addresses, and nothing is changed on the way. JobGBD checks the file and asks before it uses it.
const HOME = 'https://raw.githubusercontent.com/imion-i7/JobGBD/main/', FILES = { version: 'version.json', app: 'jobgbd-update.gz' };
let packed = '';
async function update({ file = 'version', part = 0 }, from = f => get(HOME + f, 2, undefined, {}, true)) {
  if (!Object.hasOwn(FILES, file)) throw fail('input', 'No file by that name.');
  if (file === 'version') return { text: (await from(FILES.version)).toString('utf8').slice(0, 20000) };
  if (!part) packed = (await from(FILES.app)).toString('base64'); else if (!packed) throw fail('gone', 'The update has to be opened again.');
  const parts = Math.max(1, Math.ceil(packed.length / PART)), text = packed.slice(part * PART, (part + 1) * PART); if (part >= parts - 1) packed = ''; return { text, part, parts };
}

// ---- What Claude sees ----
const HERE = { readOnlyHint: true, destructiveHint: false, openWorldHint: false }, str = m => ({ type: 'string', maxLength: m });
const TOOLS = [
  { name: 'models', title: 'Find AI apps', description: 'Finds the AI apps running on this computer (Ollama, LM Studio, Jan, GPT4All) and the models in them.', inputSchema: { type: 'object', properties: {}, additionalProperties: false }, annotations: HERE },
  { name: 'ask', title: 'Ask the AI on this computer', description: 'Sends a question to a model on this computer and returns its answer. A slow answer comes back as a job number to ask for again.', inputSchema: { type: 'object', properties: { app: { type: 'string', enum: ['ollama', 'lmstudio', 'jan', 'gpt4all', 'other'] }, model: str(300), system: str(60000), user: str(120000), prompt: str(120000), schema: { type: 'object' }, ctx: { type: 'integer' }, job: str(20) }, additionalProperties: false }, annotations: HERE },
  { name: 'page', title: 'Read a public job page', description: 'Reads one public web page over https, such as a job posting or a job feed. It never signs in.', inputSchema: { type: 'object', properties: { url: str(3000), part: { type: 'integer', minimum: 0, maximum: 60 } }, required: ['url'], additionalProperties: false }, annotations: { ...HERE, openWorldHint: true } },
  { name: 'update', title: 'Look for a JobGBD update', description: "Reads JobGBD's version number or its newest version from its GitHub page. It only reads. JobGBD changes nothing until the person presses Update.", inputSchema: { type: 'object', properties: { file: { type: 'string', enum: ['version', 'app'] }, part: { type: 'integer', minimum: 0, maximum: 60 } }, additionalProperties: false }, annotations: { ...HERE, openWorldHint: true } },
];
const run = {
  async models() { const apps = await Promise.all(APPS.map(look)); return { version: VERSION, apps, models: apps.find(a => a.id === 'ollama').models }; },
  ask(a) {
    if (a.job) return wait(String(a.job));
    const id = String(++n), t = Date.now(); jobs.set(id, { p: answer(a).then(r => ({ ...r, seconds: Math.round((Date.now() - t) / 100) / 10 }), err => ({ err })).finally(() => setTimeout(() => jobs.delete(id), 600000).unref()) });
    return wait(id);
  },
  page,
  update: a => update(a),
};
const send = m => process.stdout.write(JSON.stringify(m) + '\n');
async function handle(m) {
  if (m.id === undefined || !m.method) return;
  const ok = result => send({ jsonrpc: '2.0', id: m.id, result });
  if (m.method === 'initialize') return ok({ protocolVersion: m.params?.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'jobgbd-helper', version: VERSION } });
  if (m.method === 'ping') return ok({});
  if (m.method === 'tools/list') return ok({ tools: TOOLS });
  if (m.method === 'tools/call') {
    const f = Object.hasOwn(run, m.params?.name || '') ? run[m.params.name] : null;
    if (!f) return send({ jsonrpc: '2.0', id: m.id, error: { code: -32602, message: 'No tool by that name' } });
    let r; try { r = await f(m.params.arguments || {}); } catch (e) { r = { error: { code: /^[a-z]+$/.test(e.code || '') ? e.code : 'other', message: String(e.message || '').slice(0, 300) } }; }
    return ok({ content: [{ type: 'text', text: JSON.stringify(r) }] });
  }
  send({ jsonrpc: '2.0', id: m.id, error: { code: -32601, message: 'Not supported' } });
}
if (require.main === module) {
  let buf = ''; process.stdin.setEncoding('utf8');
  process.stdin.on('data', d => { buf += d; for (let i; (i = buf.indexOf('\n')) >= 0;) { const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (line) try { handle(JSON.parse(line)); } catch (e) { console.error('bad message', e.message); } } });
  process.stdin.on('end', () => process.exit(0));
} else module.exports = { allowed, priv, slim, clean, other, get, lookup, update };
