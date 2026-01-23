/**
 * Интеграционные тесты: полный цикл расчета статов
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { hunterManager } from '../../src/managers/HunterManager.js';
import { calculationService } from '../../src/services/CalculationService.js';
import { eventBus } from '../../src/utils/eventBus.js';

describe('Интеграция: Расчет статов', () => {
  beforeEach(() => {
    calculationService.invalidateCache();
  });

  it('должен рассчитать статы после изменения экипировки', async () => {
    const hunterId = 'hunter1';
    
    // Устанавливаем базовые статы
    hunterManager.updateHunter(hunterId, {
      base: {
        hp: 1000,
        attack: 100,
        defense: 50,
        crit: 5,
        attackSpeed: 1.0,
        evasion: 10,
        satiety: 100,
        mood: 100,
        stamina: 100
      },
      equipment: {
        weapon: {
          base: 50,
          attackSpeed: 0.8,
          rune: { type: 'Атака', value: 10 },
          stats: [
            { stat: 'Атака%', value: 20, negative: false }
          ]
        }
      }
    });

    // Ждем дебаунс
    await new Promise(resolve => setTimeout(resolve, 400));

    const stats = calculationService.calculateStats(hunterId, { useCache: false, emit: false });

    expect(stats.attack).toBeGreaterThan(100); // Должна быть увеличена
    expect(stats.attackSpeed).toBeLessThan(1.0); // Должна быть уменьшена
    expect(stats.urn).toBeGreaterThan(0);
  });

  it('должен пересчитывать статы при изменении уровней базовых статов', () => {
    const hunterId = 'hunter1';
    
    // Сбрасываем охотника и устанавливаем чистые значения
    hunterManager.updateHunter(hunterId, {
      base: { 
        attack: 100,
        hp: 1000,
        defense: 50,
        crit: 5,
        attackSpeed: 1.0,
        evasion: 10,
        satiety: 100,
        mood: 100,
        stamina: 100
      },
      baseLevels: { 
        attack: 'white',
        hp: 'white',
        defense: 'white',
        crit: 'white',
        attackSpeed: 'white',
        evasion: 'white',
        satiety: 'white',
        mood: 'white',
        stamina: 'white'
      },
      equipment: {} // Очищаем экипировку
    });

    // Инвалидируем кэш
    calculationService.invalidateCache(hunterId);
    
    const stats1 = calculationService.calculateStats(hunterId, { useCache: false, emit: false });
    expect(stats1.attack).toBeCloseTo(100, 5); // white = 0% модификатор

    // Меняем уровень на purple
    hunterManager.updateHunter(hunterId, {
      baseLevels: { attack: 'purple' }
    });

    // Инвалидируем кэш снова
    calculationService.invalidateCache(hunterId);
    
    const stats2 = calculationService.calculateStats(hunterId, { useCache: false, emit: false });
    expect(stats2.attack).toBeCloseTo(130, 5); // 100 * 1.3 (purple = +30%)
  });
});
