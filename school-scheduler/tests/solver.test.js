import { test } from 'node:test';
import assert from 'node:assert';
import { solve } from '../server/services/solver.js';

test('solver: простой случай — один учитель, один класс', () => {
  const result = solve({
    assignments: [
      { teacher_id: 't1', class_id: 'c1', subject_id: 's1', lessons_week: 3, is_subgroup: 0 }
    ],
    timeslots: [
      { lesson_num: 1, shift: 1 },
      { lesson_num: 2, shift: 1 },
      { lesson_num: 3, shift: 1 }
    ],
    methodDays: new Map(),
    classShift: new Map([['c1', 1]]),
    workDays: 5
  });

  assert.strictEqual(result.ok, true);
  assert.strictEqual(result.lessons.length, 3);

  // Проверка: все уроки в разных слотах (учитель не может быть в двух местах)
  const slots = result.lessons.map(l => `${l.weekday}-${l.lessonNum}`);
  assert.strictEqual(new Set(slots).size, slots.length);
});

test('solver: конфликт — слишком много уроков', () => {
  // 12 уроков в неделю у одного учителя в одном классе, но слотов всего 10
  const result = solve({
    assignments: [
      { teacher_id: 't1', class_id: 'c1', subject_id: 's1', lessons_week: 12, is_subgroup: 0 }
    ],
    timeslots: [
      { lesson_num: 1, shift: 1 },
      { lesson_num: 2, shift: 1 }
    ],
    methodDays: new Map(),
    classShift: new Map([['c1', 1]]),
    workDays: 5
  });

  assert.strictEqual(result.ok, false);
  assert.ok(result.reason);
});

test('solver: методический день respected', () => {
  const result = solve({
    assignments: [
      { teacher_id: 't1', class_id: 'c1', subject_id: 's1', lessons_week: 4, is_subgroup: 0 }
    ],
    timeslots: [
      { lesson_num: 1, shift: 1 },
      { lesson_num: 2, shift: 1 }
    ],
    methodDays: new Map([['t1', new Set([1])]]), // Пн — выходной
    classShift: new Map([['c1', 1]]),
    workDays: 5
  });

  assert.strictEqual(result.ok, true);
  // Ни один урок не должен быть в понедельник (weekday=1)
  for (const l of result.lessons) {
    assert.notStrictEqual(l.weekday, 1);
  }
});

test('solver: учитель не может вести два класса одновременно', () => {
  const result = solve({
    assignments: [
      { teacher_id: 't1', class_id: 'c1', subject_id: 's1', lessons_week: 1, is_subgroup: 0 },
      { teacher_id: 't1', class_id: 'c2', subject_id: 's1', lessons_week: 1, is_subgroup: 0 }
    ],
    timeslots: [{ lesson_num: 1, shift: 1 }],
    methodDays: new Map(),
    classShift: new Map([['c1', 1], ['c2', 1]]),
    workDays: 5
  });

  assert.strictEqual(result.ok, true);
  const [l1, l2] = result.lessons;
  // Уроки должны быть в разные слоты
  assert.notStrictEqual(`${l1.weekday}-${l1.lessonNum}`, `${l2.weekday}-${l2.lessonNum}`);
});
