export class TableWindow {
  constructor({ onSelect, onDelete } = {}) {
    // зберігаємо колбеки для виділення та видалення фігури з редактора
    this.onSelect = onSelect;
    this.onDelete = onDelete;

    // створюємо немодальне вікно таблиці та ховаємо його до виклику
    this.el = document.createElement('div');
    this.el.className = 'table-window';
    this.el.hidden = true;
    this.el.innerHTML = `<div class="table-window__list"></div>`;
    this.list = this.el.querySelector('.table-window__list');
    document.body.appendChild(this.el);

  // бонус 1: клік по рядку передає індекс для виділення фігури на полотні
    this.el.addEventListener('click', (e) => {
      if (e.target.closest('button[data-del]')) return;
      const row = e.target.closest('.table-row');
      if (row) this.onSelect?.(Number(row.dataset.row));
    });

    // бонус 2: клік по кнопці видалення передає індекс для видалення фігури з масиву
    this.el.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-del]');
      if (btn) this.onDelete?.(Number(btn.dataset.del));
    });
  }

  // перемикаємо видимість вікна таблиці
  toggle() {
    this.el.hidden = !this.el.hidden;
  }

  // примусово ховаємо вікно таблиці
  close() {
    this.el.hidden = true;
  }

  // малюємо кожен об'єкт одним рядком у коді
  render(shapes, selectedIndex) {
    this.list.innerHTML = shapes
      .map(
        (s, i) =>
          `<div class="table-row${i === selectedIndex ? ' selected' : ''}" data-row="${i}"><span>#${i + 1} ${s.constructor.name} (${Math.round(s.x1)}, ${Math.round(s.y1)}) → (${Math.round(s.x2)}, ${Math.round(s.y2)})</span><button type="button" data-del="${i}">✕</button></div>`
      )
      .join('');
  }
}