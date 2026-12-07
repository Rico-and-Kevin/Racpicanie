import { db } from '../config/db.js';

export const ScheduleItemModel = {
  // Teachers
  insertTeacher(id, scheduleId, fullName) {
    return db.prepare('INSERT INTO teachers (id, schedule_id, full_name) VALUES (?, ?, ?)')
      .run(id, scheduleId, fullName);
  },
  listTeachers(scheduleId) {
    return db.prepare('SELECT * FROM teachers WHERE schedule_id = ?').all(scheduleId);
  },
  deleteTeachers(scheduleId) {
    return db.prepare('DELETE FROM teachers WHERE schedule_id = ?').run(scheduleId);
  },

  // Subjects
  insertSubject(id, scheduleId, name) {
    return db.prepare('INSERT INTO subjects (id, schedule_id, name) VALUES (?, ?, ?)')
      .run(id, scheduleId, name);
  },
  listSubjects(scheduleId) {
    return db.prepare('SELECT * FROM subjects WHERE schedule_id = ?').all(scheduleId);
  },
  deleteSubjects(scheduleId) {
    return db.prepare('DELETE FROM subjects WHERE schedule_id = ?').run(scheduleId);
  },

  // Classes
  insertClass(id, scheduleId, name, shift) {
    return db.prepare('INSERT INTO classes (id, schedule_id, name, shift) VALUES (?, ?, ?, ?)')
      .run(id, scheduleId, name, shift);
  },
  listClasses(scheduleId) {
    return db.prepare('SELECT * FROM classes WHERE schedule_id = ?').all(scheduleId);
  },
  deleteClasses(scheduleId) {
    return db.prepare('DELETE FROM classes WHERE schedule_id = ?').run(scheduleId);
  },

  // Assignments
  insertAssignment({ id, scheduleId, teacherId, classId, subjectId, lessonsWeek, isSubgroup }) {
    return db.prepare(`
      INSERT INTO assignments (id, schedule_id, teacher_id, class_id, subject_id, lessons_week, is_subgroup)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, scheduleId, teacherId, classId, subjectId, lessonsWeek, isSubgroup ? 1 : 0);
  },
  listAssignments(scheduleId) {
    return db.prepare('SELECT * FROM assignments WHERE schedule_id = ?').all(scheduleId);
  },
  deleteAssignments(scheduleId) {
    return db.prepare('DELETE FROM assignments WHERE schedule_id = ?').run(scheduleId);
  },

  // Timeslots
  insertTimeslot({ id, scheduleId, lessonNum, shift, startTime, endTime }) {
    return db.prepare(`
      INSERT INTO timeslots (id, schedule_id, lesson_num, shift, start_time, end_time)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, scheduleId, lessonNum, shift, startTime, endTime);
  },
  listTimeslots(scheduleId) {
    return db.prepare('SELECT * FROM timeslots WHERE schedule_id = ?').all(scheduleId);
  },
  deleteTimeslots(scheduleId) {
    return db.prepare('DELETE FROM timeslots WHERE schedule_id = ?').run(scheduleId);
  },

  // Method days
  insertMethodDay(teacherId, weekday) {
    return db.prepare('INSERT INTO method_days (teacher_id, weekday) VALUES (?, ?)')
      .run(teacherId, weekday);
  },
  listMethodDays(scheduleId) {
    return db.prepare(`
      SELECT teacher_id, weekday FROM method_days
      WHERE teacher_id IN (SELECT id FROM teachers WHERE schedule_id = ?)
    `).all(scheduleId);
  },
  deleteMethodDays(scheduleId) {
    return db.prepare(`
      DELETE FROM method_days WHERE teacher_id IN
      (SELECT id FROM teachers WHERE schedule_id = ?)
    `).run(scheduleId);
  },

  // Lessons (result)
  insertLesson({ id, scheduleId, teacherId, classId, subjectId, weekday, lessonNum, isSubgroup, subgroupIdx }) {
    return db.prepare(`
      INSERT INTO lessons (id, schedule_id, teacher_id, class_id, subject_id, weekday, lesson_num, is_subgroup, subgroup_idx)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, scheduleId, teacherId, classId, subjectId, weekday, lessonNum, isSubgroup ? 1 : 0, subgroupIdx);
  },
  listLessons(scheduleId) {
    return db.prepare('SELECT * FROM lessons WHERE schedule_id = ?').all(scheduleId);
  },
  deleteLessons(scheduleId) {
    return db.prepare('DELETE FROM lessons WHERE schedule_id = ?').run(scheduleId);
  },

  // Очистка всех связанных данных
  clearAll(scheduleId) {
    this.deleteLessons(scheduleId);
    this.deleteMethodDays(scheduleId);
    this.deleteTimeslots(scheduleId);
    this.deleteAssignments(scheduleId);
    this.deleteClasses(scheduleId);
    this.deleteSubjects(scheduleId);
    this.deleteTeachers(scheduleId);
  }
};
