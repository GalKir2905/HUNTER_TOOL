/**
 * Unit тесты для ValidationService
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { ValidationService } from '../../src/services/ValidationService.js';

describe('ValidationService', () => {
  let service;

  beforeEach(() => {
    service = new ValidationService();
  });

  describe('validateStat', () => {
    it('должен валидировать корректные числовые значения', () => {
      const result = service.validateStat('hp', 1000);
      expect(result.valid).toBe(true);
      expect(result.value).toBe(1000);
      expect(result.errors).toHaveLength(0);
    });

    it('должен отклонять нечисловые значения', () => {
      const result = service.validateStat('hp', 'not a number');
      expect(result.valid).toBe(false);
      expect(result.value).toBeNull();
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('должен отклонять отрицательные значения для обычных статов', () => {
      const result = service.validateStat('hp', -100);
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('отрицательным'))).toBe(true);
    });

    it('должен разрешать отрицательные значения для отрицательных статов', () => {
      const result = service.validateStat('neg_attack', -50, { allowNegative: true });
      expect(result.valid).toBe(true);
      expect(result.value).toBe(-50);
    });

    it('должен проверять кап для крита (максимум 100%)', () => {
      const result = service.validateStat('crit', 150);
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('100'))).toBe(true);
    });

    it('должен проверять кап для скорости атаки (минимум 0.25)', () => {
      const result = service.validateStat('attackSpeed', 0.1);
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('0.25'))).toBe(true);
    });
  });

  describe('validateEquipment', () => {
    it('должен валидировать корректную экипировку', () => {
      const equipment = {
        weapon: {
          quality: 'epic',
          base: 100,
          attackSpeed: 1.0,
          rune: { type: 'Атака', value: 10 },
          stats: [
            { stat: 'Атака%', value: 20, negative: false }
          ]
        }
      };

      const result = service.validateEquipment(equipment);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('должен находить ошибки в некорректной экипировке', () => {
      const equipment = {
        weapon: {
          base: 'not a number',
          attackSpeed: 0.1, // Ниже капа
          stats: [
            { stat: 'Крит%', value: 150 } // Превышает кап
          ]
        }
      };

      const result = service.validateEquipment(equipment);
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('должен отклонять необъектную экипировку', () => {
      const result = service.validateEquipment('not an object');
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('объектом'))).toBe(true);
    });
  });

  describe('validateImportedData', () => {
    it('должен валидировать корректные импортируемые данные', () => {
      const data = {
        hunter1: { name: 'Test', base: {} },
        hunter2: { name: 'Test2', base: {} }
      };

      const result = service.validateImportedData(data);
      expect(result.valid).toBe(true);
    });

    it('должен отклонять данные без охотников', () => {
      const data = { other: 'data' };
      const result = service.validateImportedData(data);
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('охотника'))).toBe(true);
    });
  });

  describe('getErrors и clearErrors', () => {
    it('должен накапливать ошибки', () => {
      service.validateStat('hp', 'invalid');
      service.validateStat('attack', -100);

      const errors = service.getErrors();
      expect(errors.length).toBeGreaterThan(0);
    });

    it('должен очищать ошибки', () => {
      service.validateStat('hp', 'invalid');
      service.clearErrors();

      expect(service.getErrors()).toHaveLength(0);
    });
  });
});
