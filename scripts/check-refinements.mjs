import assert from 'node:assert/strict';
import fs from 'node:fs';

// Targeted UI checks using the existing Chrome debug workflow; no API writes.
const origin = process.env.PORTFOLIO_UI_ORIGIN || 'http://127.0.0.1:5173';
const target = await (await fetch('http://127.0.0.1:9222/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(resolve => ws.addEventListener('open', resolve, { once: true }));
let id = 0;
const pending = new Map(), errors = [];
ws.addEventListener('message', ({ data }) => {
  const message = JSON.parse(data);
  if (message.id) {
    const request = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) request.reject(message.error); else request.resolve(message.result);
  }
  if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails);
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const requestId = ++id;
  pending.set(requestId, { resolve, reject });
  ws.send(JSON.stringify({ id: requestId, method, params }));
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
async function switchLanguage(reduced = false) {
  const before = await run(`({language:document.documentElement.lang,scroll:scrollY,url:location.href})`);
  await run(`window.savedTree=document.querySelector('.portfolio-content').firstChild;window.iconRect=document.querySelector('.language-toggle svg').getBoundingClientRect();window.transitionStart=performance.now();window.midpoint=null;window.languageObserver=new MutationObserver(()=>{if(document.documentElement.lang!==${JSON.stringify(before.language)}){const p=document.querySelector('.language-portal');window.midpoint={time:performance.now()-transitionStart,scale:new DOMMatrix(getComputedStyle(p).transform).a};languageObserver.disconnect();}});languageObserver.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});document.querySelector('.language-toggle button').click()`);
  assert.equal(await run(`document.querySelector('.language-toggle button').disabled`), true);
  if (!reduced) {
    await wait(160);
    const geometry = await run(`(()=>{const p=document.querySelector('.language-portal');return {x:parseFloat(p.style.left)+parseFloat(p.style.width)/2,y:parseFloat(p.style.top)+parseFloat(p.style.height)/2,ix:iconRect.left+iconRect.width/2,iy:iconRect.top+iconRect.height/2,transform:getComputedStyle(document.querySelector('.portfolio-content')).transform,language:document.documentElement.lang};})()`);
    assert.ok(Math.abs(geometry.x - geometry.ix) < 1 && Math.abs(geometry.y - geometry.iy) < 1, 'portal starts at actual icon');
    assert.notEqual(geometry.transform, 'none', 'spatial flip active');
    assert.equal(Math.sign(await run(`new DOMMatrix(getComputedStyle(document.querySelector('.portfolio-content')).transform).m13`)), before.language === 'en' ? 1 : -1, 'opposite rotation for each language');
    assert.equal(geometry.language, before.language, 'language unchanged before coverage');
    await run(`document.querySelector('.language-toggle button').click()`);
  }
  await until(`!document.documentElement.dataset.languageTransition`);
  const after = await run(`({language:document.documentElement.lang,dir:document.documentElement.dir,scroll:scrollY,url:location.href,sameTree:savedTree===document.querySelector('.portfolio-content').firstChild,portal:!!document.querySelector('.language-portal'),intro:!!document.querySelector('.splash')})`);
  assert.notEqual(after.language, before.language);
  assert.equal(after.dir, after.language === 'ar' ? 'rtl' : 'ltr');
  assert.equal(after.url, before.url);
  assert.ok(Math.abs(after.scroll - before.scroll) <= 1, 'scroll preserved');
  assert.ok(after.sameTree && !after.portal && !after.intro, 'tree and intro preserved; portal removed');
  const timing = await run(`({total:performance.now()-transitionStart,midpoint})`);
  assert.ok(timing.midpoint.scale > .999, 'portal fully covers page at language midpoint');
  if (!reduced) assert.ok(timing.total >= 1000 && timing.total < 1600 && timing.midpoint.time >= 500 && timing.midpoint.time < 800, 'cinematic transition timing');
}
async function scrollStage(index, progress) {
  await run(`(()=>{const rows=[...document.querySelectorAll('.journey-year')];const r=rows[${index}].getBoundingClientRect();const n=rows[${index + 1}]?.getBoundingClientRect();const start=r.top+scrollY+r.height/2;const end=n?n.top+scrollY+n.height/2:r.bottom+scrollY;scrollTo({top:start+(end-start)*${progress}-innerHeight*.48,behavior:'instant'});})()`);
  await wait(80);
  return run(`Number(document.querySelectorAll('.journey-year-ghost')[${index}].style.getPropertyValue('--word-fill'))`);
}
await send('Page.enable');
await send('Runtime.enable');
fs.mkdirSync('.perf/refinements', { recursive: true });
try {
  await send('Page.navigate', { url: origin });
  await until(`document.querySelectorAll('.journey-year').length===5 && !document.querySelector('.splash')`);
  for (const width of [1440, 768, 390, 320]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 600 });
    for (let language = 0; language < 2; language++) {
      for (let stage = 0; stage < 5; stage++) {
        const neutral = await scrollStage(stage, .7);
        const halfway = await scrollStage(stage, .875);
        const full = await scrollStage(stage, 1);
        const reverse = await scrollStage(stage, .875);
        const restored = await scrollStage(stage, .7);
        assert.ok(neutral < .01 && restored < .01, `neutral/reverse ${width}/${stage}`);
        assert.ok(halfway > .45 && halfway < .55 && Math.abs(reverse - halfway) < .02 && full > .99, `continuous fill ${width}/${stage}`);
      }
      assert.equal(await run(`document.documentElement.scrollWidth<=innerWidth`), true, 'responsive overflow');
      assert.equal(await run(`document.querySelectorAll('.journey-progress-node').length`), 5);
      assert.equal(await run(`!!document.querySelector('.journey-progress-runner-card,.journey-progress-node-copy')`), false);
      assert.equal(await run(`document.querySelector('.journey-progress-semantic').getAttribute('aria-valuenow')`), '100');
      await run(`document.querySelector('.journey-year:last-child').scrollIntoView({block:'center',behavior:'instant'})`);
      await wait(300);
      const title = await run(`document.querySelector('.journey-year:last-child h3').textContent`);
      assert.match(title, /BuildingFormic|تأسيسFormic/);
      const screenshot = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(`.perf/refinements/${width}-${language}.png`, Buffer.from(screenshot.data, 'base64'));
      await switchLanguage();
    }
    console.log(`PASS ${width}px: five stages, forward/reverse interpolation, EN/AR portal and flip, scroll/tree preservation, rail ends at 2027`);
  }
  await send('Page.navigate', { url: origin + '/contact' });
  await until(`!!document.querySelector('.composer-box input,.composer-box textarea')`);
  await run(`(()=>{const input=document.querySelector('.composer-box input,.composer-box textarea');const proto=input.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,'value').set.call(input,'Mahmoud state check');input.dispatchEvent(new Event('input',{bubbles:true}));window.savedInput=input;})()`);
  await switchLanguage();
  await switchLanguage();
  assert.equal(await run(`savedInput===document.querySelector('.composer-box input,.composer-box textarea') && savedInput.value==='Mahmoud state check'`), true);
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await switchLanguage(true);
  await switchLanguage(true);
  assert.deepEqual(errors, []);
  console.log('PASS contact inputs and component state, both reduced-motion transitions, no runtime exceptions');
} finally {
  await send('Page.close');
  ws.close();
}
