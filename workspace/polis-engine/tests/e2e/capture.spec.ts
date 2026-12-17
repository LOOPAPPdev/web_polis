import { test, expect } from '@playwright/test';

// F3: capturas da view MD em cada fase (momento 1) e verificação de erros de console.
for (const stage of [0, 1, 2, 3, 4, 5, 6]) {
  test(`MD stage ${stage}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`./?view=md&stage=${stage}&beat=1`);
    await page.waitForTimeout(1800);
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

// Gate F4: mesma pauta rastreável nas seis fases.
for (const stage of [1, 2, 3, 4, 5, 6]) {
  test(`pauta rastreável na fase ${stage}`, async ({ page }) => {
    await page.goto(`./?view=md&stage=${stage}&beat=1`);
    await page.waitForTimeout(1500);
    await expect(page.locator('[data-pauta="PL DEMO 000/2026"]').first()).toBeVisible();
    const docIds = await page.locator('[data-focus-id="document"] [data-entity]').evaluateAll(els => els.map(e => e.getAttribute('data-entity')));
    expect(new Set(docIds).size).toBeGreaterThanOrEqual(12);
    if (stage >= 2) {
      const out = await page.locator('[data-focus-id^="transform-"]').evaluate(root => [
        ...[...root.querySelectorAll('[data-entity]')].map(e => e.getAttribute('data-entity')!),
        ...[...root.querySelectorAll('[data-entities]')].flatMap(e => e.getAttribute('data-entities')!.split(' ')),
      ]);
      expect(out.length, 'a transformação cita entidades da pauta').toBeGreaterThan(0);
      expect(out.filter(id => !docIds.includes(id)), 'nenhuma entidade órfã').toEqual([]);
    }
  });
}

test('origem do insight destaca o parágrafo na miniatura', async ({ page }) => {
  await page.goto('./?view=md&stage=5&beat=1');
  await page.waitForTimeout(1200);
  await page.locator('[data-insight="i1"] button').click();
  await expect(page.locator('[data-focus-id="document"] [data-par="3"][data-traced]')).toHaveCount(1);
  await expect(page.locator('[data-focus-id="document"] [data-entity="v5"][data-active]')).toHaveCount(1);
  await page.screenshot({ path: 'test-results/shots/md-5-trace.png' });
});

test('linha da matriz destaca as variáveis', async ({ page }) => {
  await page.goto('./?view=md&stage=4&beat=1');
  await page.waitForTimeout(1500);
  await page.locator('[data-claim="c2"]').click();
  await expect(page.locator('[data-focus-id="document"] [data-entity="v4"][data-active]')).toHaveCount(1);
});

test('a folha é a mesma entre fases (transformada, não trocada)', async ({ page }) => {
  await page.goto('./?view=md&stage=1&beat=1');
  await page.waitForTimeout(1300);
  const h = await page.locator('[data-focus-id="document"]').elementHandle();
  await page.keyboard.press('2');
  await page.waitForTimeout(1200);
  expect(await h!.evaluate(el => el.isConnected)).toBe(true);
  const box = await page.locator('[data-focus-id="document"]').boundingBox();
  expect(Math.round(box!.width)).toBe(220);
});
