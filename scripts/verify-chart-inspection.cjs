'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright');
const { createServer } = require('./dashboard-server.cjs');

async function main() {
  const server = createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({ channel: 'msedge', headless: true });
    const errors = [];
    const desktop = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    for (const page of [desktop, mobile]) {
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(`http://127.0.0.1:${server.address().port}/automated/`);
      const chart = page.locator('[data-chart="downloads"]');
      await chart.waitFor();
      const panel = chart.locator('xpath=ancestor::section[1]');
      const rows = await panel.locator('tbody tr').evaluateAll(rows => rows.map(row => ({
        date: row.cells[0].textContent, value: row.cells[1].textContent,
      })));
      assert.equal(rows.length, 30);
      // Inspect across the whole plot, above the bars, including gaps and zeroes.
      for (let index = 0; index < rows.length; index++) {
        await chart.scrollIntoViewIfNeeded();
        const point = await chart.evaluate((svg, index) => {
          const hit = svg.querySelector('.chart-hit');
          const p = svg.createSVGPoint();
          p.x = +hit.getAttribute('x') + +hit.getAttribute('width') * index / 29;
          p.y = +hit.getAttribute('y') + 8;
          const screen = p.matrixTransform(svg.getScreenCTM());
          return { x: screen.x, y: screen.y };
        }, index);
        if (page === desktop) await page.mouse.move(point.x, point.y);
        else await page.touchscreen.tap(point.x, point.y);
        assert.equal(await panel.locator('.chart-tooltip time').textContent(), rows[index].date);
        assert.equal(await panel.locator('.chart-tooltip strong').textContent(), rows[index].value + (rows[index].value === 'Unavailable' ? '' : ' downloads / day'));
        assert.equal(await panel.locator('.chart-inspector time').textContent(), rows[index].date);
        assert.equal(await panel.locator('.chart-tooltip').isVisible(), true);
        const contained = await panel.locator('.chart-tooltip').evaluate(tip => {
          const t = tip.getBoundingClientRect(), w = tip.parentElement.getBoundingClientRect();
          return t.left >= w.left && t.right <= w.right;
        });
        assert.ok(contained, 'Tooltip stays within chart at both edges');
      }
      await chart.focus();
      await page.keyboard.press('Home');
      await page.keyboard.press('ArrowRight');
      assert.equal(await panel.locator('.chart-inspector time').textContent(), rows[1].date);
      await page.keyboard.press('Escape');
      assert.equal(await panel.locator('.chart-tooltip').isVisible(), false);
      for (const mode of ['total', 'avg', 'daily']) {
        await page.locator(`[data-mode="${mode}"]`).click();
        await chart.focus();
        await page.keyboard.press('End');
        const expected = await panel.locator('tbody tr').last().locator('td').first().textContent();
        assert.ok((await panel.locator('.chart-tooltip strong').textContent()).startsWith(expected));
      }
      await page.selectOption('#range', '7');
      assert.equal(await panel.locator('tbody tr').count(), 7);
      await page.selectOption('#range', '30');
      await page.evaluate(() => M091Preview.navigate('github'));
      assert.equal(await chart.count(), 1);
      await chart.focus();
      await page.keyboard.press('Home');
      assert.equal(await panel.locator('.chart-tooltip').isVisible(), true);
      console.log('PASS ' + (page === desktop ? 'Desktop hover' : 'Mobile tap') + ': every daily value, keyboard, modes, period and GitHub view');
      if (page === desktop) {
        await page.evaluate(() => {
          document.getElementById('main-view').insertAdjacentHTML('beforeend', M091Charts.render({
            id: 'inspection-fixture', title: 'Fixture', unit: 'downloads / day', bars: true,
            series: [{ date: '2026-12-01', value: 0 }, { date: '2026-12-02', value: null }, { date: '2026-12-03', value: 5 }],
          }));
        });
        const fixture = page.locator('[data-chart="inspection-fixture"]');
        await fixture.focus();
        await page.keyboard.press('Home');
        assert.ok((await page.locator('#inspect-inspection-fixture').textContent()).includes('0 downloads / day'));
        await page.keyboard.press('ArrowRight');
        assert.ok((await page.locator('#inspect-inspection-fixture').textContent()).includes('Unavailable'));
        assert.equal(await fixture.locator('.chart-cursor circle').isVisible(), false);
        console.log('PASS Observed zero and missing data remain distinct');
      }
      if (page === mobile) {
        await page.evaluate(() => M091Preview.navigate('overview'));
        await chart.scrollIntoViewIfNeeded();
        await chart.focus();
        await page.keyboard.press('End');
        fs.mkdirSync(path.resolve(__dirname, '../.dashboard-verification'), { recursive: true });
        await panel.screenshot({ path: path.resolve(__dirname, '../.dashboard-verification/download-inspection-mobile.png') });
      }
    }
    assert.deepEqual(errors, []);
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
