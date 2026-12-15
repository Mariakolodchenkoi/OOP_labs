import { Lab2Editor } from './editor.js';

const canvas = document.getElementById('canvas');
const editor = new Lab2Editor(canvas); // cтворюємо один об'єкт редактора для нашого полотна

// відкриття і закриття випадаючих списків при кліку на кнопку меню
document.querySelectorAll('.menu').forEach((menu) => {
  const btn = menu.querySelector('.menu-btn');
  const dropdown = menu.querySelector('.dropdown');
  if (!dropdown) return; 

  btn?.addEventListener('click',(e) => {
    e.stopPropagation(); // зупиняємо спливання, щоб меню не закрилось одразу ж
    const isOpen = menu.classList.contains('open');
    document.querySelectorAll('.menu.open').forEach((m) => m.classList.remove('open'));
    if (!isOpen) menu.classList.add('open');
  });
});

// клік у будь-якому іншому місці сторінки закриває відкриті списки меню
document.addEventListener('click', () => {
  document.querySelectorAll('.menu.open').forEach((m) => m.classList.remove('open'));
});

// прив'язка кнопок верхнього меню до методів редактора
document.getElementById?.addEventListener('click', () => editor.clear());
document.getElementById('cmdPoint').addEventListener('click', () => editor.setType('point'));
document.getElementById('cmdLine').addEventListener('click', () => editor.setType('line'));
document.getElementById('cmdRect').addEventListener('click', () => editor.setType('rect'));
document.getElementById('cmdEllipse').addEventListener('click', () => editor.setType('ellipse'));

// переводить координати курсора з координат вікна браузера (clientX, clientY)
// у координати всередині canvas
function getPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

// натискання лівої кнопки миші на полотні — старт побудови фігури
canvas?.addEventListener('mousedown', (e) => {
  if (e.button === 0) {
    const p = getPos(e);
    editor.onDown(p.x, p.y);
  }
});

// рух миші по вікну — оновлення гумового сліду
window.addEventListener('mousemove', (e) => {
  const p = getPos(e);
  editor.onMove(p.x, p.y);
});

// відпускання лівої кнопки миші — завершення побудови та запис фігури в масив
window.addEventListener('mouseup', (e) => {
  if (e.button === 0) {
    const p = getPos(e);
    editor.onUp(p.x, p.y);
  }
});