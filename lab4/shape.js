// базовий клас фігури: (x1, y1) — старт, (x2, y2) — поточна точка або кінець
export class Shape {
  constructor(x1, y1) {
    this.x1 = x1;
    this.y1 = y1;
    this.x2 = x1;
    this.y2 = y1;
  }

  // оновлює кінцеву точку при протягуванні миші
  setEnd(x2, y2) {
    this.x2 = x2;
    this.y2 = y2;
  }

  show(ctx) {}

  draw(ctx) {
    this.show(ctx);
  }

  // малює тимчасовий "гумовий" слід пунктиром для всіх фігур
  drawDraft(ctx) {
    ctx.save();
    ctx.strokeStyle = '#000';
    ctx.fillStyle = '#000';
    ctx.setLineDash([6, 4]);
    this.show(ctx);
    ctx.restore();
  }
}

// крапка малюється по кліку як маленький квадрат 3x3 пікселі з центром у (x1, y1)
export class PointShape extends Shape {
  show(ctx) {
    ctx.fillStyle = '#000';
    ctx.fillRect(this.x1 - 1, this.y1 - 1, 3, 3);
  }
}

// лінія будується за двома точками — від (x1, y1) до (x2, y2)
export class LineShape extends Shape {
  show(ctx) {
    ctx.strokeStyle = '#000';
    ctx.beginPath();
    ctx.moveTo(this.x1, this.y1);
    ctx.lineTo(this.x2, this.y2);
    ctx.stroke();
  }
}

// ввід за двома протилежними кутами, чорний контур без заливки
export class RectShape extends Shape {
  show(ctx) {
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
  show(ctx) {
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

// композиція замість множинного спадкування
export class LineWithCirclesShape extends Shape {
  constructor(x1, y1) {
    super(x1, y1);
    this.r = 5;
    this.line = new LineShape(x1, y1); // сама лінія з тих самих координат
    this.c1 = new EllipseShape(x1, y1); // стартовий кружечок
    this.c2 = new EllipseShape(x1, y1); // кінцевий кружечок
    this.setEnd(x1, y1);
  }

  // синхронізуємо лінію та правий кружечок при русі миші
  setEnd(x2, y2) {
    super.setEnd(x2, y2);
    this.line.setEnd(x2, y2);
    this.c1.x2 = this.x1 + this.r;
    this.c1.y2 = this.y1 + this.r;
    this.c2.x1 = x2;
    this.c2.y1 = y2;
    this.c2.x2 = x2 + this.r;
    this.c2.y2 = y2 + this.r;
  }

  // викликаємо show() з LineShape та EllipseShape
  show(ctx) {
    LineShape.prototype.show.call(this.line, ctx);
    EllipseShape.prototype.show.call(this.c1, ctx);
    EllipseShape.prototype.show.call(this.c2, ctx);
  }
}

// каркас куба: композиція з двох прямокутників і чотирьох ліній-ребер
export class CubeFrameShape extends Shape {
  constructor(x1, y1) {
    super(x1, y1);
    this.front = new RectShape(x1, y1);
    this.back = new RectShape(x1, y1);
    this.edges = [
      new LineShape(x1, y1),
      new LineShape(x1, y1),
      new LineShape(x1, y1),
      new LineShape(x1, y1),
    ];
  }

  // перераховуємо координати передньої/задньої граней і 4 ребер
  setEnd(x2, y2) {
    super.setEnd(x2, y2);
    const x = Math.min(this.x1, this.x2);
    const y = Math.min(this.y1, this.y2);
    const w = Math.abs(this.x2 - this.x1);
    const h = Math.abs(this.y2 - this.y1);
    const d = Math.round(Math.min(w, h) * 0.3);

    this.front.x1 = x;
    this.front.y1 = y + d;
    this.front.x2 = x + Math.max(0, w - d);
    this.front.y2 = y + h;

    this.back.x1 = x + d;
    this.back.y1 = y;
    this.back.x2 = x + w;
    this.back.y2 = y + Math.max(0, h - d);

    const links = [
      [this.front.x1, this.front.y1, this.back.x1, this.back.y1],
      [this.front.x2, this.front.y1, this.back.x2, this.back.y1],
      [this.front.x1, this.front.y2, this.back.x1, this.back.y2],
      [this.front.x2, this.front.y2, this.back.x2, this.back.y2],
    ];

    links.forEach(([ax, ay, bx, by], i) => {
      this.edges[i].x1 = ax;
      this.edges[i].y1 = ay;
      this.edges[i].setEnd(bx, by);
    });
  }

  // викликаємо show() з RectShape та LineShape
  show(ctx) {
    RectShape.prototype.show.call(this.back, ctx);
    this.edges.forEach((edge) => LineShape.prototype.show.call(edge, ctx));
    RectShape.prototype.show.call(this.front, ctx);
  }
}