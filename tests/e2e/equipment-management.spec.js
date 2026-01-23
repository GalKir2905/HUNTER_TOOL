/**
 * E2E тесты: управление экипировкой
 */

import { test, expect } from '@playwright/test';

test.describe('Управление экипировкой', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Ждем инициализации приложения
    await page.waitForSelector('.hunter-selector', { timeout: 5000 });
  });

  test('должен открывать панель деталей предмета при клике на слот', async ({ page }) => {
    const weaponSlot = page.locator('.equipment-slot--weapon');
    await weaponSlot.click();

    // Проверяем, что модальное окно открылось
    const modal = page.locator('.equip-panel');
    await expect(modal).toBeVisible();
  });

  test('должен сохранять изменения в предмете', async ({ page }) => {
    // Открываем панель оружия
    await page.locator('.equipment-slot--weapon').click();
    
    // Заполняем форму
    await page.selectOption('.equip-panel__quality', 'epic');
    await page.fill('.equip-panel__rune-value', '15');
    
    // Сохраняем
    await page.locator('.equip-panel__save').click();

    // Проверяем, что модальное окно закрылось
    await expect(page.locator('.equip-panel')).not.toBeVisible();
  });

  test('должен отображать итоговые статы', async ({ page }) => {
    // Проверяем наличие панели статов
    const statsPanel = page.locator('.stats-panel');
    await expect(statsPanel).toBeVisible();

    // Проверяем наличие карточек статов
    const statsCards = page.locator('.stats-card');
    await expect(statsCards.first()).toBeVisible();
  });
});
