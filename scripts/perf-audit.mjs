// Dependency-free Chrome DevTools Protocol production benchmark.
// Start Chrome with --remote-debugging-port=9222, and vite preview on 4173.
import fs from 'node:fs/promises';
const label = process.argv[2] || 'before';
const mobile = process.argv.includes('--mobile');
const directory = `.perf/${label}/${mobile ? 'mobile' : 'desktop'}`;
await fs.mkdir(directory, { recursive: true });
const target = await (await fetch('http://127.0.0.1:9222/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(resolve => ws.addEventListener('open', resolve, { once: true }));
let sequence = 0;
const pending = new Map();
const events = [];
ws.addEventListener('message', ({ data }) => {
  const message = JSON.parse(data);
  if (message.id) {
    const task = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) task.reject(message.error); else task.resolve(message.result);
  } else events.push(message);
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++sequence;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params }));
});
const evaluate = async expression => {
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
  return result.result.value;
};
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
await send('Page.enable');
await send('Runtime.enable');
await send('Performance.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: mobile ? 390 : 1440, height: mobile ? 844 : 900, deviceScaleFactor: mobile ? 3 : 1, mobile });
await send('Emulation.setCPUThrottlingRate', { rate: mobile ? 4 : 1 });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `
  window.audit = {longTasks: [], frames: [], shifts: [], lcp: []};
  new PerformanceObserver(l => audit.longTasks.push(...l.getEntries().map(e=>({start:e.startTime,duration:e.duration})))).observe({type:'longtask',buffered:true});
  new PerformanceObserver(l => audit.lcp.push(...l.getEntries().map(e=>({start:e.startTime,size:e.size})))).observe({type:'largest-contentful-paint',buffered:true});
  new PerformanceObserver(l => audit.shifts.push(...l.getEntries().filter(e=>!e.hadRecentInput).map(e=>e.value))).observe({type:'layout-shift',buffered:true});
` });
await send('Tracing.start', { categories: 'devtools.timeline,blink.user_timing,disabled-by-default-devtools.timeline', transferMode: 'ReturnAsStream' });
await send('Page.navigate', { url: process.env.PERF_ORIGIN || 'http://127.0.0.1:4173/' });
await delay(8500);
const initial = await evaluate(`({nav: performance.getEntriesByType('navigation')[0].toJSON(), paint: performance.getEntriesByType('paint').map(e=>e.toJSON()), resources: performance.getEntriesByType('resource').map(e=>({name:e.name,bytes:e.transferSize,duration:e.duration})), height:document.documentElement.scrollHeight, lcp:audit.lcp, longTasks:[...audit.longTasks]})`);
await fs.writeFile(`${directory}/hero.png`, Buffer.from((await send('Page.captureScreenshot')).data, 'base64'));
const startMetrics = await send('Performance.getMetrics');
const scroll = await evaluate(`new Promise(resolve => {
  const frames = []; const start = performance.now(); let previous = start;
  const max = document.documentElement.scrollHeight - innerHeight;
  function tick(now) {
    frames.push(now - previous); previous = now;
    const p = Math.min(1, (now-start)/16000);
    window.scrollTo({top:max*(p<.5 ? p*2 : (1-p)*2),behavior:'instant'});
    if(p<1) requestAnimationFrame(tick); else resolve({frames,elapsed:now-start});
  }
  requestAnimationFrame(tick);
})`);
const endMetrics = await send('Performance.getMetrics');
const phases = {};
for (const [name, selector] of [['services','.service-shell'],['journey','.journey-track'],['about','#about'],['footer','.site-footer']]) {
  await evaluate(`document.querySelector(${JSON.stringify(selector)})?.scrollIntoView({behavior:'instant',block:'center'})`);
  await delay(1700);
  phases[name] = await evaluate(`({animations:document.getAnimations().length,running:document.getAnimations().filter(a=>a.playState==='running').length,heap:performance.memory?.usedJSHeapSize})`);
  await fs.writeFile(`${directory}/${name}.png`, Buffer.from((await send('Page.captureScreenshot')).data, 'base64'));
}
const final = await evaluate(`({longTasks:audit.longTasks,cls:audit.shifts.reduce((a,b)=>a+b,0),heap:performance.memory?.usedJSHeapSize,dom:document.querySelectorAll('*').length})`);
await send('Tracing.end');
while (!events.some(e=>e.method==='Tracing.tracingComplete')) await delay(100);
const stream = events.find(e=>e.method==='Tracing.tracingComplete').params.stream;
let trace = '';
while (true) { const chunk = await send('IO.read', { handle: stream }); trace += chunk.data; if(chunk.eof) break; }
await send('IO.close', {handle:stream});
await fs.writeFile(`${directory}/trace.json`, trace);
const traceEvents = JSON.parse(trace).traceEvents;
const ticks = traceEvents.filter(e => e.name === 'FunctionCall' && e.args?.data?.functionName === 'tick');
const firstTick = ticks[0];
const lastTick = ticks.at(-1);
const scrollTasks = traceEvents.filter(e => e.name === 'RunTask' && e.ph === 'X' && e.pid === firstTick.pid && e.tid === firstTick.tid && e.dur >= 50000 && e.ts >= firstTick.ts && e.ts <= lastTick.ts);
const costs = {};
for (const e of traceEvents) if(e.ph==='X' && e.dur) { const c = costs[e.name] ||= {count:0,ms:0,max:0}; c.count++; c.ms+=e.dur/1000; c.max=Math.max(c.max,e.dur/1000); }
const sorted = [...scroll.frames].sort((a,b)=>a-b);
const metrics = Object.fromEntries(endMetrics.metrics.map(e=>[e.name,e.value]));
const delta = Object.fromEntries(startMetrics.metrics.filter(e=>/Duration|Count/.test(e.name)).map(e=>[e.name,(metrics[e.name]||0)-e.value]));
const report = {label,mobile,initial,scroll:{fps:scroll.frames.length/(scroll.elapsed/1000),p50:sorted[Math.floor(sorted.length*.5)],p95:sorted[Math.floor(sorted.length*.95)],p99:sorted[Math.floor(sorted.length*.99)],over33:sorted.filter(x=>x>33.4).length,frames:sorted.length},delta,phases,final,costs};
report.scroll.longTasks = {count:scrollTasks.length, max:Math.max(0,...scrollTasks.map(e=>e.dur/1000)), total:scrollTasks.reduce((sum,e)=>sum+e.dur/1000,0)};
await fs.writeFile(`${directory}/report.json`, JSON.stringify(report,null,2));
console.log(JSON.stringify({directory,scroll:report.scroll,delta,heap:final.heap,longTasks:final.longTasks.length},null,2));
await send('Page.close'); ws.close();
