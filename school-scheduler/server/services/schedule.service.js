import { v4 as uuidv4 } from 'uuid';
import { ScheduleModel } from '../models/schedule.model.js';
import { ScheduleItemModel } from '../models/scheduleItem.model.js';
import { UserModel } from '../models/user.model.js';
import { solve } from './solver.js';

export const ScheduleService = {
  async create(userId, data) {
    const count = UserModel.countSchedules(userId);
    if (count >= 5) {
      throw new Error('Достигнут лимит расписаний (5). Удалите старое.');
    }

    const id = uuidv4();
    const { title, ...inputData } = data;
    const createdAt = Date.now();

    ScheduleModel.create({
      id,
      userId,
      title,
      createdAt,
      inputJson: JSON.stringify(inputData),
      status: 'draft'
    });

    this._saveItems(id, inputData);
    return id;
  },

  async update(scheduleId, userId, data) {
    const schedule = ScheduleModel.findByIdAndUser(scheduleId, userId);
    if (!schedule) {
      throw new Error('Расписание не найдено');
    }

    const { title, ...inputData } = data;
    ScheduleModel.update(scheduleId, {
      title,
      inputJson: JSON.stringify(inputData),
      status: 'draft'
    });

    ScheduleItemModel.clearAll(scheduleId);
    this._saveItems(scheduleId, inputData);
  },

  async generate(scheduleId, userId) {
    const schedule = ScheduleModel.findByIdAndUser(scheduleId, userId);
    if (!schedule) {
      throw new Error('Расписание не найдено');
    }

    const inputData = JSON.parse(schedule.input_json);
    const teachers = ScheduleItemModel.listTeachers(scheduleId);
    const classes = ScheduleItemModel.listClasses(scheduleId);
    const assignments = ScheduleItemModel.listAssignments(scheduleId);
    const timeslots = ScheduleItemModel.listTimeslots(scheduleId);

    const methodDays = new Map();
    const methodDaysRaw = ScheduleItemModel.listMethodDays(scheduleId);
    for (const md of methodDaysRaw) {
      if (!methodDays.has(md.teacher_id)) methodDays.set(md.teacher_id, new Set());
      methodDays.get(md.teacher_id).add(md.weekday);
    }

    const classShift = new Map();
    for (const cls of classes) classShift.set(cls.id, cls.shift);

    const result = solve({
      assignments,
      timeslots,
      methodDays,
      classShift,
      workDays: inputData.workDays
    });

    if (!result.ok) {
      ScheduleModel.updateStatus(scheduleId, 'conflict');
      throw new Error(result.reason || 'Конфликт ограничений');
    }

    ScheduleItemModel.deleteLessons(scheduleId);
    for (const lesson of result.lessons) {
      ScheduleItemModel.insertLesson({
        id: uuidv4(),
        scheduleId,
        teacherId: lesson.teacherId,
        classId: lesson.classId,
        subjectId: lesson.subjectId,
        weekday: lesson.weekday,
        lessonNum: lesson.lessonNum,
        isSubgroup: lesson.isSubgroup,
        subgroupIdx: lesson.subgroupIdx
      });
    }

    ScheduleModel.updateStatus(scheduleId, 'ok');
    return result.lessons;
  },

  _saveItems(scheduleId, data) {
    const { teachers = [], subjects = [], classes = [], assignments = [], timeslots = [], methodDays = {} } = data;

    for (const t of teachers) {
      ScheduleItemModel.insertTeacher(uuidv4(), scheduleId, t.fullName);
    }
    for (const s of subjects) {
      ScheduleItemModel.insertSubject(uuidv4(), scheduleId, s.name);
    }
    for (const c of classes) {
      ScheduleItemModel.insertClass(uuidv4(), scheduleId, c.name, c.shift);
    }
    for (const a of assignments) {
      ScheduleItemModel.insertAssignment({
        id: uuidv4(),
        scheduleId,
        teacherId: a.teacherId,
        classId: a.classId,
        subjectId: a.subjectId,
        lessonsWeek: a.lessonsWeek,
        isSubgroup: a.isSubgroup
      });
    }
    for (const ts of timeslots) {
      ScheduleItemModel.insertTimeslot({
        id: uuidv4(),
        scheduleId,
        lessonNum: ts.lessonNum,
        shift: ts.shift,
        startTime: ts.startTime,
        endTime: ts.endTime
      });
    }
    for (const [teacherId, days] of Object.entries(methodDays)) {
      for (const day of days) {
        ScheduleItemModel.insertMethodDay(teacherId, day);
      }
    }
  }
};
