/**
 * GameStatsView - заглушка для вкладки «Статы с игры».
 */

export class GameStatsView {
  constructor(rootEl) {
    this.rootEl = rootEl;
  }

  render() {
    if (!this.rootEl) return;
    this.rootEl.innerHTML = `
      <div class="view view--game-stats">
        <h3 class="view__title">🎮 Статы с игры</h3>
        <p class="view__placeholder">Здесь позже появится форма для ввода статов из игры.</p>
      </div>
    `;
  }
}

