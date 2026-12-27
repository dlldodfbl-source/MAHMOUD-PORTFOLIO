import assert from 'node:assert/strict';
import fs from 'node:fs';
const origin = process.env.PORTFOLIO_UI_ORIGIN || 'http://127.0.0.1:5173';
const target = await (await fetch('http://127.0.0.1:9222/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(resolve => ws.addEventListener('open', resolve, { once: true }));
let sequence = 0;
const pending = new Map(), errors = [];
ws.addEventListener('message', ({ data }) => {
  const message = JSON.parse(data);
  if (message.id) {
    const request = pending.get(message.id); pending.delete(message.id);
    if (message.error) request.reject(message.error); else request.resolve(message.result);
  }
  if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails);
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++sequence; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params }));
});
const run = async expression => {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw Error(JSON.stringify(result.exceptionDetails));
  return result.result.value;
};
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(expression) {
  for (let i = 0; i < 200; i++) { if (await run(expression)) return; await wait(60); }
  throw Error('Timeout: ' + expression);
}
fs.mkdirSync('.perf/portal', { recursive: true });
async function transition(label, reduced = false, capture = false) {
  const before = await run(`(()=>{const c=document.querySelector('.portfolio-content');const n=document.querySelector('.floating-nav').getBoundingClientRect();window.savedPage=document.querySelector('.portfolio-flip-page');window.savedNode=savedPage.firstChild;window.savedStyle=[c,document.querySelector('.portfolio-flip-viewport'),savedPage].map(e=>e.style.cssText);return {lang:document.documentElement.lang,url:location.href,y:scrollY,x:scrollX,left:c.getBoundingClientRect().left,width:c.getBoundingClientRect().width,nav:n.left+n.width/2};})()`);
  await run(`(()=>{window.frames=[];window.transitionStart=performance.now();const sample=()=>{const p=document.querySelector('.language-portal-circle'),c=document.querySelector('.language-portal-character'),page=document.querySelector('.portfolio-flip-page'),n=document.querySelector('.floating-nav').getBoundingClientRect();frames.push({t:performance.now()-transitionStart,phase:document.documentElement.dataset.languageTransition,lang:document.documentElement.lang,x:scrollX,y:scrollY,overflow:document.documentElement.scrollWidth>innerWidth,nav:n.left+n.width/2,scale:p?new DOMMatrix(getComputedStyle(p).transform).a:null,rotation:new DOMMatrix(getComputedStyle(page).transform).m13,character:c?.textContent,opacity:c?Number(getComputedStyle(c).opacity):0});if(document.documentElement.dataset.languageTransition)requestAnimationFrame(sample);};document.querySelector('.language-toggle button').click();requestAnimationFrame(sample);})()`);
  assert.equal(await run(`document.querySelector('.language-toggle button').disabled`), true);
  await run(`document.querySelector('.language-toggle button').click()`);
  if (capture) for (const time of [240, 530, 930, 1100]) {
    await run(`new Promise(resolve=>setTimeout(resolve,Math.max(0,${time}-(performance.now()-transitionStart))))`);
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`.perf/portal/${label}-${time}.png`, Buffer.from(shot.data, 'base64'));
  }
  await until(`!document.documentElement.dataset.languageTransition`);
  const result = await run(`(()=>{const c=document.querySelector('.portfolio-content');return {lang:document.documentElement.lang,dir:document.documentElement.dir,url:location.href,x:scrollX,y:scrollY,left:c.getBoundingClientRect().left,width:c.getBoundingClientRect().width,same:savedPage===document.querySelector('.portfolio-flip-page')&&savedNode===savedPage.firstChild,styles:[c,document.querySelector('.portfolio-flip-viewport'),savedPage].every((e,i)=>e.style.cssText===savedStyle[i]),frames,total:performance.now()-transitionStart};})()`);
  fs.writeFileSync(`.perf/portal/${label}.json`, JSON.stringify({ before, ...result }, null, 2));
  assert.equal(result.lang, before.lang === 'en' ? 'ar' : 'en');
  assert.equal(result.dir, result.lang === 'ar' ? 'rtl' : 'ltr');
  assert.equal(result.url, before.url);
  assert.ok(result.same && result.styles, 'live tree and all temporary styles restored');
  assert.ok(Math.abs(result.y - before.y) <= 1 && result.x === before.x, 'scroll preserved');
  assert.ok(result.frames.every(f => !f.overflow && f.x === before.x && Math.abs(f.y - before.y) <= 1), 'no scroll displacement or horizontal overflow at any frame');
  assert.ok(result.frames.every(f => Math.abs(f.nav - before.nav) <= 1), 'navbar stays centered');
  assert.ok(Math.abs(result.left - before.left) <= 1 && Math.abs(result.width - before.width) <= 1, 'no final horizontal displacement');
  if (!reduced) {
    const changed = result.frames.find(f => f.lang !== before.lang);
    assert.ok(changed?.scale >= .999, 'switch at fully covered rotation midpoint');
    assert.ok(result.frames.some(f => f.scale > .05 && f.scale < .8 && f.phase === 'incoming' && Math.abs(f.rotation) > .04), 'incoming rotation visible during portal retraction');
    assert.ok(result.frames.some(f => f.opacity > .95 && f.character === (result.lang === 'ar' ? 'ع' : 'A')), 'large target character displayed');
    assert.ok(result.frames.some(f => f.phase === 'outgoing' && Math.sign(f.rotation) === (result.lang === 'ar' ? 1 : -1)), 'rotation direction reverses');
    if (!capture) assert.ok(result.total >= 1200 && result.total < 1800, 'premium timing: ' + result.total);
  } else assert.ok(result.frames.every(f => f.rotation === 0), 'reduced motion has no 3D spin');
  console.log('PASS', label);
}
try {
  await send('Page.enable'); await send('Runtime.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('mahmoud-portfolio-language','en')` });
  await send('Page.navigate', { url: origin });
  await until(`!!document.querySelector('.service-card')&&!document.querySelector('.splash')`);
  for (const width of [1440, 390, 320]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 600 });
    await run(`document.querySelector('.service-card').scrollIntoView({behavior:'instant',block:'start'})`);
    await wait(600);
    await transition(`${width}-to-ar`);
    assert.equal(await run(`[...document.querySelectorAll('.service-copy h3')].some(e=>/[\u064b-\u0652\u0670]/u.test(e.textContent))`), false, 'service headings have no optional diacritics');
    await transition(`${width}-to-en`);
    if (width !== 320) {
      await transition(`${width}-visual-to-ar`, false, true);
      await transition(`${width}-visual-to-en`, false, true);
    }
  }
  await send('Page.navigate', { url: origin + '/contact' });
  await until(`!!document.querySelector('.composer-box input,.composer-box textarea')`);
  await run(`(()=>{window.savedInput=document.querySelector('.composer-box input,.composer-box textarea');const p=savedInput.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(p,'value').set.call(savedInput,'Preserved input');savedInput.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  await transition('contact-to-ar'); await transition('contact-to-en');
  assert.equal(await run(`savedInput===document.querySelector('.composer-box input,.composer-box textarea')&&savedInput.value==='Preserved input'`), true);
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await transition('reduced-to-ar', true); await transition('reduced-to-en', true);
  assert.deepEqual(errors, []);
  console.log('PASS form state, reduced motion and no runtime exceptions');
} finally { await send('Page.close'); ws.close(); }
