import { test, expect } from '@playwright/test';

// F3: capturas da view MD em cada fase (momento 1) e verificação de erros de console.
for (const stage of [0, 1, 2, 3, 4, 5, 6]) {
  test(`MD stage ${stage}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`./?view=md&stage=${stage}&beat=1`);
    await page.waitForTimeout(900);
    await expect(page.getByText('EXEMPLO DEMONSTRATIVO').first()).toBeVisible();
    await page.screenshot({ path: `test-results/shots/md-${stage}.png` });
    expect(errors).toEqual([]);
  });
}

test('cards da órbita não se sobrepõem no DOM (escala 1.10)', async ({ page }) => {
  await page.goto('./?view=md&stage=1&beat=1');
  await page.waitForTimeout(900);
  const boxes = await page.locator('[data-focus-id^="card-"]').evaluateAll(els => els.map(e => e.getBoundingClientRect().toJSON()));
  expect(boxes).toHaveLength(5);
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j];
    const hit = a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
    expect(hit, `card ${i} × ${j}`).toBe(false);
  }
});

test('URL inválida volta ao padrão', async ({ page }) => {
  await page.goto('./?view=xx&stage=9&beat=7');
  await page.waitForTimeout(300);
  expect(page.url()).toContain('view=md&stage=0&beat=1');
});
