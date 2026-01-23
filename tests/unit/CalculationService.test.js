/**
 * Unit тесты для CalculationService
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CalculationService } from '../../src/services/CalculationService.js';
import { hunterManager } from '../../src/managers/HunterManager.js';
import { eventBus } from '../../src/utils/eventBus.js';

describe('CalculationService', () => {
  let service;

  beforeEach(() => {
    service = new CalculationService();
    service.cache.clear();
    service.debounceTimers.clear();
  });

  describe('calculateStats', () => {
    it('должен рассчитать базовые статы без модификаторов', () => {
      const hunterId = 'hunter1';
      const hunter = hunterManager.getHunter(hunterId);
      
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
        }
      });

      const stats = service.calculateStats(hunterId, { useCache: false, emit: false });

      expect(stats.hp).toBe(1000);
      expect(stats.attack).toBe(100);
      expect(stats.defense).toBe(50);
      expect(stats.crit).toBe(5);
      expect(stats.attackSpeed).toBe(1.0);
      expect(stats.evasion).toBe(10);
    });

    it('должен применить капы (крит максимум 100%)', () => {
      const hunterId = 'hunter1';
      hunterManager.updateHunter(hunterId, {
        base: { crit: 150 }
      });

      const stats = service.calculateStats(hunterId, { useCache: false, emit: false });
      expect(stats.crit).toBe(100);
    });

    it('должен применить капы (скорость атаки минимум 0.25)', () => {
      const hunterId = 'hunter1';
      hunterManager.updateHunter(hunterId, {
        base: { attackSpeed: 0.1 }
      });

      const stats = service.calculateStats(hunterId, { useCache: false, emit: false });
      expect(stats.attackSpeed).toBe(0.25);
    });

    it('должен рассчитать УРН на основе атаки и скорости атаки', () => {
      const hunterId = 'hunter1';
      hunterManager.updateHunter(hunterId, {
        base: {
          attack: 200,
          attackSpeed: 0.5
        }
      });

      const stats = service.calculateStats(hunterId, { useCache: false, emit: false });
      expect(stats.urn).toBe(400); // 200 / 0.5 = 400
    });

    it('должен использовать кэш при useCache=true', () => {
      const hunterId = 'hunter1';
      hunterManager.updateHunter(hunterId, {
        base: { attack: 100 }
      });

      const stats1 = service.calculateStats(hunterId, { useCache: false, emit: false });
      const stats2 = service.calculateStats(hunterId, { useCache: true, emit: false });

      expect(stats1).toBe(stats2); // Должен вернуть тот же объект из кэша
    });

    it('должен эмитить событие stats:calculated при emit=true', () => {
      const hunterId = 'hunter1';
      const emitSpy = vi.spyOn(eventBus, 'emit');

      hunterManager.updateHunter(hunterId, {
        base: { attack: 100 }
      });

      service.calculateStats(hunterId, { useCache: false, emit: true });

      expect(emitSpy).toHaveBeenCalledWith('stats:calculated', expect.objectContaining({
        hunterId,
        stats: expect.any(Object)
      }));

      emitSpy.mockRestore();
    });
  });

  describe('_applyBaseLevels', () => {
    it('должен применять модификаторы уровней статов', () => {
      const base = { attack: 100, hp: 1000 };
      const baseLevels = { attack: 'blue', hp: 'purple' };

      const result = service._applyBaseLevels(base, baseLevels);

      // Используем toBeCloseTo для чисел с плавающей точкой
      expect(result.attack).toBeCloseTo(110, 5); // 100 * 1.1 (blue = +10%)
      expect(result.hp).toBeCloseTo(1300, 5); // 1000 * 1.3 (purple = +30%)
    });

    it('должен игнорировать неизвестные уровни', () => {
      const base = { attack: 100 };
      const baseLevels = { attack: 'unknown' };

      const result = service._applyBaseLevels(base, baseLevels);
      expect(result.attack).toBe(100); // Без изменений
    });
  });

  describe('calculateDPS', () => {
    it('должен рассчитать ДПС с учетом критов', () => {
      const hunterId = 'hunter1';
      hunterManager.updateHunter(hunterId, {
        base: {
          attack: 100,
          crit: 50, // 50% крит
          attackSpeed: 1.0
        }
      });

      const result = service.calculateDPS(hunterId, {
        testCount: 10,
        testDuration: 180
      });

      expect(result).toHaveProperty('average');
      expect(result).toHaveProperty('min');
      expect(result).toHaveProperty('max');
      expect(result.average).toBeGreaterThan(0);
      expect(result.min).toBeGreaterThanOrEqual(0);
      expect(result.max).toBeGreaterThanOrEqual(result.average);
    });

    it('должен вернуть нули при нулевой атаке', () => {
      const hunterId = 'hunter1';
      hunterManager.updateHunter(hunterId, {
        base: { attack: 0, attackSpeed: 1.0 }
      });

      const result = service.calculateDPS(hunterId);
      expect(result.average).toBe(0);
      expect(result.min).toBe(0);
      expect(result.max).toBe(0);
    });
  });

  describe('invalidateCache', () => {
    it('должен очистить кэш для конкретного охотника', () => {
      const hunterId = 'hunter1';
      service.cache.set(hunterId, { attack: 100 });
      service.cache.set('hunter2', { attack: 200 });

      service.invalidateCache(hunterId);

      expect(service.cache.has(hunterId)).toBe(false);
      expect(service.cache.has('hunter2')).toBe(true);
    });

    it('должен очистить весь кэш при вызове без параметров', () => {
      service.cache.set('hunter1', {});
      service.cache.set('hunter2', {});

      service.invalidateCache();

      expect(service.cache.size).toBe(0);
    });
  });
});
