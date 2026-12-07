import { v4 as uuidv4 } from 'uuid';
import { db } from '../config/db.js';
import { solve } from '../services/solver.js';
import { buildTeachersXlsx, buildClassesXlsx } from '../services/excelExporter.js';

export async function list(req, res, next) {
  try {
    const schedules = db.prepare(`
      SELECT id, title, created_at, status
      FROM schedules
      WHERE user_id = ?
      ORDER BY created_at DESC
    `).all(req.session.userId);

    res.json({ schedules });
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    // Проверяем лимит
    const count = db.prepare('SELECT COUNT(*) as cnt FROM schedules WHERE user_id = ?')
      .get(req.session.userId).cnt;

    if (count >= 5) {
      return res.status(403).json({ error: 'Достигнут лимит расписаний (5). Удалите старое.' });
    }

    const id = uuidv4();
    const { title, ...inputData } = req.body;
    const createdAt = Date.now();

    db.prepare(`
      INSERT INTO schedules (id, user_id, title, created_at, input_json, status)
      VALUES (?, ?, ?, ?, ?, 'draft')
    `).run(id, req.session.userId, title, createdAt, JSON.stringify(inputData));

    // Сохраняем связанные данные
    saveScheduleData(id, inputData);

    res.status(201).json({ id, message: 'Расписание создано' });
  } catch (err) {
    next(err);
  }
}

export async function get(req, res, next) {
  try {
    const schedule = db.prepare(`
      SELECT * FROM schedules WHERE id = ? AND user_id = ?
    `).get(req.params.id, req.session.userId);

    if (!schedule) {
      return res.status(404).json({ error: 'Расписание не найдено' });
    }

    const inputData = JSON.parse(schedule.input_json);
    const lessons = db.prepare('SELECT * FROM lessons WHERE schedule_id = ?').all(schedule.id);

    res.json({
      schedule: { ...schedule, input_json: inputData },
      lessons
    });
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const schedule = db.prepare('SELECT id FROM schedules WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.session.userId);

    if (!schedule) {
      return res.status(404).json({ error: 'Расписание не найдено' });
    }

    const { title, ...inputData } = req.body;

    db.prepare('UPDATE schedules SET title = ?, input_json = ?, status = ? WHERE id = ?')
      .run(title, JSON.stringify(inputData), 'draft', schedule.id);

    // Удаляем старые данные и сохраняем новые
    db.prepare('DELETE FROM teachers WHERE schedule_id = ?').run(schedule.id);
    db.prepare('DELETE FROM subjects WHERE schedule_id = ?').run(schedule.id);
    db.prepare('DELETE FROM classes WHERE schedule_id = ?').run(schedule.id);
    db.prepare('DELETE FROM assignments WHERE schedule_id = ?').run(schedule.id);
    db.prepare('DELETE FROM timeslots WHERE schedule_id = ?').run(schedule.id);
    db.prepare('DELETE FROM method_days WHERE teacher_id IN (SELECT id FROM teachers WHERE schedule_id = ?)').run(schedule.id);
    db.prepare('DELETE FROM lessons WHERE schedule_id = ?').run(schedule.id);

    saveScheduleData(schedule.id, inputData);

    res.json({ message: 'Расписание обновлено' });
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    const result = db.prepare('DELETE FROM schedules WHERE id = ? AND user_id = ?')
      .run(req.params.id, req.session.userId);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Расписание не найдено' });
    }

    res.json({ message: 'Расписание удалено' });
  } catch (err) {
    next(err);
  }
}

export async function generate(req, res, next) {
  try {
    const schedule = db.prepare('SELECT * FROM schedules WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.session.userId);

    if (!schedule) {
      return res.status(404).json({ error: 'Расписание не найдено' });
    }

    const inputData = JSON.parse(schedule.input_json);

    // Подготавливаем данные для солвера
    const teachers = db.prepare('SELECT * FROM teachers WHERE schedule_id = ?').all(schedule.id);
    const classes = db.prepare('SELECT * FROM classes WHERE schedule_id = ?').all(schedule.id);
    const assignments = db.prepare('SELECT * FROM assignments WHERE schedule_id = ?').all(schedule.id);
    const timeslots = db.prepare('SELECT * FROM timeslots WHERE schedule_id = ?').all(schedule.id);

    const methodDays = new Map();
    const methodDaysRaw = db.prepare(`
      SELECT teacher_id, weekday FROM method_days
      WHERE teacher_id IN (SELECT id FROM teachers WHERE schedule_id = ?)
    `).all(schedule.id);

    for (const md of methodDaysRaw) {
      if (!methodDays.has(md.teacher_id)) {
        methodDays.set(md.teacher_id, new Set());
      }
      methodDays.get(md.teacher_id).add(md.weekday);
    }

    const classShift = new Map();
    for (const cls of classes) {
      classShift.set(cls.id, cls.shift);
    }

    // Запускаем солвер
    const result = solve({
      assignments,
      timeslots,
      methodDays,
      classShift,
      workDays: inputData.workDays
    });

    if (!result.ok) {
      db.prepare('UPDATE schedules SET status = ? WHERE id = ?').run('conflict', schedule.id);
      return res.status(409).json({
        error: 'Не удалось построить расписание',
        reason: result.reason || 'Конфликт ограничений'
      });
    }

    // Сохраняем результат
    db.prepare('DELETE FROM lessons WHERE schedule_id = ?').run(schedule.id);

    const insertLesson = db.prepare(`
      INSERT INTO lessons (id, schedule_id, teacher_id, class_id, subject_id, weekday, lesson_num, is_subgroup, subgroup_idx)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const lesson of result.lessons) {
      insertLesson.run(
        uuidv4(),
        schedule.id,
        lesson.teacherId,
        lesson.classId,
        lesson.subjectId,
        lesson.weekday,
        lesson.lessonNum,
        lesson.isSubgroup ? 1 : 0,
        lesson.subgroupIdx || null
      );
    }

    db.prepare('UPDATE schedules SET status = ? WHERE id = ?').run('ok', schedule.id);

    res.json({ message: 'Расписание сгенерировано', lessons: result.lessons });
  } catch (err) {
    next(err);
  }
}

export async function exportTeachers(req, res, next) {
  try {
    const schedule = db.prepare('SELECT * FROM schedules WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.session.userId);

    if (!schedule || schedule.status !== 'ok') {
      return res.status(404).json({ error: 'Расписание не найдено или не сгенерировано' });
    }

    const lessons = db.prepare('SELECT * FROM lessons WHERE schedule_id = ?').all(schedule.id);
    const teachers = db.prepare('SELECT * FROM teachers WHERE schedule_id = ?').all(schedule.id);
    const classes = db.prepare('SELECT * FROM classes WHERE schedule_id = ?').all(schedule.id);
    const subjects = db.prepare('SELECT * FROM subjects WHERE schedule_id = ?').all(schedule.id);
    const timeslots = db.prepare('SELECT * FROM timeslots WHERE schedule_id = ?').all(schedule.id);

    const buf = await buildTeachersXlsx({ lessons, teachers, classes, subjects, timeslots });

    const date = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="schedule_teachers_${date}.xlsx"`);
    res.send(Buffer.from(buf));
  } catch (err) {
    next(err);
  }
}

export async function exportClasses(req, res, next) {
  try {
    const schedule = db.prepare('SELECT * FROM schedules WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.session.userId);

    if (!schedule || schedule.status !== 'ok') {
      return res.status(404).json({ error: 'Расписание не найдено или не сгенерировано' });
    }

    const lessons = db.prepare('SELECT * FROM lessons WHERE schedule_id = ?').all(schedule.id);
    const teachers = db.prepare('SELECT * FROM teachers WHERE schedule_id = ?').all(schedule.id);
    const classes = db.prepare('SELECT * FROM classes WHERE schedule_id = ?').all(schedule.id);
    const subjects = db.prepare('SELECT * FROM subjects WHERE schedule_id = ?').all(schedule.id);
    const timeslots = db.prepare('SELECT * FROM timeslots WHERE schedule_id = ?').all(schedule.id);

    const buf = await buildClassesXlsx({ lessons, teachers, classes, subjects, timeslots });

    const date = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="schedule_classes_${date}.xlsx"`);
    res.send(Buffer.from(buf));
  } catch (err) {
    next(err);
  }
}

// Вспомогательная функция для сохранения связанных данных
function saveScheduleData(scheduleId, data) {
  const { teachers, subjects, classes, assignments, timeslots, methodDays } = data;

  // Учителя
  const insertTeacher = db.prepare(`
    INSERT INTO teachers (id, schedule_id, full_name) VALUES (?, ?, ?)
  `);
  for (const t of teachers) {
    insertTeacher.run(uuidv4(), scheduleId, t.fullName);
  }

  // Предметы
  const insertSubject = db.prepare(`
    INSERT INTO subjects (id, schedule_id, name) VALUES (?, ?, ?)
  `);
  for (const s of subjects) {
    insertSubject.run(uuidv4(), scheduleId, s.name);
  }

  // Классы
  const insertClass = db.prepare(`
    INSERT INTO classes (id, schedule_id, name, shift) VALUES (?, ?, ?, ?)
  `);
  for (const c of classes) {
    insertClass.run(uuidv4(), scheduleId, c.name, c.shift);
  }

  // Назначения
  const insertAssignment = db.prepare(`
    INSERT INTO assignments (id, schedule_id, teacher_id, class_id, subject_id, lessons_week, is_subgroup)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  for (const a of assignments) {
    insertAssignment.run(uuidv4(), scheduleId, a.teacherId, a.classId, a.subjectId, a.lessonsWeek, a.isSubgroup ? 1 : 0);
  }

  // Временные слоты
  const insertTimeslot = db.prepare(`
    INSERT INTO timeslots (id, schedule_id, lesson_num, shift, start_time, end_time)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  for (const ts of timeslots) {
    insertTimeslot.run(uuidv4(), scheduleId, ts.lessonNum, ts.shift, ts.startTime, ts.endTime);
  }

  // Методические дни
  const insertMethodDay = db.prepare(`
    INSERT INTO method_days (teacher_id, weekday) VALUES (?, ?)
  `);
  for (const [teacherId, days] of Object.entries(methodDays)) {
    for (const day of days) {
      insertMethodDay.run(teacherId, day);
    }
  }
}
