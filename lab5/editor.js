import { PointShape, LineShape, RectShape, EllipseShape, LineWithCirclesShape,
  CubeFrameShape } from './shape.js';

const MAX_SHAPES = 108; // масив на 108 фігур

export class MyEditor {
  static #instance = null;

constructor(canvas) {
    // повертаємо існуючий екземпляр для singleton
    if (MyEditor.#instance) return MyEditor.#instance;

    this.pcshape = new Array(MAX_SHAPES).fill(null);
    this.count = 0;
    this.type = 'point';
    this.selectedIndex = -1;
    this.draft = null;
    this.canvas = canvas || null;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.onChange = null;

    this.resize();
    MyEditor.#instance = this;
  }

  // точка доступу до єдиного екземпляра редактора
  static getInstance(canvas) {
    if (!MyEditor.#instance) MyEditor.#instance = new MyEditor(canvas);
    return MyEditor.#instance;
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
  createShape(x, y, type = this.type) {
    switch (type) {
    case 'line': return new LineShape(x, y);
    case 'rect': return new RectShape(x, y);
    case 'ellipse': return new EllipseShape(x, y);
    case 'lineWithCircles': return new LineWithCirclesShape(x, y);
    case 'cube': return new CubeFrameShape(x, y);
    default: return new PointShape(x, y);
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
    this.onChange?.();
  }

  // перемикаємо виділення фігури за індексом
  selectShape(index) {
    this.selectedIndex = index === this.selectedIndex ? -1 : index;
    this.redraw();
    this.onChange?.();
  }

  // видаляємо фігуру зі зсувом елементів масиву
  removeShape(index) {
    if (index < 0 || index >= this.count) return;
    for (let i = index; i < this.count - 1; i++) this.pcshape[i] = this.pcshape[i + 1];
    this.pcshape[--this.count] = null;
    if (this.selectedIndex === index) this.selectedIndex = -1;
    else if (this.selectedIndex > index) this.selectedIndex -= 1;
    this.redraw();
    this.onChange?.();
  }

  getShapes() {
    return this.pcshape.slice(0, this.count);
  }

  // завантажуємо фігури ззовні та оновлюємо полотно
  setShapes(items) {
    this.pcshape.fill(null);
    this.count = 0;
    this.selectedIndex = -1;
    this.draft = null;
    for (const item of items || []) {
      if (this.count >= MAX_SHAPES) break;
      const shape = this.createShape(item.x1, item.y1, item.type);
      shape.setEnd?.(item.x2, item.y2);
      this.pcshape[this.count++] = shape;
    }
    this.redraw();
    this.onChange?.();
  }

  // очищає масив фігур і полотно
  clear() {
    if (!this.ctx) return;
    this.pcshape.fill(null);
    this.count = 0;
    this.selectedIndex = -1;
    this.draft = null;
    this.redraw();
    this.onChange?.();
  }

 // перемальовуємо всі фігури, виділений об'єкт і чернетку
  redraw() {
    if (!this.ctx || !this.canvas) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    for (let i = 0; i < this.count; i++) {
      const shape = this.pcshape[i];
      if (!shape) continue;
      if (i === this.selectedIndex) {
        this.ctx.save();
        this.ctx.strokeStyle = '#1d4ed8';
        this.ctx.fillStyle = '#1d4ed8';
        this.ctx.lineWidth = 2.5;
        shape.draw(this.ctx);
        this.ctx.restore();
      } else {
        shape.draw(this.ctx);
      }
    }
    if (this.draft) this.draft.drawDraft(this.ctx);
  }
}
