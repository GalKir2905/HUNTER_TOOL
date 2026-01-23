/**
 * HunterManager - управление данными охотников.
 *
 * Обязанности:
 * - хранить состояние 22 охотников
 * - давать доступ к данным одного охотника
 * - обновлять данные охотников
 * - переключать текущего охотника
 * - экспорт / импорт всех охотников
 * - интеграция с EventBus и StorageService
 */

import { defaultConfig } from '../config/default-config.js';
import { storageService } from '../services/StorageService.js';
import { eventBus } from '../utils/eventBus.js';
import { deepClone } from '../utils/helpers.js';

const STORAGE_KEY = 'hunters_data';
const MAX_HUNTERS = defaultConfig.maxHunters ?? 22;

const EQUIPMENT_SLOTS = [
  'necklace',
  'weapon',
  'ring',
  'belt',
  'boots',
  'gloves',
  'armor',
  'helmet'
];

function createEmptyEquipment() {
  const equipment = {};
  for (const slot of EQUIPMENT_SLOTS) {
    equipment[slot] = {
      quality: '',
      base: 0,
      attackSpeed: 0,
      rune: {
        type: '',
        value: 0
      },
      stats: []
    };
  }
  return equipment;
}

function createDefaultBase() {
  return {
    hp: 0,
    attack: 0,
    defense: 0,
    satiety: 0,
    mood: 0,
    stamina: 0,
    crit: 0,
    attackSpeed: 0,
    evasion: 0
  };
}

function createDefaultBaseLevels() {
  return {
    hp: 'white',
    attack: 'white',
    defense: 'white',
    satiety: 'white',
    mood: 'white',
    stamina: 'white',
    crit: 'white',
    attackSpeed: 'white',
    evasion: 'white'
  };
}

function createDefaultCalcBase() {
  return {
    finalStats: {
      hp: 0,
      attack: 0
      // остальные статы будут добавлены по мере необходимости
    },
    savedModifiers: {},
    equipment: {}
  };
}

function createDefaultHunter(id) {
  const index = Number.parseInt(String(id).replace(/\D/g, ''), 10) || 1;
  return {
    name: `Охотник ${index}`,
    role: '', // "tank" | "dps" | "healer" | ""
    hunterClass: '', // "mage" | "archer" | "paladin" | "berserker" | "dark-knight" | ""
    includeInAnalysis: true,

    base: createDefaultBase(),
    baseLevels: createDefaultBaseLevels(),
    equipment: createEmptyEquipment(),

    // Дополнительные слоты экипировки
    extraSlots: {
      weaponCostume: '', // '' | 'weapon'
      clothingCostume: '', // '' | 'clothing'
      wings: '', // '' | 'wings'
      medal: '', // '' | 'best' | 'high'
      pet: '' // '' | 'pet'
    },

    buffs: {},
    personalPetsStats: [],
    hunterBuffs: [],
    standardBuffs: {},

    calcBase: createDefaultCalcBase()
  };
}

function normalizeHuntersData(raw) {
  const hunters = {};

  // Берём существующие, если структура похожа
  if (raw && typeof raw === 'object') {
    for (let i = 1; i <= MAX_HUNTERS; i++) {
      const key = `hunter${i}`;
      if (raw[key] && typeof raw[key] === 'object') {
        hunters[key] = {
          ...createDefaultHunter(key),
          ...deepClone(raw[key])
        };
      }
    }
  }

  // Гарантируем наличие всех охотников
  for (let i = 1; i <= MAX_HUNTERS; i++) {
    const key = `hunter${i}`;
    if (!hunters[key]) {
      hunters[key] = createDefaultHunter(key);
    }
  }

  return hunters;
}

export class HunterManager {
  constructor(options = {}) {
    this.storageKey = options.storageKey || STORAGE_KEY;
    this.storageService = options.storageService || storageService;
    this.eventBus = options.eventBus || eventBus;

    this.hunters = {};
    this.currentHunterId = 'hunter1';

    this._loadFromStorage();
  }

  _loadFromStorage() {
    const saved = this.storageService.load(this.storageKey);
    this.hunters = normalizeHuntersData(saved);

    // Восстанавливаем текущего охотника, если сохранён
    if (saved && typeof saved.currentHunterId === 'string') {
      const candidate = saved.currentHunterId;
      if (this.hunters[candidate]) {
        this.currentHunterId = candidate;
      }
    }
  }

  _saveToStorage() {
    const payload = {
      currentHunterId: this.currentHunterId,
      ...this.hunters
    };
    this.storageService.save(this.storageKey, payload);
  }

  /**
   * Вернуть данные охотника по ID.
   * @param {string} id - например, "hunter1"
   */
  getHunter(id) {
    const key = id || this.currentHunterId;
    return this.hunters[key] ? deepClone(this.hunters[key]) : null;
  }

  /**
   * ID текущего охотника.
   */
  getCurrentHunterId() {
    return this.currentHunterId;
  }

  /**
   * Данные текущего охотника.
   */
  getCurrentHunter() {
    return this.getHunter(this.currentHunterId);
  }

  /**
   * Обновить данные охотника (шаллоу-мердж).
   * @param {string} id
   * @param {object} patch
   */
  updateHunter(id, patch) {
    const key = id || this.currentHunterId;
    if (!this.hunters[key]) {
      this.hunters[key] = createDefaultHunter(key);
    }

    const before = this.hunters[key];
    this.hunters[key] = {
      ...before,
      ...deepClone(patch)
    };

    this._saveToStorage();
    this.eventBus.emit('hunter:updated', { hunterId: key, data: this.getHunter(key) });
  }

  /**
   * Переключиться на другого охотника.
   * @param {string} id
   */
  switchHunter(id) {
    const key = id || this.currentHunterId;
    if (!this.hunters[key]) {
      this.hunters[key] = createDefaultHunter(key);
    }

    this.currentHunterId = key;
    this._saveToStorage();
    this.eventBus.emit('hunter:switched', key);
  }

  /**
   * Экспортировать всех охотников.
   */
  exportAll() {
    return deepClone(this.hunters);
  }

  /**
   * Простейшая валидация структуры импортируемых данных.
   */
  _validateImportedData(data) {
    if (!data || typeof data !== 'object') {
      return { valid: false, reason: 'Данные должны быть объектом' };
    }

    for (let i = 1; i <= MAX_HUNTERS; i++) {
      const key = `hunter${i}`;
      if (!data[key] || typeof data[key] !== 'object') {
        return { valid: false, reason: `Отсутствуют данные для ${key}` };
      }
    }

    return { valid: true };
  }

  /**
   * Импорт всех охотников.
   * @param {object} data
   */
  importAll(data) {
    const { valid, reason } = this._validateImportedData(data);
    if (!valid) {
      throw new Error(`Некорректные данные для импорта: ${reason}`);
    }

    this.hunters = normalizeHuntersData(data);
    this.currentHunterId = 'hunter1';
    this._saveToStorage();

    this.eventBus.emit('hunters:imported', this.exportAll());
  }

  /**
   * Очистить данные конкретного охотника (сброс к значениям по умолчанию).
   * @param {string} id
   */
  clearHunter(id) {
    const key = id || this.currentHunterId;
    this.hunters[key] = createDefaultHunter(key);
    this._saveToStorage();
    this.eventBus.emit('hunter:cleared', key);
  }
}

export const hunterManager = new HunterManager();

