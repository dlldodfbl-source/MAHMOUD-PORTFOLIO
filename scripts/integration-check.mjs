import assert from 'node:assert/strict';
const real = process.argv.includes('--real');
const target=await(await fetch('http://localhost:9222/json/new?about:blank',{method:'PUT'})).json();
const ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r,{once:true}));
let seq=0;const pending=new Map();const errors=[];const calls=[];let submissions=0;let logins=0;let rejectAdmin=false;
const record={id:987654,name:'Integration Client',email:'integration@example.invalid',phoneNumber:'+201012345678',country:'Egypt',projectType:'Websites',budget:'Not specified',message:'Temporary frontend integration check',status:0,createdAt:new Date().toISOString(),adminNotes:''};
const token='test.'+Buffer.from(JSON.stringify({exp:Math.floor(Date.now()/1000)+120})).toString('base64url')+'.test';
const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});
ws.addEventListener('message',async({data})=>{const m=JSON.parse(data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);if(m.error)p.reject(m.error);else p.resolve(m.result);}
if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);
if(m.method==='Fetch.requestPaused'){
const {requestId,request}=m.params;const u=new URL(request.url);calls.push({method:request.method,path:u.pathname,query:u.search,body:request.postData,authorized:Boolean(request.headers.Authorization || request.headers.authorization)});let code=200,body={};
if(request.method==='OPTIONS')code=204;
else if(u.pathname==='/api/auth/login'){if(++logins===1)code=429;else body={token,email:'admin@example.invalid'};}
else if(request.method==='POST'){submissions++;if(submissions===1){code=400;body={errors:{Email:['Email rejected by validation.']}};}else if(submissions===2)code=429;else{code=201;body={id:record.id};await new Promise(r=>setTimeout(r,350));}}
else if(rejectAdmin)code=401;
else if(u.pathname.endsWith('/stats'))body={total:9,newRequests:9,contacted:0,inProgress:0,completed:0,rejected:0};
else if(request.method==='PATCH'){Object.assign(record,JSON.parse(request.postData));code=204;}
else if(request.method==='DELETE')code=204;
else if(/\/\d+$/.test(u.pathname))body=record;
else body={total:u.searchParams.has('from')?0:u.searchParams.has('search')?1:9,page:Number(u.searchParams.get('page')||1),pageSize:8,items:[record]};
await send('Fetch.fulfillRequest',{requestId,responseCode:code,responseHeaders:[{name:'Content-Type',value:'application/json'},{name:'Access-Control-Allow-Origin',value:'http://localhost:5173'},{name:'Access-Control-Allow-Headers',value:'content-type,authorization'},{name:'Access-Control-Allow-Methods',value:'GET,POST,PATCH,DELETE,OPTIONS'}],...(code===204?{}:{body:Buffer.from(JSON.stringify(body)).toString('base64')})});
}});
const run=async(expression)=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const until=async(expression)=>{for(let i=0;i<150;i++){if(await run(expression))return;await wait(100);}throw Error('Timeout: '+expression);};
const click=async selector=>{await until(`!!document.querySelector(${JSON.stringify(selector)})`);await run(`document.querySelector(${JSON.stringify(selector)}).click()`);await wait(100);};
const fill=async(selector,value)=>run(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(e.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
await send('Page.enable');await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride',{width:process.argv.includes('--mobile')?390:1440,height:900,deviceScaleFactor:1,mobile:process.argv.includes('--mobile')});
if(!real)await send('Fetch.enable',{patterns:[{urlPattern:'*://localhost:5212/api/*'}]});
await send('Page.addScriptToEvaluateOnNewDocument',{source:`const originalTimeout=window.setTimeout;window.setTimeout=(fn,ms,...args)=>originalTimeout(fn,ms<=1000?10:ms,...args);`});
await send('Page.navigate',{url:'http://localhost:5173/contact'});
await until(`document.querySelector('.composer-box input') && !document.querySelector('.typing-message') && document.body.innerText.includes('what should I call you')`);await wait(250);
async function answer(value){await until(`!!document.querySelector('.composer-box input:not(:disabled), .composer-box textarea:not(:disabled)')`);await fill('.composer-box input, .composer-box textarea',value);await run(`document.querySelector('.composer-box input, .composer-box textarea').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))`);await wait(300);}
await answer('Integration Client');const email=real?'frontend-'+Date.now()+'@example.invalid':record.email;await answer(email);
await click('.project-choice');await until(`!![...document.querySelectorAll('.country-list button')].find(e=>e.innerText.includes('Egypt'))`);await wait(350);await run(`[...document.querySelectorAll('.country-list button')].find(e=>e.innerText.includes('Egypt')).click()`);await wait(300);await answer('+201012345678');await click('.budget-skip');await wait(200);await click('.description-optional-action button');await until(`!!document.querySelector('.method-card')`);
assert.equal(await run(`!!document.querySelector('.success-card')`),false);console.log('PASS review before submission');assert.equal(await run(`document.documentElement.scrollWidth>innerWidth`),false);console.log('PASS contact viewport width');
if(!real){await click('.method-card');await until(`document.body.innerText.includes('Email rejected')`);console.log('PASS server validation');await click('.method-card');await until(`document.body.innerText.includes('Too many attempts')`);console.log('PASS rate limit feedback');}
await run(`document.querySelector('.method-card').click();document.querySelector('.method-card').click()`);await until(`!!document.querySelector('.success-card')`);assert.ok(await run(`document.querySelector('.success-card').innerText.includes('24 hours')`));
if(real){console.log('PASS real frontend POST success; test marker '+email);}else{assert.equal(submissions,3);assert.equal(JSON.parse(calls.find(c=>c.method==='POST'&&c.path==='/api/requests').body).budget,'Not specified');console.log('PASS duplicate click blocked and optional budget mapped');}
await click('.success-card button');await until(`!!document.querySelector('.composer-box input')`);console.log('PASS new conversation');
if(!real){
await send('Page.navigate',{url:'http://localhost:5173/admin-dashboard'});await until(`!!document.querySelector('.ad-login-form')`);assert.equal(await run(`document.body.innerText.includes('Preview dashboard')`),false);
async function login(){await fill('input[type=email]','admin@example.invalid');await fill('input[type=password]','test-only');await run(`document.querySelector('.ad-login-form').requestSubmit()`);}
await login();await until(`document.body.innerText.includes('Too many attempts')`);await login();await until(`!!document.querySelector('.ad-main')`);console.log('PASS login rate limit, authenticated routing and overview');assert.equal(await run(`document.documentElement.scrollWidth>innerWidth`),false);console.log('PASS dashboard viewport width');
await click('[aria-label="All requests"]');await until(`!!document.querySelector('.ad-table')`);await click('[aria-label="Next page"]');await until(`document.querySelector('.ad-page-controls span').innerText==='2 / 2'`);await until(`!!document.querySelector('.ad-table')`);assert.ok(calls.some(c=>c.query.includes('page=2')));console.log('PASS server pagination');
await click('.ad-filter-button');await run(`{const e=document.querySelector('.ad-extra-filters select');e.value='Websites';e.dispatchEvent(new Event('change',{bubbles:true}));}`);await wait(200);await run(`{const e=document.querySelectorAll('.ad-extra-filters select')[1];e.value='Egypt';e.dispatchEvent(new Event('change',{bubbles:true}));}`);await fill('.ad-extra-filters input[type=date]','2026-01-01');await wait(200);await run(`[...document.querySelectorAll('.ad-tabs button')].find(e=>e.innerText==='In progress').click()`);await wait(200);assert.ok(calls.some(c=>c.query.includes('projectType=Websites')&&c.query.includes('country=Egypt')&&c.query.includes('from=')&&c.query.includes('status=2')));console.log('PASS server filters and UTC date range');
await fill('[aria-label="Search requests"]','+2010');await wait(250);assert.ok(calls.some(c=>c.query.includes('search=%2B2010')));await click('.ad-client-name');await until(`!!document.querySelector('dialog[open]')`);
assert.ok(await run(`!!(document.querySelector('a[href^="https://wa.me/"]') && document.querySelector('a[href^="mailto:"]') && document.querySelector('a[href^="tel:"]'))`));
await fill('.ad-edit-section textarea','Private integration note');await run(`const select=document.querySelector('.ad-edit-section select');select.value='InProgress';select.dispatchEvent(new Event('change',{bubbles:true}))`);await click('.ad-detail-footer .ad-primary');await until(`document.body.innerText.includes('Changes saved.')`);const patch=calls.find(c=>c.method==='PATCH');assert.equal(JSON.parse(patch.body).status,2);assert.equal(JSON.parse(patch.body).adminNotes,'Private integration note');console.log('PASS details, contact actions, numeric status and private notes');
await click('[aria-label="Delete request"]');await click('.ad-danger');await until(`!document.querySelector('dialog[open]')`);assert.ok(calls.some(c=>c.method==='DELETE'));console.log('PASS deletion');
await click('[aria-label="Sign out"]');await until(`!!document.querySelector('.ad-login-form')`);assert.equal(await run(`sessionStorage.getItem('portfolio-admin-session')`),null);console.log('PASS logout clears JWT');
await login();await until(`!!document.querySelector('.ad-main')`);rejectAdmin=true;await click('[aria-label="Refresh requests"]');await until(`!!document.querySelector('.ad-login-form')`);assert.equal(await run(`sessionStorage.getItem('portfolio-admin-session')`),null);assert.ok(calls.filter(c=>c.method==='GET').every(c=>c.authorized));console.log('PASS server 401 clears JWT and admin calls send authorization');
await run(`sessionStorage.setItem('portfolio-admin-session',JSON.stringify({token:'x.'+btoa(JSON.stringify({exp:1}))+'.x'}))`);await send('Page.reload');await until(`!!document.querySelector('.ad-login-form')`);console.log('PASS expired JWT rejected');
}
assert.deepEqual(errors,[]);console.log('PASS no frontend runtime exceptions');await send('Page.close');ws.close();
