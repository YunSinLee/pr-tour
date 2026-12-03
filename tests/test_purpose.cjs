const {test,before,after} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {chromium,webkit} = require('playwright');
const {render} = require('./fixtures/reading-stress.cjs');
let browser;
before(async()=>{browser=await ({chromium,webkit})[process.env.PR_TOUR_BROWSER || 'chromium'].launch();});
after(async()=>{await browser?.close();});
async function open(page,width,language='en',transform=x=>x) {
  await page.setViewportSize({width,height:844});
  await page.route('http://tour.test/',route=>route.fulfill({contentType:'text/html',body:transform(readFileSync(`docs/demo.${language}.html`,'utf8'))}));
  await page.goto('http://tour.test/#serialize');
  await page.locator(width<=850 ? '#guide [data-purpose-open]' : '#purpose-open').click();
}
for(const width of [1440,1280,390,320]) test(`purpose task: unchanged caller, assertion, diff and return at ${width}`,async()=>{
  const page=await browser.newPage();
  try {
    await open(page,width);
    const dialog=page.locator('#purpose-dialog');
    await dialog.locator('[data-relation=http-caller]').click();
    assert.match(await dialog.locator('.purpose-uncertainty').innerText(),/getattr/);
    const pair=dialog.locator('.purpose-pair');
    assert.match(await pair.innerText(),/File outside diff/);
    assert.match(await pair.locator('pre').nth(0).innerText(),/prefix = "websocket\."/);
    assert.match(await pair.locator('pre').nth(1).innerText(),/await response\(self.scope, self.receive, self.send\)/);
    const link=await pair.locator('a').nth(1).getAttribute('href');
    assert.match(link,/094f0809f03efd218c6d10ae92d076332c2c0926\/starlette\/endpoints.py#L16-L47$/);
    const rectangles=await pair.locator('.purpose-excerpt').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width};}));
    assert.equal(width>700,Math.abs(rectangles[0].y-rectangles[1].y)<1,'desktop pairs / mobile stacks');
    assert.ok(await dialog.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
    await dialog.locator('[data-relation=denial-test]').click();
    assert.match(await pair.innerText(),/assert exc.value.content == b"foo"/);
    await page.keyboard.press('Escape');
    assert.equal(await dialog.evaluate(n=>n.open),false);
    assert.equal(new URL(page.url()).hash,'#serialize');
    assert.equal(await page.locator('#step-select').inputValue(),'2');
    await page.locator(width<=850 ? '#guide [data-purpose-open]' : '#purpose-open').click();
    assert.equal(await dialog.locator('[data-relation=denial-test]').getAttribute('aria-pressed'),'true');
    await dialog.locator('.purpose-changes summary').click();
    await dialog.getByRole('button',{name:'Open this change in diff'}).nth(1).click();
    await page.waitForFunction(()=>document.querySelector('#focus-lines').textContent==='L207–213');
    assert.equal(await page.locator('#file-path').innerText(),'starlette/websockets.py');
    if(width<=850) assert.equal(await page.locator('#code-pane').evaluate(n=>n.hidden),false);
    assert.equal(await page.locator('#purpose-dialog').evaluate(n=>n.open),false);
  } finally {await page.close();}
});

for(const state of ['worst','deleted']) test(`purpose stress ${state}: large source, long names, return and ungrouped diff`,async()=>{
  const page=await browser.newPage();
  try {
    await open(page,320,'en',html=>render(html,state));
    const dialog=page.locator('#purpose-dialog');
    assert.ok(await dialog.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
    assert.equal(await dialog.locator('.purpose-pair pre').first().locator('.purpose-line').count(),120);
    await dialog.locator('.purpose-pair pre').first().evaluate(n=>n.scrollTop=500);
    await page.keyboard.press('Escape');
    await page.locator('#guide [data-purpose-open]').click();
    assert.equal(await dialog.locator('.purpose-pair pre').first().evaluate(n=>n.scrollTop),500);
    await dialog.locator('.purpose-unassigned summary').click();
    await dialog.locator('.purpose-unassigned button').click();
    await page.waitForFunction(()=>document.querySelector('#focus-lines').textContent.includes('1901'));
    assert.equal(await page.locator('#focus-lines').innerText(),state==='deleted'?'Old L1901–2000':'L1901–2000');
  } finally {await page.close();}
});

test('legacy manifest has no review entry; Korean UI and blocked storage remain usable',async()=>{
  const page=await browser.newPage();
  try {
    await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked');}}));
    await open(page,390,'ko');
    assert.equal(await page.locator('#purpose-title').innerText(),'목적별 검토');
    await page.locator('[data-relation=http-caller]').click();
    assert.match(await page.locator('.purpose-uncertainty').innerText(),/getattr/);
    await page.keyboard.press('Escape');
    await page.unroute('http://tour.test/');
    await page.route('http://tour.test/',r=>r.fulfill({contentType:'text/html',body:readFileSync('docs/demo.en.html','utf8').replace(/("reviewGroups":)\s*\[[\s\S]*?(?=, "ungroupedChanges")/,'$1 []')}));
    await page.reload();
    assert.equal(await page.locator('#purpose-open').isVisible(),false);
    assert.equal(await page.locator('#guide [data-purpose-open]').count(),0);
    assert.ok(await page.locator('#guide').isVisible());
  } finally {await page.close();}
});

for(const removedAll of [false,true]) test(`explicit snapshot comparison retains pins and invalidations (all groups removed: ${removedAll})`,async()=>{
  const page=await browser.newPage();
  try {
    await open(page,1280,'en',html=>html.replace(/(<script type="application\/json" id="guide-data">)([\s\S]*?)(<\/script>)/,(_,a,json,b)=>{
      const data=JSON.parse(json);
      data.reviewComparison={previous:{head:'a'.repeat(40),base:'b'.repeat(40),mergeBase:'c'.repeat(40)},
        current:{head:data.head,base:data.base,mergeBase:data.mergeBase},groups:[{id:'response-event-contract',title:'Response contract',status:removedAll?'removed':'changed'},
          {id:'removed',title:'Removed relationship',status:'removed'}]};
      if(removedAll) data.reviewGroups=[];
      return a+JSON.stringify(data).replace(/</g,'\\u003c')+b;
    }));
    await page.locator('.purpose-recheck summary').click();
    const text=await page.locator('.purpose-recheck').innerText();
    assert.match(text,/a{40}/);
    assert.match(text,/094f0809f03efd218c6d10ae92d076332c2c0926/);
    if(removedAll) assert.match(await page.locator('.purpose-content').innerText(),/No review purposes authored/);
    else assert.match(text,/Explanation or evidence changed · recheck/);
    assert.match(text,/Removed relationship: Removed/);
    assert.equal(await page.locator('[data-relation=removed]').count(),0);
  } finally {await page.close();}
});

test('mobile Code tools comparison returns to the same split diff and manual source position',async()=>{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  try {
    await page.goto(`file://${process.cwd()}/docs/demo.en.html#serialize`);
    await page.locator('#code-tab').click();
    await page.locator('#code-menu-toggle').click();
    await page.locator('#diff-view').selectOption('split');
    await page.locator('#diff-scroll').evaluate(node=>node.scrollTop=200);
    const before=await page.locator('#diff-scroll').evaluate(n=>n.scrollTop);
    await page.locator('#code-menu [data-purpose-open]').click();
    await page.locator('[data-relation=http-caller]').click();
    await page.locator('.purpose-header button').click();
    assert.equal(await page.locator('#diff-scroll').evaluate(n=>n.scrollTop),before);
    assert.equal(await page.locator('#code-pane').evaluate(n=>n.hidden),false);
    assert.equal(await page.locator('#diff-view').inputValue(),'split');
    await page.waitForFunction(()=>document.activeElement===document.querySelector('#code-menu-toggle'));
  } finally {await page.close();}
});
