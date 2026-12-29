/* Dependency-free, local-only browser regression using the GitHub runner's Chrome.
 * Test the authored page at exact CSS viewport sizes and root text enlargement.
 * No external media/cart requests; no deployment or product source changes. */
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const http=require('node:http');
const assert=require('node:assert/strict');
const cp=require('node:child_process');
const root=path.resolve(__dirname,'..');
const output=path.join(process.env.RUNNER_TEMP||os.tmpdir(),'yellow-door-layout');
fs.mkdirSync(output,{recursive:true});
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'yellow-door-chrome-'));
const baseline=process.env.YELLOW_DOOR_BASE_SHA;
const changed=new Set(['assets/interface.css','interactive/yellow-door/docs/index.html','interactive/yellow-door/docs/app.js']);
const baselineFiles=new Map();
if(/^[0-9a-f]{40}$/.test(baseline||'')){
 for(const f of changed){try{baselineFiles.set(f,cp.execFileSync('git',['show',baseline+':'+f],{cwd:root,maxBuffer:4*1024*1024}));}catch{}}
}
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 try{
  const url=new URL(req.url,'http://127.0.0.1');
  const isBase=url.pathname.startsWith('/baseline/');
  const relative=decodeURIComponent(url.pathname.replace(/^\/(?:baseline|current)\//,''));
  if(!relative.startsWith('interactive/yellow-door/')&&!relative.startsWith('assets/')){res.writeHead(404).end();return;}
  const rel=relative.endsWith('/')?relative+'index.html':relative;
  const file=path.resolve(root,rel);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404).end();return;}
  const data=isBase&&baselineFiles.has(rel)?baselineFiles.get(rel):fs.readFileSync(file);
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(data);
 }catch(e){res.writeHead(500).end(String(e));}
});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function poll(fn,label,limit=100){for(let i=0;i<limit;i++){let v=await fn();if(v)return v;await wait(80);}throw Error('Timed out: '+label);}
function connect(url){return new Promise((resolve,reject)=>{const ws=new WebSocket(url);ws.addEventListener('open',()=>{let serial=0,pending=new Map();ws.addEventListener('message',e=>{const v=JSON.parse(String(e.data));if(!v.id)return;const p=pending.get(v.id);if(!p)return;pending.delete(v.id);v.error?p.reject(Error(JSON.stringify(v.error))):p.resolve(v.result);});resolve({call(method,params={}){return new Promise((resolve,reject)=>{let id=++serial;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});},close(){ws.close();}})});ws.addEventListener('error',reject);});}
function metrics() {
 const rect=s=>{let e=document.querySelector(s);if(!e)return null;let r=e.getBoundingClientRect(),c=getComputedStyle(e);return {top:Math.round(r.top),bottom:Math.round(r.bottom),w:Math.round(r.width),h:Math.round(r.height),client:e.clientHeight,scroll:e.scrollHeight,overflow:c.overflowY,position:c.position,font:c.fontSize};};
 const buttons=[...document.querySelectorAll('#choices button')].filter(e=>e.getClientRects().length);
 return {viewport:[innerWidth,innerHeight],docWidth:document.documentElement.scrollWidth,scrollY:Math.round(scrollY),focus:document.activeElement?.tagName,focusInStory:document.querySelector('#story').contains(document.activeElement),focusText:document.activeElement?.textContent?.slice(0,100),header:rect('.shell > header'),game:rect('#game'),story:rect('#story'),choices:rect('#choices'),art:rect('#game img'),buttons:buttons.map(e=>{let r=e.getBoundingClientRect();return {label:e.textContent,top:Math.round(r.top),bottom:Math.round(r.bottom),w:Math.round(r.width),h:Math.round(r.height)};}),aside:rect('.music-breadcrumb')};
}
async function run(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 const chrome=process.env.CHROME_BIN||'google-chrome';
 const proc=cp.spawn(chrome,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:['ignore','ignore','ignore']});
 let browserError;proc.on('error',e=>{browserError=e;});
 let client;
 try{
  const port=await poll(()=>{if(browserError)throw browserError;if(proc.exitCode!==null)throw Error('Chrome exited: '+proc.exitCode);let f=path.join(profile,'DevToolsActivePort');return fs.existsSync(f)?fs.readFileSync(f,'utf8').split('\n')[0]:null;},'Chrome DevTools port');
  const tab=await fetch('http://127.0.0.1:'+port+'/json/new?about:blank',{method:'PUT'}).then(r=>r.json());
  client=await connect(tab.webSocketDebuggerUrl);
  const c=client.call.bind(client);
  await c('Page.enable');await c('Network.enable');
  // All site files are local HTTP; block third-party HTTPS/media/cart requests.
  await c('Network.setBlockedURLs',{urls:['https://*','wss://*']});
  await c('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  async function evaluate(expr){
   const r=await c('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true});
   if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
   return r.result.value;
  }
  async function click(label){
   await evaluate('(()=>{let b=[...document.querySelectorAll("#choices button")].find(b=>b.textContent==='+JSON.stringify(label)+');if(!b)throw Error("Missing choice: "+'+JSON.stringify(label)+');let d=b.closest("details");if(d&&!d.open)d.querySelector("summary").click();b.scrollIntoView({block:"nearest"});b.focus();b.click();return true;})()');
  }
  async function measure(){return evaluate('('+metrics.toString()+')()');}
  async function screenshot(name){const r=await c('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(r.data,'base64'));}
  function check(m,label){
   assert.ok(m.docWidth<=m.viewport[0]+1,label+' page horizontal overflow '+JSON.stringify(m));
   assert.equal(m.game.overflow,'visible',label+' nested game scroll');
   assert.equal(m.choices.position,'static',label+' sticky choices');
   assert.equal(m.aside.position,'static',label+' sticky sidebar');
   assert.ok(m.game.scroll<=m.game.client+2,label+' clipped game content');
   for(const b of m.buttons){assert.ok(b.h>=47,label+' short touch target');assert.ok(b.w<=m.game.w+1,label+' overflow choice');}
  }
  const results=[];
  const configs=[[320,700],[390,844],[820,1180],[1180,820],[1363,936]];
  for(const variant of baselineFiles.size===changed.size?['baseline','current']:['current']){
   for(const [w,h] of configs)for(const px of [16,32]){
    const id=variant+'-'+w+'x'+h+'-'+Math.round(px/16*100);
    await c('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
    await c('Page.navigate',{url:base+'/'+variant+'/interactive/yellow-door/docs/'});
    await poll(()=>evaluate('document.readyState==="complete" && [...document.querySelectorAll("#choices button")].some(b=>b.textContent==="Enter the corridor")').catch(()=>false),'opening '+id);
    await evaluate('document.documentElement.style.fontSize='+JSON.stringify(px+'px')+';true');
    await evaluate('Promise.all([...document.querySelectorAll("#game img")].map(i=>i.decode().catch(()=>{}))).then(()=>true)');
    const initial=await measure();
    await evaluate('document.querySelector("a[href=\\\"#game\\\"]").click();true');
    await wait(90);
    const opening=await measure();
    if(variant==='current'){
      check(initial,id+' initial');check(opening,id+' opening');
      // At normal text, both opening actions should fit the viewport after the story jump.
      if(px===16){assert.ok(opening.buttons.every(b=>b.top>=-2&&b.bottom<=h+2),id+' opening choice not in view '+JSON.stringify(opening));assert.ok(opening.buttons[0].top-opening.story.bottom<=64,id+' opening actions detached from prose '+JSON.stringify(opening));}
    }
    if([390,820].includes(w)&&px===16)await screenshot(id+'-opening');
    await click('Enter the corridor');
    await poll(()=>evaluate('[...document.querySelectorAll("#choices button")].some(b=>b.textContent==="Ask what happened.")').catch(()=>false),'corridor '+id);
    await wait(90);
    const corridor=await measure();
    if(variant==='current'){
      check(corridor,id+' corridor');
      assert.ok(corridor.focusInStory,id+' opening corridor focus not narrative');
      assert.match(corridor.focusText,/yellow door/i,id+' focus must read new prose');
    }
    await click('Ask what happened.');
    await wait(90);
    const next=await measure();
    if(variant==='current'){
       check(next,id+' next');assert.ok(next.focusInStory,id+' transition lost focus');
       assert.notEqual(next.focusText,corridor.focusText,id+' focused old prose after choice');
       await evaluate('(()=>{let b=[...document.querySelectorAll("#choices button")].find(e=>e.getClientRects().length);b.scrollIntoView({block:"nearest"});b.focus();return true;})()');
       const reachable=await measure();
       assert.ok(reachable.buttons.some(b=>b.top>=-2&&b.bottom<=h+2),id+' choices cannot be reached by page scrolling');
    }
    results.push({variant,w,h,px,initial,opening,corridor,next});
    console.log(JSON.stringify({variant,w,h,px,opening:{game:opening.game,choices:opening.choices,art:opening.art,buttons:opening.buttons},corridor:{game:corridor.game,story:corridor.story,choices:corridor.choices,focus:corridor.focusText},next:{focus:next.focusText,docWidth:next.docWidth}}));
    fs.writeFileSync(path.join(output,'measurements.json'),JSON.stringify(results,null,2));
   }
  }
  // Actual story art and two endings at tablet size; no external music/store calls.
  await c('Emulation.setDeviceMetricsOverride',{width:820,height:1180,deviceScaleFactor:1,mobile:false});
  await c('Page.navigate',{url:base+'/current/interactive/yellow-door/docs/'});
  await poll(()=>evaluate('[...document.querySelectorAll("#choices button")].some(b=>b.textContent==="Enter the corridor")').catch(()=>false),'ending test ready');
  await click('Enter the corridor');
  await poll(()=>evaluate('[...document.querySelectorAll("#choices button")].some(b=>b.textContent==="Ask what happened.")').catch(()=>false),'ending story ready');
  await click('Check on Mara instead of discussing the door.');
  assert.ok(await evaluate('!!document.querySelector(".yellow-scene-art img[src$=\\\"quiet-support-chairs.webp\\\"]")'),'quiet support art missing');
  await click('Offer to speak with her privately later.');
  await click('Seek support.');
  await click('Develop shared questions.');
  assert.ok(await evaluate('document.querySelector("#story").textContent.includes("You leave the corridor with your own account")'),'quiet support ending missing');
  await click('Helping others.');
  await click('Return to the opening');
  assert.ok(await evaluate('document.querySelector("#game").dataset.view==="opening" && !!document.querySelector("#opening-art img")'),'restart loses opening art');
  await click('Enter the corridor');
  await poll(()=>evaluate('[...document.querySelectorAll("#choices button")].some(b=>b.textContent==="Ask what happened.")').catch(()=>false),'independent ending ready');
  await click('Ignore it and continue down the corridor.');await click('Keep walking.');
  assert.ok(await evaluate('document.querySelector("#story").textContent.includes("The yellow door remains closed")'),'independent ending missing');
  assert.ok(await evaluate('!document.querySelector(".yellow-scene-art")'),'scene art persists in unrelated route');
  console.log('Yellow Door responsive layout, opening art, focus, normal choices and both ending paths passed.');
 }finally{client?.close();proc.kill('SIGTERM');server.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
