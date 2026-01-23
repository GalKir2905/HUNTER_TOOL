/**
 * Интеграционные тесты: управление охотниками
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { hunterManager } from '../../src/managers/HunterManager.js';
import { eventBus } from '../../src/utils/eventBus.js';

describe('Интеграция: Управление охотниками', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('должен переключать охотников и сохранять состояние', () => {
    hunterManager.switchHunter('hunter5');
    expect(hunterManager.getCurrentHunterId()).toBe('hunter5');

    hunterManager.switchHunter('hunter10');
    expect(hunterManager.getCurrentHunterId()).toBe('hunter10');
  });

  it('должен обновлять данные и эмитить события', () => {
    const events = [];
    eventBus.on('hunter:updated', (data) => {
      events.push(data);
    });

    hunterManager.updateHunter('hunter1', { name: 'Updated' });

    expect(events.length).toBeGreaterThan(0);
    expect(events[0].hunterId).toBe('hunter1');
  });

  it('должен экспортировать и импортировать всех охотников', () => {
    // Модифицируем несколько охотников
    hunterManager.updateHunter('hunter1', { name: 'Exported 1' });
    hunterManager.updateHunter('hunter2', { name: 'Exported 2' });

    const exported = hunterManager.exportAll();
    expect(exported.hunter1.name).toBe('Exported 1');
    expect(exported.hunter2.name).toBe('Exported 2');

    // Импортируем обратно
    hunterManager.importAll(exported);

    const hunter1 = hunterManager.getHunter('hunter1');
    expect(hunter1.name).toBe('Exported 1');
  });
});
