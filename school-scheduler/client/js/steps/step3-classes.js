function initStep3() {
  renderClasses();
}

function renderClasses() {
  const list = document.getElementById('classesList');
  const shiftsCount = parseInt(document.getElementById('shiftsCount').value);

  list.innerHTML = wizardState.data.classes.map((c, idx) => `
    <div class="class-card">
      <div class="class-card-header">
        <h4>Класс #${idx + 1}</h4>
        <button class="remove-btn" onclick="removeClass(${idx})">×</button>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Название</label>
          <input type="text" value="${c.name}" onchange="updateClass(${idx}, 'name', this.value)" required>
        </div>
        <div class="form-group">
          <label>Смена</label>
          <select onchange="updateClass(${idx}, 'shift', parseInt(this.value))">
            <option value="1" ${c.shift === 1 ? 'selected' : ''}>1 смена</option>
            ${shiftsCount === 2 ? `<option value="2" ${c.shift === 2 ? 'selected' : ''}>2 смена</option>` : ''}
          </select>
        </div>
      </div>
    </div>
  `).join('');
}

document.getElementById('shiftsCount')?.addEventListener('change', renderClasses);

function removeClass(idx) {
  wizardState.data.classes.splice(idx, 1);
  renderClasses();
}

function updateClass(idx, field, value) {
  wizardState.data.classes[idx][field] = value;
}

document.getElementById('addClassBtn')?.addEventListener('click', () => {
  wizardState.data.classes.push({
    id: `c${Date.now()}`,
    name: '',
    shift: 1
  });
  renderClasses();
});

function validateStep3() {
  if (wizardState.data.classes.length === 0) {
    alert('Добавьте хотя бы один класс');
    return false;
  }

  for (const c of wizardState.data.classes) {
    if (!c.name.trim()) {
      alert('Заполните названия всех классов');
      return false;
    }
  }

  return true;
}
