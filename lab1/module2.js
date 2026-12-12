let currentDialog = null;

// закриває активний діалог і видаляє його зі сторінки
function closeDialog() {
  if (currentDialog) {
    currentDialog.close();
    currentDialog.remove();
    currentDialog = null;
  }
}

// відкриває діалог з полем вводу тексту
export function openWork2Dialog(onSubmit) {
  closeDialog();

  const dialog = document.createElement('dialog');
  currentDialog = dialog;

  const label = document.createElement('p');
  label.textContent = 'Введіть текст:';

  // поле для вводу рядка тексту
  const input = document.createElement('input');
  input.type = 'text';

  const okBtn = document.createElement('button');
  okBtn.textContent = 'Так';

  const cancelBtn = document.createElement('button');
  cancelBtn.textContent = 'Відміна';

  // підтвердження вводу: закриваємо вікно і викликаємо колбек
  okBtn.addEventListener('click', () => {
    const value = input.value;
    closeDialog();
    if (onSubmit) onSubmit(value);
  });
  
  // скасування (закриття діалогу без змін)
  cancelBtn.addEventListener('click', () => {
    closeDialog();
  });

  dialog.append(label, input, okBtn, cancelBtn);
  document.body.append(dialog);
  dialog.showModal();
}