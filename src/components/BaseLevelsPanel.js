/**
 * BaseLevelsPanel - панель управления уровнями базовых статов.
 *
 * Позволяет выбирать уровень для каждого стата:
 * - Белый / Синий / Оранжевый / Фиолетовый
 *
 * Основные статы: ОЗ, Атака, Защита, Сытость, Настроение, Выносливость
 * Специальные статы: Крит, Скорость атаки, Уклонение
 */

import { eventBus } from '../utils/eventBus.js';
import { hunterManager } from '../managers/HunterManager.js';

const LEVEL_OPTIONS = [
  { value: 'white', label: 'Белый', color: '#e5e7eb' },
  { value: 'blue', label: 'Синий', color: '#3b82f6' },
  { value: 'orange', label: 'Оранжевый', color: '#f97316' },
  { value: 'purple', label: 'Фиолетовый', color: '#a855f7' }
];

const MAIN_STATS = [
  { key: 'hp', label: 'ОЗ' },
  { key: 'attack', label: 'Атака' },
  { key: 'defense', label: 'Защита' },
  { key: 'satiety', label: 'Сытость' },
  { key: 'mood', label: 'Настроение' },
  { key: 'stamina', label: 'Выносливость' }
];

const SPECIAL_STATS = [
  { key: 'crit', label: 'Крит' },
  { key: 'attackSpeed', label: 'Скорость атаки' },
  { key: 'evasion', label: 'Уклонение' }
];

export class BaseLevelsPanel {
  /**
   * @param {HTMLElement} rootEl - контейнер для панели
   */
  constructor(rootEl) {
    this.rootEl = rootEl;
    this.handleLevelChange = this.handleLevelChange.bind(this);
    this.handleHunterSwitched = this.handleHunterSwitched.bind(this);

    // Подписываемся на переключение охотника
    eventBus.on('hunter:switched', this.handleHunterSwitched);
  }

  handleHunterSwitched() {
    this.render();
  }

  handleLevelChange(statKey, level) {
    const hunterId = hunterManager.getCurrentHunterId();
    const hunter = hunterManager.getCurrentHunter();
    const baseLevels = hunter?.baseLevels ? { ...hunter.baseLevels } : {};

    baseLevels[statKey] = level;

    hunterManager.updateHunter(hunterId, { baseLevels });

    // Инвалидируем кэш расчетов и пересчитываем
    eventBus.emit('equipment:changed', { hunterId });

    this.render();
  }

  render() {
    if (!this.rootEl) return;

    const hunter = hunterManager.getCurrentHunter();
    const baseLevels = hunter?.baseLevels || {};

    const renderStatRow = (stat) => {
      const currentLevel = baseLevels[stat.key] || 'white';
      const buttonsHtml = LEVEL_OPTIONS.map(level => {
        const isActive = currentLevel === level.value;
        return `
          <button
            type="button"
            class="base-level-btn ${isActive ? 'base-level-btn--active' : ''}"
            data-stat="${stat.key}"
            data-level="${level.value}"
            style="${isActive ? `background: ${level.color}; border-color: ${level.color};` : ''}"
            title="${level.label}"
          >
            ${level.label}
          </button>
        `;
      }).join('');

      return `
        <div class="base-level-row">
          <span class="base-level-row__label">${stat.label}</span>
          <div class="base-level-row__buttons">
            ${buttonsHtml}
          </div>
        </div>
      `;
    };

    const mainStatsHtml = MAIN_STATS.map(renderStatRow).join('');
    const specialStatsHtml = SPECIAL_STATS.map(renderStatRow).join('');

    this.rootEl.innerHTML = `
      <div class="base-levels-panel">
        <h4 class="base-levels-panel__title">Уровни базовых статов</h4>
        
        <div class="base-levels-panel__section">
          <h5 class="base-levels-panel__section-title">Основные статы</h5>
          <div class="base-levels-panel__list">
            ${mainStatsHtml}
          </div>
        </div>

        <div class="base-levels-panel__section">
          <h5 class="base-levels-panel__section-title">Специальные статы</h5>
          <div class="base-levels-panel__list">
            ${specialStatsHtml}
          </div>
        </div>
      </div>
    `;

    // Добавляем обработчики кликов
    this.rootEl.querySelectorAll('.base-level-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const statKey = e.currentTarget.getAttribute('data-stat');
        const level = e.currentTarget.getAttribute('data-level');
        this.handleLevelChange(statKey, level);
      });
    });
  }
}
