function initStep6() {
  renderSummary();
}

function renderSummary() {
  const summary = document.getElementById('summarySection');
  
  summary.innerHTML = `
    <div class="summary-section">
      <h3>Основные параметры</h3>
      <p><strong>Название:</strong> ${wizardState.data.title}</p>
      <p><strong>Учебных дней:</strong> ${wizardState.data.workDays}</p>
    </div>

    <div class="summary-section">
      <h3>Предметы (${wizardState.data.subjects.length})</h3>
      <p>${wizardState.data.subjects.join(', ')}</p>
    </div>

    <div class="summary-section">
      <h3>Учителя (${wizardState.data.teachers.length})</h3>
      ${wizardState.data.teachers.map(t => `
        <p><strong>${t.fullName}:</strong> ${t.subjects.join(', ')}</p>
      `).join('')}
    </div>

    <div class="summary-section">
      <h3>Классы (${wizardState.data.classes.length})</h3>
      ${wizardState.data.classes.map(c => `
        <p><strong>${c.name}</strong> — ${c.shift} смена</p>
      `).join('')}
    </div>

    <div class="summary-section">
      <h3>Назначения (${wizardState.data.assignments.length})</h3>
      ${wizardState.data.assignments.map(a => {
        const teacher = wizardState.data.teachers.find(t => t.id === a.teacherId);
        const cls = wizardState.data.classes.find(c => c.id === a.classId);
        return `<p>${teacher?.fullName} → ${cls?.name} (${a.subjectId}): ${a.lessonsWeek} ур./нед${a.isSubgroup ? ' (подгруппа)' : ''}</p>`;
      }).join('')}
    </div>

    <div class="summary-section">
      <h3>Время уроков</h3>
      ${[1, 2].map(shift => {
        const slots = wizardState.data.timeslots.filter(t => t.shift === shift);
        if (slots.length === 0) return '';
        return `
          <p><strong>${shift} смена:</strong> ${slots.length} уроков</p>
          <p>${slots.map(s => `${s.lessonNum}: ${s.startTime}-${s.endTime}`).join(', ')}</p>
        `;
      }).join('')}
    </div>
  `;
}

document.getElementById('generateBtn')?.addEventListener('click', async () => {
  const btn = document.getElementById('generateBtn');
  const btnText = btn.querySelector('.btn-text');
  const btnLoader = btn.querySelector('.btn-loader');
  const resultDiv = document.getElementById('generateResult');

  btn.disabled = true;
  btnText.style.display = 'none';
  btnLoader.style.display = 'inline';

  try {
    // Преобразуем данные для API
    const apiData = {
      title: wizardState.data.title,
      workDays: wizardState.data.workDays,
      teachers: wizardState.data.teachers.map(t => ({ fullName: t.fullName })),
      subjects: wizardState.data.subjects.map(s => ({ name: s })),
      classes: wizardState.data.classes,
      assignments: wizardState.data.assignments.map(a => {
        const teacher = wizardState.data.teachers.find(t => t.id === a.teacherId);
        const teacherIdx = wizardState.data.teachers.indexOf(teacher);
        const subjectIdx = wizardState.data.subjects.indexOf(a.subjectId);
        return {
          teacherId: `t${teacherIdx}`,
          classId: a.classId,
          subjectId: `s${subjectIdx}`,
          lessonsWeek: a.lessonsWeek,
          isSubgroup: a.isSubgroup
        };
      }),
      timeslots: wizardState.data.timeslots,
      methodDays: wizardState.data.methodDays
    };

    // Создаём расписание
    const { id } = await apiRequest('/schedules', {
      method: 'POST',
      body: apiData
    });

    // Генерируем
    await apiRequest(`/schedules/${id}/generate`, { method: 'POST' });

    resultDiv.innerHTML = `
      <div class="alert alert-success">
        <h3>✅ Расписание успешно сгенерировано!</h3>
        <p>Перенаправление на страницу просмотра...</p>
      </div>
    `;
    resultDiv.style.display = 'block';

    setTimeout(() => {
      window.location.href = `view.html?id=${id}`;
    }, 2000);

  } catch (err) {
    resultDiv.innerHTML = `
      <div class="alert alert-error">
        <h3>❌ Ошибка генерации</h3>
        <p>${err.message}</p>
        <p>Проверьте введённые данные и попробуйте снова.</p>
      </div>
    `;
    resultDiv.style.display = 'block';
  } finally {
    btn.disabled = false;
    btnText.style.display = 'inline';
    btnLoader.style.display = 'none';
  }
});
