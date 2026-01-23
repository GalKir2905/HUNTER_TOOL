/**
 * BuffsView - заглушка для вкладки «Все баффы».
 */

export class BuffsView {
  constructor(rootEl) {
    this.rootEl = rootEl;
  }

  render() {
    if (!this.rootEl) return;
    this.rootEl.innerHTML = `
      <div class="view view--buffs">
        <h3 class="view__title">📚 Все баффы</h3>
        <p class="view__placeholder">Здесь позже будет список всех баффов текущего охотника.</p>
      </div>
    `;
  }
}

