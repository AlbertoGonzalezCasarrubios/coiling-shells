// End-to-end test of the interface in a real browser (headless Chrome).
//
// It serves the app, opens it, and walks through every part of the interface:
// guide, tabs, render modes, orientations, equations, the pattern following a
// dragged slider, appearance in the address, undo, the shell creator, the
// challenge (a level passed by following its hints, the user's shell restored), the
// advanced controls and the mechanical model, the morphospace chart, the growth
// animation, the About pages and every export (image, plate, PDF with its
// pattern and equations pages, STL, 3MF, GLB). With axe-core installed it also
// audits the accessibility of the guide, the tabs, the shell creator and the
// dialogs. It fails if the page throws any error or if an export does not
// produce a file.
//
// The libraries the app loads from jsDelivr (Three.js, MathJax, jsPDF) are served
// from node_modules when they are installed (npm ci), at the same versions, so the
// test does not depend on the CDN; web fonts are answered empty. Without
// node_modules the requests go to the network as usual.
//
// It needs Chrome or Chromium and Node.js with a global WebSocket (Node ≥ 22).
// Without them it is skipped, and SKIP_BROWSER=1 skips it on purpose (npm run
// test:fast). CHROME=/path/to/chrome chooses the browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CANDIDATES = [
  process.env.CHROME,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);
const CHROME = CANDIDATES.find((p) => existsSync(p));
// Last stage the tour reported (console.info('stage …') in the page), for error messages
let lastStage = 'start';
let passed = false;
const annotate = (msg) => process.env.CI && console.log(`::error title=Browser test::${msg.replace(/\n/g, ' ')}`);

const skip = process.env.SKIP_BROWSER
  ? 'SKIP_BROWSER is set'
  : !CHROME
    ? 'Chrome not found'
    : typeof WebSocket === 'undefined'
      ? 'needs Node.js ≥ 22'
      : false;

const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json',
};

function serve() {
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
    try {
      const file = join(ROOT, path.endsWith('/') ? `${path}index.html` : path);
      const body = await readFile(file);
      res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const CDN_TYPES = { ...TYPES, '.woff': 'font/woff', '.woff2': 'font/woff2', '.otf': 'font/otf' };
/** Local copy of a jsDelivr npm URL (…/npm/pkg@version/path), if that exact version is installed. */
function localCopy(url) {
  const m = /^https:\/\/cdn\.jsdelivr\.net\/npm\/((?:@[^/]+\/)?[^@/]+)@([^/]+)\/([^?#]*)/.exec(url);
  if (!m) return null;
  const [, pkg, version, path] = m;
  const dir = join(ROOT, 'node_modules', pkg);
  try {
    if (JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).version !== version) return null;
  } catch {
    return null;
  }
  const file = join(dir, normalize(path).replace(/^(\.\.[/\\])+/, ''));
  return existsSync(file) ? file : null;
}
const LOCAL_LIBS = existsSync(join(ROOT, 'node_modules', 'three', 'package.json'));

/**
 * Starts Chrome and connects to its page. Chrome chooses a free port for the DevTools
 * protocol and writes it into the profile (DevToolsActivePort), and every wait has a
 * limit: a browser that starts but does not answer is killed and started again.
 */
async function startChrome() {
  for (let attempt = 1; ; attempt++) {
    const profile = mkdtempSync(join(tmpdir(), 'shells-'));
    const proc = spawn(
      CHROME,
      [
        '--headless=new',
        '--no-first-run',
        '--no-default-browser-check',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
        '--remote-debugging-port=0',
        `--user-data-dir=${profile}`,
        '--window-size=1400,900',
        ...(process.env.CI ? ['--no-sandbox'] : []),
        'about:blank',
      ],
      { stdio: 'ignore' },
    );
    try {
      let port;
      for (let i = 0; i < 200 && !port; i++) {
        try {
          port = Number(readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]) || undefined;
        } catch {
          /* not written yet */
        }
        if (!port) await sleep(150);
      }
      if (!port) throw new Error('Chrome did not open its DevTools port');
      let page;
      for (let i = 0; i < 100 && !page; i++) {
        try {
          const list = await (await fetch(`http://127.0.0.1:${port}/json`, { signal: AbortSignal.timeout(3000) })).json();
          page = list.find((t) => t.type === 'page');
        } catch {
          /* not ready */
        }
        if (!page) await sleep(150);
      }
      if (!page) throw new Error('Chrome did not list its page');
      const ws = new WebSocket(page.webSocketDebuggerUrl);
      await new Promise((r, j) => {
        const timer = setTimeout(() => j(new Error('the DevTools connection did not open')), 15_000);
        ws.addEventListener('open', () => (clearTimeout(timer), r()));
        ws.addEventListener('error', () => (clearTimeout(timer), j(new Error('the DevTools connection failed'))));
      });
      return { proc, profile, ws };
    } catch (err) {
      proc.kill('SIGKILL');
      rmSync(profile, { recursive: true, force: true });
      console.error(`Browser test: Chrome start ${attempt} failed (${err.message})`);
      if (attempt === 3) throw err;
    }
  }
}

/** Minimal Chrome DevTools Protocol client. */
async function launch() {
  const { proc, profile, ws } = await startChrome();
  let id = 0;
  const pending = new Map();
  const errors = [];
  const network = []; // CDN requests that had to go to the network
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.method === 'Fetch.requestPaused') answerRequest(m.params);
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m);
      pending.delete(m.id);
    }
    if (m.method === 'Runtime.exceptionThrown')
      errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error')
      errors.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'info') {
      const text = String(m.params.args[0]?.value ?? '');
      if (text.startsWith('stage ')) lastStage = text.slice(6);
    }
  });
  // Every command gets an answer or an error within a minute: nothing waits forever
  const send = (method, params = {}, ms = 60_000) =>
    new Promise((resolve, reject) => {
      const i = ++id;
      const timer = setTimeout(() => {
        pending.delete(i);
        reject(new Error(`${method} got no answer within ${ms / 1000} s`));
      }, ms);
      pending.set(i, (m) => {
        clearTimeout(timer);
        resolve(m);
      });
      ws.send(JSON.stringify({ id: i, method, params }));
    });
  // Requests to the CDN and to the web fonts are answered here (see localCopy)
  async function answerRequest({ requestId, request }) {
    const url = request.url;
    if (/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(url)) {
      const css = url.includes('googleapis');
      await send('Fetch.fulfillRequest', {
        requestId,
        responseCode: css ? 200 : 404,
        responseHeaders: [{ name: 'Content-Type', value: css ? 'text/css' : 'text/plain' }],
        body: '',
      });
      return;
    }
    const file = localCopy(url);
    if (!file) {
      network.push(url);
      await send('Fetch.continueRequest', { requestId });
      return;
    }
    await send('Fetch.fulfillRequest', {
      requestId,
      responseCode: 200,
      responseHeaders: [
        { name: 'Content-Type', value: CDN_TYPES[extname(file)] ?? 'application/octet-stream' },
        { name: 'Access-Control-Allow-Origin', value: '*' },
      ],
      body: (await readFile(file)).toString('base64'),
    });
  }
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Fetch.enable', {
    patterns: [
      { urlPattern: 'https://cdn.jsdelivr.net/*' },
      { urlPattern: 'https://fonts.googleapis.com/*' },
      { urlPattern: 'https://fonts.gstatic.com/*' },
    ],
  });
  // A page that stops answering (a crashed renderer) fails the test instead of hanging it
  const evaluate = async (expression, ms = 300_000) => {
    let timer;
    const r = await Promise.race([
      send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, ms + 5000),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(`the page did not answer within ${ms / 1000} s`)), ms);
      }),
    ]).finally(() => clearTimeout(timer)); // a pending timer would keep the process alive
    if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? 'evaluation failed');
    return r.result?.result?.value;
  };
  const close = async () => {
    ws.close();
    const exited = new Promise((r) => proc.once('exit', r));
    proc.kill();
    await Promise.race([exited, sleep(5000)]);
    if (proc.exitCode === null && proc.signalCode === null) proc.kill('SIGKILL');
    try {
      rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    } catch {
      /* temporary folder */
    }
  };
  return { send, evaluate, errors, network, close };
}

// The tour runs inside the page. Downloads are captured instead of saved.
const TOUR = String.raw`(async () => {
  const $ = (id) => document.getElementById(id);
  const sl = (ms) => new Promise((r) => setTimeout(r, ms));
  // Waits until a condition holds (slow CI machines), at most ms
  const until = async (cond, ms = 20000) => { for (const t0 = Date.now(); !cond() && Date.now() - t0 < ms;) await sl(100); return cond(); };
  const files = [];
  URL.revokeObjectURL = () => {};
  const capture = function () { files.push({ name: this.download, href: this.href }); };
  HTMLAnchorElement.prototype.click = capture;
  const dispatch = HTMLAnchorElement.prototype.dispatchEvent;
  HTMLAnchorElement.prototype.dispatchEvent = function (e) { if (this.download) { capture.call(this); return true; } return dispatch.call(this, e); };
  const log = {};
  // Accessibility audit with axe-core, when it is installed (npm ci): serious and critical problems
  log.a11y = [];
  log.a11yRan = await new Promise((resolve) => {
    const sc = document.createElement('script');
    sc.src = '/node_modules/axe-core/axe.min.js';
    sc.onload = () => resolve(true);
    sc.onerror = () => resolve(false);
    document.head.append(sc);
  });
  const audit = async (name, context = document) => {
    if (!log.a11yRan) return;
    // Colours are checked as the user sees them: after the transitions (the sliding pills, fades) end
    // (finite ones only, and at most one second: a spinner never ends)
    const ending = document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity);
    await Promise.race([Promise.all(ending.map((a) => a.finished.catch(() => {}))), sl(1000)]);
    const r = await axe.run(context, { resultTypes: ['violations'] });
    for (const v of r.violations) if (v.impact === 'serious' || v.impact === 'critical') log.a11y.push(name + ': ' + v.id + ' (' + v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ') + ')');
  };
  console.info('stage guide');
  log.guideOpen = $('welcome').open;
  await audit('guide', $('welcome'));
  $('welcomeStart').click(); await sl(500);
  await audit('shape tab');
  for (const t of ['ornament', 'pigment', 'shape']) { $('tabbtn-' + t).click(); await sl(300); await audit(t + ' tab'); }
  $('ornPreset').value = 'spinyAmmonite'; $('ornPreset').dispatchEvent(new Event('change')); await sl(1200);
  console.info('stage advanced controls');
  // Advanced ornament controls and the mechanical model of the cords
  document.querySelector('#ornMode [data-omode=advanced]').click(); await sl(200);
  $('mechDrawer').open = true; $('mechDrawer').dispatchEvent(new Event('toggle')); await sl(300);
  $('mechApply').click();
  log.mechCords = await until(() => /cn=/.test(location.hash));
  document.querySelector('#ornMode [data-omode=simple]').click();
  // A shape slider, the growth animation, the morphospace chart, the axis and the "shell only" mode
  const pW = $('p-W'); pW.value = 2.5; pW.dispatchEvent(new Event('input'));
  log.custom = await until(() => $('preset').value === 'custom');
  $('grow').click(); await sl(1500); $('grow').click(); await sl(300);
  $('tabbtn-shape').click(); $('morphoDrawer').open = true; $('morphoDrawer').dispatchEvent(new Event('toggle')); await sl(300);
  const mc = $('morpho').getBoundingClientRect();
  const at = { bubbles: true, pointerId: 1, clientX: mc.left + mc.width * 0.3, clientY: mc.top + mc.height * 0.6 };
  $('preset').value = 'caracol'; $('preset').dispatchEvent(new Event('change')); await sl(300);
  log.presetLoaded = $('preset').value === 'caracol';
  $('morpho').dispatchEvent(new PointerEvent('pointerdown', at)); $('morpho').dispatchEvent(new PointerEvent('pointerup', at));
  log.morphoPick = await until(() => $('preset').value === 'custom');
  for (const s of ['1', '4']) { document.querySelector('[data-wscale="' + s + '"]').click(); await sl(200); }
  $('showAxis').click(); await sl(200); $('showAxis').click();
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'h', bubbles: true }));
  log.clean = await until(() => document.body.classList.contains('clean'));
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'h', bubbles: true })); await sl(300);
  $('ornPreset').value = 'spinyAmmonite'; $('ornPreset').dispatchEvent(new Event('change')); await sl(1200);
  log.ornHash = /sn=12/.test(location.hash);
  for (const m of ['lines', 'both', 'solid']) { document.querySelector('#mode [data-mode=' + m + ']').click(); await sl(300); }
  for (const o of ['vertical', 'free', 'horizontal']) { document.querySelector('[data-orient=' + o + ']').click(); await sl(300); }
  // The render mode and the orientation are the user's: nothing else changes them
  const modeIs = (m) => document.querySelector('#mode [data-mode=' + m + ']').getAttribute('aria-pressed') === 'true';
  document.querySelector('#mode [data-mode=lines]').click(); await sl(300);
  $('tabbtn-ornament').click(); await sl(200);
  $('ornPreset').value = 'cerithium'; $('ornPreset').dispatchEvent(new Event('change')); await sl(1200);
  $('preset').value = 'caracol'; $('preset').dispatchEvent(new Event('change')); await sl(800);
  log.keepsLines = modeIs('lines') && /m=lines/.test(location.hash);
  log.keepsOrient = document.querySelector('[data-orient=horizontal]').getAttribute('aria-pressed') === 'true';
  // Opening the pigment tab keeps lines; choosing a pattern switches to solid with a
  // notice and its way back; then, in lines with a pattern, the tab offers the solid
  $('tabbtn-pigment').click(); await sl(300);
  log.linesNote = modeIs('lines');
  document.querySelectorAll('#patternGallery button')[1].click(); await sl(2500);
  log.linesNote = log.linesNote && modeIs('solid') && !$('modeNotice').hidden;
  $('modeNoticeBack').click(); await sl(300);
  log.linesNote = log.linesNote && modeIs('lines') && $('modeNotice').hidden && !$('pigLinesNote').hidden;
  $('pigShowSolid').click(); await sl(300);
  log.linesNote = log.linesNote && modeIs('solid') && $('pigLinesNote').hidden;
  // Back to where the tour was: the spiny ammonite, solid, face-on
  $('pigClear').click(); $('tabbtn-shape').click();
  $('ornPreset').value = 'spinyAmmonite'; $('ornPreset').dispatchEvent(new Event('change')); await sl(1200);
  document.querySelector('[data-view=apical]').click(); await sl(800);
  $('toggleFormula').click(); await sl(2500); $('toggleFormula').click();
  console.info('stage pattern');
  $('tabbtn-pigment').click(); document.querySelectorAll('#patternGallery button')[1].click(); await sl(3000);
  log.patternOn = /pg=1/.test(location.hash);
  // A long pigment panel scrolls inside the sidebar, never the whole page
  log.noPageScroll = document.documentElement.scrollHeight <= innerHeight + 1;
  // Meinhardt's equation, advanced pigment controls, the unrolled record and picking a moment on it
  $('toggleFormula').click(); document.querySelector('#eqView [data-eq=meinhardt]').click(); await sl(2500); $('toggleFormula').click();
  document.querySelector('#pigMode [data-pmode=advanced]').click(); await sl(300);
  const st = $('spacetime').getBoundingClientRect();
  const pick = { bubbles: true, pointerId: 2, clientX: st.left + st.width / 2, clientY: st.top + st.height * 0.7 };
  $('spacetime').dispatchEvent(new PointerEvent('pointerdown', pick)); $('spacetime').dispatchEvent(new PointerEvent('pointerup', pick)); await sl(300);
  document.querySelector('#stView [data-stview=shell]').click(); await sl(500);
  document.querySelector('#stView [data-stview=time]').click();
  document.querySelector('#pigMode [data-pmode=simple]').click();
  // The gallery thumbnails are drawn, and the simulation runs in its Web Worker
  const painted = (c) => c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some((v, i) => i % 4 === 3 && v > 0);
  log.thumbs = await until(() => [...document.querySelectorAll('#patternGallery canvas')].every(painted));
  log.worker = performance.getEntriesByType('resource').some((e) => e.name.endsWith('/js/workers/pigment-worker.js') && (e.responseStatus ?? 200) === 200);
  // Dragging a pattern slider: the pattern follows it before the drag ends
  // (each result hides the "computing" note, even if the next one shows it again at once)
  let shown = 0;
  const seen = new MutationObserver((rs) => { shown += rs.filter((r) => r.oldValue === null).length; });
  seen.observe($('patternStatus'), { attributes: true, attributeFilter: ['hidden'], attributeOldValue: true });
  const drag = $('p-pnoise');
  for (let i = 0; i < 400 && shown < 3; i++) {
    drag.value = (0.5 * (i % 30)) / 30;
    drag.dispatchEvent(new Event('input'));
    await sl(50);
  }
  log.liveUpdates = shown;
  seen.disconnect();
  await until(() => $('patternStatus').hidden);
  // The pattern button saves in the chosen format, shared with the export window
  $('savePatternFormat').value = 'tiff'; $('savePatternFormat').dispatchEvent(new Event('change'));
  log.formatShared = $('exPatternFormat').value === 'tiff';
  $('savePattern').click();
  log.patternTiff = await until(() => files.some((f) => /^meinhardt_.*\.tif$/.test(f.name)));
  // An appearance is part of the address and the last step of the history
  const bg0 = $('bgColor').value;
  document.querySelector('[data-palette=dark]').click();
  log.lookHash = await until(() => /bg=111821/.test(location.hash));
  await sl(600); $('undo').click();
  log.lookUndone = await until(() => $('bgColor').value === bg0);
  // Then undo goes back through the slider drag to the plain shell
  // (each undo waits for the address to settle, so that a slow machine never undoes one step too many)
  for (let i = 0; i < 3 && !/pg=0/.test(location.hash); i++) { await sl(600); $('undo').click(); await until(() => /pg=0/.test(location.hash), 2000); }
  log.undone = await until(() => /pg=0/.test(location.hash), 3000);
  // ... and stops there: the shell is still the spiny ammonite (its spines are checked in the exports)
  log.undoneStops = /sn=12/.test(location.hash);
  console.info('stage shell creator');
  // The creator starts from the garden snail; the shell of the main view can be brought in
  $('preset').value = 'turritella'; $('preset').dispatchEvent(new Event('change')); await sl(800);
  $('openWizard').click(); await sl(500);
  log.wzFresh = $('preset').value === 'caracol' && !$('wzImport').disabled;
  $('wzImport').click(); await sl(500);
  log.wzImport = $('preset').value === 'turritella' && $('wzPreset').value === 'turritella' && $('wzImport').disabled;
  // Each step says what it represents, and its link opens the theory page over the creator
  log.wzScience = document.querySelector('#wizard .wizard-panel[data-step="0"] .wz-science span').textContent.length > 100;
  document.querySelector('#wizard [data-theory=raup]').click(); await sl(400);
  log.wzTheory = $('info').open && !document.querySelector('.info-page[data-page=raup]').hidden && $('wizard').open;
  $('closeInfo').click(); await sl(300);
  await audit('shell creator', $('wizard'));
  for (let i = 0; i < 4; i++) { $('wzNext').click(); await sl(400); }
  // The export step offers the PDF sheet first; a card only chooses, the button downloads
  {
    const first = document.querySelector('#wizard .wz-export');
    const n = files.length;
    const pdfFirst = first.id === 'wzPdf' && first.getAttribute('aria-checked') === 'true';
    $('wzStl').click(); await sl(100);
    const chosenOnly = files.length === n && $('wzStl').getAttribute('aria-checked') === 'true' && first.getAttribute('aria-checked') === 'false';
    $('wzDownload').click();
    await until(() => files.length > n, 10000);
    log.wzExport = pdfFirst && chosenOnly && /\.stl$/.test(files.at(-1)?.name ?? '');
  }
  $('wzNext').click(); await sl(300);
  log.wizardClosed = !$('wizard').open && !!document.querySelector('#viewport canvas');
  // The challenge: level 1 passed by following its hints alone (bisection on W),
  // and on closing the user's shell, the address and the undo history are as before
  console.info('stage challenge');
  await sl(800);
  const before = { hash: location.hash, preset: $('preset').value, undo: $('undo').disabled };
  localStorage.removeItem('coiling-shells.challenge');
  $('openChallenge').click(); await sl(1500);
  log.chTarget = await until(() => !!$('chView').querySelector('canvas') && !!$('chView').querySelector('.ch-label-target'), 5000);
  log.chCanvasIn = document.querySelector('canvas')?.parentElement?.id;
  // The creator, opened before, does not hide the controls of the challenge (same class of panel)
  log.chSliders = $('p-ch-W').closest('.param').offsetParent !== null;
  const wBox = $('p-ch-W').closest('.param').querySelector('input[type=number]');
  let lo = 1, hi = 10;
  for (let i = 0; i < 30 && !$('chResult').classList.contains('passed'); i++) {
    $('chCheck').click(); await sl(150);
    if ($('chResult').classList.contains('passed')) break;
    const msg = $('chMessage').textContent;
    const w = +wBox.value.replace(',', '.');
    if (/rais/.test(msg)) lo = w; else if (/lower/.test(msg)) hi = w; else break;
    wBox.value = ((lo + hi) / 2).toFixed(2); wBox.dispatchEvent(new Event('input')); await sl(50);
  }
  log.chPassed = $('chResult').classList.contains('passed') && /\d+/.test($('chScore').textContent);
  log.chNext = !$('chNext').hidden;
  // Passing shows the target's value next to the player's, and both in the morphospace
  log.chCompare = !$('chCompare').hidden && $('chCmpRows').rows.length === 1 && !$('chCmpMorpho').hidden && $('chMorpho').width > 0;
  log.chAddressPaused = location.hash === before.hash;
  // After three failed checks the solution can be shown, once confirmed in the app's own window. In the
  // colour level the player starts from another kind of pattern, so the checks always fail; the solution
  // brings the target's values (the kind of pattern among them), and the level is not stored as passed
  {
    document.querySelector('#chLevels [data-level="7"]').click(); await sl(1500);
    for (let i = 0; i < 3; i++) { $('chCheck').click(); await sl(200); }
    const offered = !$('chSolve').hidden;
    $('chSolve').click(); await sl(200);
    const asked = $('chConfirm').open;
    document.querySelector('#chConfirm button[value=ok]').click();
    await until(() => $('chResult').classList.contains('solved'), 5000);
    const shown = !$('chCompare').hidden && $('chCmpRows').rows.length > 1 && $('chSolve').hidden;
    $('chCheck').click(); await sl(300);
    log.chSolve = offered && asked && shown && $('chResult').classList.contains('passed') && localStorage.getItem('coiling-shells.challenge') === '1';
  }
  // The colour level: the target gets its own pattern, the player chooses a kind and checks
  document.querySelector('#chLevels [data-level="7"]').click(); await sl(1500);
  document.querySelector('#chKinds [data-kind]').click(); await sl(1500);
  $('chCheck').click(); await sl(300);
  log.chColour = !$('chKinds').closest('.ch-group').hidden && /\d+/.test($('chScore').textContent) && $('chMessage').textContent.length > 0;
  log.chProgress = localStorage.getItem('coiling-shells.challenge') === '1';
  // A block can be played again from its first level; progress before it is kept
  document.querySelector('#chLevels [data-block=ornament]').click(); await sl(1500);
  log.chBlock = document.querySelector('#chLevels [aria-current=step]')?.dataset.level === '5' && localStorage.getItem('coiling-shells.challenge') === '1';
  // Starting again (always offered, and again once the last level is passed) forgets the progress
  $('chReset').click(); await sl(1500);
  log.chReset = localStorage.getItem('coiling-shells.challenge') === null && document.querySelector('#chLevels [aria-current=step]')?.dataset.level === '1';
  localStorage.setItem('coiling-shells.challenge', '1');
  $('chRestart').click(); await sl(1500);
  log.chRestart = localStorage.getItem('coiling-shells.challenge') === null && document.querySelector('#chLevels [aria-current=step]')?.dataset.level === '1';
  $('closeChallenge').click(); await sl(1500);
  log.chRestored = location.hash === before.hash && $('preset').value === before.preset && $('undo').disabled === before.undo && !!document.querySelector('#viewport canvas');
  // The height of the ribs only shows when the shell has ribs
  {
    const hidden = () => $('p-ribH').closest('.param').classList.contains('absent');
    const ribs = $('p-ribN').closest('.param').querySelector('input[type=number]');
    const before = ribs.value;
    // Waits for the change instead of a fixed time (slow CI machines)
    const set = (v) => { ribs.value = v; ribs.dispatchEvent(new Event('input')); };
    set('0'); const smoothHidden = await until(hidden, 5000);
    set('12'); log.presence = smoothHidden && (await until(() => !hidden(), 5000));
    ribs.value = before; ribs.dispatchEvent(new Event('input')); await sl(300);
  }
  $('tabbtn-shape').click(); $('raupTheory').click(); await sl(800);
  log.raupTheory = !!document.querySelector('dialog[open] .info-tabs [data-page=raup][aria-selected=true]');
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  console.info('stage about pages');
  $('openInfo').click();
  for (const p of ['raup', 'meinhardt', 'ornament', 'equations', 'app']) { document.querySelector('.info-tabs [data-page=' + p + ']').click(); await sl(1200); }
  log.mathErrors = document.querySelectorAll('[data-mjx-error]').length;
  // The pages link to their equations: the link opens the Equations page at that section
  document.querySelector('.info-tabs [data-page=ornament]').click(); await sl(300);
  // (dispatched: this test replaces the click() of links, to catch the downloads)
  document.querySelector('.info-page[data-page=ornament] [data-eq-section=eq-ornament]').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  // (it scrolls once the page is typeset, which takes a while on a slow machine)
  log.eqLink = await until(() => !!document.querySelector('.info-tabs [data-page=equations][aria-selected=true]') && $('infoBody').scrollTop > 0, 8000);
  await audit('Theory window', document.querySelector('dialog[open]'));
  document.querySelector('#info .icon-btn, #closeInfo')?.click();
  $('infoDialog')?.close?.();
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  // The three lines fold the side panel away: the 3D view takes the whole width, and they bring it back
  // (the width is read once the layout has settled, and a slow runner gets time for the transition)
  let vw0 = -1;
  await until(() => { const w = $('viewport').clientWidth, still = w === vw0; vw0 = w; return still; }, 5000);
  $('toggleSidebar').click();
  const folded = (await until(() => $('viewport').clientWidth > vw0 + 200, 15000)) && $('toggleSidebar').getAttribute('aria-expanded') === 'false';
  $('toggleSidebar').click();
  const back = await until(() => Math.abs($('viewport').clientWidth - vw0) < 2, 15000);
  log.sidebar = folded && back;
  if (!log.sidebar) log.sidebarWhy = { folded, back, vw0, now: $('viewport').clientWidth };
  // The controls: a window of their own, from the help menu
  $('helpMenu').open = true; $('openControls').click(); await sl(500);
  log.controls = $('controlsDlg').open && !$('helpMenu').open && $('controlsDlg').querySelectorAll('.keys tr').length > 10;
  await audit('Controls window', $('controlsDlg'));
  $('closeControls').click();
  // The PDF gets its pattern page: the pattern is applied again
  $('tabbtn-pigment').click(); document.querySelectorAll('#patternGallery button')[1].click();
  await until(() => /pg=1/.test(location.hash) && $('patternStatus').hidden);
  console.info('stage exports');
  // The exports start from the spiny ammonite itself (the creator stage left the spines on a
  // Turritella of 14 whorls, whose print mesh is several times heavier)
  // (the address is written once the shell has been rebuilt, which takes a while on a slow machine)
  $('ornPreset').value = 'spinyAmmonite'; $('ornPreset').dispatchEvent(new Event('change'));
  log.exportShell = (await until(() => /sn=12/.test(location.hash) && /[#&]T=0&/.test(location.hash))) || location.hash;
  await sl(600);
  $('openExport').click(); await sl(1200);
  // Spines (the spiny ammonite) printed very small: the warning appears
  await until(() => $('exDims').textContent !== '');
  await audit('export window', document.querySelector('dialog[open]'));
  log.spineOk = $('exSpineWarn').hidden;
  $('exSize').value = 20; $('exSize').dispatchEvent(new Event('input'));
  log.spineWarn = await until(() => !$('exSpineWarn').hidden);
  // What the dialog says at 20 mm (in the log, to find out if the warning is missing)
  if (!log.spineWarn) log.dims20 = $('exDims').textContent + ' | ' + $('exSpineWarn').textContent;
  $('exSize').value = 80; $('exSize').dispatchEvent(new Event('input'));
  await until(() => $('exSpineWarn').hidden);
  // Each export: wait until its file has been produced
  const saved = (ext) => until(() => files.some((f) => f.name.endsWith(ext)), 60000);
  $('exFormat').value = 'jpg'; $('exPng').click(); await saved('.jpg');
  $('exPlateFormat').value = 'tiff'; $('exPlate').click(); await until(() => files.filter((f) => f.name.endsWith('.tif')).length > 1, 60000);
  $('exStl').click(); await saved('.stl');
  $('ex3mf').click(); await saved('.3mf');
  $('exGlb').click(); await saved('.glb');
  // The PDF with its pattern page and the equations page (MathJax's SVG output)
  console.info('stage pdf');
  $('exEq').checked = true; $('exPdf').click();
  await until(() => files.some((f) => f.name.endsWith('.pdf')), 60000);
  log.files = [];
  for (const f of files) {
    const b = await (await fetch(f.href)).blob();
    log.files.push(f.name.split('.').pop() + ':' + b.size);
  }
  document.querySelector('.lang [data-lang=es]').click(); await sl(300);
  log.lang = document.documentElement.lang;
  return log;
})()`;

test('the whole interface works in a real browser', { skip, timeout: 400_000 }, async () => {
  const server = await serve();
  const { port } = server.address();
  let b;
  try {
    b = await launch();
  } catch (err) {
    annotate(`Chrome could not be started: ${err.message}`);
    server.close();
    throw err;
  }
  let progress = '';
  try {
    await b.send('Page.navigate', { url: `http://127.0.0.1:${port}/?guide` });
    await sleep(5000);
    const log = await b.evaluate(TOUR);
    progress = JSON.stringify(log);
    assert.equal(log.guideOpen, true, 'the guide opens');
    assert.equal(log.ornHash, true, 'an ornament preset reaches the URL');
    assert.equal(log.patternOn, true, 'a pattern can be applied');
    assert.equal(log.noPageScroll, true, 'the page itself never scrolls');
    assert.equal(log.thumbs, true, 'the gallery thumbnails are drawn');
    assert.equal(log.worker, true, 'the pattern worker loads');
    assert.ok(log.liveUpdates >= 2, `the pattern follows a dragged slider (${log.liveUpdates} updates)`);
    assert.equal(log.formatShared, true, 'the pattern format is shared with the export window');
    assert.equal(log.patternTiff, true, 'the pattern button saves a TIFF');
    assert.equal(log.lookHash, true, 'the colours reach the address');
    assert.equal(log.lookUndone, true, 'undo restores the previous colours');
    assert.equal(log.undoneStops, true, 'undo stops at the shell without pattern, which keeps its spines');
    assert.equal(log.undone, true, 'undo removes it again');
    assert.equal(log.exportShell, true, 'the exports start from the spiny ammonite');
    assert.equal(log.spineOk, true, 'no spine warning at 80 mm');
    assert.equal(log.spineWarn, true, 'spine warning at 20 mm');
    assert.equal(log.wizardClosed, true, 'the shell creator gives the canvas back');
    assert.equal(log.wzFresh, true, 'the shell creator starts from the garden snail');
    assert.equal(log.wzImport, true, 'the shell creator brings in the shell of the main view');
    assert.equal(log.wzScience && log.wzTheory, true, 'the shell creator says what each step represents and opens its theory page');
    assert.equal(log.wzExport, true, 'the shell creator offers the PDF sheet first, and downloads the chosen file with its button');
    assert.equal(log.chTarget, true, "the challenge shows the target and the player's shell in its 3D view");
    assert.equal(log.chSliders, true, 'the sliders of the challenge show after the shell creator was used');
    assert.equal(log.chBlock, true, 'a block of the challenge can be played again from its first level');
    assert.equal(log.chReset, true, 'the challenge can be started again from level 1 at any time');
    assert.equal(log.chPassed && log.chNext, true, 'level 1 of the challenge can be passed by following its hints');
    assert.equal(log.chCompare, true, "passing a level compares the player's values with the target's");
    assert.equal(log.chSolve, true, 'after three failed checks the solution can be shown, after confirming');
    assert.equal(log.chAddressPaused, true, 'the game does not touch the address');
    assert.equal(log.chColour, true, 'the colour level can be played');
    assert.equal(log.chRestart, true, 'starting again forgets the progress and goes back to level 1');
    assert.equal(log.chRestored, true, 'closing the challenge brings back the shell, the address and undo');
    assert.equal(log.chProgress, true, 'the challenge remembers the levels passed');
    assert.equal(log.presence, true, 'the height of the ribs shows only when there are ribs ' + log.presenceDbg);
    assert.equal(log.raupTheory, true, "the Theory link of the shape tab opens Raup's page");
    assert.equal(log.mathErrors, 0, 'every About page typesets');
    assert.equal(log.eqLink, true, 'a link to the equations opens the Equations page at its section');
    if (LOCAL_LIBS) assert.equal(log.a11yRan, true, 'axe-core loads');
    assert.deepEqual(log.a11y, [], 'no serious or critical accessibility problems (axe-core)');
    const kinds = log.files.map((f) => f.split(':')[0]);
    for (const k of ['jpg', 'tif', 'stl', '3mf', 'glb', 'pdf']) assert.ok(kinds.includes(k), `export ${k} (${log.files})`);
    assert.equal(log.mechCords, true, 'the mechanical model grows cords on the shell');
    assert.equal(log.custom, true, 'moving a shape slider leaves the preset');
    assert.equal(log.controls, true, 'Help → Controls opens the window of controls');
    assert.equal(log.sidebar, true, 'the three lines hide the side panel and bring it back');
    assert.equal(log.keepsLines, true, 'changing the relief or the shape keeps the lines mode');
    assert.equal(log.keepsOrient, true, 'a preset keeps the orientation chosen by the user');
    assert.equal(log.linesNote, true, 'choosing a pattern switches lines to solid with a notice and a way back');
    assert.equal(log.presetLoaded && log.morphoPick, true, 'a click on the morphospace chart picks W and D');
    assert.equal(log.clean, true, 'H hides the panels');
    for (const f of log.files) assert.ok(+f.split(':')[1] > 1000, `non-empty file ${f}`);
    assert.equal(log.lang, 'es');
    assert.deepEqual(b.errors, [], 'no errors in the page');
    if (LOCAL_LIBS) assert.deepEqual(b.network, [], 'every library is served from node_modules');
    passed = true;
  } catch (err) {
    // On GitHub Actions the reason shows as an annotation of the run, without opening the log
    if (process.env.CI)
      console.log(
        `::error title=Browser test::${String(err.message).replace(/\n/g, ' ')} | stage ${lastStage} | log ${progress} | page errors ${JSON.stringify(b.errors)}`,
      );
    throw err;
  } finally {
    await b.close();
    server.closeAllConnections();
    server.close();
  }
});

// Watchdog: if the test has not finished after 9 minutes (a browser that hangs, or
// open handles after a failure), report the last stage and end the process
if (!skip) {
  setTimeout(() => {
    if (passed) {
      console.error('Browser test: passed, but something kept the process open; ending it');
      process.exit(0);
    }
    annotate(`no result after 9 minutes; last stage: ${lastStage}`);
    console.error(`Browser test: no result after 9 minutes; last stage: ${lastStage}`);
    process.exit(1);
  }, 9 * 60_000).unref();
}
