const DAYS_5 = [1, 2, 3, 4, 5]; // Пн..Пт
const DAYS_6 = [1, 2, 3, 4, 5, 6]; // Пн..Сб

export function solve(input) {
  const { assignments, timeslots, methodDays, classShift, workDays } = input;
  const DAYS = workDays === 6 ? DAYS_6 : DAYS_5;

  // 1. Раскладываем каждую assignment на N отдельных "задач" (уроков).
  const tasks = [];
  for (const a of assignments) {
    for (let i = 0; i < a.lessons_week; i++) {
      tasks.push({
        id: `${a.teacher_id}-${a.class_id}-${a.subject_id}-${i}`,
        teacherId: a.teacher_id,
        classId: a.class_id,
        subjectId: a.subject_id,
        isSubgroup: a.is_subgroup === 1,
        placed: null
      });
    }
  }

  // 2. Для каждой задачи строим домен — все допустимые (day, slot).
  const domains = new Map();
  for (const t of tasks) {
    const dom = [];
    const forbiddenDays = methodDays.get(t.teacherId) || new Set();
    const shift = classShift.get(t.classId);

    for (const d of DAYS) {
      if (forbiddenDays.has(d)) continue;
      for (const s of timeslots) {
        if (s.shift !== shift) continue;
        dom.push({ weekday: d, lessonNum: s.lesson_num });
      }
    }
    domains.set(t.id, dom);
  }

  // 3. Бэктрекинг.
  const state = {
    teacherBusy: new Map(),
    classBusy: new Map(),
    teacherDayLoad: new Map(),
    classDayLoad: new Map()
  };

  // Инициализация карт
  for (const a of assignments) {
    state.teacherBusy.set(a.teacher_id, new Set());
    state.classBusy.set(a.class_id, new Set());
    state.teacherDayLoad.set(a.teacher_id, {});
    state.classDayLoad.set(a.class_id, {});
  }

  // Сортируем задачи по размеру домена (MRV-эвристика).
  tasks.sort((a, b) => domains.get(a.id).length - domains.get(b.id).length);

  function isCompatible(task, slot) {
    const key = `${slot.weekday}-${slot.lessonNum}`;
    if (state.teacherBusy.get(task.teacherId)?.has(key)) return false;
    if (state.classBusy.get(task.classId)?.has(key)) return false;

    const tLoad = state.teacherDayLoad.get(task.teacherId)?.[slot.weekday] || 0;
    if (tLoad >= 10) return false;

    const cLoad = state.classDayLoad.get(task.classId)?.[slot.weekday] || 0;
    if (cLoad >= 8) return false;

    return true;
  }

  function place(task, slot) {
    const key = `${slot.weekday}-${slot.lessonNum}`;
    state.teacherBusy.get(task.teacherId).add(key);
    state.classBusy.get(task.classId).add(key);

    const tl = state.teacherDayLoad.get(task.teacherId);
    tl[slot.weekday] = (tl[slot.weekday] || 0) + 1;

    const cl = state.classDayLoad.get(task.classId);
    cl[slot.weekday] = (cl[slot.weekday] || 0) + 1;

    task.placed = slot;
  }

  function unplace(task, slot) {
    const key = `${slot.weekday}-${slot.lessonNum}`;
    state.teacherBusy.get(task.teacherId).delete(key);
    state.classBusy.get(task.classId).delete(key);

    state.teacherDayLoad.get(task.teacherId)[slot.weekday]--;
    state.classDayLoad.get(task.classId)[slot.weekday]--;

    task.placed = null;
  }

  function backtrack(i) {
    if (i === tasks.length) return true;

    const task = tasks[i];
    const sorted = [...domains.get(task.id)].sort((a, b) =>
      softScore(task, a) - softScore(task, b)
    );

    for (const slot of sorted) {
      if (!isCompatible(task, slot)) continue;
      place(task, slot);
      if (backtrack(i + 1)) return true;
      unplace(task, slot);
    }

    return false;
  }

  const ok = backtrack(0);

  if (!ok) {
    return {
      ok: false,
      reason: 'Невозможно разместить все уроки без конфликтов. Проверьте нагрузку учителей и доступность слотов.'
    };
  }

  return {
    ok: true,
    lessons: tasks.map(t => ({
      teacherId: t.teacherId,
      classId: t.classId,
      subjectId: t.subjectId,
      weekday: t.placed.weekday,
      lessonNum: t.placed.lessonNum,
      isSubgroup: t.isSubgroup,
      subgroupIdx: t.isSubgroup ? (t.id.endsWith('-0') ? 1 : 2) : null
    }))
  };
}

function softScore(task, slot) {
  return slot.lessonNum;
}
