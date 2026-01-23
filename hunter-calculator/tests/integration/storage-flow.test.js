/**
 * Интеграционные тесты: сохранение и загрузка данных
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { hunterManager } from '../../src/managers/HunterManager.js';
import { storageService } from '../../src/services/StorageService.js';

describe('Интеграция: Хранение данных', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('должен сохранять и загружать данные охотников', async () => {
    const hunterId = 'hunter1';
    
    hunterManager.updateHunter(hunterId, {
      name: 'Test Hunter',
      base: { attack: 150 }
    });

    // Ждем батчинг
    await new Promise(resolve => setTimeout(resolve, 6000));

    // Создаем новый менеджер для проверки загрузки
    const newManager = new HunterManager();
    const loadedHunter = newManager.getHunter(hunterId);

    expect(loadedHunter.name).toBe('Test Hunter');
    expect(loadedHunter.base.attack).toBe(150);
  });

  it('должен создавать резервные копии', async () => {
    hunterManager.updateHunter('hunter1', { name: 'Backup Test' });
    
    await storageService.backup();
    const backups = await storageService.getBackups();

    expect(backups.length).toBeGreaterThan(0);
  });
});
