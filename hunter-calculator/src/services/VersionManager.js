/**
 * VersionManager - управление версиями данных и миграциями
 */

import { defaultConfig } from '../config/default-config.js';
import { deepClone } from '../utils/helpers.js';

// Vite define() подставит константу на этапе сборки
const APP_VERSION = (typeof __APP_VERSION__ !== 'undefined') ? __APP_VERSION__ : '0.0.0';

function parseSemver(version) {
  const [main] = String(version ?? '').split('-');
  const parts = main.split('.').map((p) => Number.parseInt(p, 10));
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  return { major: parts[0], minor: parts[1], patch: parts[2] };
}

function compareSemver(a, b) {
  const va = parseSemver(a);
  const vb = parseSemver(b);
  if (!va || !vb) return 0;
  if (va.major !== vb.major) return va.major - vb.major;
  if (va.minor !== vb.minor) return va.minor - vb.minor;
  return va.patch - vb.patch;
}

export class VersionManager {
  constructor() {
    this.currentDataVersion = defaultConfig.dataVersion ?? '1.0.0';

    /**
     * Миграции данных.
     * Ключ — версия, В КОТОРУЮ мигрируем (toVersion), значение — функция (data) => newData
     */
    this.migrations = {
      '1.0.0': (data) => {
        // Базовая версия: гарантируем наличие dataVersion
        const next = deepClone(data ?? {});
        next.dataVersion = '1.0.0';
        return next;
      }
    };
  }

  /**
   * Версия приложения (из package.json через Vite define).
   */
  getCurrentVersion() {
    return APP_VERSION;
  }

  /**
   * Текущая версия схемы данных.
   */
  getCurrentDataVersion() {
    return this.currentDataVersion;
  }

  /**
   * Извлечь версию данных из сохранённого объекта.
   */
  getDataVersion(data) {
    if (!data || typeof data !== 'object') return '0.0.0';
    return data.dataVersion ?? '0.0.0';
  }

  /**
   * Нужно ли мигрировать данные до текущей версии схемы.
   */
  needsMigration(data) {
    const fromVersion = this.getDataVersion(data);
    return compareSemver(fromVersion, this.getCurrentDataVersion()) < 0;
  }

  /**
   * Миграция данных (idempotent подход).
   * @param {object} data
   * @param {string} fromVersion (опционально)
   * @param {string} toVersion (опционально)
   */
  migrate(data, fromVersion = null, toVersion = null) {
    const source = deepClone(data ?? {});
    const from = fromVersion ?? this.getDataVersion(source);
    const to = toVersion ?? this.getCurrentDataVersion();

    // Если версии некорректны — просто проставим текущую версию и вернем.
    if (!parseSemver(to)) {
      source.dataVersion = this.getCurrentDataVersion();
      return source;
    }

    // Собираем список шагов миграций по возрастанию.
    const steps = Object.keys(this.migrations)
      .filter((v) => compareSemver(v, from) > 0 && compareSemver(v, to) <= 0)
      .sort(compareSemver);

    let cur = source;
    for (const stepVersion of steps) {
      const migrateFn = this.migrations[stepVersion];
      try {
        cur = migrateFn(cur);
        cur.dataVersion = stepVersion;
      } catch (error) {
        console.error(`VersionManager.migrate: ошибка миграции -> ${stepVersion}`, error);
        break;
      }
    }

    // Финально фиксируем toVersion (даже если миграций не было)
    cur.dataVersion = to;
    return cur;
  }
}

export const versionManager = new VersionManager();

