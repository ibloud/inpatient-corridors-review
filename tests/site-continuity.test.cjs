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
  assert.equal(pages.length,25);
  for(const file of pages){
    const {document:d}=new JSDOM(fs.readFileSync(file,'utf8')).window;
    const links=[...d.querySelectorAll('link[rel="stylesheet"]')];
    assert.equal(links.length,1,file);
    assert.equal(d.querySelectorAll('style').length,0,file);
    assert.equal(path.resolve(path.dirname(file),links[0].getAttribute('href').split('?')[0]),css,file);
    assert.match(links[0].href, /\?v=20261226-access$/,file);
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
