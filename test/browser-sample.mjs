// In-app "Sample team (synthetic)" mode: runs the fixture drill in the browser and never calls the Forge bridge.
import assert from 'node:assert/strict';
import path from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const server = await createServer({ configFile: path.resolve('static/ui/vite.config.e2e.ts'), logLevel: 'error' });
let browser;
try {
  await server.listen();
  const url = server.resolvedUrls?.local[0];
  assert.ok(url, 'Vite did not expose a local URL');
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(url, { waitUntil: 'networkidle' });

  const site = page.getByRole('radio', { name: 'Your site' });
  const sample = page.getByRole('radio', { name: 'Sample team (synthetic)' });
  assert.equal(await site.getAttribute('aria-checked'), 'true');
  await sample.click();
  assert.equal(await sample.getAttribute('aria-checked'), 'true');
  const banner = page.getByRole('status').filter({ hasText: 'Synthetic sample' });
  await banner.waitFor();
  assert.match((await banner.textContent()) ?? '', /Priya Shah.*2026-12-08 to 2026-12-19.*Nothing is read from or written to this site/);

  const before = await page.evaluate(() => (window.__bridgeCalls ?? []).length);
  assert.equal(await page.getByLabel('Out from').inputValue(), '2026-12-08');
  assert.equal(await page.getByLabel('Back on').inputValue(), '2026-12-19');
  await page.getByRole('button', { name: 'Run the drill' }).click();
  await page.getByRole('main', { name: 'Drill for Priya Shah' }).waitFor({ timeout: 10_000 });
  // Counters animate; wait for the same final values the public walkthrough tests expect.
  await page.waitForFunction(() =>
    ['5', '3', '1'].every((count, i) => document.querySelectorAll('.kpi-n')[i]?.textContent === count), undefined, { timeout: 10_000 });
  const counts = {
    stalls: await page.locator('.kpi-stalls .kpi-n').textContent(),
    thin: await page.locator('.kpi-thin .kpi-n').textContent(),
    covered: await page.locator('.kpi-covered .kpi-n').textContent(),
  };
  assert.deepEqual(counts, { stalls: '5', thin: '3', covered: '1' });
  assert.equal(await page.evaluate(() => (window.__bridgeCalls ?? []).length), before, 'sample mode must not call the Forge bridge');
  assert.equal(await page.locator('[data-hint="no-cover"]').count(), 0);

  await site.click();
  await page.getByRole('status').filter({ hasText: 'Synthetic sample' }).waitFor({ state: 'detached' });
  assert.equal(await page.getByRole('main').count(), 0, 'switching back clears the sample drill');
  console.log('browser-sample: ok', JSON.stringify(counts));
} finally {
  await browser?.close();
  await server.close();
}
