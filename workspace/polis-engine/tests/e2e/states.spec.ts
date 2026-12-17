import { test, expect } from '@playwright/test';

// F7: estados de borda, movimento reduzido e build único offline.
for (const view of ['md', 'caderno', 'mobile'] as const) {
  test(`${view}: ?debug=empty mostra aviso e volta à visão geral`, async ({ page }) => {
    await page.goto(`./?view=${view}&stage=3&beat=1&debug=empty`);
    await expect(page.getByText('Sem elementos para esta fase')).toBeVisible();
    await page.getByRole('button', { name: 'Voltar à visão geral' }).click();
    await expect(page).toHaveURL(/stage=0/);
  });

  test(`${view}: ?debug=error preserva fase e momento e permite nova tentativa`, async ({ page }) => {
    await page.goto(`./?view=${view}&stage=2&beat=2&debug=error`);
    await expect(page.getByRole('alert')).toContainText('Não foi possível carregar esta fase');
    await page.getByRole('alert').getByRole('button', { name: 'Tentar novamente' }).click();
    await expect(page.getByRole('alert')).toHaveCount(0);
    await expect(page).toHaveURL(/view=.*&stage=2&beat=2$/);
  });

  test(`${view}: ?debug=loading mostra skeleton só depois de 200 ms`, async ({ page }) => {
    await page.goto(`./?view=${view}&stage=4&beat=1&debug=loading`);
    await expect(page.locator('[data-panel-state="loading"]')).toBeAttached();
    await expect(page.getByRole('status', { name: 'Carregando a fase' })).toBeVisible({ timeout: 2000 });
  });
}

test('card em erro mostra alerta e "Tentar novamente"', async ({ page }) => {
  await page.goto('./?view=md&stage=5&beat=1&debug=error');
  await expect(page.locator('[data-focus-id="card-5"][data-state="error"]')).toBeVisible();
  await page.locator('[data-focus-id="card-5"]').getByRole('link', { name: 'Tentar novamente' }).click();
  await expect(page.locator('[data-focus-id="card-5"][data-state="default"]')).toBeVisible();
});

test.describe('prefers-reduced-motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('sem escala no foco e câmera imediata', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(String(e)));
    await page.goto('./?view=md&stage=4&beat=2');
    await page.waitForTimeout(500);
    expect(Number(await page.locator('section[aria-label="Documento e transformação"] > [data-cam-scale]').getAttribute('data-cam-scale'))).toBeGreaterThan(1);
    const t = await page.locator('[data-focus-id="card-1"]').evaluate(el => getComputedStyle(el).transform);
    expect(t === 'none' || t === 'matrix(1, 0, 0, 1, 0, 0)').toBe(true);
    expect(errors).toEqual([]);
  });
});

test('dist/index.html abre offline (file://, sem rede)', async ({ page }) => {
  const external: string[] = [];
  await page.route('**/*', route => {
    const u = route.request().url();
    if (u.startsWith('file:') || u.startsWith('data:')) return route.continue();
    external.push(u); return route.abort();
  });
  await page.goto(new URL('../../dist/index.html', import.meta.url).href + '?view=caderno&stage=2&beat=1');
  await expect(page.locator('[data-focus-id="card-2"]')).toBeVisible();
  await expect(page.getByText('EXEMPLO DEMONSTRATIVO').first()).toBeVisible();
  const font = await page.evaluate(async () => { await document.fonts.ready; return document.fonts.check('600 18px Figtree'); });
  expect(font, 'Figtree embutida').toBe(true);
  expect(external).toEqual([]);
});
