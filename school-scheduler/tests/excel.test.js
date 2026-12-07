import { test } from 'node:test';
import assert from 'node:assert';
import { buildTeachersXlsx, buildClassesXlsx } from '../server/services/excelExporter.js';
import ExcelJS from 'exceljs';

const sampleData = {
  lessons: [
    { teacher_id: 't1', class_id: 'c1', subject_id: 's1', weekday: 1, lesson_num: 1 },
    { teacher_id: 't1', class_id: 'c1', subject_id: 's1', weekday: 2, lesson_num: 2 }
  ],
  teachers: [{ id: 't1', full_name: 'Иванов И.И.' }],
  classes: [{ id: 'c1', name: '5А', shift: 1 }],
  subjects: [{ id: 's1', name: 'Математика' }],
  timeslots: [
    { lesson_num: 1, shift: 1, start_time: '08:30', end_time: '09:15' },
    { lesson_num: 2, shift: 1, start_time: '09:25', end_time: '10:10' }
  ]
};

test('buildTeachersXlsx: создаёт валидный XLSX', async () => {
  const buf = await buildTeachersXlsx(sampleData);
  assert.ok(buf instanceof Buffer);
  assert.ok(buf.length > 0);

  // Проверяем, что это валидный XLSX
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf);
  assert.strictEqual(wb.worksheets.length, 1);
  assert.strictEqual(wb.worksheets[0].name, 'Учителя');
});

test('buildClassesXlsx: создаёт валидный XLSX', async () => {
  const buf = await buildClassesXlsx(sampleData);
  assert.ok(buf instanceof Buffer);
  assert.ok(buf.length > 0);

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf);
  assert.strictEqual(wb.worksheets.length, 1);
  assert.strictEqual(wb.worksheets[0].name, 'Классы');
});
