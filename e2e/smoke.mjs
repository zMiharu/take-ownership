// Dev-server smoke check: open every page, fail on console errors.
import { chromium } from 'playwright';

const BASE = 'http://localhost:5173';
const pages = [
  '/',
  '/product/d01',
  '/cart',
  '/checkout',
  '/admin/products',
  '/admin/orders',
];

const errors = [];
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(`${page.url()}: ${msg.text()}`);
});
page.on('pageerror', (err) => errors.push(`${page.url()}: ${err.message}`));

for (const path of pages) {
  await page.goto(BASE + path, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
}

// Home shows the 10 devices.
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
const cards = await page.locator('[data-testid^="product-card-"]').count();
console.log(`product cards on home: ${cards}`);
if (cards !== 10) errors.push(`expected 10 cards, got ${cards}`);

await browser.close();
if (errors.length > 0) {
  console.error('CONSOLE/PAGE ERRORS:\n' + errors.join('\n'));
  process.exit(1);
}
console.log('smoke OK: no console errors');
