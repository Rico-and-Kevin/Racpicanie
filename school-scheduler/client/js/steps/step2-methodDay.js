function initStep2() {
  const checkbox = document.getElementById('hasMethodDays');
  const section = document.getElementById('methodDaysSection');

  checkbox.addEventListener('change', () => {
    section.style.display = checkbox.checked ? 'block' : 'none';
    if (checkbox.checked) {
      renderMethodDays();
    }
  });

  if (checkbox.checked) {
    renderMethodDays();
  }
}

function renderMethodDays() {
  const list = document.getElementById('methodDaysList');
  const days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

  list.innerHTML = '<div class="method-day-grid">' + wizardState.data.teachers.map((t, idx) => {
    const teacherDays = wizardState.data.methodDays[t.id] || [];
    return `
      <div class="method-day-item">
        <label>${t.fullName}</label>
        <div class="days-checkboxes">
          ${days.map((d, i) => `
            <label>
              <input type="checkbox" value="${i + 1}" ${teacherDays.includes(i + 1) ? 'checked' : ''}
                onchange="toggleMethodDay('${t.id}', ${i + 1}, this.checked)">
              ${d}
            </label>
          `).join('')}
        </div>
      </div>
    `;
  }).join('') + '</div>';
}

function toggleMethodDay(teacherId, day, checked) {
  if (!wizardState.data.methodDays[teacherId]) {
    wizardState.data.methodDays[teacherId] = [];
  }
  if (checked) {
    if (!wizardState.data.methodDays[teacherId].includes(day)) {
      wizardState.data.methodDays[teacherId].push(day);
    }
  } else {
    wizardState.data.methodDays[teacherId] = wizardState.data.methodDays[teacherId].filter(d => d !== day);
  }
}

function validateStep2() {
  return true;
}
