/**
 * Unit тесты для HunterManager
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { HunterManager } from '../../src/managers/HunterManager.js';
import { eventBus } from '../../src/utils/eventBus.js';
import { storageService } from '../../src/services/StorageService.js';

describe('HunterManager', () => {
  let manager;

  beforeEach(() => {
    // Очищаем localStorage
    localStorage.clear();
    manager = new HunterManager({
      storageService: {
        save: vi.fn(),
        load: vi.fn(() => null)
      },
      eventBus: {
        on: vi.fn(),
        emit: vi.fn(),
        off: vi.fn()
      }
    });
  });

  describe('getHunter', () => {
    it('должен возвращать данные охотника', () => {
      const hunter = manager.getHunter('hunter1');
      expect(hunter).toBeTruthy();
      expect(hunter.name).toContain('Охотник');
    });

    it('должен возвращать null для несуществующего охотника', () => {
      const hunter = manager.getHunter('hunter999');
      expect(hunter).toBeNull();
    });

    it('должен возвращать текущего охотника при вызове без параметров', () => {
      const hunter = manager.getHunter();
      expect(hunter).toBeTruthy();
    });
  });

  describe('updateHunter', () => {
    it('должен обновлять данные охотника', () => {
      const patch = { name: 'Updated Name' };
      manager.updateHunter('hunter1', patch);

      const hunter = manager.getHunter('hunter1');
      expect(hunter.name).toBe('Updated Name');
    });

    it('должен эмитить событие hunter:updated', () => {
      const emitSpy = vi.spyOn(manager.eventBus, 'emit');
      
      manager.updateHunter('hunter1', { name: 'Test' });

      expect(emitSpy).toHaveBeenCalledWith('hunter:updated', expect.objectContaining({
        hunterId: 'hunter1'
      }));
    });
  });

  describe('switchHunter', () => {
    it('должен переключать текущего охотника', () => {
      manager.switchHunter('hunter2');
      expect(manager.getCurrentHunterId()).toBe('hunter2');
    });

    it('должен эмитить событие hunter:switched', () => {
      const emitSpy = vi.spyOn(manager.eventBus, 'emit');
      
      manager.switchHunter('hunter2');

      expect(emitSpy).toHaveBeenCalledWith('hunter:switched', 'hunter2');
    });
  });

  describe('exportAll и importAll', () => {
    it('должен экспортировать всех охотников', () => {
      const exported = manager.exportAll();
      
      expect(exported).toBeInstanceOf(Object);
      expect(exported.hunter1).toBeTruthy();
      expect(exported.hunter22).toBeTruthy();
    });

    it('должен импортировать данные охотников', () => {
      const testData = {
        hunter1: { name: 'Imported Hunter 1', base: { attack: 100 } },
        hunter2: { name: 'Imported Hunter 2', base: { attack: 200 } }
      };

      // Создаем полную структуру для валидации
      const fullData = {};
      for (let i = 1; i <= 22; i++) {
        fullData[`hunter${i}`] = testData[`hunter${i}`] || { name: `Hunter ${i}`, base: {} };
      }

      manager.importAll(fullData);

      const hunter1 = manager.getHunter('hunter1');
      expect(hunter1.name).toBe('Imported Hunter 1');
      expect(hunter1.base.attack).toBe(100);
    });

    it('должен выбрасывать ошибку при некорректных данных импорта', () => {
      const invalidData = { not_hunters: 'data' };

      expect(() => {
        manager.importAll(invalidData);
      }).toThrow();
    });
  });

  describe('clearHunter', () => {
    it('должен очищать данные охотника', () => {
      manager.updateHunter('hunter1', { name: 'Custom Name' });
      manager.clearHunter('hunter1');

      const hunter = manager.getHunter('hunter1');
      expect(hunter.name).toContain('Охотник 1'); // Вернулось к дефолту
    });

    it('должен эмитить событие hunter:cleared', () => {
      const emitSpy = vi.spyOn(manager.eventBus, 'emit');
      
      manager.clearHunter('hunter1');

      expect(emitSpy).toHaveBeenCalledWith('hunter:cleared', 'hunter1');
    });
  });
});
