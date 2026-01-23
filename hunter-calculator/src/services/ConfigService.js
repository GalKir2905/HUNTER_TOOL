/**
 * ConfigService - управление конфигурацией приложения
 * - load/save в localStorage
 * - значения по умолчанию из default-config.js
 */

import { defaultConfig } from '../config/default-config.js';
import { deepClone, deepEqual } from '../utils/helpers.js';

const CONFIG_STORAGE_KEY = 'hunter_calculator_config';

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function getByPath(obj, path) {
  if (!path) return obj;
  const parts = String(path).split('.');
  let cur = obj;
  for (const part of parts) {
    if (!isPlainObject(cur) && !Array.isArray(cur)) return undefined;
    cur = cur?.[part];
    if (cur === undefined) return undefined;
  }
  return cur;
}

function setByPath(obj, path, value) {
  const parts = String(path).split('.');
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i];
    if (!isPlainObject(cur[key])) cur[key] = {};
    cur = cur[key];
  }
  cur[parts[parts.length - 1]] = value;
}

function mergeDefaults(defaults, incoming) {
  const result = deepClone(defaults);
  if (!isPlainObject(incoming)) return result;

  for (const [key, val] of Object.entries(incoming)) {
    // Разрешаем только ключи, которые есть в defaultConfig (чтобы не тащить мусор)
    if (!(key in defaults)) continue;
    result[key] = val;
  }

  return result;
}

export class ConfigService {
  constructor(storageKey = CONFIG_STORAGE_KEY) {
    this.storageKey = storageKey;
    this.defaults = deepClone(defaultConfig);
    this.config = deepClone(defaultConfig);
  }

  /**
   * Загружает конфигурацию из localStorage и мерджит с дефолтами.
   * @returns {object} текущая конфигурация
   */
  load() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) {
        this.config = deepClone(this.defaults);
        return this.config;
      }

      const parsed = JSON.parse(raw);
      this.config = mergeDefaults(this.defaults, parsed);
      return this.config;
    } catch (error) {
      console.warn('ConfigService.load: не удалось загрузить конфиг, сброс на дефолты', error);
      this.config = deepClone(this.defaults);
      return this.config;
    }
  }

  /**
   * Сохраняет текущую конфигурацию в localStorage
   */
  save() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.config));
    } catch (error) {
      console.error('ConfigService.save: не удалось сохранить конфиг', error);
    }
  }

  /**
   * Получить значение по ключу (поддерживает dot-path).
   */
  get(key, defaultValue = undefined) {
    const value = getByPath(this.config, key);
    return value === undefined ? defaultValue : value;
  }

  /**
   * Установить значение по ключу (поддерживает dot-path).
   */
  set(key, value) {
    const before = deepClone(this.config);
    setByPath(this.config, key, value);
    if (!deepEqual(before, this.config)) {
      this.save();
    }
  }

  /**
   * Сбросить конфигурацию к значениям по умолчанию.
   */
  reset() {
    this.config = deepClone(this.defaults);
    this.save();
    return this.config;
  }

  /**
   * Экспорт текущей конфигурации (чистый объект).
   */
  export() {
    return deepClone(this.config);
  }

  /**
   * Импорт конфигурации (мердж с дефолтами + сохранение).
   */
  import(config) {
    if (!isPlainObject(config)) {
      throw new Error('ConfigService.import: config должен быть объектом');
    }
    this.config = mergeDefaults(this.defaults, config);
    this.save();
    return this.config;
  }
}

export const configService = new ConfigService();

