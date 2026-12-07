function initStep1() {
  renderSubjects();
  renderTeachers();
}

function renderSubjects() {
  const list = document.getElementById('subjectsList');
  list.innerHTML = wizardState.data.subjects.map(s => `
    <span class="tag">
      ${s}
      <span class="tag-remove" onclick="removeSubject('${s}')">×</span>
    </span>
  `).join('');
}

function removeSubject(name) {
  wizardState.data.subjects = wizardState.data.subjects.filter(s => s !== name);
  renderSubjects();
}

document.getElementById('addSubjectBtn')?.addEventListener('click', () => {
  const input = document.getElementById('newSubject');
  const name = input.value.trim();
  if (name && !wizardState.data.subjects.includes(name)) {
    wizardState.data.subjects.push(name);
    renderSubjects();
    input.value = '';
  }
});

function renderTeachers() {
  const list = document.getElementById('teachersList');
  list.innerHTML = wizardState.data.teachers.map((t, idx) => `
    <div class="teacher-card">
      <div class="teacher-card-header">
        <h4>Учитель #${idx + 1}</h4>
        <button class="remove-btn" onclick="removeTeacher(${idx})">×</button>
      </div>
      <div class="form-group">
        <label>ФИО</label>
        <input type="text" value="${t.fullName}" onchange="updateTeacher(${idx}, 'fullName', this.value)" required>
      </div>
      <div class="form-group">
        <label>Предметы (выберите несколько)</label>
        <div class="checkbox-group">
          ${wizardState.data.subjects.map(s => `
            <label>
              <input type="checkbox" value="${s}" ${t.subjects.includes(s) ? 'checked' : ''} 
                onchange="toggleTeacherSubject(${idx}, '${s}', this.checked)">
              ${s}
            </label>
          `).join('')}
        </div>
      </div>
    </div>
  `).join('');
}

function removeTeacher(idx) {
  wizardState.data.teachers.splice(idx, 1);
  renderTeachers();
}

function updateTeacher(idx, field, value) {
  wizardState.data.teachers[idx][field] = value;
}

function toggleTeacherSubject(teacherIdx, subject, checked) {
  const teacher = wizardState.data.teachers[teacherIdx];
  if (checked) {
    if (!teacher.subjects.includes(subject)) {
      teacher.subjects.push(subject);
    }
  } else {
    teacher.subjects = teacher.subjects.filter(s => s !== subject);
  }
}

document.getElementById('addTeacherBtn')?.addEventListener('click', () => {
  wizardState.data.teachers.push({
    id: `t${Date.now()}`,
    fullName: '',
    subjects: []
  });
  renderTeachers();
});

function validateStep1() {
  wizardState.data.title = document.getElementById('scheduleTitle').value.trim();
  wizardState.data.workDays = parseInt(document.getElementById('workDays').value);

  if (!wizardState.data.title) {
    alert('Введите название расписания');
    return false;
  }

  if (wizardState.data.subjects.length === 0) {
    alert('Добавьте хотя бы один предмет');
    return false;
  }

  if (wizardState.data.teachers.length === 0) {
    alert('Добавьте хотя бы одного учителя');
    return false;
  }

  for (const t of wizardState.data.teachers) {
    if (!t.fullName.trim()) {
      alert('Заполните ФИО всех учителей');
      return false;
    }
    if (t.subjects.length === 0) {
      alert(`Учитель ${t.fullName} не ведёт ни одного предмета`);
      return false;
    }
  }

  return true;
}
