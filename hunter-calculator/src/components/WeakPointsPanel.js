/**
 * WeakPointsPanel - панель анализа слабых мест.
 *
 * Показывает статы, которые ниже капов:
 * - Крит < 100%
 * - Уклонение < 100%
 * - Скорость атаки > 0.25с
 *
 * Оранжевая подсветка для статов ниже капа.
 */

import { eventBus } from '../utils/eventBus.js';
import { formatNumber, formatPercent } from '../utils/helpers.js';

const STATS_WITH_CAPS = [
  { key: 'crit', label: 'Крит', format: 'percent', cap: { max: 100 } },
  { key: 'evasion', label: 'Уклонение', format: 'percent', cap: { max: 100 } },
  { key: 'attackSpeed', label: 'Скорость атаки', format: 'time', cap: { min: 0.25 } }
];

export class WeakPointsPanel {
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
  formatValue(key, value) {
    const config = STATS_WITH_CAPS.find(s => s.key === key);
    if (!config) return String(value);

    switch (config.format) {
      case 'percent':
        return formatPercent(value, 1);
      case 'time':
        return `${formatNumber(value, 2)}с`;
      default:
        return formatNumber(value, 0);
    }
  }

  /**
   * Проверка, является ли стат слабым местом (ниже капа)
   */
  isWeakPoint(key, value) {
    const config = STATS_WITH_CAPS.find(s => s.key === key);
    if (!config || !config.cap) return false;

    if (config.cap.max !== undefined) {
      return value < config.cap.max;
    }

    if (config.cap.min !== undefined) {
      return value > config.cap.min;
    }

    return false;
  }

  /**
   * Получить процент до капа
   */
  getCapProgress(key, value) {
    const config = STATS_WITH_CAPS.find(s => s.key === key);
    if (!config || !config.cap) return null;

    if (config.cap.max !== undefined) {
      return Math.min(100, (value / config.cap.max) * 100);
    }

    if (config.cap.min !== undefined) {
      // Для скорости атаки: чем ближе к минимуму, тем лучше
      // Предполагаем, что нормальная скорость около 1с, тогда прогресс = (1 - value) / (1 - min) * 100
      const normal = 1.0;
      const min = config.cap.min;
      if (value <= min) return 100;
      if (value >= normal) return 0;
      return Math.max(0, ((normal - value) / (normal - min)) * 100);
    }

    return null;
  }

  render() {
    if (!this.rootEl) return;

    const weakPoints = STATS_WITH_CAPS.filter(stat => {
      const value = this.currentStats?.[stat.key] ?? 0;
      return this.isWeakPoint(stat.key, value);
    });

    if (weakPoints.length === 0) {
      this.rootEl.innerHTML = `
        <div class="weak-points-panel">
          <h4 class="weak-points-panel__title">Слабые места</h4>
          <div class="weak-points-panel__empty">
            <span class="weak-points-panel__empty-icon">✓</span>
            <p class="weak-points-panel__empty-text">Все статы на максимуме!</p>
          </div>
        </div>
      `;
      return;
    }

    const weakPointsHtml = weakPoints.map(stat => {
      const value = this.currentStats?.[stat.key] ?? 0;
      const formatted = this.formatValue(stat.key, value);
      const progress = this.getCapProgress(stat.key, value);

      const capInfo = stat.cap.max !== undefined
        ? `Максимум: ${stat.cap.max}${stat.format === 'percent' ? '%' : ''}`
        : `Минимум: ${stat.cap.min}${stat.format === 'time' ? 'с' : ''}`;

      return `
        <div class="weak-point-card">
          <div class="weak-point-card__header">
            <span class="weak-point-card__label">${stat.label}</span>
            <span class="weak-point-card__value">${formatted}</span>
          </div>
          <div class="weak-point-card__progress">
            <div class="weak-point-card__progress-bar">
              <div 
                class="weak-point-card__progress-fill" 
                style="width: ${progress}%"
              ></div>
            </div>
            <span class="weak-point-card__cap-info">${capInfo}</span>
          </div>
        </div>
      `;
    }).join('');

    this.rootEl.innerHTML = `
      <div class="weak-points-panel">
        <h4 class="weak-points-panel__title">Слабые места</h4>
        <div class="weak-points-panel__list">
          ${weakPointsHtml}
        </div>
      </div>
    `;
  }
}
