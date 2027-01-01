/* Local responsive and ordinary interaction check. No third-party traffic. */
const fs=require('node:fs'), path=require('node:path'), os=require('node:os'), http=require('node:http'), cp=require('node:child_process'), assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'), output=path.join(process.env.RUNNER_TEMP||os.tmpdir(),'arcade-layout');
fs.mkdirSync(output,{recursive:true});
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'arcade-chrome-'));
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.png':'image/png','.webp':'image/webp','.jpeg':'image/jpeg'};
const server=http.createServer((req,res)=>{
 try { const u=new URL(req.url,'http://localhost'), rel=decodeURIComponent(u.pathname).replace(/^\//,'');
 const file=path.resolve(root,rel.endsWith('/')||!rel?rel+'index.html':rel);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(fs.readFileSync(file));
 } catch(e){res.writeHead(500).end(String(e));}
});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function poll(fn,label){for(let i=0;i<100;i++){const v=await fn();if(v)return v;await delay(80);}throw Error('Timed out '+label);}
function connect(url){return new Promise((resolve,reject)=>{const ws=new WebSocket(url);ws.addEventListener('open',()=>{let seq=0,pending=new Map();ws.addEventListener('message',e=>{const v=JSON.parse(String(e.data)),p=pending.get(v.id);if(!p)return;pending.delete(v.id);v.error?p.reject(Error(JSON.stringify(v.error))):p.resolve(v.result);});resolve({call(method,params={}){return new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});},close(){ws.close();}})});ws.addEventListener('error',reject);});}
async function run(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 const proc=cp.spawn(process.env.CHROME_BIN||'google-chrome',['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'});
 let err;proc.on('error',e=>err=e);let client;
 try{
  const port=await poll(()=>{if(err)throw err;if(proc.exitCode!==null)throw Error('Chrome exited');const f=path.join(profile,'DevToolsActivePort');return fs.existsSync(f)?fs.readFileSync(f,'utf8').split('\n')[0]:null;},'DevTools');
  const tab=await fetch('http://127.0.0.1:'+port+'/json/new?about:blank',{method:'PUT'}).then(r=>r.json());
  client=await connect(tab.webSocketDebuggerUrl); const c=client.call.bind(client);
  await c('Page.enable');await c('Network.enable');await c('Network.setBlockedURLs',{urls:['https://*','wss://*']});
  await c('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  const evaluate=async expression=>{const r=await c('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
  const checks=[];
  for(const [w,h] of [[320,700],[390,844],[820,1180],[1180,820],[1363,936]])for(const px of [16,32]){
   await c('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});
   for(const page of ['','next-phase/']){
    await c('Page.navigate',{url:base+'/'+page});
    await poll(()=>evaluate('document.readyState==="complete"').catch(()=>false),'load '+page);
    await evaluate('document.documentElement.style.fontSize="'+px+'px";true');
    const m=await evaluate(`(()=>{const img=document.querySelector('.pinball-schematic img'), r=img?.getBoundingClientRect();const group=[...document.querySelectorAll('.arcade-action, .arcade-rehearsal button, .arcade-ladder a, .release-route article a')];const fig= document.querySelector('.pinball-schematic');return {width:document.documentElement.scrollWidth, image:img?{loaded:img.complete&&img.naturalWidth>0,w:r.width,h:r.height,nw:img.naturalWidth,nh:img.naturalHeight}:null, controls:group.map(a=>({h:a.getBoundingClientRect().height,w:a.getBoundingClientRect().width})),sheet:document.querySelector('link[rel="stylesheet"]').href,bodyText:document.querySelector('.arcade-intro p:not(.arcade-kicker),.release-lede')?getComputedStyle(document.querySelector('.arcade-intro p:not(.arcade-kicker),.release-lede')).fontSize:null,figure:fig?.getBoundingClientRect().width}})()`);
    assert.ok(m.width<=w+1,JSON.stringify({w,px,page,m}));
    assert.ok(m.controls.every(a=>a.h>=47&&a.w<=w+1),JSON.stringify({w,px,page,m}));
    assert.match(m.sheet,/20270101-arcade$/);
    assert.equal(m.bodyText,(px*1.25)+'px');
    if(m.image){assert.ok(m.image.loaded);assert.ok(Math.abs(m.image.w/m.image.h-m.image.nw/m.image.nh)<.02);}
    if(!page){
     // Use ordinary DOM button clicks, including duplicate target rejection and early finish.
     const result=await evaluate(`(()=>{const t=n=>document.querySelector('[data-support="'+n+'"]'), state=document.getElementById('rehearsal-state'),finish=document.getElementById('rehearsal-break'),reset=document.getElementById('rehearsal-reset');finish.focus();finish.click();const early=finish.getAttribute('aria-disabled');t(2).click();t(2).click();const duplicate=state.textContent.includes('1 of 3');t(1).click();t(3).click();const unlocked=finish.getAttribute('aria-disabled');finish.focus();finish.click();const complete=state.textContent.includes('real table would begin short multiball');const focus=document.activeElement===finish;reset.click();return {early,duplicate,unlocked,complete,focus,reset:state.textContent.includes('0 of 3')};})()`);
     assert.deepEqual(result,{early:'true',duplicate:true,unlocked:'false',complete:true,focus:true,reset:true});
    }
    checks.push({w,h,px,page,m});
    if(px===16&&[390,820,1363].includes(w)){
     await evaluate('scrollTo(0,0);true');
     const shot=await c('Page.captureScreenshot',{format:'png'});
     fs.writeFileSync(path.join(output,(page?'release':'home')+'-'+w+'.png'),Buffer.from(shot.data,'base64'));
    }
   }
  }
  fs.writeFileSync(path.join(output,'measurements.json'),JSON.stringify(checks,null,2));
  console.log('Arcade and release-page checks passed: '+checks.length+' configurations; rehearsal completed and reset at each home configuration.');
 }finally{client?.close();proc.kill('SIGTERM');server.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
