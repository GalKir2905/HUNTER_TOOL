/**
 * Тесты производительности: сохранение данных
 */

import { describe, it, expect } from 'vitest';
import { storageService } from '../../src/services/StorageService.js';

describe('Производительность: Хранение данных', () => {
  it('должен сохранять данные менее чем за 50ms', async () => {
    const largeData = {
      hunters: {},
      timestamp: Date.now()
    };

    // Создаем большой объект данных
    for (let i = 1; i <= 22; i++) {
      largeData.hunters[`hunter${i}`] = {
        name: `Hunter ${i}`,
        base: { attack: 100, hp: 1000 },
        equipment: {},
        baseLevels: {}
      };
    }

    const startTime = performance.now();
    storageService.saveImmediate('benchmark_key', largeData);
    const endTime = performance.now();
    const duration = endTime - startTime;

    expect(duration).toBeLessThan(50);
  });
});
