const {test,before,after} = require('node:test');
const assert = require('node:assert/strict');
const {resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const {readFileSync} = require('node:fs');
const {render} = require('./fixtures/reading-stress.cjs');
const {chromium,webkit} = require('playwright');
let browser;
before(async()=>{browser=await ({chromium,webkit})[process.env.PR_TOUR_BROWSER||'chromium'].launch();});
after(async()=>{await browser?.close();});
for(const language of ['en','ko']) for(const width of [1440,1280,390,320]) {
  test(`${language} ${width}: revisit a step with its selected explanation and reading positions`,async()=>{
    const context=await browser.newContext({viewport:{width,height:width>850?800:844}});
    const page=await context.newPage();
    page.setDefaultTimeout(8000);
    try {
      await page.goto(pathToFileURL(resolve(`docs/demo.${language}.html`)).href+'#response-state');
      await page.locator('.note-button[data-note="1"]').click();
      await page.waitForFunction(()=>{
        const row=document.querySelector('tr.focus');
        const pane=document.querySelector('#diff-scroll');
        return row && row.getBoundingClientRect().top-pane.getBoundingClientRect().top<100;
      });
      await page.locator('#diff-scroll').dispatchEvent('wheel');
      const before=await page.evaluate(()=>{
        const guide=document.querySelector('#guide'),code=document.querySelector('#diff-scroll');
        code.scrollTop+=80;
        if(!guide.hidden) guide.scrollTop=120;
        return {guide:guide.hidden?0:guide.scrollTop,code:code.scrollTop};
      });
      if(width>850) await page.locator('.nav-step[data-step="4"]').click();
      else await page.locator('#step-select').selectOption('4');
      await page.goBack();
      await page.waitForFunction(()=>document.querySelector('#step-select').value==='3');
      await page.waitForFunction(()=>document.querySelector('.note-button[aria-pressed=true]')?.dataset.note==='1');
      assert.equal(await page.locator('#focus-lines').textContent(),'L68–86');
      await page.waitForFunction(expected=>Math.abs(document.querySelector('#diff-scroll').scrollTop-expected)<2,before.code);
      if(width>850) assert.ok(Math.abs(await page.locator('#guide').evaluate(el=>el.scrollTop)-before.guide)<2);
      else assert.equal(await page.locator('#code-tab').getAttribute('aria-selected'),'true');
      // Re-selecting the current step is harmless; returning through the picker
      // or sidebar uses the same memory as browser Back.
      if(width>850) {
        await page.locator('.nav-step[data-step="3"]').click();
        assert.equal(await page.locator('.note-button[aria-pressed=true]').getAttribute('data-note'),'1');
      }
    } finally {await context.close();}
  });
}

test('visiting explanations alone does not cache an unpositioned code pane',async()=>{
  const context=await browser.newContext({viewport:{width:390,height:844}});
  const page=await context.newPage();
  try {
    await page.goto(pathToFileURL(resolve('docs/demo.en.html')).href+'#response-state');
    await page.locator('#step-select').selectOption('4');
    await page.goBack();
    await page.waitForFunction(()=>document.querySelector('#step-select').value==='3');
    await page.locator('#code-tab').click();
    await page.waitForFunction(()=>{
      const top=document.querySelector('tr.focus').getBoundingClientRect().top-document.querySelector('#diff-scroll').getBoundingClientRect().top;
      return top>=0 && top<=29;
    });
  } finally {await context.close();}
});

for(const language of ['en','ko']) test(`${language}: desktop readers can wrap Unified code without changing source or definition return`,async()=>{
  const context=await browser.newContext({viewport:{width:1280,height:800}});
  const page=await context.newPage();
  page.setDefaultTimeout(8000);
  try {
    await page.goto(pathToFileURL(resolve(`docs/demo.${language}.html`)).href+'#assert-response');
    const before=await page.locator('#diff-body .code-cell').allTextContents();
    await page.locator('#wrap-code').focus();
    await page.keyboard.press('Space');
    assert.equal(await page.locator('#wrap-code').getAttribute('aria-pressed'),'true');
    assert.ok(await page.locator('#diff-scroll').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    assert.deepEqual(await page.locator('#diff-body .code-cell').allTextContents(),before);
    await page.locator('.nav-step[data-step="1"]').click();
    const symbol=page.locator('#diff-body .symbol-link[data-symbol="Response"]').first();
    await symbol.click();
    await page.keyboard.press('Escape');
    assert.equal(await symbol.evaluate(el=>el===document.activeElement),true);
    assert.equal(await page.locator('#definition-dialog').getAttribute('open'),null);
  } finally {await context.close();}
});

test('one keyboard entry navigates and comments on head and deleted-base ranges',async()=>{
  for(const state of ['demo','deleted']) {
    const context=await browser.newContext({viewport:{width:1280,height:800}});
    const page=await context.newPage();
    page.setDefaultTimeout(8000);
    try {
      await context.route('http://usability.test/',r=>r.fulfill({contentType:'text/html',body:render(readFileSync('docs/demo.en.html','utf8'),state)}));
      await page.goto('http://usability.test/#entry');
      await page.waitForFunction(()=>!document.querySelector('#review-open').disabled);
      assert.equal(await page.locator('.review-line[tabindex="0"]').count(),1);
      const line=page.locator('.review-line[tabindex="0"]');
      const start=Number(await line.textContent());
      const side=state==='deleted'?'left':'right';
      assert.equal(await line.getAttribute('data-side'),side);
      await line.focus();
      await page.keyboard.press('Enter');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      assert.equal(await page.locator('.review-line[aria-pressed=true]').count(),2);
      assert.equal(await page.locator('.review-line[tabindex="0"]').count(),1);
      await page.locator('#review-write').click();
      assert.equal((await page.locator('#review-code').textContent()).split('\n').length,2);
      await page.locator('#review-text').fill(`Keyboard range on ${side}`);
      await page.locator('#review-save').click();
      await page.waitForFunction(()=>!document.querySelector('#review-open').disabled);
      await page.locator('.review-location').click();
      await page.waitForFunction(({start,side})=>{
        const link=document.querySelector('#source-link').href;
        return link.endsWith(`#L${start}-L${start+1}`) && document.querySelector('.diff-table').dataset.focusSide===side;
      },{start,side});
      assert.equal(await page.locator('.review-line[tabindex="0"]').count(),1);
    } finally {await context.close();}
  }
});

test('mobile definitions expose wrapping without closing or losing the source line',async()=>{
  const context=await browser.newContext({viewport:{width:390,height:844}});
  const page=await context.newPage();
  try {
    await page.goto(pathToFileURL(resolve('docs/demo.en.html')).href+'#entry');
    await page.locator('#code-tab').click();
    await page.locator('#diff-body .symbol-link[data-symbol="WebSocket.send"]').first().click();
    const firstLine=()=>page.evaluate(()=>{
      const pane=document.querySelector('#definition-code');
      return [...document.querySelectorAll('#definition-body tr')].find(r=>r.getBoundingClientRect().bottom>pane.getBoundingClientRect().top)?.querySelector('.line').textContent;
    });
    await page.locator('#definition-code').evaluate(el=>{el.scrollTop=900;});
    const before=await firstLine();
    await page.locator('#definition-wrap').click();
    assert.equal(await page.locator('#definition-dialog').getAttribute('open'),'');
    assert.equal(await page.locator('#definition-wrap').getAttribute('aria-pressed'),'true');
    assert.equal(await firstLine(),before);
    assert.ok(await page.locator('#definition-code').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#wrap-code').getAttribute('aria-pressed'),'true');
  } finally {await context.close();}
});
