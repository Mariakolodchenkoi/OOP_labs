import { openWork1Dialog } from './module1.js';
import { openWork2Dialog } from './module2.js';

// елементи інтерфейсу з головного вікна
const work1Btn = document.getElementById('menu-work1');
const work2Btn = document.getElementById('menu-work2');
const outputBox = document.getElementById('output-box');

// оновлення області виводу результату на головній сторінці
function renderResult(text) {
  if (!outputBox) return;
  outputBox.textContent = text;
}

work1Btn?.addEventListener('click', () => {
    // callback-функція, яка спрацює після натискання "Так"
  openWork1Dialog((selectedGroup) => {
    renderResult(`Вибрана група: ${selectedGroup}`);
  });
});

work2Btn?.addEventListener('click', () => {
  openWork2Dialog((enteredText) => {
    renderResult(`Введений текст: ${enteredText}`);
  });
});