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
import { StatCard } from './StatCard.js';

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
    this.statCard = null;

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

    const stats = STATS_CONFIG.map(stat => {
      const value = this.currentStats?.[stat.key] ?? 0;
      const formatted = this.formatStatValue(stat.key, value);
      const capStatus = this.getCapStatus(stat.key, value);
      
      // Определяем тренд и прогресс
      let trend = null;
      let progress = null;
      
      if (capStatus === 'at-cap') {
        trend = 'up';
        progress = { percentage: 100, color: 'emerald', label: 'На максимуме' };
      } else if (capStatus === 'over-cap') {
        trend = 'down';
        progress = { percentage: 100, color: 'amber', label: 'Превышение' };
      } else if (capStatus === 'below-cap') {
        trend = 'down';
        if (stat.cap?.max) {
          progress = { 
            percentage: (value / stat.cap.max) * 100, 
            color: 'sapphire', 
            label: `${Math.round((value / stat.cap.max) * 100)}%` 
          };
        }
      }

      return {
        id: stat.key,
        label: stat.label,
        value: formatted,
        trend: trend,
        progress: progress
      };
    });

    // Создаем или обновляем StatCard
    if (!this.statCard) {
      this.statCard = new StatCard({
        id: 'stats-panel-card',
        title: '🎯 Итоговые статы',
        stats: stats,
        columns: 3,
        highlight: true,
        onAction: (action) => {
          if (action === 'export') {
            this.exportStats();
          } else if (action === 'refresh') {
            eventBus.emit('stats:recalculate');
          }
        }
      });
      
      this.statCard.mount(this.rootEl);
    } else {
      this.statCard.updateStats(stats);
    }
  }
  
  /**
   * Экспорт статов
   */
  exportStats() {
    if (!this.currentStats) return;
    
    const data = {
      stats: this.currentStats,
      timestamp: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json'
    });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hunter-stats-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}
