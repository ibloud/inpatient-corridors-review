const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const root = path.resolve(__dirname, '..');
const origin = 'https://ceo.loptrlab.com/inpatient-corridors-review/';
const css = path.join(root, 'assets/interface.css');
function walk(dir) {
  return fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry => {
    if (['.git','node_modules','vendor'].includes(entry.name)) return [];
    const p=path.join(dir,entry.name);
    return entry.isDirectory() ? walk(p) : [p];
  });
}
const files=walk(root), pages=files.filter(file=>file.endsWith('.html'));
test('all authored pages use one versioned authoritative stylesheet, without runtime style injection',()=>{
  assert.deepEqual(files.filter(file=>file.endsWith('.css')), [css]);
  assert.equal(pages.length,26);
  for(const file of pages){
    const {document:d}=new JSDOM(fs.readFileSync(file,'utf8')).window;
    const links=[...d.querySelectorAll('link[rel="stylesheet"]')];
    assert.equal(links.length,1,file);
    assert.equal(d.querySelectorAll('style').length,0,file);
    assert.equal(path.resolve(path.dirname(file),links[0].getAttribute('href').split('?')[0]),css,file);
    assert.match(links[0].href, /\?v=20270101-arcade$/,file);
  }
  const pixie=fs.readFileSync(path.join(root,'assets/pixie.js'),'utf8');
  assert.doesNotMatch(pixie,/createElement\(["']style["']\)/);
  assert.match(fs.readFileSync(css,'utf8'),/\.pixie-button/);
});
test('all pages have the same project navigation, keyboard skip target, and valid relative links',()=>{
  const destinations=['index.html','corridors/index.html','interactive/yellow-door/docs/index.html','review/index.html'].map(p=>path.join(root,p));
  for(const file of pages){
    const {document:d}=new JSDOM(fs.readFileSync(file,'utf8')).window;
    const nav=d.querySelectorAll('nav[aria-label="Project navigation"]');
    assert.equal(nav.length,1,file);
    const links=[...nav[0].querySelectorAll('a')];
    assert.deepEqual(links.map(a=>a.textContent),['Break the Grid','Play Corridors','Yellow Door','Guided review'],file);
    assert.deepEqual(links.map(a=>path.join(path.resolve(path.dirname(file),a.getAttribute('href')),'index.html')),destinations,file);
    assert.equal(links.filter(a=>a.getAttribute('aria-current')==='page').length,destinations.includes(file)?1:0,file);
    const skip=d.querySelector('.skip-link, .skip');
    assert.ok(skip && d.querySelector(skip.getAttribute('href')),file);
  }
});
test('canonical, OpenGraph and sitemap agree on the redirected public host',()=>{
  const urls=[];
  for(const file of pages){
    const {document:d}=new JSDOM(fs.readFileSync(file,'utf8')).window;
    const canonical=d.querySelector('link[rel="canonical"]');
    if (!canonical) continue; // Three independent reference/helper pages are not sitemap entries.
    const relative=path.relative(root,file).split(path.sep).join('/').replace(/(^|\/)index\.html$/,'$1');
    assert.equal(canonical.href,origin+relative,file);
    assert.equal(d.querySelector('meta[property="og:url"]').content, canonical.href,file);
    urls.push(canonical.href);
  }
  const actual=[...fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  assert.deepEqual(actual.sort(),urls.sort());
});

test('Johnson character and product plan remains discoverable and separate from the game and provider runtime',()=>{
  const html=fs.readFileSync(path.join(root,'johnson/index.html'),'utf8');
  const {document:d}=new JSDOM(html).window;
  assert.equal(d.querySelectorAll('h1').length,1);
  assert.equal(d.querySelector('h1').textContent,'Johnson');
  for(const id of ['character','roles','plan','access','sources']) assert.ok(d.getElementById(id),id);
  assert.equal(d.querySelectorAll('form, audio, video, iframe, input').length,0);
  assert.deepEqual([...d.querySelectorAll('script[src]')].map(s=>s.getAttribute('src')),['../assets/pixie.js?v=20261004-2']);
  assert.match(d.body.textContent,/Planned, not a released integration/);
  assert.match(d.body.textContent,/manual device action/);
  assert.match(d.body.textContent,/fictional narrative and the practical tutor stay distinct/);
  for(const from of ['index.html','interactive/index.html']){
    const source=new JSDOM(fs.readFileSync(path.join(root,from),'utf8')).window.document;
    assert.ok([...source.querySelectorAll('a[href]')].some(a=>path.resolve(path.dirname(path.join(root,from)),a.getAttribute('href'))===path.join(root,'johnson')),from);
  }
});


test('Johnson uses the original owner-supplied visual in the hero, not a duplicate theme or an empty image link',()=>{
  const {document:d}=new JSDOM(fs.readFileSync(path.join(root,'johnson/index.html'),'utf8')).window;
  const image=d.querySelector('header.johnson-hero figure.johnson-portrait img');
  assert.ok(image);
  assert.equal(image.getAttribute('src'),'../assets/johnson.jpeg');
  assert.match(image.alt,/red rabbit face emblem/);
  assert.ok(d.querySelector('.johnson-portrait figcaption a[href$="/docs/JOHNSON.md"]'));
  const bytes=fs.readFileSync(path.join(root,'assets/johnson.jpeg'));
  const hash=require('node:crypto').createHash('sha1').update(Buffer.concat([Buffer.from('blob '+bytes.length+'\\0'.replace('\\0','\0')),bytes])).digest('hex');
  assert.equal(hash,'ec80caebeccae8555c9e38721e177af83c3b2a96');
});

test('visible breadcrumb trails do not compete with four peer destinations; SEO breadcrumbs remain accurate',()=>{
  for(const file of pages){
    const {document:d}=new JSDOM(fs.readFileSync(file,'utf8')).window;
    assert.equal(d.querySelectorAll('nav.breadcrumbs,nav[aria-label="Breadcrumb"]').length,0,file);
    for(const nav of d.querySelectorAll('nav')) assert.ok(nav.getAttribute('aria-label') || nav.getAttribute('aria-labelledby'),file+' navigation lacks label');
    const canonical=d.querySelector('link[rel="canonical"]')?.href;
    const list=d.getElementById('site-breadcrumbs');
    if(!canonical || canonical===origin) continue;
    assert.ok(list,file+' missing meaningful SEO breadcrumb');
    const items=JSON.parse(list.textContent).itemListElement;
    assert.equal(items[0].item,origin,file);
    assert.equal(items.at(-1).item,canonical,file);
    assert.deepEqual(items.map(i=>i.position),items.map((_,i)=>i+1));
    assert.equal(new Set(items.map(i=>i.item)).size,items.length,file);
    assert.notEqual(items[0].name,items.at(-1).name,file);
    assert.ok(items.every(i=>i.name && i.item.startsWith(origin)),file);
  }
});
test('project front door describes playable scope and links authoritative brief, status and readiness',()=>{
  const {document:d}=new JSDOM(fs.readFileSync(path.join(root,'index.html'),'utf8')).window;
  const section=d.querySelector('#current-status');assert.ok(section);
  assert.deepEqual([...section.querySelectorAll('a')].map(a=>a.getAttribute('href')),['PROJECT-BRIEF.html','PROTOTYPE-ASSESSMENT.html','STATUS-AND-PROVENANCE.html']);
  assert.match(section.textContent,/not finished releases or clinical tools/);
  const {document:r}=new JSDOM(fs.readFileSync(path.join(root,'review/index.html'),'utf8')).window;
  assert.equal(r.querySelector('#contact'),null);assert.match(r.querySelector('.altitude').textContent,/playable independent browser prototypes/);
});

test('pinball planning visual is the original local schematic, not vendor media',()=>{
 const {document:d}=new JSDOM(fs.readFileSync(path.join(root,'index.html'),'utf8')).window;
 const figure=d.querySelector('#pinball figure.pinball-schematic');
 assert.ok(figure);
 const image=figure.querySelector('img');
 assert.equal(image.getAttribute('src'),'assets/break-the-grid-slice-schematic.png');
 assert.equal(image.getAttribute('width'),'1200');
 assert.equal(image.getAttribute('height'),'760');
 assert.match(image.alt,/support targets S1, S2 and S3/);
 assert.match(figure.querySelector('figcaption').textContent,/Original planning schematic, not an Aura screenshot or physical cabinet/);
 assert.equal(figure.querySelector('a').getAttribute('href'),image.getAttribute('src'));
 const bytes=fs.readFileSync(path.join(root,image.getAttribute('src')));
 assert.equal(require('node:crypto').createHash('sha256').update(bytes).digest('hex'),'0bf5a895842f35375027d2189d39bf87022d653f4e274fa636618941721f5966');
 const stylesheet=fs.readFileSync(css,'utf8');
 assert.match(stylesheet,/\.pinball-schematic img\s*\{\s*display: block; width: 100%; height: auto;/);
 assert.equal(d.querySelectorAll('#pinball iframe, #pinball video').length,0);
});

test('arcade-first homepage keeps all existing paths and public rehearsal independent',()=>{
 const d=new JSDOM(fs.readFileSync(path.join(root,'index.html'),'utf8')).window.document;
 const arcade=d.getElementById('pinball'), paths=d.querySelector('.start-paths');
 assert.ok(arcade.compareDocumentPosition(paths)&d.defaultView.Node.DOCUMENT_POSITION_FOLLOWING);
 assert.ok(d.querySelector('.arcade-primary[href="#support-rehearsal"]'));
 assert.equal(d.querySelectorAll('.start-paths a').length,3);
 assert.ok(d.querySelector('a[href="next-phase/#release-world"]'));
 assert.ok(d.querySelector('a[href="https://ceo.loptrlab.com/ren-rhapsody/journey.html#island"]'));
 assert.doesNotMatch(d.body.innerHTML,/play\.tryaura\.dev|Webby_Player_Evolves/);
 assert.ok(d.querySelector('#support-rehearsal').textContent.includes('untimed'));
});
test('support practice unlocks only after three distinct targets, then resets',()=>{
 const dom=new JSDOM(fs.readFileSync(path.join(root,'index.html'),'utf8'),{runScripts:'outside-only'});
 const d=dom.window.document;
 dom.window.eval(fs.readFileSync(path.join(root,'assets/arcade-rehearsal.js'),'utf8'));
 const state=d.getElementById('rehearsal-state'), finish=d.getElementById('rehearsal-break'), target=n=>d.querySelector('[data-support="'+n+'"]');
 assert.match(state.textContent,/Closed Grid.*0 of 3/);
 finish.click(); assert.equal(finish.getAttribute('aria-disabled'),'true');
 target(2).click(); target(2).click();
 assert.match(state.textContent,/Creeping Web.*1 of 3/);
 target(1).click(); assert.match(state.textContent,/2 of 3/);
 target(3).click(); assert.match(state.textContent,/Shattered Boundary.*3 of 3/);
 assert.equal(finish.getAttribute('aria-disabled'),'false');
 finish.click(); assert.match(state.textContent,/real table would begin short multiball/);
 assert.equal(finish.getAttribute('aria-disabled'),'true');
 d.getElementById('rehearsal-reset').click();
 assert.match(state.textContent,/Closed Grid.*0 of 3/);
 assert.equal(target(2).getAttribute('aria-pressed'),'false');
 dom.window.close();
});

test('every indexed route has one valid share image, matching Twitter card, dimensions and alt text',()=>{
  for(const file of pages){
    const {document:d}=new JSDOM(fs.readFileSync(file,'utf8')).window;
    if(!d.querySelector('link[rel="canonical"]')) continue;
    const one=(selector)=>{
      const nodes=d.querySelectorAll(selector);
      assert.equal(nodes.length,1,file+' '+selector);
      assert.ok(nodes[0].content.trim(),file+' '+selector+' empty');
      return nodes[0].content;
    };
    const url=one('meta[property="og:image"]');
    assert.ok(url.startsWith(origin+'assets/'),file);
    assert.equal(one('meta[name="twitter:image"]'),url,file);
    assert.equal(one('meta[name="twitter:card"]'),'summary_large_image',file);
    one('meta[property="og:image:alt"]');
    one('meta[name="twitter:image:alt"]');
    const image=fs.readFileSync(path.join(root,url.slice(origin.length)));
    assert.equal(image.subarray(0,8).toString('hex'),'89504e470d0a1a0a',file);
    assert.equal(Number(one('meta[property="og:image:width"]')),image.readUInt32BE(16),file);
    assert.equal(Number(one('meta[property="og:image:height"]')),image.readUInt32BE(20),file);
    assert.ok(image.readUInt32BE(16)>=1200,file);
  }
});
