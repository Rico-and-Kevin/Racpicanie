function initStep4() {
  renderAssignments();
}

function renderAssignments() {
  const list = document.getElementById('assignmentsList');

  list.innerHTML = wizardState.data.assignments.map((a, idx) => {
    const teacher = wizardState.data.teachers.find(t => t.id === a.teacherId);
    const availableSubjects = teacher ? teacher.subjects : [];

    return `
      <div class="assignment-card">
        <div class="assignment-card-header">
          <h4>Назначение #${idx + 1}</h4>
          <button class="remove-btn" onclick="removeAssignment(${idx})">×</button>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Учитель</label>
            <select onchange="updateAssignment(${idx}, 'teacherId', this.value)">
              <option value="">Выберите учителя</option>
              ${wizardState.data.teachers.map(t => `
                <option value="${t.id}" ${a.teacherId === t.id ? 'selected' : ''}>${t.fullName}</option>
              `).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Класс</label>
            <select onchange="updateAssignment(${idx}, 'classId', this.value)">
              <option value="">Выберите класс</option>
              ${wizardState.data.classes.map(c => `
                <option value="${c.id}" ${a.classId === c.id ? 'selected' : ''}>${c.name}</option>
              `).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Предмет</label>
            <select onchange="updateAssignment(${idx}, 'subjectId', this.value)">
              <option value="">Выберите предмет</option>
              ${availableSubjects.map(s => {
                const subject = wizardState.data.subjects.find(sub => sub === s);
                const subjectId = s;
                return `<option value="${subjectId}" ${a.subjectId === subjectId ? 'selected' : ''}>${s}</option>`;
              }).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Уроков в неделю</label>
            <input type="number" min="1" max="20" value="${a.lessonsWeek}" 
              onchange="updateAssignment(${idx}, 'lessonsWeek', parseInt(this.value))">
          </div>
        </div>
        <div class="checkbox-group">
          <label>
            <input type="checkbox" ${a.isSubgroup ? 'checked' : ''} 
              onchange="updateAssignment(${idx}, 'isSubgroup', this.checked)">
            Подгруппа (Английский/Информатика/Технология)
          </label>
        </div>
      </div>
    `;
  }).join('');
}

function removeAssignment(idx) {
  wizardState.data.assignments.splice(idx, 1);
  renderAssignments();
}

function updateAssignment(idx, field, value) {
  wizardState.data.assignments[idx][field] = value;
  if (field === 'teacherId') {
    wizardState.data.assignments[idx].subjectId = '';
    renderAssignments();
  }
}

document.getElementById('addAssignmentBtn')?.addEventListener('click', () => {
  wizardState.data.assignments.push({
    id: `a${Date.now()}`,
    teacherId: '',
    classId: '',
    subjectId: '',
    lessonsWeek: 1,
    isSubgroup: false
  });
  renderAssignments();
});

function validateStep4() {
  if (wizardState.data.assignments.length === 0) {
    alert('Добавьте хотя бы одно назначение');
    return false;
  }

  for (const a of wizardState.data.assignments) {
    if (!a.teacherId || !a.classId || !a.subjectId) {
      alert('Заполните все поля назначений');
      return false;
    }
    if (a.lessonsWeek < 1) {
      alert('Количество уроков должно быть больше 0');
      return false;
    }
  }

  return true;
}
