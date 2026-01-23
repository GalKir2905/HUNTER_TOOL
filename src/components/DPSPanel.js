/**
 * DPSPanel - панель расчета ДПС.
 *
 * Позволяет задать:
 * - Количество тестов
 * - Длительность теста (сек)
 *
 * Показывает:
 * - Средний ДПС
 * - Минимальный ДПС
 * - Максимальный ДПС
 */

import { calculationService } from '../services/CalculationService.js';
import { hunterManager } from '../managers/HunterManager.js';
import { formatNumber } from '../utils/helpers.js';
import { StatCard } from './StatCard.js';

export class DPSPanel {
  /**
   * @param {HTMLElement} rootEl - контейнер для панели
   */
  constructor(rootEl) {
    this.rootEl = rootEl;
    this.isCalculating = false;
    this.result = null;
    this.statCard = null;

    this.handleSubmit = this.handleSubmit.bind(this);
  }

  render() {
    if (!this.rootEl) return;

    const defaultTestCount = 10;
    const defaultDuration = 180;

    const result = this.result;

    const resultHtml = result
      ? `
        <div class="dps-panel__results">
          <div class="dps-panel__result-row">
            <span class="dps-panel__result-label">Средний ДПС</span>
            <span class="dps-panel__result-value">${formatNumber(result.average, 1)}</span>
          </div>
          <div class="dps-panel__result-row">
            <span class="dps-panel__result-label">Мин. ДПС</span>
            <span class="dps-panel__result-value">${formatNumber(result.min, 1)}</span>
          </div>
          <div class="dps-panel__result-row">
            <span class="dps-panel__result-label">Макс. ДПС</span>
            <span class="dps-panel__result-value">${formatNumber(result.max, 1)}</span>
          </div>
        </div>
      `
      : `
        <div class="dps-panel__placeholder">
          <p>Укажи параметры и нажми «Рассчитать ДПС».</p>
        </div>
      `;

    this.rootEl.innerHTML = `
      <div class="dps-panel">
        <h4 class="dps-panel__title">Расчет ДПС</h4>
        <form class="dps-panel__form">
          <div class="dps-panel__fields">
            <label class="dps-panel__field">
              <span class="dps-panel__label">Количество тестов</span>
              <input
                class="dps-panel__input"
                type="number"
                name="testCount"
                min="1"
                max="1000"
                step="1"
                value="${defaultTestCount}"
              />
            </label>
            <label class="dps-panel__field">
              <span class="dps-panel__label">Длительность (сек)</span>
              <input
                class="dps-panel__input"
                type="number"
                name="testDuration"
                min="10"
                max="3600"
                step="10"
                value="${defaultDuration}"
              />
            </label>
          </div>
          <button
            type="submit"
            class="dps-panel__button"
            ${this.isCalculating ? 'disabled' : ''}
          >
            ${this.isCalculating ? 'Считаем...' : 'Рассчитать ДПС'}
          </button>
        </form>
        ${resultHtml}
      </div>
    `;

    const form = this.rootEl.querySelector('.dps-panel__form');
    if (form) {
      form.addEventListener('submit', this.handleSubmit);
    }
  }

  handleSubmit(event) {
    event.preventDefault();
    if (this.isCalculating) return;

    const form = event.currentTarget;
    const testCountInput = form.querySelector('input[name="testCount"]');
    const testDurationInput = form.querySelector('input[name="testDuration"]');

    const testCount = Number(testCountInput?.value || 10);
    const testDuration = Number(testDurationInput?.value || 180);

    const hunterId = hunterManager.getCurrentHunterId();

    this.isCalculating = true;
    this.render();

    try {
      const result = calculationService.calculateDPS(hunterId, {
        testCount,
        testDuration
      });
      this.result = result;
    } catch (error) {
      console.error('Ошибка при расчете ДПС:', error);
      this.result = {
        average: 0,
        min: 0,
        max: 0
      };
    } finally {
      this.isCalculating = false;
      this.render();
    }
  }
}

