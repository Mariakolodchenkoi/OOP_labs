// базовий клас фігури: (x1, y1) — старт, (x2, y2) — поточна точка або кінець
export class Shape {
  constructor(x1, y1) {
    this.x1 = x1;
    this.y1 = y1;
    this.x2 = x1;
    this.y2 = y1;
  }

  // метод малювання фігури (перевизначається в кожному підкласі)
  draw(ctx) {}

  // малює тимчасовий "гумовий" слід під час протягування миші.
  drawDraft(ctx) {
    ctx.save();
    ctx.strokeStyle = '#000';
    ctx.fillStyle = '#000';
    ctx.setLineDash([]);
    this.draw(ctx);
    ctx.restore();
  }
}

// крапка малюється по кліку як маленький квадрат 3x3 пікселі з центром у (x1, y1)
export class PointShape extends Shape {
  draw(ctx) {
    ctx.fillStyle = '#000';
    ctx.fillRect(this.x1 - 1, this.y1 - 1, 3, 3);
  }
}

// лінія будується за двома точками — від (x1, y1) до (x2, y2)
export class LineShape extends Shape {
  draw(ctx) {
    ctx.strokeStyle = '#000';
    ctx.beginPath();
    ctx.moveTo(this.x1, this.y1);
    ctx.lineTo(this.x2, this.y2);
    ctx.stroke();
  }
}

// ввід за двома протилежними кутами, чорний контур без заливки
export class RectShape extends Shape {
  draw(ctx) {
    const x = Math.min(this.x1, this.x2);
    const y = Math.min(this.y1, this.y2);
    const w = Math.abs(this.x2 - this.x1);
    const h = Math.abs(this.y2 - this.y1);

    ctx.strokeStyle = '#000';
    ctx.strokeRect(x, y, w, h);
  }
}

// еліпс: ввід від центру до кута, чорний контур і світло-зелена заливка
export class EllipseShape extends Shape {
  draw(ctx) {
    const rx = Math.abs(this.x2 - this.x1);
    const ry = Math.abs(this.y2 - this.y1);

    ctx.fillStyle = '#90ee90';
    ctx.strokeStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(this.x1, this.y1, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}