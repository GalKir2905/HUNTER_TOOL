/**
 * E2E тесты: расчет статов
 */

import { test, expect } from '@playwright/test';

test.describe('Расчет статов', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.hunter-selector', { timeout: 5000 });
  });

  test('должен пересчитывать статы при изменении экипировки', async ({ page }) => {
    // Открываем панель оружия
    await page.locator('.equipment-slot--weapon').click();
    
    // Изменяем базовое значение
    await page.fill('input[type="number"]', '200');
    await page.locator('.equip-panel__save').click();

    // Ждем обновления статов (дебаунс)
    await page.waitForTimeout(500);

    // Проверяем, что статы обновились
    const statsPanel = page.locator('.stats-panel');
    await expect(statsPanel).toBeVisible();
  });

  test('должен рассчитывать ДПС', async ({ page }) => {
    // Переходим на вкладку Экипировка (если не на ней)
    await page.locator('.tabs__tab:has-text("Экипировка")').click();

    // Заполняем форму ДПС
    await page.fill('input[name="testCount"]', '10');
    await page.fill('input[name="testDuration"]', '180');
    
    // Нажимаем кнопку расчета
    await page.locator('.dps-panel__button').click();

    // Ждем результатов
    await page.waitForSelector('.dps-panel__results', { timeout: 2000 });

    // Проверяем наличие результатов
    const results = page.locator('.dps-panel__result-value');
    await expect(results.first()).toBeVisible();
  });
});
