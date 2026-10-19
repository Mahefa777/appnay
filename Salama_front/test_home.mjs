import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  try {
    await page.goto('http://localhost:3000/', { waitUntil: 'networkidle', timeout: 30000 });
    console.log('TITLE: ' + await page.title());
    console.log('URL: ' + page.url());
  } catch (e) {
    console.log('ERROR: ' + e.message);
  } finally {
    await browser.close();
  }
})();
