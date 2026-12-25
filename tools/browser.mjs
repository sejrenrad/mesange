// Ouvre l'appli (pwa/index.html) dans un Chrome sans fenêtre et la pilote. Utilisé par test_app.mjs et screenshots.mjs.
import { spawn } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const sleep = ms => new Promise(r => setTimeout(r, ms));

export async function open({ lang, now, dpr = 1, before = '', native = false }) {
  fs.mkdirSync(path.join(ROOT, 'tools/.tmp'), { recursive: true });
  const prof = fs.mkdtempSync(path.join(ROOT, 'tools/.tmp/prof-'));
  const proc = spawn('sh', [path.join(ROOT, 'tools/chrome.sh'), '--remote-debugging-port=0', '--allow-file-access-from-files', '--user-data-dir=' + prof, 'about:blank'], { stdio: 'ignore', detached: true });
  let port, tab;
  for (let i = 0; i < 150 && !tab; i++) {
    await sleep(200);
    try { port ||= fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0]; tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); } catch { }
  }
  if (!tab) throw new Error('le navigateur ne démarre pas');
  const ws = new WebSocket(tab.webSocketDebuggerUrl), wait = {}, errors = []; let id = 0;
  await new Promise(r => ws.onopen = r);
  ws.onmessage = m => {
    const d = JSON.parse(m.data);
    if (d.id) wait[d.id]?.(d);
    if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description?.slice(0, 300) || 'exception');
  };
  const cmd = (method, params = {}) => new Promise((ok, ko) => { const i = ++id; wait[i] = d => d.error ? ko(new Error(method + ' : ' + d.error.message)) : ok(d.result); ws.send(JSON.stringify({ id: i, method, params })); });
  const run = async code => {
    const r = await cmd('Runtime.evaluate', { expression: code, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) errors.push(code.slice(0, 90) + ' → ' + r.exceptionDetails.exception?.description?.slice(0, 200));
    return r.result?.value;
  };
  await cmd('Page.enable'); await cmd('Runtime.enable');
  await cmd('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (Linux; Android 14) Chrome/140 Mobile' + (native ? ' MesangeApp/1.0' : ''), acceptLanguage: lang });
  await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await cmd('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: dpr, mobile: true });
  await cmd('Emulation.setTimezoneOverride', { timezoneId: 'Europe/Paris' });
  const goto = async (date, seed = '') => {   // charge l'appli à une date fixe, avec un hasard toujours pareil
    if (goto.script) await cmd('Page.removeScriptToEvaluateOnNewDocument', { identifier: goto.script });
    goto.script = (await cmd('Page.addScriptToEvaluateOnNewDocument', { source: `{const D=Date,off=new D('${date}').getTime()-D.now();window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+off)}static now(){return D.now()+off}};let s=7;Math.random=()=>(s=s*16807%2147483647)/2147483647;${before}${seed}}` })).identifier;
    await cmd('Page.navigate', { url: 'file://' + path.join(ROOT, 'pwa/index.html') });
    for (let i = 0; i < 100; i++) { await sleep(100); if (await run(`document.readyState==='complete'&&!!document.querySelector('.tab')`)) break; }
    await run('document.fonts.ready.then(()=>1)'); await sleep(500);
  };
  await goto(now, '');
  const tap = q => run(`(()=>{const e=document.querySelector(${JSON.stringify(q)});if(!e)throw new Error('absent : '+${JSON.stringify(q)});e.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))})()`);
  const close = async () => { ws.close(); try { process.kill(-proc.pid); } catch { } await sleep(600); fs.rmSync(prof, { recursive: true, force: true, maxRetries: 8, retryDelay: 300 }); };
  return { cmd, run, tap, goto, errors, close };
}
