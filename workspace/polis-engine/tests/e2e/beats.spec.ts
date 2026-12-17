import { test, expect, type Page } from '@playwright/test';

// F5: três momentos em todas as fases; zoom do momento 2 não corta o conteúdo narrado.
const settle = (p: Page, ms = 2200) => p.waitForTimeout(ms);

/** O alvo [data-cam] está inteiro dentro do painel direito? */
async function camFits(page: Page) {
  return page.evaluate(() => {
    const panel = document.querySelector('section[aria-label="Documento e transformação"]')!.getBoundingClientRect();
    const el = document.querySelector('section[aria-label="Documento e transformação"] [data-cam]');
    if (!el) return { ok: false, why: 'sem alvo' };
    const r = el.getBoundingClientRect(), t = 1.5;
    return { ok: r.left >= panel.left - t && r.top >= panel.top - t && r.right <= panel.right + t && r.bottom <= panel.bottom + t,
      why: JSON.stringify({ r: [r.left, r.top, r.right, r.bottom], p: [panel.left, panel.top, panel.right, panel.bottom] }) };
  });
}
const camScale = (page: Page, side: 'left' | 'right') =>
  page.locator(`section[aria-label="${side === 'left' ? 'Ciclo das seis fases' : 'Documento e transformação'}"] > [data-cam-scale]`).getAttribute('data-cam-scale').then(Number);

for (const vp of [{ width: 1920, height: 1080 }, { width: 1366, height: 768 }]) {
  test.describe(`${vp.width}×${vp.height}`, () => {
    test.use({ viewport: vp });
    for (const stage of [1, 2, 3, 4, 5, 6]) {
      test(`fase ${stage}: momentos 1, 2, 3`, async ({ page }) => {
        const errors: string[] = [];
        page.on('pageerror', e => errors.push(String(e)));
        for (const beat of [1, 2, 3]) {
          await page.goto(`./?view=md&stage=${stage}&beat=${beat}`);
          await settle(page, beat === 2 && stage === 4 ? 2600 : 2200);
          await expect(page.getByText(`momento ${beat}/3`)).toBeVisible();
          if (beat === 2) {
            const r = await camScale(page, 'right'), l = await camScale(page, 'left');
            expect(l, 'engine reduz').toBeCloseTo(0.88, 2);
            expect(r, 'direita ganha zoom').toBeGreaterThan(1);
            expect(r).toBeLessThanOrEqual(1.35);
            const fit = await camFits(page);
            expect(fit.ok, fit.why).toBe(true);
          } else {
            expect(await camScale(page, 'right')).toBe(1);
            expect(await camScale(page, 'left')).toBe(1);
          }
          if (beat === 3) await expect(page.locator(`[data-delivery="${stage}"]`)).toBeVisible();
          if (vp.width === 1920) await page.screenshot({ path: `test-results/shots/beats/md-${stage}-${beat}.png` });
        }
        expect(errors).toEqual([]);
      });
    }
  });
}

test('Fase 04, momento 2: primeiro o pentágono (1.6), depois a matriz', async ({ page }) => {
  await page.goto('./?view=md&stage=4&beat=2');
  await page.waitForTimeout(900);
  expect(await camScale(page, 'left')).toBeCloseTo(1.6, 2);
  expect(await camScale(page, 'right')).toBe(1);
  await page.screenshot({ path: 'test-results/shots/beats/md-4-2a.png' });
  await page.waitForTimeout(1800);
  expect(await camScale(page, 'left')).toBeCloseTo(0.88, 2);
  expect(await camScale(page, 'right')).toBeGreaterThan(1);
});

test('teclado: 3 momentos por fase, concluída persiste ao voltar', async ({ page }) => {
  await page.goto('./?view=md&stage=0&beat=1');
  await page.waitForTimeout(500);
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/stage=1&beat=3/);
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/stage=2&beat=1/);
  await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft');
  await expect(page).toHaveURL(/stage=1&beat=2/);
  await expect(page.locator('[data-focus-id="card-1"] [aria-label="concluída"]')).toBeVisible();
});

test('comando novo interrompe a animação sem travar', async ({ page }) => {
  await page.goto('./?view=md&stage=2&beat=1');
  await page.waitForTimeout(300);
  for (const k of ['ArrowRight', 'ArrowRight', '4', 'ArrowRight', '6', 'Escape', '3']) { await page.keyboard.press(k); await page.waitForTimeout(60); }
  await page.waitForTimeout(1500);
  await expect(page).toHaveURL(/stage=3&beat=1/);
  expect(await camScale(page, 'right')).toBe(1);
});
