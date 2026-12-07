let scheduleId = null;
let scheduleData = null;

async function loadSchedule() {
  const urlParams = new URLSearchParams(window.location.search);
  scheduleId = urlParams.get('id');

  if (!scheduleId) {
    window.location.href = 'profile.html';
    return;
  }

  try {
    const user = await checkAuth();
    if (!user) {
      window.location.href = 'login.html';
      return;
    }

    const { schedule, lessons } = await apiRequest(`/schedules/${scheduleId}`);
    scheduleData = { ...schedule.input_json, lessons };

    document.getElementById('scheduleTitle').textContent = schedule.title;

    renderTeachersSchedule();
    renderClassesSchedule();
  } catch (err) {
    alert('Ошибка загрузки: ' + err.message);
    window.location.href = 'profile.html';
  }
}

function renderTeachersSchedule() {
  const container = document.getElementById('teachersSchedule');
  const { teachers, subjects, classes, lessons, workDays } = scheduleData;

  const days = workDays === 6 
    ? ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']
    : ['Пн', 'Вт', 'Ср', 'Чт', 'Пт'];

  let html = '<table class="schedule-table"><thead><tr><th>Учитель</th>';
  days.forEach(d => html += `<th>${d}</th>`);
  html += '</tr></thead><tbody>';

  teachers.forEach((teacher, idx) => {
    html += `<tr><td>${teacher.fullName}</td>`;
    
    for (let day = 1; day <= workDays; day++) {
      const dayLessons = lessons.filter(l => 
        l.teacherId === `t${idx}` && l.weekday === day
      ).sort((a, b) => a.lessonNum - b.lessonNum);

      html += '<td class="lesson-cell">';
      dayLessons.forEach(l => {
        const cls = classes.find(c => c.id === l.classId);
        const sub = subjects.find(s => s.id === l.subjectId || s.name === l.subjectId);
        const subName = sub?.name || l.subjectId;
        html += `<span class="lesson-item">${cls?.name || '?'} ${subName} ур.${l.lessonNum}</span>`;
      });
      html += '</td>';
    }
    
    html += '</tr>';
  });

  html += '</tbody></table>';
  container.innerHTML = html;
}

function renderClassesSchedule() {
  const container = document.getElementById('classesSchedule');
  const { classes, teachers, subjects, lessons, timeslots, workDays } = scheduleData;

  const days = workDays === 6 
    ? ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']
    : ['Пн', 'Вт', 'Ср', 'Чт', 'Пт'];

  let html = '<table class="schedule-table"><thead><tr><th>Класс</th><th>Урок</th><th>Время</th>';
  days.forEach(d => html += `<th>${d}</th>`);
  html += '</tr></thead><tbody>';

  classes.forEach(cls => {
    const classSlots = timeslots.filter(t => t.shift === cls.shift).sort((a, b) => a.lessonNum - b.lessonNum);
    const startRow = html.split('<tr>').length;

    classSlots.forEach((slot, slotIdx) => {
      html += '<tr>';
      
      if (slotIdx === 0) {
        html += `<td class="class-cell" rowspan="${classSlots.length}">${cls.name}</td>`;
      }
      
      html += `<td class="time-cell">${slot.lessonNum}</td>`;
      html += `<td class="time-cell">${slot.startTime}-${slot.endTime}</td>`;

      for (let day = 1; day <= workDays; day++) {
        const dayLessons = lessons.filter(l => 
          l.classId === cls.id && l.weekday === day && l.lessonNum === slot.lessonNum
        );

        html += '<td class="lesson-cell">';
        if (dayLessons.length > 0) {
          const subs = dayLessons.map(l => {
            const teacher = teachers.find(t => t.id === l.teacherId);
            const subject = subjects.find(s => s.id === l.subjectId || s.name === l.subjectId);
            return `${subject?.name || l.subjectId} (${teacher?.fullName || '?'})`;
          });
          html += subs.join('<br>');
        }
        html += '</td>';
      }

      html += '</tr>';
    });
  });

  html += '</tbody></table>';
  container.innerHTML = html;
}

// Переключение вкладок
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    
    tab.classList.add('active');
    document.querySelector(`.tab-content[data-tab="${tab.dataset.tab}"]`).classList.add('active');
  });
});

// Скачивание Excel
document.getElementById('downloadTeachersBtn')?.addEventListener('click', () => {
  window.location.href = `${API_URL}/schedules/${scheduleId}/export/teachers`;
});

document.getElementById('downloadClassesBtn')?.addEventListener('click', () => {
  window.location.href = `${API_URL}/schedules/${scheduleId}/export/classes`;
});

document.getElementById('editBtn')?.addEventListener('click', () => {
  // TODO: Реализовать редактирование
  alert('Редактирование пока не реализовано. Создайте новое расписание.');
});

loadSchedule();
