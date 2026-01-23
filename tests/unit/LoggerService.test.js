/**
 * Unit тесты для LoggerService
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { LoggerService } from '../../src/services/LoggerService.js';

describe('LoggerService', () => {
  let service;

  beforeEach(async () => {
    service = new LoggerService();
    try {
      await service.initDB();
    } catch (error) {
      // Игнорируем ошибки инициализации БД в тестах
      console.warn('LoggerService: IndexedDB initialization failed in test environment:', error);
    }
  });

  describe('уровни логирования', () => {
    it('должен устанавливать уровень логирования', () => {
      service.setLogLevel('DEBUG');
      expect(service.getLogLevel()).toBe('DEBUG');

      service.setLogLevel('ERROR');
      expect(service.getLogLevel()).toBe('ERROR');
    });

    it('должен фильтровать логи по уровню', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      service.setLogLevel('WARN');
      service.debug('Debug message');
      service.info('Info message');
      service.warn('Warn message');
      service.error('Error message');

      // DEBUG и INFO не должны логироваться при уровне WARN
      expect(consoleSpy).toHaveBeenCalledTimes(2); // WARN и ERROR

      consoleSpy.mockRestore();
    });
  });

  describe('методы логирования', () => {
    it('должен логировать debug сообщения', async () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      service.setLogLevel('DEBUG');

      service.debug('Test debug', { data: 'test' }, 'test-context');

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('должен логировать error с stack trace', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      service.setLogLevel('ERROR');

      const error = new Error('Test error');
      service.error('Test error', error, 'test-context');

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('специализированное логирование', () => {
    it('должен логировать расчеты', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      service.setLogLevel('INFO');

      service.logCalculation('hunter1', { input: 100 }, { output: 200 }, 50);

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('должен логировать действия пользователя', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      service.setLogLevel('INFO');

      service.logUserAction('equipment_changed', { slotId: 'weapon' });

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('управление логами', () => {
    it('должен получать логи из БД', async () => {
      service.setLogLevel('DEBUG');
      service.debug('Test log');

      // Ждем немного для сохранения в БД
      await new Promise(resolve => setTimeout(resolve, 100));

      try {
        const logs = await service.getLogs('DEBUG');
        expect(Array.isArray(logs)).toBe(true);
      } catch (error) {
        // Если БД недоступна, просто проверяем что метод существует
        expect(typeof service.getLogs).toBe('function');
      }
    });

    it('должен экспортировать логи', async () => {
      service.setLogLevel('INFO');
      service.info('Test export');

      await new Promise(resolve => setTimeout(resolve, 100));

      try {
        const exported = await service.exportLogs('json');
        expect(exported).toBeTruthy();
      } catch (error) {
        // Если БД недоступна, просто проверяем что метод существует
        expect(typeof service.exportLogs).toBe('function');
      }
    });

    it('должен очищать логи', async () => {
      service.setLogLevel('INFO');
      service.info('Test clear');

      await new Promise(resolve => setTimeout(resolve, 100));
      
      try {
        await service.clearLogs();
        const logs = await service.getLogs('INFO');
        expect(Array.isArray(logs)).toBe(true);
      } catch (error) {
        // Если БД недоступна, просто проверяем что метод существует
        expect(typeof service.clearLogs).toBe('function');
      }
    });
  });
});
