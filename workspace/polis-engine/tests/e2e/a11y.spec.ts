import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// F7: axe sem violações sérias. O esmaecido (opacidade 0.32) é contexto por regra (§8) e fica fora do teste de contraste.
const CASES: [string, number, number][] = [];
for (const v of ['md', 'caderno', 'mobile']) for (const [s, b] of [[0, 1], [1, 1], [2, 2], [3, 1], [4, 3], [5, 1], [6, 2]] as const) CASES.push([v, s, b]);

for (const [view, stage, beat] of CASES) {
  test(`axe ${view} fase ${stage} momento ${beat}`, async ({ page }) => {
    await page.goto(`./?view=${view}&stage=${stage}&beat=${beat}`);
    await page.waitForTimeout(stage === 4 && beat === 2 ? 2400 : 1600);
    // @axe-core/playwright traz a sua própria cópia de playwright-core nos tipos; em tempo de execução o objeto é o mesmo
    type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page'];
    const res = await new AxeBuilder({ page: page as unknown as AxePage })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .exclude('[data-visual="dimmed"]').exclude('[data-st="off"]').exclude('[data-dim]')
      .analyze();
    const serious = res.violations.filter(v => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map(v => `${v.id}: ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`)).toEqual([]);
  });
}

// §8: as mesmas regras nos layouts fluidos (empilhado 900 px e coluna 390 px).
for (const [w, h] of [[900, 1100], [390, 844]] as const) {
  test.describe(`axe ${w}px`, () => {
    test.use({ viewport: { width: w, height: h } });
    for (const view of ['md', 'caderno', 'mobile']) {
      test(`axe ${view} ${w}px fase 2`, async ({ page }) => {
        await page.goto(`./?view=${view}&stage=2&beat=1`);
        await page.waitForTimeout(1600);
        type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page'];
        const res = await new AxeBuilder({ page: page as unknown as AxePage })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .exclude('[data-visual="dimmed"]').exclude('[data-st="off"]').exclude('[data-dim]')
          .analyze();
        const serious = res.violations.filter(v => v.impact === 'serious' || v.impact === 'critical');
        expect(serious.map(v => `${v.id}: ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`)).toEqual([]);
      });
    }
  });
}
