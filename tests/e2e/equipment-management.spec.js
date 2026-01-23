/**
 * E2E тесты: управление экипировкой
 */

import { test, expect } from '@playwright/test';

test.describe('Управление экипировкой', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Ждем инициализации приложения - проверяем наличие селектора охотника
    await page.waitForSelector('.hunter-selector', { timeout: 10000 });
    // Дополнительно ждем загрузки контента
    await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
  });

  test('должен открывать панель деталей предмета при клике на слот', async ({ page }) => {
    // Ждем появления слотов экипировки
    await page.waitForSelector('.equipment-slot--weapon', { timeout: 10000 });
    
    const weaponSlot = page.locator('.equipment-slot--weapon');
    await weaponSlot.click({ timeout: 5000 });

    // Проверяем, что модальное окно открылось
    const modal = page.locator('.equip-panel');
    await expect(modal).toBeVisible({ timeout: 5000 });
  });

  test('должен сохранять изменения в предмете', async ({ page }) => {
    // Ждем появления слотов экипировки
    await page.waitForSelector('.equipment-slot--weapon', { timeout: 10000 });
    
    // Открываем панель оружия
    await page.locator('.equipment-slot--weapon').click({ timeout: 5000 });
    
    // Ждем появления панели
    await page.waitForSelector('.equip-panel', { timeout: 5000 });
    
    // Заполняем форму
    await page.selectOption('.equip-panel__quality', 'epic', { timeout: 5000 });
    await page.fill('.equip-panel__rune-value', '15');
    
    // Сохраняем
    await page.locator('.equip-panel__save').click({ timeout: 5000 });

    // Проверяем, что модальное окно закрылось
    await expect(page.locator('.equip-panel')).not.toBeVisible({ timeout: 5000 });
  });

  test('должен отображать итоговые статы', async ({ page }) => {
    // Ждем появления панели статов
    await page.waitForSelector('.stats-panel', { timeout: 10000 });
    
    // Проверяем наличие панели статов
    const statsPanel = page.locator('.stats-panel');
    await expect(statsPanel).toBeVisible({ timeout: 5000 });

    // Проверяем наличие карточек статов (если они есть)
    const statsCards = page.locator('.stats-card');
    const count = await statsCards.count();
    if (count > 0) {
      await expect(statsCards.first()).toBeVisible({ timeout: 5000 });
    }
  });
});
