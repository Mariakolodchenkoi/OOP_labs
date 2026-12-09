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
    ctx.setLineDash([4, 4]); // 4 px лінія, 4 px пробіл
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

// прямокутник будується від центру (x1, y1) до кута (x2, y2),
// має чорний контур і світло-зелену заливку (#90ee90).
export class RectShape extends Shape {
  draw(ctx) {
    // модуль різниці дає відстань від центру до курсора, незалежно від того, в який бік тягнемо
    const dx = Math.abs(this.x2 - this.x1);
    const dy = Math.abs(this.y2 - this.y1);

    // метод ctx.rect() приймає лівий верхній кут, ширину і висоту, тому віднімаємо півширину/піввисоту
    const x = this.x1 - dx;
    const y = this.y1 - dy;

    ctx.fillStyle = '#90ee90';
    ctx.strokeStyle = '#000';
    ctx.beginPath();
    ctx.rect(x, y, dx * 2, dy * 2); // повна ширина і висота — удвічі більші за відстань від центру
    ctx.fill();
    ctx.stroke();
  }
}

// еліпс будується за двома точками як вписаний у прямокутник між (x1, y1) і (x2, y2), без заливки
export class EllipseShape extends Shape {
  draw(ctx) {
    const cx = (this.x1 + this.x2) / 2; // координата центра еліпса по X
    const cy = (this.y1 + this.y2) / 2; // по Y
    const rx = Math.abs(this.x2 - this.x1) / 2; // горизонтальний радіус (половина ширини)
    const ry = Math.abs(this.y2 - this.y1) / 2; // вертикальний радіус (половина висоти)

    ctx.strokeStyle = '#000';
    ctx.beginPath();
    // повний еліпс (від 0 до 2*PI радіан) без нахилу (0)
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}