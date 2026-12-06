import assert from 'node:assert/strict';
import path from 'node:path';
import { chromium } from 'playwright';
import { preview } from 'vite';

const server = await preview({
  configFile: path.resolve('static/ui/vite.config.demo.ts'),
  configLoader: 'runner',
  base: '/walkthrough/',
  logLevel: 'error',
  preview: { host: '127.0.0.1', port: 4186 },
});

async function checkWalkthrough(browser, url, viewport) {
  const page = await browser.newPage({ viewport });
  const requests = [];
  page.context().on('request', (request) => requests.push(request.url()));

  try {
    await page.goto(url);
    await page.getByLabel('Local walkthrough').waitFor();
    const replay = page.getByRole('region', { name: 'Handover load replay' });
    assert.match(await replay.innerText(), /not a native Rovo run/);
    const native = page.getByRole('region', {name:'Recorded Jira and Confluence evidence'});
    if (viewport.width === 390) {
      const run = await page.getByRole('button', { name: 'Run the drill' }).boundingBox();
      const proof = await replay.boundingBox();
      assert.ok(run && proof && run.y < viewport.height && run.y < proof.y, 'the drill form is visible before proof on mobile');
      if (process.env.FEATURE_SCREENSHOTS)
        await page.screenshot({path:`${process.env.FEATURE_SCREENSHOTS}/standby-drill-first-390.png`, animations:'disabled'});
    }
    const choose = native.getByLabel('Choose a recorded result');
    assert.match(await native.innerText(), /nine items stalled initially/i);
    await choose.selectOption('issue');
    await native.getByRole('img', {name:'Recorded Jira issue panel'}).waitFor();
    assert.match(await native.innerText(), /Jira and Teamwork Graph were listed as sources/);
    await choose.selectOption('draft');
    const draftCapture = native.getByRole('img', {name:'Recorded Confluence handover draft'});
    await draftCapture.waitFor();
    await draftCapture.evaluate(image => image.decode());
    assert.match(await native.innerText(), /It remained unpublished/);
    if (process.env.FEATURE_SCREENSHOTS)
      await native.screenshot({path:`${process.env.FEATURE_SCREENSHOTS}/standby-native-evidence-${viewport.width}.png`});
    for (const end of ['2026-12-11', '2026-12-19']) {
      const range = replay.getByRole('region', { name: `2026-12-08 to ${end}` });
      const defaults = range.getByRole('region', { name: 'Default suggestions' });
      const alternate = range.getByRole('region', { name: 'Direct contributors only' });
      await defaults.waitFor();
      assert.match(await defaults.innerText(), /0 without a backup/);
      assert.match(await alternate.innerText(), /[1-9]\d* without a backup/);
      assert.match(await range.getByText('Cut checkout failure rate to 0.4%', { exact: false }).innerText(),
        end === '2026-12-11' ? /due the week they return/ : /due while they are out/);
    }
    const sourceReady = page.context().waitForEvent('page');
    await replay.getByRole('button', { name: 'Sample source: MOBL-12' }).first().click();
    const sampleSource = await sourceReady;
    await sampleSource.getByRole('heading', { name: 'Sample source' }).waitFor();
    assert.match(await sampleSource.locator('body').innerText(), /https:\/\/.*atlassian\.net\/browse\/MOBL-12/);
    await sampleSource.close();
    if (process.env.FEATURE_SCREENSHOTS && viewport.width === 1440) {
      await replay.screenshot({ path: `${process.env.FEATURE_SCREENSHOTS}/standby-handover-load-replay.png` });
    }
    await page.getByRole('combobox', { name: 'Who is out?' }).fill('Priya');
    await page.getByRole('option', { name: 'Priya Shah' }).click();
    await page.getByLabel('Out from').fill('2026-12-08');
    await page.getByLabel('Back on').fill('2026-12-19');
    await page.getByRole('button', { name: 'Run the drill' }).click();
    await page.getByRole('main', { name: 'Drill for Priya Shah' }).waitFor();
    if (viewport.width === 390) {
      const actions = page.getByRole('region', { name: 'Actions' });
      const draft = await actions.getByRole('button', { name: 'Draft handover page' }).boundingBox();
      const reassign = await actions.getByRole('button', { name: 'Reassign issues' }).boundingBox();
      assert.ok(draft && reassign && draft.y === reassign.y, 'mobile actions fit on one row');
    }
    await page.waitForFunction(() =>
      ['5', '3', '1'].every((count, i) => document.querySelectorAll('.kpi-n')[i]?.textContent === count),
    );

    if (viewport.width === 390) {
      await page.locator('body').evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      const notes = native.getByRole('link', { name: 'Read the native judge run notes' });
      const link = await notes.boundingBox();
      const actions = await page.getByRole('region', { name: 'Actions' }).boundingBox();
      assert.ok(link && actions && link.y >= 0 && link.y + link.height <= actions.y, 'the proof link clears the mobile dock');
      await notes.click({ trial: true, timeout: 3000 });
      if (process.env.FEATURE_SCREENSHOTS)
        await page.screenshot({path:`${process.env.FEATURE_SCREENSHOTS}/standby-proof-link-390.png`, animations:'disabled'});
      console.log('Standby recorded proof link is tappable at 390px after a drill');
    }

    const backup = page.getByRole('combobox', { name: 'Backup for Wallet token refresh' });
    const nextBackup = await backup.locator('option').nth(1).textContent();
    assert.notEqual(await backup.inputValue(), await backup.locator('option').nth(1).getAttribute('value'));
    await backup.selectOption({ index: 1 });
    await page.getByRole('button', { name: 'Draft handover page' }).click();
    const handover = page.getByRole('dialog', { name: 'Create the sample handover draft?' });
    assert.match(await handover.innerText(), /Nothing is written to Confluence/);
    await handover.getByRole('button', { name: 'Create sample draft' }).click();
    await page.getByText('Sample handover draft created.').waitFor();
    const draftReady = page.context().waitForEvent('page');
    await page.getByRole('button', { name: 'Open sample draft' }).click();
    const draft = await draftReady;
    await draft.getByRole('heading', { name: 'Handover: Priya Shah, 2026-12-08 to 2026-12-19' }).waitFor();
    const draftBackup = draft.getByRole('row').filter({ hasText: 'MOBL-31' }).getByRole('cell').nth(3);
    assert.ok((await draftBackup.textContent())?.startsWith(`${nextBackup} (`), 'the draft must preserve the selected backup');
    assert.equal(await draft.locator('a[href]').count(), 0, 'sample draft links must stay local');
    assert.deepEqual(requests.filter((request) => !request.startsWith(url) && !request.startsWith('blob:')), []);
  } finally {
    await page.context().close();
  }
}

let browser;
try {
  const url = server.resolvedUrls?.local[0];
  assert.ok(url, 'Vite did not serve the built walkthrough');
  browser = await chromium.launch({ headless: true });
  for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    await checkWalkthrough(browser, url, viewport);
    console.log(`Standby static walkthrough and handover replay passed at ${viewport.width}px`);
  }
} finally {
  await browser?.close();
  await new Promise((resolve, reject) => server.httpServer.close((error) => error ? reject(error) : resolve()));
}
