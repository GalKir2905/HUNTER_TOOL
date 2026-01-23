/**
 * NewItemsView - заглушка для вкладки «Новые шмотки».
 */

export class NewItemsView {
  constructor(rootEl) {
    this.rootEl = rootEl;
  }

  render() {
    if (!this.rootEl) return;
    this.rootEl.innerHTML = `
      <div class="view view--new-items">
        <h3 class="view__title">🎁 Новые шмотки</h3>
        <p class="view__placeholder">Здесь позже будет интерфейс для сравнения новых предметов.</p>
      </div>
    `;
  }
}

