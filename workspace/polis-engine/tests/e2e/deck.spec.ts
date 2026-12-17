import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// ?embed=deck: slide 06 do deck em escala 1. DS-06 do deck: nenhum texto abaixo de 24 px.
test.use({ viewport: { width: 1920, height: 1080 } });

test('embed=deck: texto ≥ 24 px, sem transbordo, conteúdo acima da barra do deck', async ({ page }) => {
  await page.goto('./?embed=deck');
  await expect(page.locator('[data-embed="deck"]')).toBeVisible();
  const r = await page.evaluate(() => {
    const small: string[] = [], over: string[] = []; let bottom = 0;
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n: Node | null;
    while ((n = w.nextNode())) {
      const t = n.textContent!.trim(); if (!t) continue;
      const el = n.parentElement!; const fs = parseFloat(getComputedStyle(el).fontSize);
      if (fs < 24) small.push(`${fs}px ${t}`);
      bottom = Math.max(bottom, el.getBoundingClientRect().bottom);
    }
    document.querySelectorAll('article,[role=status]').forEach(e => { if (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1) over.push(e.textContent!.slice(0, 30)); });
    return { small, over, bottom };
  });
  expect(r.small).toEqual([]);
  expect(r.over).toEqual([]);
  expect(r.bottom).toBeLessThanOrEqual(970);
});

test('embed=deck: mesmos dados — pentágono = 04, seis fases, 2 evidências não verificadas, cenários A/B/C', async ({ page }) => {
  await page.goto('./?embed=deck');
  await expect(page.locator('[data-node]')).toHaveCount(5);
  await expect(page.getByText('Agent Engine', { exact: true })).toBeVisible();
  await expect(page.locator('[data-node="6"]')).toHaveAttribute('data-st', 'on');
  await expect(page.getByText(/^2 fontes indicadas/)).toBeVisible();
  await expect(page.locator('[data-scn]')).toHaveCount(3);
  await expect(page).toHaveURL(/embed=deck$/); // o modo deck não reescreve a URL
});

test('embed=deck: axe sem violações sérias', async ({ page }) => {
  await page.goto('./?embed=deck');
  type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page'];
  const res = await new AxeBuilder({ page: page as unknown as AxePage }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(res.violations.filter(v => v.impact === 'serious' || v.impact === 'critical').map(v => v.id)).toEqual([]);
});
