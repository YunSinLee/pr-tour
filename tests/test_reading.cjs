const {test,before,after} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {chromium,webkit} = require('playwright');
const {render} = require('./fixtures/reading-stress.cjs');
let browser;
before(async () => {browser = await ({chromium,webkit})[process.env.PR_TOUR_BROWSER || 'chromium'].launch();});
after(async () => {await browser?.close();});
async function position(page) {
  return page.evaluate(() => {
    const pane = document.querySelector('#diff-scroll');
    const inset = document.querySelector('#diff-view').value === 'split' ? 36 : 0;
    const row = [...document.querySelectorAll('#diff-body tr[data-line],#diff-body tr[data-old-line]')].find(r => r.getBoundingClientRect().bottom > pane.getBoundingClientRect().top + inset);
    return {line:row.dataset.oldLine,offset:row.getBoundingClientRect().top-pane.getBoundingClientRect().top-inset};
  });
}
for (const state of ['worst','deleted']) test(`${state}: reflow retains manually read source and selected comment range`,async () => {
  const context = await browser.newContext({viewport:{width:390,height:844}});
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  try {
    await context.route('http://tour.test/',r=>r.fulfill({contentType:'text/html',body:render(readFileSync('docs/demo.en.html','utf8'),state)}));
    await page.goto('http://tour.test/#entry');
    await page.locator('#code-tab').click();
    const side = state === 'deleted' ? 'left' : 'right';
    await page.locator(`tr[data-old-line="1"] .review-line[data-side="${side}"]`).click();
    await page.locator(`tr[data-old-line="3"] .review-line[data-side="${side}"]`).click();
    await page.evaluate(() => {
      const pane = document.querySelector('#diff-scroll');
      const row = document.querySelector('#diff-body tr[data-old-line="301"]');
      pane.scrollTop += row.getBoundingClientRect().top-pane.getBoundingClientRect().top;
    });
    const original = await position(page);
    for (const control of ['#expand-code','#expand-code','#wrap-code','#wrap-code']) {
      if (control === '#wrap-code') await page.locator('#code-menu-toggle').click();
      await page.locator(control).click();
      const actual = await position(page);
      assert.equal(actual.line,original.line,`${control} keeps the read source line`);
      assert.ok(Math.abs(actual.offset-original.offset)<2,`${control} keeps source offset`);
    }
    await page.locator('#code-menu-toggle').click();
    await page.locator('#diff-view').selectOption('split');
    await page.keyboard.press('Escape');
    assert.equal((await position(page)).line,original.line);
    assert.equal(await page.locator(`.review-line[data-side="${side}"][aria-pressed=true]`).count(),3);
    await page.locator('#code-menu-toggle').click();
    await page.locator('#focus-back').click();
    assert.ok(Number((await position(page)).line)<10,'explicit focus navigation still works');
    await page.locator('#guide-tab').click();
    assert.ok(await page.locator('#guide').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'long identifiers wrap within the guide');
  } finally {await context.close();}
});

test('many comments remain readable and return to exact source at 320px',async () => {
  const context = await browser.newContext({viewport:{width:320,height:740}});
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  try {
    const html = render(readFileSync('docs/demo.en.html','utf8'),'worst');
    const data = JSON.parse(html.match(/<script type="application\/json" id="guide-data">([\s\S]*?)<\/script>/)[1]);
    const file = Object.keys(data.files)[0];
    const comments = Array.from({length:100},(_,i)=>({id:`qa-${i}`,file,side:'right',start:i+1,end:i+1,
      body:`Please trace legacy_websocket_authorization_response_dispatcher_with_backward_compatible_headers at this call site. Comment ${i+1}.`,
      createdAt:'2026-12-02T00:00:00Z',updatedAt:'2026-12-02T00:00:00Z'}));
    await context.addInitScript(({key,comments})=>localStorage.setItem(key,JSON.stringify(comments)),
      {key:'pr-tour.review.v1:'+JSON.stringify([data.url,data.mergeBase,data.head]),comments});
    await context.route('http://tour.test/',r=>r.fulfill({contentType:'text/html',body:html}));
    await page.goto('http://tour.test/#entry');
    await page.waitForFunction(()=>!document.querySelector('#review-open').disabled);
    await page.locator('#review-open').click();
    assert.equal(await page.locator('.review-card').count(),100);
    assert.ok(await page.locator('.review-content').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await page.locator('.review-location').last().click();
    await page.waitForFunction(()=>document.querySelector('tr[data-line="100"]')?.classList.contains('focus'));
    await page.locator('#code-menu-toggle').click();
    assert.ok((await page.locator('#mobile-source-link').getAttribute('href')).endsWith('#L100'));
    await page.keyboard.press('Escape');
    await page.locator('#guide-tab').click();
    assert.ok(await page.locator('#guide').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await page.setViewportSize({width:1600,height:1000});
    assert.ok(await page.locator('#guide').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    assert.ok(await page.locator('#step-nav').evaluate(el=>el.clientHeight>300),'long overview leaves room to navigate');
    assert.ok(await page.locator('.sidebar-intro').evaluate(el=>el.scrollHeight>el.clientHeight),'long overview remains scrollable');
    await page.locator('.nav-step').last().click();
    assert.equal(await page.locator('.nav-step[aria-current="step"]').getAttribute('data-step'),'119');
  } finally {await context.close();}
});
