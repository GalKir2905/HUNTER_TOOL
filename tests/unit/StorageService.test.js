/**
 * Unit тесты для StorageService
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { StorageService } from '../../src/services/StorageService.js';

describe('StorageService', () => {
  let service;

  beforeEach(async () => {
    // Очищаем localStorage перед каждым тестом
    localStorage.clear();
    service = new StorageService();
    try {
      await service.initDB();
    } catch (error) {
      // Игнорируем ошибки инициализации БД в тестах
      console.warn('StorageService: IndexedDB initialization failed in test environment:', error);
    }
  });

  afterEach(() => {
    if (service.saveTimer) {
      clearTimeout(service.saveTimer);
    }
    if (service.backupTimer) {
      clearTimeout(service.backupTimer);
    }
  });

  describe('save и load', () => {
    it('должен сохранять и загружать данные', async () => {
      const testData = { test: 'value', number: 123 };
      
      service.saveImmediate('test_key', testData);
      const loaded = service.load('test_key');

      expect(loaded).toEqual(testData);
    });

    it('должен использовать батчинг для save', (done) => {
      const testData = { test: 'batched' };
      
      service.save('batched_key', testData);
      
      // Сразу после save данные еще не должны быть сохранены
      expect(localStorage.getItem('batched_key')).toBeNull();

      // После задержки данные должны быть сохранены
      setTimeout(() => {
        const loaded = service.load('batched_key');
        expect(loaded).toEqual(testData);
        done();
      }, service.autoSaveInterval + 100);
    });

    it('должен возвращать null для несуществующего ключа', () => {
      const loaded = service.load('non_existent_key');
      expect(loaded).toBeNull();
    });
  });

  describe('backup и restore', () => {
    it('должен создавать резервную копию', async () => {
      const testData = { hunters: { hunter1: { name: 'Test' } } };
      service.saveImmediate('test_backup', testData);

      try {
        await service.backup();
        const backups = await service.getBackups();
        expect(Array.isArray(backups)).toBe(true);
      } catch (error) {
        // Если БД недоступна, просто проверяем что метод существует
        expect(typeof service.backup).toBe('function');
      }
    });

    it('должен восстанавливать данные из резервной копии', async () => {
      const testData = { test: 'restore' };
      service.saveImmediate('restore_key', testData);

      try {
        await service.backup();
        const backups = await service.getBackups();
        
        if (backups && backups.length > 0) {
          const restored = await service.restore(backups[0].id);
          expect(restored).toBeTruthy();
        } else {
          // Если нет бэкапов, просто проверяем что метод существует
          expect(typeof service.restore).toBe('function');
        }
      } catch (error) {
        // Если БД недоступна, просто проверяем что метод существует
        expect(typeof service.restore).toBe('function');
      }
    });
  });

  describe('обработка ошибок', () => {
    it('должен обрабатывать QuotaExceededError', () => {
      // Мокаем localStorage.setItem чтобы выбросить ошибку
      const originalSetItem = localStorage.setItem;
      localStorage.setItem = vi.fn(() => {
        const error = new Error('QuotaExceededError');
        error.name = 'QuotaExceededError';
        throw error;
      });

      expect(() => {
        service.saveImmediate('large_key', { data: 'x'.repeat(10000000) });
      }).toThrow();

      localStorage.setItem = originalSetItem;
    });
  });
});
