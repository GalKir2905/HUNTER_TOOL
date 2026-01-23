/**
 * GameStatsView - вкладка «Статы с игры».
 *
 * Позволяет ввести статы из игры и зафиксировать их как базовые:
 * - 9 полей для ввода статов
 * - Кнопка "Пересчитать" - фиксирует статы в calcBase.finalStats
 * - Автоматическое отображение итоговых статов
 */

import { eventBus } from '../utils/eventBus.js';
import { hunterManager } from '../managers/HunterManager.js';
import { calculationService } from '../services/CalculationService.js';
import { formatNumber, formatPercent } from '../utils/helpers.js';

const STATS_FIELDS = [
  { key: 'hp', label: 'ОЗ', format: 'number' },
  { key: 'attack', label: 'Атака', format: 'number' },
  { key: 'defense', label: 'Защита', format: 'number' },
  { key: 'crit', label: 'Шанс крита (%)', format: 'percent' },
  { key: 'attackSpeed', label: 'Скорость атаки', format: 'time' },
  { key: 'evasion', label: 'Уклонение (%)', format: 'percent' },
  { key: 'satiety', label: 'Сытость', format: 'number' },
  { key: 'mood', label: 'Настроение', format: 'number' },
  { key: 'stamina', label: 'Выносливость', format: 'number' }
];

export class GameStatsView {
  constructor(rootEl) {
    this.rootEl = rootEl;
    this.handleRecalculate = this.handleRecalculate.bind(this);
    this.handleStatsCalculated = this.handleStatsCalculated.bind(this);
    this.handleHunterSwitched = this.handleHunterSwitched.bind(this);

    eventBus.on('stats:calculated', this.handleStatsCalculated);
    eventBus.on('hunter:switched', this.handleHunterSwitched);
  }

  handleHunterSwitched() {
    this.loadCurrentStats();
    this.render();
  }

  handleStatsCalculated(data) {
    if (data && data.stats) {
      this.renderResults(data.stats);
    }
  }

  loadCurrentStats() {
    const hunter = hunterManager.getCurrentHunter();
    const calcBase = hunter?.calcBase?.finalStats || {};
    this.currentInputs = { ...calcBase };
  }

  handleRecalculate(event) {
    event.preventDefault();
    if (!this.rootEl) return;

    const form = event.currentTarget;
    const inputs = {};

    for (const field of STATS_FIELDS) {
      const input = form.querySelector(`input[name="${field.key}"]`);
      if (input) {
        const value = Number(input.value) || 0;
        inputs[field.key] = value;
      }
    }

    // Сохраняем в calcBase.finalStats
    const hunterId = hunterManager.getCurrentHunterId();
    const hunter = hunterManager.getCurrentHunter();
    const calcBase = hunter?.calcBase || {};

    calcBase.finalStats = inputs;

    hunterManager.updateHunter(hunterId, { calcBase });

    // Обновляем базовые статы охотника из calcBase
    hunterManager.updateHunter(hunterId, { base: inputs });

    // Пересчитываем статы
    calculationService.invalidateCache(hunterId);
    calculationService.scheduleRecalculate(hunterId);

    this.currentInputs = inputs;
    this.render();
  }

  formatValue(key, value) {
    const field = STATS_FIELDS.find(f => f.key === key);
    if (!field) return String(value);

    switch (field.format) {
      case 'percent':
        return formatPercent(value, 1);
      case 'time':
        return `${formatNumber(value, 2)}с`;
      case 'number':
      default:
        return formatNumber(value, 0);
    }
  }

  renderResults(stats) {
    const resultsContainer = this.rootEl?.querySelector('.game-stats-results');
    if (!resultsContainer || !stats) return;

    const resultsHtml = STATS_FIELDS.map(field => {
      const value = stats[field.key] ?? 0;
      const formatted = this.formatValue(field.key, value);

      return `
        <div class="stats-card stats-card--default">
          <div class="stats-card__label">${field.label}</div>
          <div class="stats-card__value">${formatted}</div>
        </div>
      `;
    }).join('');

    // Добавляем УРН
    const urn = stats.urn ?? 0;
    const urnHtml = `
      <div class="stats-card stats-card--default">
        <div class="stats-card__label">УРН</div>
        <div class="stats-card__value">${formatNumber(urn, 1)}</div>
      </div>
    `;

    resultsContainer.innerHTML = `
      <h4 class="stats-panel__title">Итоговые статы</h4>
      <div class="stats-panel__grid">
        ${resultsHtml}
        ${urnHtml}
      </div>
    `;
  }

  render() {
    if (!this.rootEl) return;

    if (!this.currentInputs) {
      this.loadCurrentStats();
    }

    const fieldsHtml = STATS_FIELDS.map(field => {
      const value = this.currentInputs?.[field.key] ?? 0;
      const inputType = field.format === 'time' ? 'number' : field.format === 'percent' ? 'number' : 'number';
      const step = field.format === 'time' ? '0.01' : field.format === 'percent' ? '0.1' : '1';

      return `
        <label class="game-stats-field">
          <span class="game-stats-field__label">${field.label}</span>
          <input
            class="game-stats-field__input"
            type="${inputType}"
            name="${field.key}"
            step="${step}"
            value="${value}"
          />
        </label>
      `;
    }).join('');

    this.rootEl.innerHTML = `
      <div class="view view--game-stats">
        <h3 class="view__title">🎮 Статы с игры</h3>
        <div class="game-stats-layout">
          <div class="game-stats-form-section">
            <h4 class="game-stats-section__title">Ввод статов из игры</h4>
            <form class="game-stats-form">
              <div class="game-stats-form__fields">
                ${fieldsHtml}
              </div>
              <button type="submit" class="game-stats-form__button">
                Пересчитать
              </button>
            </form>
          </div>
          <div class="game-stats-results-section">
            <div class="stats-panel game-stats-results">
              <h4 class="stats-panel__title">Итоговые статы</h4>
              <p class="view__placeholder">Введи статы и нажми «Пересчитать».</p>
            </div>
          </div>
        </div>
      </div>
    `;

    const form = this.rootEl.querySelector('.game-stats-form');
    if (form) {
      form.addEventListener('submit', this.handleRecalculate);
    }

    // Пытаемся показать текущие итоговые статы, если они есть
    const hunterId = hunterManager.getCurrentHunterId();
    try {
      const stats = calculationService.calculateStats(hunterId, { useCache: true, emit: false });
      this.renderResults(stats);
    } catch (error) {
      // Игнорируем ошибки, если статы еще не рассчитаны
    }
  }
}
