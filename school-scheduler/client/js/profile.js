async function loadSchedules() {
  try {
    const user = await checkAuth();
    if (!user) {
      window.location.href = 'login.html';
      return;
    }

    document.getElementById('userName').textContent = user.displayName || user.email;

    const { schedules } = await apiRequest('/schedules');
    const count = schedules.length;
    document.getElementById('scheduleCount').textContent = count;

    const createBtn = document.getElementById('createBtn');
    if (count >= 5) {
      createBtn.style.display = 'none';
      alert('Достигнут лимит расписаний (5). Удалите старое, чтобы создать новое.');
    }

    const listEl = document.getElementById('schedulesList');
    const emptyEl = document.getElementById('emptyState');

    if (schedules.length === 0) {
      emptyEl.style.display = 'block';
      return;
    }

    emptyEl.style.display = 'none';
    listEl.innerHTML = schedules.map(s => {
      const date = new Date(s.created_at).toLocaleDateString('ru-RU');
      const statusText = {
        draft: 'Черновик',
        ok: 'Готово',
        conflict: 'Конфликт'
      }[s.status];

      return `
        <div class="schedule-card">
          <div class="schedule-card-header">
            <div>
              <div class="schedule-card-title">${s.title}</div>
              <div class="schedule-card-date">${date}</div>
            </div>
            <span class="schedule-card-status status-${s.status}">${statusText}</span>
          </div>
          <div class="schedule-card-actions">
            <a href="view.html?id=${s.id}" class="btn btn-primary btn-sm">Открыть</a>
            <button class="btn btn-outline btn-sm" onclick="deleteSchedule('${s.id}')">Удалить</button>
          </div>
        </div>
      `;
    }).join('');
  } catch (err) {
    alert('Ошибка загрузки: ' + err.message);
  }
}

async function deleteSchedule(id) {
  if (!confirm('Удалить расписание?')) return;

  try {
    await apiRequest(`/schedules/${id}`, { method: 'DELETE' });
    loadSchedules();
  } catch (err) {
    alert('Ошибка удаления: ' + err.message);
  }
}

document.getElementById('logoutBtn')?.addEventListener('click', async () => {
  await apiRequest('/auth/logout', { method: 'POST' });
  window.location.href = 'login.html';
});

loadSchedules();
