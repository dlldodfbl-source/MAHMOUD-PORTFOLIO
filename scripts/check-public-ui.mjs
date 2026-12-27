import assert from 'node:assert/strict';
import fs from 'node:fs';

// Uses the existing local Chrome debug instance. Every API call is intercepted.
const origin = process.env.PORTFOLIO_UI_ORIGIN || 'http://localhost:5173';
const target = await (await fetch('http://localhost:9222/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(resolve => ws.addEventListener('open', resolve, { once:true }));
let sequence = 0;
const pending = new Map(), errors = [], payloads = [];
const send = (method, params = {}) => new Promise((resolve,reject) => {
  const id = ++sequence; pending.set(id,{resolve,reject}); ws.send(JSON.stringify({id,method,params}));
});
ws.addEventListener('message', async ({data}) => {
  const message = JSON.parse(data);
  if (message.id) {
    const request = pending.get(message.id); pending.delete(message.id);
    if (message.error) request.reject(message.error); else request.resolve(message.result);
  }
  if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
  if (message.method === 'Fetch.requestPaused') {
    const {requestId,request} = message.params;
    if (request.method === 'POST') payloads.push(JSON.parse(request.postData));
    await send('Fetch.fulfillRequest',{requestId,responseCode:request.method === 'OPTIONS' ? 204 : 201,
      responseHeaders:[{name:'Content-Type',value:'application/json'},{name:'Access-Control-Allow-Origin',value:origin},{name:'Access-Control-Allow-Headers',value:'content-type'}],
      ...(request.method === 'OPTIONS' ? {} : {body:Buffer.from(JSON.stringify({id:123456})).toString('base64')})});
  }
});
const run = async expression => {
  const result = await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
  if (result.exceptionDetails) throw Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result.value;
};
const wait = ms => new Promise(resolve=>setTimeout(resolve,ms));
async function until(expression) {
  for(let i=0;i<180;i++) { if(await run(expression)) return; await wait(60); }
  throw Error('Timeout: '+expression);
}
async function click(selector) { await until(`!!document.querySelector(${JSON.stringify(selector)})`); await run(`document.querySelector(${JSON.stringify(selector)}).click()`); await wait(80); }
async function navigate(path) { await send('Page.navigate',{url:origin+path}); await wait(350); await until(`!!document.querySelector('.language-toggle')`); }
async function language(code) { if(await run(`document.documentElement.lang === '${code}'`)) return; await click('.language-toggle button'); await until(`document.documentElement.lang === '${code}'`); }
async function fill(selector,value) {
  await wait(250); await until(`!!document.querySelector(${JSON.stringify(selector)})`);
  await run(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(e.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
}
async function answer(value) {
  await until(`!!document.querySelector('.composer-box input,.composer-box textarea') && !document.querySelector('.typing-message')`);
  await fill('.composer-box input,.composer-box textarea',value);
  await run(`document.querySelector('.composer-box input,.composer-box textarea').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))`);
  await wait(180);
}
async function viewport(width) { await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<600}); }
async function widthCheck(label) {
  assert.equal(await run(`document.documentElement.scrollWidth <= innerWidth`),true,label+' horizontal overflow');
}
await send('Page.enable'); await send('Runtime.enable');
await send('Fetch.enable',{patterns:[{urlPattern:'*/api/*'}]});
await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
await send('Page.addScriptToEvaluateOnNewDocument',{source:`const nativeTimeout = window.setTimeout;window.setTimeout=(fn,ms,...args)=>nativeTimeout(fn,ms<=5500?Math.min(ms,20):ms,...args);`});
fs.mkdirSync('.perf/public-ui',{recursive:true});
try {
  for (const width of [1440,390,320]) {
    await viewport(width);
    await navigate('/'); await until(`!!document.querySelector('.service-card')`);
    for (const code of ['en','ar']) {
      await language(code);
      await widthCheck(`Home ${code}/${width}`);
      assert.equal(await run(`document.querySelectorAll('.service-card').length`),5);
      assert.equal(await run(`document.querySelectorAll('.service-inspect,.service-inspect-trigger,.service-best,.service-number,.service-count').length`),0);
      assert.equal(await run(`document.querySelectorAll('.service-card .service-action[href="/contact"]').length`),5);
      assert.equal(await run(`document.querySelectorAll('.service-includes-list svg').length`),20);
      assert.equal(await run(`[...document.querySelectorAll('.service-includes-list')].every(e=>e.getBoundingClientRect().width>150)`),true,'Feature lists have usable width');
      assert.equal(await run(`document.body.innerText.includes('SCROLL THROUGH THE YEARS')`),false);
      assert.equal(await run(`document.body.innerText.includes('????')`),false,'No corrupted translations');
      assert.equal(await run(`document.querySelector('#journey-title').textContent.replace(/\\s/g,'')`),code==='ar'?'رحلتيفيتطويرالويب':'MYDEVELOPMENTJOURNEY');
      for (const selector of ['#home','.journey-opening','#about']) {
        await run(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'start',behavior:'instant'})`); await wait(80);
        const screenshot=await send('Page.captureScreenshot',{format:'png'});
        fs.writeFileSync(`.perf/public-ui/${selector.replace(/[^a-z]/g,'')}-${code}-${width}.png`,Buffer.from(screenshot.data,'base64'));
      }
      const headingFits=await run(`[...document.querySelectorAll('#journey-title .word-reveal-mask')].every(e=>e.getBoundingClientRect().right<=innerWidth && e.getBoundingClientRect().left>=0)`);
      assert.equal(headingFits,true,`Journey heading fits ${code}/${width}`);
      await run(`document.querySelector('.service-card').scrollIntoView({block:'center',behavior:'instant'})`); await wait(80);
      assert.equal(await run(`(()=>{const current=document.querySelector('.floating-nav-item.is-current'), highlight=document.querySelector('.floating-nav-highlight'); if(!current) return false;const a=current.getBoundingClientRect(),b=highlight.getBoundingClientRect();return Math.abs((a.left+a.right-b.left-b.right)/2)<3})()`),true,`Navbar highlight follows ${code} direction`);
      const shot=await send('Page.captureScreenshot',{format:'png'}); fs.writeFileSync(`.perf/public-ui/service-${code}-${width}.png`,Buffer.from(shot.data,'base64'));
      assert.ok(await run(`document.querySelector('.service-card h3').innerText.includes(${JSON.stringify(code==='ar'?'موقعك':'WEBSITE')})`));
      console.log(`PASS services, home layout and ${code} at ${width}px`);
    }
    await click('.service-card .service-action'); await until(`!!document.querySelector('.contact-page')`);
    assert.equal(await run(`location.pathname`),'/contact');
    assert.equal(await run(`document.documentElement.dir`),'rtl');
    await send('Page.reload'); await wait(350); await until(`!!document.querySelector('.contact-page')`);
    assert.equal(await run(`document.documentElement.lang`),'ar');
    await widthCheck(`Contact ar/${width}`);
    await language('en'); await widthCheck(`Contact en/${width}`);
    for (const code of ['en','ar']) {
      await language(code); await navigate('/projects'); await until(`!!document.querySelector('.pg-project-picker')`);
      await widthCheck(`Projects ${code}/${width}`);
      await navigate('/ai-assistant'); await until(`!!document.querySelector('.aia-category')`);
      await widthCheck(`Assistant ${code}/${width}`);
      assert.equal(await run(`document.documentElement.dir`),code==='ar'?'rtl':'ltr');
      await click('.aia-category'); await until(`!!document.querySelector('.aia-question')`);
      await click('.aia-question'); await until(`!!document.querySelector('.aia-response')`);
      const text=await run(`document.querySelector('.aia-response').innerText`);
      assert.equal(/[\u0600-\u06ff]/.test(text),code==='ar');
      await language(code==='ar'?'en':'ar');
      assert.equal(/[\u0600-\u06ff]/.test(await run(`document.querySelector('.aia-response').innerText`)),code!=='ar');
    }
    console.log(`PASS routes, refresh persistence, RTL/LTR, assistant history switching at ${width}px`);
  }
  for (const code of ['en','ar']) {
    await viewport(390); await navigate('/contact'); await language(code);
    await until(`document.querySelectorAll('.message-bubble').length>=3 && !document.querySelector('.typing-message')`);
    await answer('A');
    await until(`!!document.querySelector('.input-error')`);
    assert.equal(/[\u0600-\u06ff]/.test(await run(`document.querySelector('.input-error').innerText`)),code==='ar');
    await answer('Test Client'); await answer('bad-email');
    await until(`!!document.querySelector('.input-error')`);
    await answer('test@example.invalid'); await click('.project-choice');
    await until(`!!document.querySelector('.country-list')`);
    await fill('.country-search input',code==='ar'?'مصر':'Egypt');
    await until(`document.querySelectorAll('.country-list button').length===1`);
    await click('.country-list button'); await answer('123');
    await until(`!!document.querySelector('.input-error')`);
    assert.equal(/[\u0600-\u06ff]/.test(await run(`document.querySelector('.input-error').innerText`)),code==='ar');
    await answer('+201012345678'); await click('.budget-skip'); await click('.description-optional-action button');
    await until(`!!document.querySelector('.method-card')`);
    await widthCheck(`Review ${code}`);
    const shot=await send('Page.captureScreenshot',{format:'png'}); fs.writeFileSync(`.perf/public-ui/contact-${code}.png`,Buffer.from(shot.data,'base64'));
    await run(`document.querySelector('.method-card').click();document.querySelector('.method-card').click()`);
    await until(`!!document.querySelector('.success-card')`);
    assert.equal(payloads.length,code==='en'?1:2);
    const body=payloads.at(-1);
    assert.equal(body.projectType,'Websites'); assert.equal(body.country,'Egypt'); assert.equal(body.budget,'Not specified');
    assert.equal(body.phoneNumber,'+201012345678');
    assert.equal(/[\u0600-\u06ff]/.test(await run(`document.querySelector('.success-card').innerText`)),code==='ar');
    console.log(`PASS ${code} validation, Arabic country search, review, single mocked submission and canonical payload`);
  }
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  await viewport(1440); await navigate('/'); await until(`!!document.querySelector('.service-card')`);
  await language('en'); await language('ar');
  await run(`document.querySelector('.service-card').scrollIntoView({block:'center',behavior:'instant'})`);
  await wait(1100);
  assert.equal(await run(`document.querySelector('.service-shell').classList.contains('is-revealed')`),true);
  assert.equal(await run(`!!document.querySelector('.service-visual.art-revealed')`),true);
  console.log('PASS existing service and artwork reveal animations after live language switching');
  assert.deepEqual(errors,[]);
  console.log('PASS no frontend runtime exceptions; all API requests intercepted, no backend calls');
} finally { await send('Page.close'); ws.close(); }
