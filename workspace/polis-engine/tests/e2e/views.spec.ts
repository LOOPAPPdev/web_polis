import { test, expect, type Page } from '@playwright/test';

// F6: três views com o mesmo estado e os mesmos dados; capturas 3 views × (visão geral + 6 fases × 3 momentos).
const VIEWS = ['md', 'caderno', 'mobile'] as const;

async function insideBody(page: Page, sel: string) {
  return page.evaluate(s => {
    const body = document.querySelector('[data-view]')!.getBoundingClientRect();
    return [...document.querySelectorAll(s)].map(el => {
      const r = el.getBoundingClientRect(), t = 2;
      return r.left >= body.left - t && r.top >= body.top - t && r.right <= body.right + t && r.bottom <= body.bottom + t;
    });
  }, sel);
}

test('estado preservado ao trocar de view (V e pílulas)', async ({ page }) => {
  await page.goto('./?view=md&stage=0&beat=1');
  await page.waitForTimeout(400);
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight'); // fase 1 concluída, fase 2 momento 1
  await page.keyboard.press('ArrowRight');                               // fase 2 momento 2
  await expect(page).toHaveURL(/view=md&stage=2&beat=2/);
  await page.keyboard.press('v');
  await expect(page).toHaveURL(/view=caderno&stage=2&beat=2/);
  await expect(page.locator('[data-focus-id="card-1"] [aria-label="concluída"]')).toBeVisible();
  await expect(page.locator('[data-focus-id="card-2"]')).toHaveAttribute('aria-current', 'step');
  await page.keyboard.press('v');
  await expect(page).toHaveURL(/view=mobile&stage=2&beat=2/);
  await expect(page.locator('[data-callout="1"] [aria-label="concluída"]')).toBeVisible();
  await expect(page.locator('[data-callout="2"]')).toHaveAttribute('aria-current', 'step');
  await page.getByRole('radio', { name: 'Documento' }).click();
  await expect(page).toHaveURL(/view=md&stage=2&beat=2/);
});

test('mesma pauta e mesmas entidades nas três views', async ({ page }) => {
  for (const v of VIEWS) for (const stage of [1, 2, 4, 6]) {
    await page.goto(`./?view=${v}&stage=${stage}&beat=1`);
    await page.waitForTimeout(700);
    await expect(page.locator('[data-pauta="PL DEMO 000/2026"]').first()).toBeAttached();
    const ids = await page.evaluate(() => [
      ...[...document.querySelectorAll('[data-view] [data-entity]')].map(e => e.getAttribute('data-entity')!),
      ...[...document.querySelectorAll('[data-view] [data-entities]')].flatMap(e => e.getAttribute('data-entities')!.split(' ')),
    ].filter(id => /^v\d$/.test(id)));
    expect(ids.length, `${v} fase ${stage}`).toBeGreaterThan(0);
    expect(ids.filter(id => !['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8'].includes(id))).toEqual([]);
  }
});

test('pentágono central é a Fase 04 nas três views', async ({ page }) => {
  for (const v of VIEWS) {
    await page.goto(`./?view=${v}&stage=4&beat=1`);
    await page.waitForTimeout(600);
    const core = v === 'mobile' ? page.locator('svg[aria-label^="Progresso"] text', { hasText: '04' }) : page.getByRole('button', { name: 'Fase 04, POLIS Agent Engine' });
    await expect(core.first()).toBeAttached();
  }
});

for (const view of ['caderno', 'mobile'] as const) {
  test(`${view}: zoom do momento 2 mantém folha/tela e chamada ativa visíveis`, async ({ page }) => {
    for (const stage of [1, 2, 3, 4, 5, 6]) {
      await page.goto(`./?view=${view}&stage=${stage}&beat=2`);
      await page.waitForTimeout(1300);
      const scale = Number(await page.locator('[data-view] > div > [data-cam-scale]').getAttribute('data-cam-scale'));
      expect(scale, `${view} fase ${stage}`).toBeGreaterThan(1);
      const sel = view === 'caderno' ? 'section[aria-label^="Folha do caderno"], [data-callout="2"]' : `[data-callout="${stage}"], [data-cam]`;
      expect(await insideBody(page, sel), `${view} fase ${stage}`).not.toContain(false);
    }
  });
}

test.describe('storyboard DS-05', () => {
  test.describe.configure({ mode: 'parallel' });
  for (const view of VIEWS) {
    test(`capturas ${view}: visão geral + 6 fases × 3 momentos`, async ({ page }) => {
      test.setTimeout(120_000);
      const errors: string[] = [];
      page.on('pageerror', e => errors.push(String(e)));
      const states: [number, number][] = [[0, 1]];
      for (let s = 1; s <= 6; s++) for (let b = 1; b <= 3; b++) states.push([s, b]);
      for (const [s, b] of states) {
        await page.goto(`./?view=${view}&stage=${s}&beat=${b}`);
        await page.waitForTimeout(s === 4 && b === 2 ? 2400 : 1700);
        await page.screenshot({ path: `test-results/storyboard/${view}/${view}-${s}-${b}.png` });
      }
      expect(errors).toEqual([]);
    });
  }
});
