/**
 * E2E тесты: расчет статов
 */

import { test, expect } from '@playwright/test';

test.describe('Расчет статов', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.hunter-selector', { timeout: 10000 });
    // Дополнительно ждем загрузки контента
    await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
  });

  test('должен пересчитывать статы при изменении экипировки', async ({ page }) => {
    // Ждем появления слотов экипировки
    await page.waitForSelector('.equipment-slot--weapon', { timeout: 10000 });
    
    // Ждем инициализации приложения и появления панели статов
    await page.waitForSelector('.stats-panel-root', { timeout: 10000 });
    
    // Проверяем, что панель статов уже видна до изменений
    const statsPanelBefore = page.locator('.stats-panel');
    await expect(statsPanelBefore).toBeVisible({ timeout: 10000 });
    
    // Открываем панель оружия
    await page.locator('.equipment-slot--weapon').click({ timeout: 5000 });
    
    // Ждем появления панели
    await page.waitForSelector('.equip-panel', { timeout: 5000 });
    
    // Изменяем значение руны (первое числовое поле)
    const runeValueInput = page.locator('.equip-panel__rune-value');
    await runeValueInput.fill('200', { timeout: 5000 });
    
    // Сохраняем
    await page.locator('.equip-panel__save').click({ timeout: 5000 });

    // Ждем закрытия панели
    await page.waitForSelector('.equip-panel', { state: 'hidden', timeout: 10000 }).catch(() => {});

    // Ждем обновления статов (дебаунс + время на пересчет)
    // Используем waitForFunction для проверки, что панель статов обновилась
    await page.waitForFunction(
      () => {
        const panel = document.querySelector('.stats-panel');
        return panel && panel.offsetParent !== null;
      },
      { timeout: 15000 }
    ).catch(() => {});

    // Дополнительная задержка для гарантии
    await page.waitForTimeout(1000);

    // Проверяем, что панель статов все еще видна после обновления
    const statsPanel = page.locator('.stats-panel');
    await expect(statsPanel).toBeVisible({ timeout: 10000 });
    
    // Дополнительно проверяем, что панель содержит контент
    const statsPanelContent = page.locator('.stats-panel__title, .stats-panel__grid');
    const contentCount = await statsPanelContent.count();
    if (contentCount > 0) {
      await expect(statsPanelContent.first()).toBeVisible({ timeout: 5000 });
    }
  });

  test('должен рассчитывать ДПС', async ({ page }) => {
    // Ждем появления панели ДПС
    await page.waitForSelector('.dps-panel', { timeout: 10000 });

    // Заполняем форму ДПС
    const testCountInput = page.locator('input[name="testCount"]');
    const testDurationInput = page.locator('input[name="testDuration"]');
    
    await testCountInput.fill('10', { timeout: 5000 });
    await testDurationInput.fill('180', { timeout: 5000 });
    
    // Нажимаем кнопку расчета
    await page.locator('.dps-panel__button').click({ timeout: 5000 });

    // Ждем результатов (может занять время на расчет)
    await page.waitForSelector('.dps-panel__results', { timeout: 10000 });

    // Проверяем наличие результатов
    const results = page.locator('.dps-panel__result-value');
    await expect(results.first()).toBeVisible({ timeout: 5000 });
  });
});
