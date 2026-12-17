// Optional local design check. The approved HTML stays outside the package.
import { strict as assert } from 'node:assert';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const [reference, playwright] = process.argv.slice(2);
if (!reference || !playwright)
  throw new Error('Pass the trusted reference HTML and playwright-core entry file.');
const { chromium } = await import(pathToFileURL(playwright));
// GPU rasterization can vary by a few pixels across identical canvas draws.
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--disable-accelerated-2d-canvas', '--disable-gpu'],
});
const dir = mkdtempSync(join(tmpdir(), 'agentic-visual-'));
try {
  const cli = fileURLToPath(new URL('../bin/agentic.js', import.meta.url));
  const demo = join(dir, 'demo.html'),
    view = join(dir, 'view.html');
  mkdirSync(join(dir, 'doc/tasks'), { recursive: true });
  writeFileSync(
    join(dir, 'doc/tasks/0001-view.md'),
    '**Status:** in-progress\n## Plan\n- [ ] Inspect layout\n- [x] Check navigation\n## Acceptance Criteria\n- [ ] Render safely <img src=x>\n'
  );
  execFileSync(process.execPath, [cli, 'visual', demo, '--demo'], { cwd: dir });
  execFileSync(process.execPath, [cli, 'visual', view], { cwd: dir });
  const page = await browser.newPage({ offline: true, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (req) => {
    if (/^https?:/.test(req.url())) errors.push('Unexpected network request');
  });
  async function open(file) {
    await page.goto(pathToFileURL(file).href);
    await page.evaluate(async () => {
      await globalThis.document.fonts.ready;
      await new Promise((resolve) =>
        globalThis.requestAnimationFrame(() =>
          globalThis.requestAnimationFrame(() => resolve(true))
        )
      );
    });
  }
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 920 });
    await page.mouse.move(0, 0);
    await open(reference);
    const expected = await page.screenshot({ fullPage: true });
    await open(demo);
    const actual = await page.screenshot({ fullPage: true });
    assert.ok(expected.equals(actual), 'Reference differs at ' + width + 'px');
    await page.keyboard.press('Control+k');
    const input = page.getByRole('searchbox');
    await input.fill('E21');
    await input.press('Enter');
    assert.equal(await page.locator('dialog h2').innerText(), 'Preservar as fotos válidas');
    await open(view);
    for (const name of ['Plano', 'Critérios', 'Histórico', 'Visão geral']) {
      await page.locator('nav').getByText(name, { exact: true }).click();

      await page.waitForFunction(
        (n) => globalThis.document.querySelector('nav [aria-current]').textContent.trim() === n,
        name
      );
      assert.ok(
        await page.evaluate(
          () => globalThis.document.documentElement.scrollWidth <= globalThis.innerWidth
        )
      );
    }
    await page.keyboard.press('Control+k');
    await input.fill('A1');
    await input.press('Enter');
    assert.equal(await page.locator('dialog h2').innerText(), 'Render safely <img src=x>');
    assert.equal(await page.locator('img').count(), 0);
    console.log(width + 'px OK');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  rmSync(dir, { recursive: true, force: true });
}
