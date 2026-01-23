/**
 * Тесты производительности: расчет ДПС
 */

import { describe, it, expect } from 'vitest';
import { hunterManager } from '../../src/managers/HunterManager.js';
import { calculationService } from '../../src/services/CalculationService.js';

describe('Производительность: Расчет ДПС', () => {
  it('должен рассчитать ДПС (10 тестов) менее чем за 500ms', () => {
    const hunterId = 'hunter1';
    hunterManager.updateHunter(hunterId, {
      base: {
        attack: 100,
        crit: 50,
        attackSpeed: 1.0
      }
    });

    const startTime = performance.now();
    const result = calculationService.calculateDPS(hunterId, {
      testCount: 10,
      testDuration: 180
    });
    const endTime = performance.now();
    const duration = endTime - startTime;

    expect(duration).toBeLessThan(500);
    expect(result.average).toBeGreaterThan(0);
  });
});
