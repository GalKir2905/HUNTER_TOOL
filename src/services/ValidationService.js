/**
 * ValidationService - сервис валидации данных.
 *
 * Методы:
 *  - validateStat(stat, value, options?)
 *  - validateEquipment(equipment)
 *  - getErrors()
 *
 * Основные правила:
 *  - все числовые статы: число, не NaN, конечно
 *  - crit / evasion: максимум 100%
 *  - attackSpeed: минимум 0.25 секунды
 *  - отрицательные значения допустимы только для "отрицательных" статов (если явно помечены)
 */

import { isValidNumber, toNumber } from '../utils/helpers.js';

const NEGATIVE_STAT_PREFIX = 'neg_';

export class ValidationService {
  constructor() {
    /** @type {Array<{code:string,message:string,context?:any}>} */
    this.errors = [];
  }

  _addError(code, message, context = null) {
    this.errors.push({ code, message, context });
  }

  /**
   * Очистка накопленных ошибок.
   */
  clearErrors() {
    this.errors = [];
  }

  /**
   * Валидация одного стата.
   *
   * @param {string} stat - имя стата (например, 'hp', 'crit', 'attackSpeed', 'evasion', 'neg_attack')
   * @param {*} rawValue  - исходное значение
   * @param {object} [options]
   * @param {boolean} [options.allowNegative] - разрешить отрицательные значения
   * @returns {{ valid: boolean, value: number|null, errors: Array }}
   */
  validateStat(stat, rawValue, options = {}) {
    const localErrors = [];
    const context = { stat, rawValue };

    const allowNegative =
      options.allowNegative ||
      (typeof stat === 'string' && stat.startsWith(NEGATIVE_STAT_PREFIX));

    const value = toNumber(rawValue, NaN);

    if (!isValidNumber(value)) {
      const msg = `Стат "${stat}" должен быть числом (получено: ${String(rawValue)})`;
      this._addError('STAT_NOT_NUMBER', msg, context);
      localErrors.push(msg);
      return { valid: false, value: null, errors: localErrors };
    }

    // Базовая проверка отрицательных значений
    if (!allowNegative && value < 0) {
      const msg = `Стат "${stat}" не может быть отрицательным`;
      this._addError('STAT_NEGATIVE_NOT_ALLOWED', msg, { ...context, value });
      localErrors.push(msg);
    }

    // Крит и уклонение: максимум 100%
    if (stat === 'crit' || stat === 'evasion' || stat === 'critChance' || stat === 'evasionChance') {
      if (value > 100) {
        const msg = `Стат "${stat}" не может превышать 100 (получено: ${value})`;
        this._addError('STAT_OVER_CAP', msg, { ...context, value, cap: 100 });
        localErrors.push(msg);
      }
    }

    // Скорость атаки: минимум 0.25
    if (stat === 'attackSpeed') {
      if (value < 0.25) {
        const msg = `Скорость атаки не может быть меньше 0.25 (получено: ${value})`;
        this._addError('ATTACK_SPEED_BELOW_CAP', msg, { ...context, value, min: 0.25 });
        localErrors.push(msg);
      }
    }

    return { valid: localErrors.length === 0, value, errors: localErrors };
  }

  /**
   * Валидация структуры экипировки охотника.
   *
   * Ожидаемый формат:
   * {
   *   [slotId]: {
   *     quality: string,
   *     base: number,
   *     attackSpeed: number,
   *     rune: { type: string, value: number },
   *     stats: [ { stat: string, value: number } ]
   *   }
   * }
   *
   * Валидация мягкая: фиксируем ошибки, но не бросаем исключения.
   *
   * @param {*} equipment
   * @returns {{ valid: boolean, errors: Array }}
   */
  validateEquipment(equipment) {
    const localErrors = [];

    if (!equipment || typeof equipment !== 'object') {
      const msg = 'Экипировка должна быть объектом слотов';
      this._addError('EQUIPMENT_NOT_OBJECT', msg, { equipment });
      localErrors.push(msg);
      return { valid: false, errors: localErrors };
    }

    for (const [slotId, item] of Object.entries(equipment)) {
      const slotCtx = { slotId };

      if (!item || typeof item !== 'object') {
        const msg = `Слот "${slotId}" должен быть объектом`;
        this._addError('EQUIPMENT_SLOT_NOT_OBJECT', msg, slotCtx);
        localErrors.push(msg);
        continue;
      }

      // Качество (опционально, но если есть — строка)
      if (item.quality !== undefined && typeof item.quality !== 'string') {
        const msg = `Поле "quality" слота "${slotId}" должно быть строкой`;
        this._addError('EQUIPMENT_QUALITY_INVALID', msg, { ...slotCtx, quality: item.quality });
        localErrors.push(msg);
      }

      // base
      if (item.base !== undefined) {
        const res = this.validateStat('base', item.base, { allowNegative: false });
        if (!res.valid) localErrors.push(...res.errors);
      }

      // attackSpeed
      if (item.attackSpeed !== undefined) {
        const res = this.validateStat('attackSpeed', item.attackSpeed, { allowNegative: false });
        if (!res.valid) localErrors.push(...res.errors);
      }

      // rune
      if (item.rune) {
        if (typeof item.rune.type !== 'string') {
          const msg = `Поле "rune.type" слота "${slotId}" должно быть строкой`;
          this._addError('RUNE_TYPE_INVALID', msg, { ...slotCtx, rune: item.rune });
          localErrors.push(msg);
        }
        if (item.rune.value !== undefined) {
          const res = this.validateStat('rune', item.rune.value, { allowNegative: false });
          if (!res.valid) localErrors.push(...res.errors);
        }
      }

      // stats: массив { stat, value }
      if (Array.isArray(item.stats)) {
        item.stats.forEach((s, index) => {
          if (!s || typeof s !== 'object') {
            const msg = `Элемент stats[${index}] в слоте "${slotId}" должен быть объектом`;
            this._addError('EQUIPMENT_STAT_NOT_OBJECT', msg, { ...slotCtx, index });
            localErrors.push(msg);
            return;
          }

          if (typeof s.stat !== 'string' || !s.stat) {
            const msg = `Поле "stat" в stats[${index}] слота "${slotId}" должно быть непустой строкой`;
            this._addError('EQUIPMENT_STAT_NAME_INVALID', msg, { ...slotCtx, index, stat: s.stat });
            localErrors.push(msg);
          }

          const res = this.validateStat(s.stat, s.value, {
            allowNegative: s.negative === true
          });
          if (!res.valid) localErrors.push(...res.errors);
        });
      }
    }

    return { valid: localErrors.length === 0, errors: localErrors };
  }

  /**
   * Валидация импортируемых данных охотников (верхнеуровнево).
   * Здесь только базовая проверка, детальную можно делать отдельно.
   *
   * @param {*} data
   * @returns {{ valid: boolean, errors: Array }}
   */
  validateImportedData(data) {
    const localErrors = [];

    if (!data || typeof data !== 'object') {
      const msg = 'Импортируемые данные должны быть объектом';
      this._addError('IMPORT_NOT_OBJECT', msg, { data });
      localErrors.push(msg);
      return { valid: false, errors: localErrors };
    }

    // Простейшая проверка наличия хотя бы одного охотника
    const hunterKeys = Object.keys(data).filter((k) => k.startsWith('hunter'));
    if (hunterKeys.length === 0) {
      const msg = 'Импортируемые данные не содержат ни одного охотника (ключи hunter1, hunter2, ...)';
      this._addError('IMPORT_NO_HUNTERS', msg, { keys: Object.keys(data) });
      localErrors.push(msg);
    }

    return { valid: localErrors.length === 0, errors: localErrors };
  }

  /**
   * Получить все накопленные ошибки.
   */
  getErrors() {
    return [...this.errors];
  }
}

export const validationService = new ValidationService();

