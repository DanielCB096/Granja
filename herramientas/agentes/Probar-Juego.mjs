#!/usr/bin/env node
// Prueba visual headless de Granja: carga la página, espera el arranque,
// captura una pantalla y devuelve consola + peticiones fallidas.
// Sin dependencias: usa Edge/Chrome headless por CDP con el WebSocket de Node 24.
//
// Uso:
//   node herramientas/agentes/Probar-Juego.mjs [url] [salida.png] [--script pasos.js] [--wait ms] [--browser ruta] [--timeout ms]
//
// Sale con 0 si no hay errores de consola ni HTTP >= 400; con 2 si los hay.

import { spawn } from 'node:child_process';
import { access, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const args = process.argv.slice(2);
const positional = args.filter((a) => !a.startsWith('--'));
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const url = positional[0] ?? 'http://127.0.0.1:8000/juego/';
const out = positional[1] ?? 'captura-juego.png';
const scriptFile = flag('--script', null);
const preloadFile = flag('--preload', null);
const extraWait = Number(flag('--wait', 2500));
const timeout = Number(flag('--timeout', 25000));
const browserOverride = flag('--browser', process.env.BROWSER_BIN);

const candidates = [
  browserOverride,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'
].filter(Boolean);

let browser = null;
for (const candidate of candidates) {
  try {
    await access(candidate);
    browser = candidate;
    break;
  } catch {}
}
if (!browser) {
  console.error('No encontré Edge ni Chrome. Pasa la ruta con --browser o BROWSER_BIN.');
  process.exit(1);
}

const port = 9400 + Math.floor(Math.random() * 500);
const profile = await mkdtemp(path.join(tmpdir(), 'granja-probe-'));
const child = spawn(browser, [
  '--headless=new',
  '--disable-gpu',
  '--no-first-run',
  '--no-default-browser-check',
  '--disable-extensions',
  '--disable-sync',
  '--mute-audio',
  '--hide-scrollbars',
  '--window-size=1100,760',
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${profile}`,
  'about:blank'
], { stdio: 'ignore' });

const started = Date.now();
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForDevtools() {
  const deadline = started + timeout;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (response.ok) return;
    } catch {}
    await sleep(250);
  }
  throw new Error('El navegador no abrió el puerto de depuración a tiempo.');
}

let ws;
let nextId = 0;
const pending = new Map();
const consoleErrors = [];
const httpErrors = [];
const failedRequests = [];
const requestUrls = new Map();
const ignorable = (requestUrl) => /\/favicon\.ico(\?|$)/.test(requestUrl);

function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

function record(kind, text) {
  if (!text || consoleErrors.includes(text)) return;
  consoleErrors.push(`[${kind}] ${text}`);
}

function attachEvents() {
  ws.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
      return;
    }
    const { method, params } = message;
    if (method === 'Runtime.consoleAPICalled' && ['error', 'assert'].includes(params.type)) {
      record('console', params.args.map((arg) => arg.value ?? arg.description ?? arg.type).join(' '));
    } else if (method === 'Runtime.exceptionThrown') {
      const details = params.exceptionDetails;
      record('excepción', details.exception?.description ?? details.text);
    } else if (method === 'Log.entryAdded' && params.entry.level === 'error') {
      record('log', `${params.entry.text} ${params.entry.url ?? ''}`.trim());
    } else if (method === 'Network.requestWillBeSent') {
      requestUrls.set(params.requestId, params.request.url);
    } else if (method === 'Network.responseReceived' && params.response.status >= 400 && !ignorable(params.response.url)) {
      httpErrors.push(`${params.response.status} ${params.response.url}`);
    } else if (method === 'Network.loadingFailed' && !params.canceled) {
      const requestUrl = requestUrls.get(params.requestId) ?? '';
      if (!ignorable(requestUrl)) failedRequests.push(`${params.errorText} ${requestUrl || params.requestId}`);
    }
  });
}

function evaluate(expression) {
  return send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
    userGesture: true
  }).then((result) => {
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    }
    return result.result?.value;
  });
}

try {
  await waitForDevtools();
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', () => reject(new Error('No se pudo conectar por CDP.')), { once: true });
  });
  attachEvents();
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Network.enable');
  if (preloadFile) {
    const source = await readFile(preloadFile, 'utf8');
    await send('Page.addScriptToEvaluateOnNewDocument', { source });
  }
  await send('Page.navigate', { url });

  const deadline = Date.now() + timeout;
  let ready = false;
  while (Date.now() < deadline) {
    const state = await evaluate(`({
      ready: document.readyState === 'complete' && !!document.querySelector('canvas'),
      size: (() => { const c = document.querySelector('canvas'); return c ? [c.width, c.height] : null; })()
    })`).catch(() => ({ ready: false }));
    if (state.ready && state.size && state.size[0] > 0) { ready = true; break; }
    await sleep(300);
  }
  if (!ready) throw new Error('La página no mostró un canvas listo a tiempo.');
  await sleep(extraWait);

  if (scriptFile) {
    const code = await readFile(scriptFile, 'utf8');
    await evaluate(`(async () => { ${code}\n })()`);
    await sleep(extraWait);
  }

  const shot = await send('Page.captureScreenshot', { format: 'png' });
  await writeFile(out, Buffer.from(shot.data, 'base64'));

  const report = {
    url,
    captura: path.resolve(out),
    consola: consoleErrors,
    http: httpErrors,
    peticionesFallidas: failedRequests,
    ms: Date.now() - started
  };
  console.log(JSON.stringify(report, null, 2));
  process.exitCode = consoleErrors.length || httpErrors.length || failedRequests.length ? 2 : 0;
} catch (error) {
  console.error(`Prueba visual fallida: ${error.message}`);
  process.exitCode = 1;
} finally {
  try { ws?.close(); } catch {}
  try {
    spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
  } catch {}
  await sleep(600);
  await rm(profile, { recursive: true, force: true }).catch(() => {});
}
