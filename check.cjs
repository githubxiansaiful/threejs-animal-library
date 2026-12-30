// Optional smoke test. Start the HTTP server and make Playwright available first.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const base = new URL(process.argv[2] || 'http://127.0.0.1:5501/');

async function check() {
 const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--enable-unsafe-swiftshader']
 });
 try {
  const page = await browser.newPage({ viewport: {width:1440, height:900} });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
   if (message.type() === 'error') errors.push(message.text().slice(0,250));
  });
  await page.goto(new URL('#cow', base).href);
  await page.waitForSelector('[aria-controls=assets]');
  await page.focus('[aria-controls=settings]');
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('body').getAttribute('data-theme'),'Moss');
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('body').getAttribute('data-theme'),'Gloss');
  await page.keyboard.press('Escape');
  assert(await page.locator('#settings').isHidden());
  await page.click('[aria-controls=assets]');
  await page.fill('#search','tiger');
  await page.click('#tree button:visible');
  assert.equal(await page.inputValue('#model'),'tiger');
  await page.click('[aria-controls=display]');
  await page.selectOption('#quality','Medium');
  await page.click('#wire');
  await page.goto(new URL('index.html',base).href);
  await page.waitForSelector('[aria-controls=assets]');
  assert.equal(await page.inputValue('#model'),'tiger');
  assert.equal(await page.inputValue('#quality'),'Medium');
  assert.equal(await page.locator('body').getAttribute('data-theme'),'Gloss');
  assert(await page.isChecked('#wire'));
  await page.goto(new URL('#child',base).href);
  await page.waitForSelector('[aria-controls=assets]');
  assert.equal(await page.inputValue('#model'),'child');
  await page.waitForFunction(() => document.querySelector('#clip').options.length > 1);
  assert.equal(await page.locator('footer,aside,#dock').count(),0);
  await page.click('[aria-controls=playback]');
  await page.click('#pause');
  assert.equal(await page.textContent('#pause'),'Resume');
  await page.click('#pause');
  await page.click('[aria-controls=camera]');
  assert.equal(await page.locator('#views button').count(),6);
  await page.click('[data-view=Top]');
  await page.click('[aria-controls=export]');
  const [shot] = await Promise.all([page.waitForEvent('download'),page.click('#png')]);
  assert.equal(shot.suggestedFilename(),'child.png');
  assert.equal(await shot.failure(), null);
  for (const width of [320,390,768,850,1200,1370,1440]) {
   await page.setViewportSize({width,height:width===850 ? 390 : 840});
   await page.waitForFunction(() => document.querySelector('header').scrollWidth <= innerWidth);
   assert.equal(await page.locator('canvas').count(),1);
  }
  await page.click('#clean');
  assert(await page.locator('#tools').isHidden());
  await page.keyboard.press('Escape');
  assert(await page.locator('#tools').isVisible());
  assert.deepEqual(errors,[]);
  console.log('3D Model Studio smoke test passed');
 } finally {
  await browser.close();
 }
}
check().catch(error => {
 console.error(error);
 process.exitCode = 1;
});
