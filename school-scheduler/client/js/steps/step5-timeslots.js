function initStep5() {
  renderTimeslots();
}

function renderTimeslots() {
  const section = document.getElementById('timeslotsSection');
  const shiftsCount = parseInt(document.getElementById('shiftsCount').value);

  let html = '';
  for (let shift = 1; shift <= shiftsCount; shift++) {
    const shiftSlots = wizardState.data.timeslots.filter(t => t.shift === shift);
    
    html += `
      <div class="timeslot-group">
        <h4>${shift} смена</h4>
        <div id="timeslots-${shift}">
          ${shiftSlots.map((slot, idx) => `
            <div class="timeslot-row">
              <span>Урок ${idx + 1}</span>
              <input type="time" value="${slot.startTime}" 
                onchange="updateTimeslot(${shift}, ${idx}, 'startTime', this.value)">
              <input type="time" value="${slot.endTime}" 
                onchange="updateTimeslot(${shift}, ${idx}, 'endTime', this.value)">
              <button class="remove-btn" onclick="removeTimeslot(${shift}, ${idx})">×</button>
            </div>
          `).join('')}
        </div>
        <button class="btn btn-secondary btn-sm" onclick="addTimeslot(${shift})">+ Добавить урок</button>
      </div>
    `;
  }

  section.innerHTML = html;
}

function addTimeslot(shift) {
  const shiftSlots = wizardState.data.timeslots.filter(t => t.shift === shift);
  const lastSlot = shiftSlots[shiftSlots.length - 1];
  
  let startTime = '08:00';
  let endTime = '08:45';
  
  if (lastSlot) {
    const [h, m] = lastSlot.endTime.split(':').map(Number);
    const totalMinutes = h * 60 + m + 10; // 10 минут перерыв
    startTime = `${String(Math.floor(totalMinutes / 60)).padStart(2, '0')}:${String(totalMinutes % 60).padStart(2, '0')}`;
    endTime = `${String(Math.floor((totalMinutes + 45) / 60)).padStart(2, '0')}:${String((totalMinutes + 45) % 60).padStart(2, '0')}`;
  }

  wizardState.data.timeslots.push({
    id: `ts${Date.now()}`,
    lessonNum: shiftSlots.length + 1,
    shift,
    startTime,
    endTime
  });

  renderTimeslots();
}

function removeTimeslot(shift, idx) {
  const shiftSlots = wizardState.data.timeslots.filter(t => t.shift === shift);
  const slotToRemove = shiftSlots[idx];
  wizardState.data.timeslots = wizardState.data.timeslots.filter(t => t.id !== slotToRemove.id);
  
  // Пересчитываем номера уроков
  const remaining = wizardState.data.timeslots.filter(t => t.shift === shift);
  remaining.forEach((t, i) => t.lessonNum = i + 1);
  
  renderTimeslots();
}

function updateTimeslot(shift, idx, field, value) {
  const shiftSlots = wizardState.data.timeslots.filter(t => t.shift === shift);
  shiftSlots[idx][field] = value;
}

function validateStep5() {
  const shiftsCount = parseInt(document.getElementById('shiftsCount').value);
  
  for (let shift = 1; shift <= shiftsCount; shift++) {
    const shiftSlots = wizardState.data.timeslots.filter(t => t.shift === shift);
    if (shiftSlots.length === 0) {
      alert(`Добавьте хотя бы один урок для ${shift} смены`);
      return false;
    }
  }

  return true;
}
