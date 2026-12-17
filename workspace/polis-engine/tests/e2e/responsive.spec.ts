import { test, expect, type Page } from '@playwright/test';

// §8 · responsividade: 768–1023 px empilha; <768 px coluna única.
const VIEWS = ['md', 'caderno', 'mobile'] as const;
const SIZES = [{ name: 'tablet', w: 900, h: 1100, mode: 'stack' }, { name: 'celular', w: 390, h: 844, mode: 'column' }] as const;

const overflowX = (page: Page) => page.evaluate(() => document.scrollingElement!.scrollWidth - innerWidth);
const box = (page: Page, sel: string) => page.locator(sel).first().boundingBox();

for (const sz of SIZES) {
  test.describe(`${sz.name} ${sz.w}px`, () => {
    test.use({ viewport: { width: sz.w, height: sz.h } });

    for (const v of VIEWS) {
      test(`${v}: modo ${sz.mode}, sem rolagem horizontal, nav alcançável`, async ({ page }) => {
        const errs: string[] = [];
        page.on('pageerror', e => errs.push(String(e)));
        await page.goto(`./?view=${v}&stage=2&beat=1`);
        await expect(page.locator(`[data-layout="${sz.mode}"]`).first()).toBeVisible();
        await page.waitForTimeout(1200);
        expect(await overflowX(page)).toBeLessThanOrEqual(0);
        const next = page.getByRole('button', { name: /Próximo/ });
        await expect(next).toBeInViewport();
        await next.click();
        await expect(page).toHaveURL(new RegExp(`view=${v}&stage=2&beat=2`));
        expect(errs).toEqual([]);
      });
    }

    test('Documento e Caderno: engine acima do documento; zoom ≤ 1.2', async ({ page }) => {
      for (const v of ['md', 'caderno']) {
        await page.goto(`./?view=${v}&stage=2&beat=2`);
        await page.waitForTimeout(1600);
        const e = await box(page, '[data-panel="engine"]'), d = await box(page, '[data-panel="document"]');
        expect(e && d).toBeTruthy();
        expect(d!.y).toBeGreaterThanOrEqual(e!.y + e!.height - 1);
        expect(d!.x).toBeGreaterThanOrEqual(-1);
        expect(d!.x + d!.width).toBeLessThanOrEqual(sz.w + 1);
        const scales = await page.locator('[data-cam-scale]').evaluateAll(els => els.map(el => Number(el.getAttribute('data-cam-scale'))));
        expect(scales.length).toBeGreaterThan(0);
        for (const k of scales) expect(k).toBeLessThanOrEqual(1.2);
      }
    });
  });
}

test.describe('celular 390px', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('Smartphone sem moldura; callout da fase no painel inferior', async ({ page }) => {
    await page.goto('./?view=mobile&stage=3&beat=1');
    await page.waitForTimeout(800);
    await expect(page.locator('[data-framed]')).toHaveCount(0);
    const panel = page.getByRole('region', { name: 'Chamada da fase' });
    await expect(panel.locator('[data-callout]')).toHaveCount(1);
    await expect(panel.locator('[data-callout="3"]')).toHaveAttribute('aria-current', 'step');
    await expect(panel).toBeInViewport();
  });

  test('aviso de tela estreita abre o Smartphone e preserva o estado', async ({ page }) => {
    await page.goto('./?view=caderno&stage=4&beat=2');
    await page.getByRole('button', { name: 'Abrir Smartphone' }).click();
    await expect(page).toHaveURL(/view=mobile&stage=4&beat=2/);
    await expect(page.getByRole('button', { name: 'Abrir Smartphone' })).toHaveCount(0);
  });
});

test.describe('tablet 900px', () => {
  test.use({ viewport: { width: 900, height: 1100 } });
  test('Smartphone com moldura e grade de callouts', async ({ page }) => {
    await page.goto('./?view=mobile&stage=0&beat=1');
    await expect(page.locator('[data-framed]')).toHaveCount(1);
    await expect(page.getByRole('region', { name: 'Chamadas das fases' }).locator('[data-callout]')).toHaveCount(6);
  });
});
