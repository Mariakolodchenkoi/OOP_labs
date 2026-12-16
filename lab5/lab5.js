import { MyEditor } from './editor.js';
import { TableWindow } from './table_window.js';
import { saveShapesToFile, loadShapesFromFile } from './storage.js';

const canvas = document.getElementById('canvas');
export const editor = MyEditor.getInstance(canvas);
window.editor = editor;

// клас контролера інтерфейсу та подій
class Lab5App {
  constructor(canvasEl, editorInstance) {
    this.canvas = canvasEl;
    this.editor = editorInstance;
    this.nav = document.querySelector('nav');
    this.toolbar = document.querySelector('.toolbar');
    this.typeButtons = document.querySelectorAll('[data-type]');

    // бонуси 1 і 2: вікно таблиці та колбеки виділення і видалення фігури
    this.table = new TableWindow({
      onSelect: (index) => this.editor.selectShape(index),
      onDelete: (index) => this.editor.removeShape(index),
    });

    // оновлюємо таблицю при змінах у редакторі
    this.editor.onChange = () => this.refresh();
    this.updateActive(this.editor.type);
    this.bindEvents();
    this.refresh();
  }

  // оновлюємо рядки таблиці
  refresh() {
    this.table.render(this.editor.getShapes(), this.editor.selectedIndex);
  }

  // підсвічує активний тип фігури в меню та тулбарі
  updateActive(type) {
    this.typeButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.type === type);
    });
  }

  // закриває всі відкриті випадаючі списки
  closeAllMenus() {
    document.querySelectorAll('.menu.open').forEach((m) => m.classList.remove('open'));
  }

  // застосовує вибраний тип фігури з кнопки меню або тулбару
  handleTypeClick(e) {
    const typeBtn = e.target.closest('[data-type]');
    if (!typeBtn) return false;

    this.editor.setType(typeBtn.dataset.type);
    this.updateActive(this.editor.type);
    return true;
  }

  // переводить координати курсора у координати canvas
  getPos(e) {
    const r = this.canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  // обробник кліків по списку верхнього меню
  onNavClick(e) {
    if (e.target.closest('#cmdTable')) {
      this.table.toggle();
      this.refresh();
      return;
    }

    const menuBtn = e.target.closest('.menu-btn');
    if (menuBtn) {
      const menu = menuBtn.closest('.menu');
      const dropdown = menu?.querySelector('.dropdown');
      if (!dropdown) return;

      const isOpen = menu.classList.contains('open');
      this.closeAllMenus();
      if (!isOpen) menu.classList.add('open');
      return;
    }

    if (e.target.closest('#cmdSave')) {
      saveShapesToFile(this.editor.getShapes());
      this.closeAllMenus();
      return;
    }

    if (this.handleTypeClick(e) || e.target.closest('#cmdClear')) {
      if (e.target.closest('#cmdClear')) {
        this.editor.clear();
      }
      this.closeAllMenus();
    }
  }

  // клік по списку кнопок панелі інструментів
  onToolbarClick(e) {
    this.handleTypeClick(e);
  }

  // підключає слухачі подій на контейнери списків, документ і полотно
  bindEvents() {
    this.nav?.addEventListener('click', (e) => this.onNavClick(e));
    this.toolbar?.addEventListener('click', (e) => this.onToolbarClick(e));

    // бонус 3: завантажуємо фігури з файлу та оновлюємо полотно й таблицю
    document.querySelector('#cmdLoad')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      this.editor.setShapes(await loadShapesFromFile(file));
      e.target.value = '';
      this.closeAllMenus();
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.menu')) {
        this.closeAllMenus();
      }
    });

    window.addEventListener('resize', () => this.editor.resize());
    // закриваємо вікно таблиці при виході з програми
    window.addEventListener('beforeunload', () => this.table.close());

    // натискання лівої кнопки миші починається створення нової фігури
    this.canvas?.addEventListener('mousedown', (e) => {
      if (e.button === 0) {
        const p = this.getPos(e);
        this.editor.onDown(p.x, p.y);
      }
    });

    // рух миші по вікну оновлює гумовий слід поточної фігури
    window.addEventListener('mousemove', (e) => {
      const p = this.getPos(e);
      this.editor.onMove(p.x, p.y);
    });

    // відпускання лівої кнопки миші фіксує фігуру у масиві
    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) {
        const p = this.getPos(e);
        this.editor.onUp(p.x, p.y);
      }
    });
  }
}

export const lab5App = new Lab5App(canvas, editor);