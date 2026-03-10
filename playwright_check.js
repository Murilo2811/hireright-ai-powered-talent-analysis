import { chromium } from 'playwright';
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('console', msg => { if(msg.type() === 'error') console.log('LOG ERROR:', msg.text()) });
  page.on('pageerror', exception => console.log('PAGE ERROR STR:', exception.toString()));
  await page.goto('http://localhost:5173');
  await page.waitForTimeout(3000);
  const content = await page.content();
  console.log('CONTENT LENGTH:', content.length);
  if (content.indexOf('HireRight') > -1) console.log('HireRight found in body!');
  if (content.indexOf('id="root"></div>') > -1) console.log('Root is EMPTY! (still white screen)');
  await browser.close();
})();
