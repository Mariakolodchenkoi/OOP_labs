const groups = ['ІМ-51', 'ІМ-52', 'ІМ-53', 'ІМ-54'];

// поточне відкрите вікно діалогу
let currentDialog = null;

// закриває активний діалог і видаляє його зі сторінки
function closeDialog() {
  if (currentDialog) {
    currentDialog.close();
    currentDialog.remove();
    currentDialog = null;
  }
}

// відкриває діалог зі списком груп
export function openWork1Dialog(onSelect) {
  closeDialog();

  const dialog = document.createElement('dialog');
  currentDialog = dialog;

  const label = document.createElement('p');
  label.textContent = 'Оберіть групу:';

  // наповнюємо список групами
  const select = document.createElement('select');
  for (const g of groups) {
    const option = document.createElement('option');
    option.value = g;
    option.textContent = g;
    select.append(option);
  }

  const okBtn = document.createElement('button');
  okBtn.textContent = 'Так';

  const cancelBtn = document.createElement('button');
  cancelBtn.textContent = 'Відміна';

  // підтвердження вибору, викликаємо колбек з обраною групою
  okBtn.addEventListener('click',() => {
    const chosen = select.value;
    closeDialog();
    if (onSelect) onSelect(chosen);
  });

  cancelBtn.addEventListener('click', () => {
    closeDialog();
  });

  dialog.append(label, select, okBtn, cancelBtn);
  document.body.append(dialog);
  dialog.showModal();
}