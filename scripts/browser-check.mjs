import fs from 'node:fs/promises';
const mobile = process.argv.includes('--mobile');
const target = await (await fetch('http://127.0.0.1:9222/json/new?about:blank', {method:'PUT'})).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(resolve => ws.addEventListener('open',resolve,{once:true}));
let id = 0;
const pending = new Map();
const errors = [];
ws.addEventListener('message',({data})=>{
  const m=JSON.parse(data);
  if(m.id){const p=pending.get(m.id);pending.delete(m.id);if(m.error)p.reject(m.error);else p.resolve(m.result);}
  if(m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails);
  if(m.method==='Log.entryAdded' && m.params.entry.level==='error') errors.push(m.params.entry);
});
const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
const run=async expression=>{
  const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
  if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;
};
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const check=(value,label)=>{if(!value)throw Error(label);console.log('PASS',label);};
const activate = async selector => {
  if (!mobile) return run(`document.querySelector(${JSON.stringify(selector)}).click()`);
  const point = await run(`(() => {const node=document.querySelector(${JSON.stringify(selector)});node.scrollIntoView({behavior:'instant',block:'center'});const r=node.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};})()`);
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...point,radiusX:1,radiusY:1,force:1,id:0}]});
  await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
};
await send('Page.enable');await send('Runtime.enable');await send('Log.enable');
await send('Emulation.setDeviceMetricsOverride',{width:mobile?390:1440,height:mobile?844:900,deviceScaleFactor:mobile?3:1,mobile});
if(mobile)await send('Emulation.setTouchEmulationEnabled',{enabled:true});
await send('Page.navigate',{url:'http://127.0.0.1:4173/'});await wait(8000);
check(await run(`document.querySelectorAll('.service-card').length===5 && document.querySelectorAll('.journey-year').length===4 && document.querySelectorAll('.about-project-example').length===4 && !!document.querySelector('.site-footer')`),'all sections present');
await activate('.hero-service');await wait(650);
check(await run(`!!document.querySelector('.hero-expanded .hero-reveal-panel.is-visible')`),'Hero opens');
await run(`document.querySelector('.hero-reveal-close').click()`);
check(await run(`!document.querySelector('.hero-expanded')`),'Hero closes');
await run(`document.querySelector('.service-title-button').click()`);await wait(500);
check(await run(`!!document.querySelector('.service-inspect') && document.activeElement.getAttribute('aria-label')==='Close details'`),'service inspection and focus');
await run(`window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))`);
check(await run(`!document.querySelector('.service-inspect') && document.activeElement.classList.contains('service-title-button')`),'Escape restores focus');
await run(`document.querySelector('.journey-track').scrollIntoView({behavior:'instant',block:'center'})`);await wait(900);
check(await run(`(() => {
  const rail=document.querySelector('.journey-progress-rail');
  const fill=document.querySelector('.journey-progress-axis-fill');
  const runner=document.querySelector('.journey-progress-runner');
  const p=new DOMMatrix(getComputedStyle(fill).transform).m22;
  const r=rail.getBoundingClientRect();
  const row=document.querySelector('.journey-year');
  const active=document.querySelector('.journey-year.is-active');
  const accent=getComputedStyle(active).getPropertyValue('--year-accent').trim();
  return Math.abs(runner.getBoundingClientRect().top-(r.top+p*r.height-.5))<1 && getComputedStyle(row).getPropertyValue('--row-progress')===getComputedStyle(row.querySelector('.journey-year-number')).getPropertyValue('--row-progress') && getComputedStyle(fill).getPropertyValue('--active-color').trim()===accent && getComputedStyle(runner).getPropertyValue('--active-color').trim()===accent;
})()`),'rail geometry and inherited parallax preserve the original path');
await run(`document.querySelector('#about').scrollIntoView({behavior:'instant',block:'center'})`);await wait(1000);
const about=await run(`({effects:document.querySelector('#about').getAnimations({subtree:true}).length,overflow:document.documentElement.scrollWidth>innerWidth,style:document.querySelector('.about-project-example').getAttribute('style')})`);
check(about.effects>30 && !about.overflow,'About scroll animations and viewport width');
const aboutState = await run(`JSON.stringify([...document.querySelectorAll('.about-project-example,.about-tech-item')].map(node=>{const s=getComputedStyle(node);return [s.opacity,s.transform,s.clipPath]}))`);
await run(`window.scrollBy({top:-180,behavior:'instant'})`);await wait(300);
check(await run(`document.querySelector('#about').getAnimations({subtree:true}).every(a=>a.playState==='paused')`),'About keeps reversible paused timelines');
await run(`window.scrollBy({top:180,behavior:'instant'})`);await wait(300);
check(aboutState===await run(`JSON.stringify([...document.querySelectorAll('.about-project-example,.about-tech-item')].map(node=>{const s=getComputedStyle(node);return [s.opacity,s.transform,s.clipPath]}))`),'About reverse-scroll round trip restores identical appearance');
await run(`document.querySelector('.site-footer').scrollIntoView({behavior:'instant',block:'center'})`);await wait(700);
check(await run(`getComputedStyle(document.querySelector('.journey-opening-arrow')).animationPlayState==='paused'`),'offscreen continuous animation pauses');
await run(`document.querySelector('.floating-nav-item[aria-label="Contact"]').click()`);await wait(3800);
check(await run(`location.pathname==='/contact' && !!document.querySelector('.contact-page') && document.body.innerText.includes('what should I call you')`),'lazy Contact route and chat introduction');
const heaps=[];
for(let cycle=0;cycle<3;cycle++){
  await run(`document.querySelector('.floating-nav-item[aria-label="Home"]').click()`);await wait(6500);
  await send('HeapProfiler.collectGarbage');
  heaps.push({cycle,...await run(`({heap:performance.memory.usedJSHeapSize,dom:document.querySelectorAll('*').length})`),...await send('Memory.getDOMCounters')});
  if(cycle<2){await run(`document.querySelector('.floating-nav-item[aria-label="Contact"]').click()`);await wait(100);}
}
check(errors.length===0,'no browser runtime errors across route cleanup');
await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
await run(`document.querySelector('#about').scrollIntoView({behavior:'instant',block:'center'})`);await wait(300);
check(await run(`!document.querySelector('#about').classList.contains('about-motion')`),'reduced motion setting updates');
const report={mobile,errors,heaps,about};
await fs.mkdir('.perf/checks',{recursive:true});
await fs.writeFile(`.perf/checks/${mobile?'mobile':'desktop'}.json`,JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
await send('Page.close');ws.close();
