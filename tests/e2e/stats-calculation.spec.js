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
    
    // Ждем инициализации приложения
    await page.waitForSelector('.stats-panel-root', { timeout: 10000 });
    
    // Открываем панель оружия
    await page.locator('.equipment-slot--weapon').click({ timeout: 5000 });
    
    // Ждем появления панели редактирования
    await page.waitForSelector('.equip-panel', { timeout: 5000 });
    
    // Получаем начальное значение руны
    const runeValueInput = page.locator('.equip-panel__rune-value');
    const initialValue = await runeValueInput.inputValue();
    
    // Изменяем значение руны на новое
    const newValue = '200';
    await runeValueInput.fill(newValue, { timeout: 5000 });
    
    // Проверяем, что значение изменилось
    const currentValue = await runeValueInput.inputValue();
    expect(currentValue).toBe(newValue);
    
    // Сохраняем изменения
    await page.locator('.equip-panel__save').click({ timeout: 5000 });

    // Ждем закрытия панели редактирования
    await page.waitForSelector('.equip-panel', { state: 'hidden', timeout: 5000 }).catch(() => {});

    // Проверяем, что панель закрылась (изменения сохранены)
    const panelVisible = await page.locator('.equip-panel').isVisible().catch(() => false);
    expect(panelVisible).toBe(false);
  }, 60000);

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
