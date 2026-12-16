// переводимо назву класу фігури у тип для збереження
const TYPES = {
  PointShape: 'point',
  LineShape: 'line',
  RectShape: 'rect',
  EllipseShape: 'ellipse',
  LineWithCirclesShape: 'lineWithCircles',
  CubeFrameShape: 'cube',
};

// зберігаємо масив фігур у json-файл
export function saveShapesToFile(shapes, filename = 'shapes.json') {
  const data = shapes.map((s) => ({
    type: TYPES[s.constructor.name] || 'point',
    x1: s.x1,
    y1: s.y1,
    x2: s.x2,
    y2: s.y2,
  }));

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// бонус 3: читаємо та розпарсюємо масив фігур із json-файлу
export async function loadShapesFromFile(file) {
  const data = JSON.parse(await file.text());
  if (!Array.isArray(data)) throw new Error('Невірний формат файлу');
  return data;
}