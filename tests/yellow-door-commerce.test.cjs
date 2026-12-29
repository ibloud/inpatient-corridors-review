const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {JSDOM} = require('jsdom');
const base = 'interactive/yellow-door/';
const read = p => fs.readFileSync(base+p, 'utf8');
function boot() {
  const dom = new JSDOM(read('docs/index.html'), {url:'https://ibloud.github.io/inpatient-corridors-review/interactive/yellow-door/docs/', runScripts:'outside-only'});
  const w = dom.window;
  w.matchMedia = () => ({matches:false});
  w.HTMLElement.prototype.scrollTo = w.HTMLElement.prototype.scrollBy = w.HTMLElement.prototype.scrollIntoView = () => {};
  w.HTMLDialogElement.prototype.showModal = function(){this.open=true;};
  w.HTMLDialogElement.prototype.close = function(){this.open=false;this.dispatchEvent(new w.Event('close'));};
  w.fetch = async () => ({ok:true,text:async()=>read('story/yellow-door-alpha.json')});
  w.eval(read('docs/vendor/ink.js'));
  w.eval(read('docs/app.js'));
  return dom;
}
test('credits preview is visible outside the setup disclosure and preserves the story', () => {
  const dom=boot(), w=dom.window, d=w.document;
  const button=d.getElementById('preview-products');
  assert.equal(button.closest('section').id,'credits');
  assert.equal(button.closest('details'),null);
  const before=d.getElementById('game').innerHTML;
  button.click();
  assert.equal(d.getElementById('product-preview').open,true);
  const links=[...d.querySelectorAll('#preview-product-cards .product-cart-link')];
  assert.deepEqual(links.map(a=>a.href),[
    'https://renmakesmerch.com/cart/56183455875445:1?storefront=true',
    'https://theskinnerbrothers.com/cart/49887103320341:1?storefront=true'
  ]);
  for(const a of links){assert.equal(a.target,'_blank');assert.match(a.rel,/noopener/);}
  assert.equal(d.querySelectorAll('#preview-product-cards a[href*="/products/"]').length,2);
  d.getElementById('close-product-preview').click();
  assert.equal(d.getElementById('product-preview').open,false);
  assert.equal(d.activeElement,button);
  assert.equal(d.getElementById('game').innerHTML,before);
  assert.equal(d.querySelectorAll('#story .product-cart-link').length,0);
  dom.window.close();
});
test('a real Ink ending offers both products only after the optional-page choice',async()=>{
  const dom=boot(),w=dom.window,d=w.document;
  assert.ok(fs.statSync(base+'docs/images/yellow-door-threshold.webp').size>0);
  assert.match(d.querySelector('.yellow-manga img').getAttribute('src'),/yellow-door-threshold\.webp$/);
  assert.equal(d.querySelector('#choices .choice-primary').textContent,'Enter the corridor');
  d.querySelector('#choices .choice-primary').click();
  await new Promise(resolve=>setImmediate(resolve));
  assert.ok(d.querySelector('.story-line'));
  let count=0;
  while(!d.querySelector('#choices').textContent.includes('Open optional music and video page')){
    assert.equal(d.querySelectorAll('#story .product-cart-link').length,0);
    const b=d.querySelector('#choices button');assert.ok(b);
    b.click();assert.ok(++count<100,'Story should reach an ending');
  }
  assert.equal(d.querySelectorAll('#story .product-cart-link').length,0);
  d.querySelector('#choices button').click();
  assert.equal(d.querySelectorAll('#story .product-cart-link').length,2);
  assert.equal(d.getElementById('error').hidden,true);
  dom.window.close();
});

test('optional photograph route retains skip and opens the same Ink story',async()=>{
  const dom=boot(),d=dom.window.document;
  d.querySelector('#choices button:last-child').click();
  assert.ok(d.querySelector('.encounter-photo'));
  assert.match(d.querySelector('#choices button:last-child').textContent,/Skip the visuals/);
  d.querySelector('#choices button:last-child').click();
  await new Promise(resolve=>setImmediate(resolve));
  assert.ok(d.querySelector('.story-line'));
  assert.ok(d.querySelectorAll('#choices > button').length<=3);
  assert.ok([...d.querySelectorAll('#choices .step-aside-choices button')].some(b=>/Ignore it/.test(b.textContent)));
  assert.equal(d.getElementById('error').hidden,true);
  dom.window.close();
});

test('quiet support shows original scene art and final reflection does not erase the closed door',async()=> {
  const dom=boot(), d=dom.window.document;
  const select=label=>[...d.querySelectorAll('#choices button')].find(b=>b.textContent===label).click();
  select('Enter the corridor'); await new Promise(resolve=>setImmediate(resolve));
  select('Check on Mara instead of discussing the door.');
  const figure=d.querySelector('.yellow-scene-art');
  assert.ok(figure); assert.match(figure.querySelector('img').src,/quiet-support-chairs\.webp$/);
  assert.match(figure.querySelector('img').alt,/chairs/);
  assert.equal(d.querySelectorAll('.yellow-scene-art').length,1);
  select('Offer to speak with her privately later.');
  select('Seek support.');
  select('Develop shared questions.');
  assert.match(d.querySelector('#story').textContent,/You leave the corridor with your own account/);
  assert.doesNotMatch(d.querySelector('#story').textContent,/The yellow door is gone/);
  select('Helping others.');
  select('Return to the opening'); select('Enter the corridor'); await new Promise(resolve=>setImmediate(resolve));
  select('Ignore it and continue down the corridor.'); select('Keep walking.');
  assert.match(d.querySelector('#story').textContent,/The yellow door remains closed/);
  assert.match(d.querySelector('#story').textContent,/You leave the corridor with your own account/);
  assert.equal(d.querySelectorAll('.yellow-scene-art').length,0);
  const links=[...d.querySelectorAll('#learn-more nav a')];
  assert.equal(links.length,3);
  assert.equal(d.querySelector('#game #learn-more'),null);
  assert.equal(d.querySelector('#learn-more script, #learn-more video, #learn-more iframe'),null);
  dom.window.close();
});

test('opening artwork stays visible but follows entry choices in reading order; new prose receives focus',async()=>{
 const dom=boot(),d=dom.window.document;
 assert.equal(d.getElementById('game').dataset.view,'opening');
 assert.ok(d.querySelector('#opening-art .yellow-manga img'));
 assert.ok(d.getElementById('choices').compareDocumentPosition(d.getElementById('opening-art')) & dom.window.Node.DOCUMENT_POSITION_FOLLOWING);
 d.querySelector('#choices .choice-primary').click(); await new Promise(resolve=>setImmediate(resolve));
 assert.equal(d.getElementById('opening-art').hidden,true);
 assert.equal(d.getElementById('game').dataset.view,'story');
 assert.equal(d.activeElement,d.querySelector('#story .story-line'));
 const before=d.querySelector('#story').children.length;
 [...d.querySelectorAll('#choices button')].find(b=>b.textContent==='Ask what happened.').click();
 assert.ok(d.getElementById('story').children.length>before);
 assert.equal(d.activeElement,d.getElementById('story').children[before]);
 assert.equal(d.activeElement.tabIndex,-1);
 dom.window.close();
});
