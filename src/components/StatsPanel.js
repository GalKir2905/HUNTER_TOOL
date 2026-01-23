/**
 * StatsPanel - панель для отображения итоговых статов охотника
 *
 * Отображает статы:
 * - ОЗ, Сытость, Настроение, Выносливость
 * - Атака, Защита, Крит, Скорость атаки, Уклонение
 * - УРН (урон в секунду, на основе атаки и скорости атаки)
 *
 * Интеграция:
 * - Подписка на eventBus 'stats:calculated'
 * - Индикация капов (зеленый/красный/оранжевый)
 */

import { eventBus } from '../utils/eventBus.js';
import { formatNumber, formatPercent } from '../utils/helpers.js';

const STATS_CONFIG = [
  { key: 'hp', label: 'ОЗ', format: 'number', decimals: 0, cap: null },
  { key: 'satiety', label: 'Сытость', format: 'number', decimals: 0, cap: null },
  { key: 'mood', label: 'Настроение', format: 'number', decimals: 0, cap: null },
  { key: 'stamina', label: 'Выносливость', format: 'number', decimals: 0, cap: null },
  { key: 'attack', label: 'Атака', format: 'number', decimals: 0, cap: null },
  { key: 'defense', label: 'Защита', format: 'number', decimals: 0, cap: null },
  { key: 'crit', label: 'Крит', format: 'percent', decimals: 1, cap: { max: 100 } },
  { key: 'attackSpeed', label: 'Скорость атаки', format: 'time', decimals: 2, cap: { min: 0.25 } },
  { key: 'evasion', label: 'Уклонение', format: 'percent', decimals: 1, cap: { max: 100 } },
  // УРН - урон в секунду (DPS)
  { key: 'urn', label: 'УРН', format: 'number', decimals: 1, cap: null }
];

export class StatsPanel {
  /**
   * @param {HTMLElement} rootEl - контейнер для панели
   */
  constructor(rootEl) {
    this.rootEl = rootEl;
    this.currentStats = null;

    this.handleStatsCalculated = this.handleStatsCalculated.bind(this);

    // Подписка на событие расчета статов
    eventBus.on('stats:calculated', this.handleStatsCalculated);
  }

  /**
   * Обработчик события расчета статов
   * @param {Object} data - { hunterId, stats }
   */
  handleStatsCalculated(data) {
    if (data && data.stats) {
      this.currentStats = data.stats;
      this.render();
    }
  }

  /**
   * Форматирование значения стата
   */
  formatStatValue(key, value) {
    const config = STATS_CONFIG.find((s) => s.key === key);
    if (!config) return String(value);

    const decimals = typeof config.decimals === 'number' ? config.decimals : 0;

    switch (config.format) {
      case 'percent':
        return formatPercent(value, decimals || 1);
      case 'time':
        return `${formatNumber(value, decimals || 2)}с`;
      case 'number':
      default:
        return formatNumber(value, decimals);
    }
  }

  /**
   * Определение статуса капа для стата
   * @returns {string} 'at-cap' | 'over-cap' | 'below-cap' | null
   */
  getCapStatus(key, value) {
    const config = STATS_CONFIG.find(s => s.key === key);
    if (!config || !config.cap) return null;

    if (config.cap.max !== undefined) {
      if (value >= config.cap.max) {
        return value > config.cap.max ? 'over-cap' : 'at-cap';
      }
      return 'below-cap';
    }

    if (config.cap.min !== undefined) {
      if (value <= config.cap.min) {
        return value < config.cap.min ? 'over-cap' : 'at-cap';
      }
      return 'below-cap';
    }

    return null;
  }

  /**
   * Рендеринг панели
   */
  render() {
    if (!this.rootEl) return;

    const statsHtml = STATS_CONFIG.map(stat => {
      const value = this.currentStats?.[stat.key] ?? 0;
      const formatted = this.formatStatValue(stat.key, value);
      const capStatus = this.getCapStatus(stat.key, value);

      let borderClass = 'stats-card--default';
      let capIndicator = '';

      if (capStatus === 'at-cap') {
        borderClass = 'stats-card--at-cap';
        capIndicator = '<span class="stats-card__cap-indicator">✓</span>';
      } else if (capStatus === 'over-cap') {
        borderClass = 'stats-card--over-cap';
        capIndicator = '<span class="stats-card__cap-indicator">⚠</span>';
      } else if (capStatus === 'below-cap') {
        borderClass = 'stats-card--below-cap';
      }

      return `
        <div class="stats-card ${borderClass}">
          <div class="stats-card__label">${stat.label}</div>
          <div class="stats-card__value">
            ${formatted}
            ${capIndicator}
          </div>
        </div>
      `;
    }).join('');

    this.rootEl.innerHTML = `
      <div class="stats-panel">
        <h4 class="stats-panel__title">Итоговые статы</h4>
        <div class="stats-panel__grid">
          ${statsHtml}
        </div>
      </div>
    `;
  }
}
