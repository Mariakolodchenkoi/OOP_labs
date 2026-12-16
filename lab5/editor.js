import { PointShape, LineShape, RectShape, EllipseShape, LineWithCirclesShape,
  CubeFrameShape } from './shape.js';

const MAX_SHAPES = 108; // масив на 108 фігур

export class MyEditor {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.pcshape = new Array(MAX_SHAPES).fill(null); // створює порожній масив фіксованої довжини
    this.count = 0; // скільки фігур уже збережено
    this.type = 'point'; // задає початковий вибір при запуску
    this.draft = null;
    this.resize();
  }

  // підганяє розмір полотна під реальний розмір елемента на сторінці
  resize() {
    if (!this.canvas || !this.ctx) return;
    const r = this.canvas.getBoundingClientRect();
    this.canvas.width = Math.max(1, Math.floor(r.width));
    this.canvas.height = Math.max(1, Math.floor(r.height));
    this.redraw();
  }

  // перемикає поточний тип фігури
  setType(type) {
    this.type = type;
  }

  // створює об'єкт обраної фігури в точці (x, y)
  createShape(x, y) {
    switch (this.type) {
    case 'line':
      return new LineShape(x, y);
    case 'rect':
      return new RectShape(x, y);
    case 'ellipse':
      return new EllipseShape(x, y);
    case 'lineWithCircles':
      return new LineWithCirclesShape(x, y);
    case 'cube':
      return new CubeFrameShape(x, y);
    default:
      return new PointShape(x, y);
    }
  }

  // початок малювання: створюємо чернетку, якщо ще є місце в масиві
  onDown(x, y) {
    if (this.count >= MAX_SHAPES) return;
    this.draft = this.createShape(x, y);
    this.redraw();
  }

  // ведемо мишу: оновлюємо кінцеву точку і перемальовуємо гумовий слід
  onMove(x, y) {
    if (!this.ctx || !this.draft) return;
    this.draft.setEnd?.(x, y); // якщо метод setEnd є, оновлюємо внутрішні частини складної фігури
    this.redraw();
  }

  // відпускаємо кнопку: записуємо фігуру в масив і прибираємо чернетку
  onUp(x, y) {
    if (!this.ctx || !this.draft) return;
    this.draft.setEnd?.(x, y);
    this.pcshape[this.count++] = this.draft;
    this.draft = null;
    this.redraw();
  }

  // очищає масив фігур і полотно
  clear() {
    if (!this.ctx) return;
    this.pcshape.fill(null);
    this.count = 0;
    this.draft = null;
    this.redraw();
  }

  // малює всі готові фігури, а зверху - поточний слід
  redraw() {
    if (!this.ctx || !this.canvas) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    for (let i = 0; i < this.count; i++) {
      this.pcshape[i].draw(this.ctx);
    }
    if (this.draft) {
      this.draft.drawDraft(this.ctx);
    }
  }
}