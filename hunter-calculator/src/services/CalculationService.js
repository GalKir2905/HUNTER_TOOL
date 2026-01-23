/**
 * CalculationService - сервис расчета статов охотников.
 *
 * Возможности:
 * - Расчет итоговых статов по данным охотника и его экипировке
 * - Расчет УРН (урон в секунду) на основе атаки и скорости атаки
 * - Кэширование результатов по hunterId
 * - Дебаунсинг пересчета (300ms) при изменении данных
 * - Эмит события `stats:calculated` через EventBus
 */

import { hunterManager } from '../managers/HunterManager.js';
import { eventBus } from '../utils/eventBus.js';
import { clamp, isValidNumber, toNumber } from '../utils/helpers.js';

// Статы, которые рассчитываются по формуле: базовое * (1 + сумма_процентов / 100)
const PERCENTAGE_STATS = ['hp', 'attack', 'defense', 'satiety', 'mood', 'stamina'];

// Статы, которые рассчитываются по формуле: базовое + сумма_модификаторов
const ADDITIVE_STATS = ['crit', 'evasion'];

// Статы, которые рассчитываются по формуле: базовое * (1 - сумма_процентов / 100)
const ATTACK_SPEED_STAT = 'attackSpeed';

// Капы
const CAPS = {
  crit: { max: 100 },
  evasion: { max: 100 },
  attackSpeed: { min: 0.25 }
};

export class CalculationService {
  constructor() {
    /**
     * Кэш результатов: Map<hunterId, stats>
     */
    this.cache = new Map();

    /**
     * Таймеры дебаунса: Map<hunterId, timeoutId>
     */
    this.debounceTimers = new Map();

    /**
     * Задержка дебаунса пересчета (мс)
     */
    this.debounceDelay = 300;

    // Подписываемся на изменения экипировки
    eventBus.on('equipment:changed', ({ hunterId }) => {
      if (!hunterId) return;
      this.invalidateCache(hunterId);
      this.scheduleRecalculate(hunterId);
    });

    // Подписываемся на изменения базовых статов (включая уровни)
    eventBus.on('hunter:updated', ({ hunterId }) => {
      if (!hunterId) return;
      this.invalidateCache(hunterId);
      this.scheduleRecalculate(hunterId);
    });
  }

  /**
   * Применение модификаторов от уровней базовых статов
   * @param {Object} base - Базовые статы
   * @param {Object} baseLevels - Уровни статов ('white' | 'blue' | 'orange' | 'purple')
   * @returns {Object} Базовые статы с примененными модификаторами уровней
   */
  _applyBaseLevels(base, baseLevels) {
    if (!baseLevels || typeof baseLevels !== 'object') {
      return base;
    }

    // Модификаторы для каждого уровня (в процентах)
    const LEVEL_MODIFIERS = {
      white: 0,   // Базовое значение
      blue: 10,   // +10%
      orange: 20, // +20%
      purple: 30  // +30%
    };

    const result = { ...base };

    // Применяем модификаторы уровней к каждому стату
    for (const [statKey, level] of Object.entries(baseLevels)) {
      if (!(statKey in result)) continue;

      const modifier = LEVEL_MODIFIERS[level] || 0;
      const baseValue = toNumber(result[statKey], 0);

      // Применяем процентный модификатор
      result[statKey] = baseValue * (1 + modifier / 100);
    }

    return result;
  }

  /**
   * Расчет итоговых статов охотника
   * @param {string} hunterId - ID охотника
   * @param {Object} options
   * @param {boolean} [options.useCache=true] - использовать ли кэш
   * @param {boolean} [options.emit=false] - эмитить ли событие `stats:calculated`
   * @returns {Object} Объект с итоговыми статами
   */
  calculateStats(hunterId, options = {}) {
    const { useCache = true, emit = false } = options;

    if (useCache && this.cache.has(hunterId)) {
      return this.cache.get(hunterId);
    }

    const hunter = hunterManager.getHunter(hunterId);
    if (!hunter) {
      throw new Error(`Охотник с ID "${hunterId}" не найден`);
    }

    // Начинаем с базовых статов
    const base = { ...hunter.base };

    // Применяем модификаторы от уровней базовых статов
    const baseWithLevels = this._applyBaseLevels(base, hunter.baseLevels);

    // Собираем все модификаторы из экипировки
    const modifiers = this._collectModifiers(hunter);

    // Применяем положительные модификаторы (используем baseWithLevels вместо base)
    const afterPositive = this._applyPositiveModifiers(baseWithLevels, modifiers);

    // Применяем отрицательные модификаторы
    const afterNegative = this._applyNegativeModifiers(afterPositive, modifiers);

    // Применяем капы
    const final = this._applyCaps(afterNegative);

    // Рассчитываем УРН (урон в секунду) на основе итоговой атаки и скорости атаки
    final.urn = this._calculateUrn(final);

    // Сохраняем в кэш
    this.cache.set(hunterId, final);

    if (emit) {
      eventBus.emit('stats:calculated', { hunterId, stats: final });
    }

    return final;
  }

  /**
   * Инвалидация кэша для конкретного охотника или всех
   * @param {string} [hunterId] - если не указан, очищается весь кэш
   */
  invalidateCache(hunterId) {
    if (hunterId) {
      this.cache.delete(hunterId);
    } else {
      this.cache.clear();
    }
  }

  /**
   * Запланировать пересчет статов с дебаунсом
   * @param {string} hunterId
   */
  scheduleRecalculate(hunterId) {
    if (!hunterId) return;

    const existingTimer = this.debounceTimers.get(hunterId);
    if (existingTimer) {
      clearTimeout(existingTimer);
    }

    const timerId = setTimeout(() => {
      this.debounceTimers.delete(hunterId);
      try {
        this.calculateStats(hunterId, { useCache: false, emit: true });
      } catch (error) {
        // На этом уровне просто логируем в консоль, чтобы не падало приложение
        console.error('Ошибка при пересчете статов:', error);
      }
    }, this.debounceDelay);

    this.debounceTimers.set(hunterId, timerId);
  }

  /**
   * Сбор всех модификаторов из экипировки охотника
   * @param {Object} hunter - Данные охотника
   * @returns {Object} Объект с модификаторами по типам
   */
  _collectModifiers(hunter) {
    const modifiers = {
      percentage: {}, // Процентные модификаторы для PERCENTAGE_STATS
      additive: {},   // Аддитивные модификаторы для ADDITIVE_STATS
      attackSpeed: {  // Модификаторы для скорости атаки
        percentage: 0,
        base: null    // Базовая скорость из оружия (если есть)
      },
      negative: {}    // Отрицательные модификаторы
    };

    // Проходим по всем слотам экипировки
    for (const [slotId, item] of Object.entries(hunter.equipment || {})) {
      if (!item) continue;

      // Базовые значения предметов (для ОЗ, Атаки, Защиты)
      if (isValidNumber(item.base) && item.base > 0) {
        // Для оружия базовое значение добавляется к атаке
        if (slotId === 'weapon') {
          if (!modifiers.percentage.attack) modifiers.percentage.attack = 0;
          modifiers.percentage.attack += item.base;
        }
        // Для других предметов базовое значение может влиять на ОЗ или Защиту
        // Пока упрощенно: если это не оружие, то это защита
        if (slotId !== 'weapon') {
          if (!modifiers.percentage.defense) modifiers.percentage.defense = 0;
          modifiers.percentage.defense += item.base;
        }
      }

      // Скорость атаки из оружия
      if (slotId === 'weapon' && isValidNumber(item.attackSpeed) && item.attackSpeed > 0) {
        modifiers.attackSpeed.base = item.attackSpeed;
      }

      // Руна
      if (item.rune && item.rune.type && isValidNumber(item.rune.value)) {
        const runeType = item.rune.type.toLowerCase();
        const runeValue = item.rune.value;

        // Определяем тип модификатора по названию руны
        if (runeType.includes('%') || runeType.includes('процент')) {
          // Процентная руна
          const statName = this._extractStatName(runeType);
          if (PERCENTAGE_STATS.includes(statName)) {
            if (!modifiers.percentage[statName]) modifiers.percentage[statName] = 0;
            modifiers.percentage[statName] += runeValue;
          } else if (statName === ATTACK_SPEED_STAT) {
            modifiers.attackSpeed.percentage += runeValue;
          }
        } else {
          // Абсолютная руна
          const statName = this._extractStatName(runeType);
          if (ADDITIVE_STATS.includes(statName)) {
            if (!modifiers.additive[statName]) modifiers.additive[statName] = 0;
            modifiers.additive[statName] += runeValue;
          }
        }
      }

      // Статы предмета
      if (Array.isArray(item.stats)) {
        for (const stat of item.stats) {
          if (!stat || !stat.stat || !isValidNumber(stat.value)) continue;

          const statName = stat.stat.toLowerCase();
          const isNegative = stat.negative === true || statName.includes('отрица') || statName.includes('neg');

          // Определяем тип стата
          if (PERCENTAGE_STATS.some(s => statName.includes(s))) {
            const targetStat = PERCENTAGE_STATS.find(s => statName.includes(s));
            if (targetStat) {
              if (isNegative) {
                if (!modifiers.negative[targetStat]) modifiers.negative[targetStat] = 0;
                modifiers.negative[targetStat] += stat.value;
              } else {
                if (!modifiers.percentage[targetStat]) modifiers.percentage[targetStat] = 0;
                modifiers.percentage[targetStat] += stat.value;
              }
            }
          } else if (ADDITIVE_STATS.some(s => statName.includes(s))) {
            const targetStat = ADDITIVE_STATS.find(s => statName.includes(s));
            if (targetStat) {
              if (isNegative) {
                if (!modifiers.additive[targetStat]) modifiers.additive[targetStat] = 0;
                modifiers.additive[targetStat] -= stat.value;
              } else {
                if (!modifiers.additive[targetStat]) modifiers.additive[targetStat] = 0;
                modifiers.additive[targetStat] += stat.value;
              }
            }
          } else if (statName.includes('скорость') || statName.includes('attackspeed') || statName.includes('attack_speed')) {
            if (isNegative) {
              modifiers.attackSpeed.percentage -= stat.value;
            } else {
              modifiers.attackSpeed.percentage += stat.value;
            }
          }
        }
      }
    }

    return modifiers;
  }

  /**
   * Извлечение имени стата из строки
   * @param {string} str - Строка с названием стата
   * @returns {string} Имя стата
   */
  _extractStatName(str) {
    const lower = str.toLowerCase();
    
    // Маппинг русских названий на английские
    const mapping = {
      'оз': 'hp',
      'здоровье': 'hp',
      'атака': 'attack',
      'защита': 'defense',
      'сытость': 'satiety',
      'настроение': 'mood',
      'выносливость': 'stamina',
      'крит': 'crit',
      'критический': 'crit',
      'уклонение': 'evasion',
      'скорость атаки': 'attackSpeed',
      'скорость': 'attackSpeed'
    };

    for (const [key, value] of Object.entries(mapping)) {
      if (lower.includes(key)) {
        return value;
      }
    }

    // Если не найдено, пытаемся найти английское название
    for (const stat of [...PERCENTAGE_STATS, ...ADDITIVE_STATS, ATTACK_SPEED_STAT]) {
      if (lower.includes(stat)) {
        return stat;
      }
    }

    return lower;
  }

  /**
   * Расчет УРН (урона в секунду) по итоговым статам
   * @param {Object} stats - Итоговые статы (после капов)
   * @returns {number} Урон в секунду
   */
  _calculateUrn(stats) {
    const attack = toNumber(stats.attack, 0);
    const attackSpeed = toNumber(stats.attackSpeed, 0);

    if (attack <= 0 || attackSpeed <= 0) {
      return 0;
    }

    // Предполагаем, что attackSpeed - это время одной атаки в секундах,
    // поэтому УРН (DPS) = урон / время_атаки
    const dps = attack / attackSpeed;
    return dps > 0 ? dps : 0;
  }

  /**
   * Применение положительных модификаторов
   * @param {Object} base - Базовые статы
   * @param {Object} modifiers - Модификаторы
   * @returns {Object} Статы после применения положительных модификаторов
   */
  _applyPositiveModifiers(base, modifiers) {
    const result = { ...base };

    // Процентные статы: базовое * (1 + сумма_процентов / 100)
    for (const stat of PERCENTAGE_STATS) {
      const baseValue = toNumber(base[stat], 0);
      const percentMod = toNumber(modifiers.percentage[stat], 0);
      result[stat] = baseValue * (1 + percentMod / 100);
    }

    // Аддитивные статы: базовое + сумма_модификаторов
    for (const stat of ADDITIVE_STATS) {
      const baseValue = toNumber(base[stat], 0);
      const addMod = toNumber(modifiers.additive[stat], 0);
      result[stat] = baseValue + addMod;
    }

    // Скорость атаки: базовое * (1 - сумма_процентов / 100)
    const baseSpeed = modifiers.attackSpeed.base !== null 
      ? modifiers.attackSpeed.base 
      : toNumber(base.attackSpeed, 0);
    const speedPercentMod = toNumber(modifiers.attackSpeed.percentage, 0);
    result.attackSpeed = baseSpeed * (1 - speedPercentMod / 100);

    return result;
  }

  /**
   * Применение отрицательных модификаторов (после положительных)
   * @param {Object} stats - Статы после положительных модификаторов
   * @param {Object} modifiers - Модификаторы
   * @returns {Object} Статы после применения отрицательных модификаторов
   */
  _applyNegativeModifiers(stats, modifiers) {
    const result = { ...stats };

    // Отрицательные процентные модификаторы
    for (const [stat, value] of Object.entries(modifiers.negative || {})) {
      if (PERCENTAGE_STATS.includes(stat)) {
        const current = toNumber(result[stat], 0);
        const negativePercent = toNumber(value, 0);
        result[stat] = current * (1 - negativePercent / 100);
      }
    }

    // Отрицательные аддитивные модификаторы уже учтены в modifiers.additive (могут быть отрицательными)

    return result;
  }

  /**
   * Применение капов к статам
   * @param {Object} stats - Статы
   * @returns {Object} Статы с примененными капами
   */
  _applyCaps(stats) {
    const result = { ...stats };

    // Крит: максимум 100%
    if (CAPS.crit && isValidNumber(result.crit)) {
      result.crit = clamp(result.crit, 0, CAPS.crit.max);
    }

    // Уклонение: максимум 100%
    if (CAPS.evasion && isValidNumber(result.evasion)) {
      result.evasion = clamp(result.evasion, 0, CAPS.evasion.max);
    }

    // Скорость атаки: минимум 0.25 секунды
    if (CAPS.attackSpeed && isValidNumber(result.attackSpeed)) {
      result.attackSpeed = Math.max(result.attackSpeed, CAPS.attackSpeed.min);
    }

    return result;
  }

  /**
   * Расчет ДПС с симуляцией боя
   * @param {string} hunterId
   * @param {Object} options
   * @param {number} [options.testCount=10]
   * @param {number} [options.testDuration=180] - длительность боя в секундах
   * @returns {{ average: number, min: number, max: number }}
   */
  calculateDPS(hunterId, options = {}) {
    const testCount = Number.isFinite(options.testCount) && options.testCount > 0
      ? Math.floor(options.testCount)
      : 10;
    const testDuration = Number.isFinite(options.testDuration) && options.testDuration > 0
      ? options.testDuration
      : 180;

    // Используем уже рассчитанные статы (без эмита события)
    const stats = this.calculateStats(hunterId, { useCache: false, emit: false });

    const attack = toNumber(stats.attack, 0);
    const critChance = clamp(toNumber(stats.crit, 0), 0, 100) / 100;
    const attackSpeed = toNumber(stats.attackSpeed, 0);

    if (attack <= 0 || attackSpeed <= 0 || testCount <= 0 || testDuration <= 0) {
      return { average: 0, min: 0, max: 0 };
    }

    const critMultiplier = 2.0; // Допущение: критический удар наносит 200% урона
    const attacksPerSecond = 1 / attackSpeed;
    const attacksPerTest = Math.max(1, Math.floor(testDuration * attacksPerSecond));

    let sumDps = 0;
    let minDps = Number.POSITIVE_INFINITY;
    let maxDps = 0;

    for (let i = 0; i < testCount; i++) {
      let totalDamage = 0;

      for (let j = 0; j < attacksPerTest; j++) {
        const isCrit = Math.random() < critChance;
        const hitDamage = isCrit ? attack * critMultiplier : attack;
        totalDamage += hitDamage;
      }

      const dps = totalDamage / testDuration;
      sumDps += dps;
      if (dps < minDps) minDps = dps;
      if (dps > maxDps) maxDps = dps;
    }

    const average = testCount > 0 ? sumDps / testCount : 0;

    return {
      average,
      min: Number.isFinite(minDps) ? minDps : 0,
      max: Number.isFinite(maxDps) ? maxDps : 0
    };
  }
}

// Создаем и экспортируем единственный экземпляр CalculationService (Singleton)
export const calculationService = new CalculationService();
