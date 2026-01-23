/**
 * Тесты производительности: расчет статов
 */

import { describe, it, expect } from 'vitest';
import { hunterManager } from '../../src/managers/HunterManager.js';
import { calculationService } from '../../src/services/CalculationService.js';

describe('Производительность: Расчет статов', () => {
  it('должен рассчитать статы для 22 охотников менее чем за 100ms', () => {
    const startTime = performance.now();

    for (let i = 1; i <= 22; i++) {
      const hunterId = `hunter${i}`;
      calculationService.calculateStats(hunterId, { useCache: false, emit: false });
    }

    const endTime = performance.now();
    const duration = endTime - startTime;

    expect(duration).toBeLessThan(100);
  });

  it('должен использовать кэш для ускорения повторных расчетов', () => {
    const hunterId = 'hunter1';

    // Первый расчет (без кэша)
    const start1 = performance.now();
    calculationService.calculateStats(hunterId, { useCache: false, emit: false });
    const duration1 = performance.now() - start1;

    // Второй расчет (с кэшем)
    const start2 = performance.now();
    calculationService.calculateStats(hunterId, { useCache: true, emit: false });
    const duration2 = performance.now() - start2;

    // Кэшированный расчет должен быть быстрее
    expect(duration2).toBeLessThan(duration1);
  });
});
