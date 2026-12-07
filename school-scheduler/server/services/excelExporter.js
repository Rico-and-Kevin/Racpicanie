import ExcelJS from 'exceljs';

const DAYS_RU_5 = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт'];
const DAYS_RU_6 = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

export async function buildTeachersXlsx({ lessons, teachers, classes, subjects, timeslots }) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Учителя');

  const workDays = Math.max(...lessons.map(l => l.weekday));
  const DAYS_RU = workDays === 6 ? DAYS_RU_6 : DAYS_RU_5;

  ws.getRow(1).values = ['Учитель', ...DAYS_RU];
  ws.getRow(1).font = { bold: true };
  ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF7C3AED' } };
  ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

  const byTeacher = new Map();
  for (const l of lessons) {
    if (!byTeacher.has(l.teacher_id)) byTeacher.set(l.teacher_id, []);
    byTeacher.get(l.teacher_id).push(l);
  }

  let rowIdx = 2;
  for (const t of teachers) {
    const list = byTeacher.get(t.id) || [];
    const byDay = {};
    for (const d of DAYS_RU.map((_, i) => i + 1)) byDay[d] = [];
    for (const l of list) byDay[l.weekday].push(l);

    const cells = [];
    for (const d of DAYS_RU.map((_, i) => i + 1)) {
      const dayLessons = byDay[d]
        .sort((a, b) => a.lesson_num - b.lesson_num)
        .map(l => {
          const cls = classes.find(c => c.id === l.class_id);
          const sub = subjects.find(s => s.id === l.subject_id);
          return `${cls?.name || '?'} ${sub?.name || '?'} ур.${l.lesson_num}`;
        });
      cells.push(dayLessons.join('\n'));
    }

    ws.getRow(rowIdx).values = [t.full_name, ...cells];
    ws.getRow(rowIdx).alignment = { vertical: 'top', wrapText: true };
    rowIdx++;
  }

  ws.columns = [
    { width: 28 },
    ...DAYS_RU.map(() => ({ width: 22 }))
  ];

  const buf = await wb.xlsx.writeBuffer();
  return buf;
}

export async function buildClassesXlsx({ lessons, teachers, classes, subjects, timeslots }) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Классы');

  const workDays = Math.max(...lessons.map(l => l.weekday));
  const DAYS_RU = workDays === 6 ? DAYS_RU_6 : DAYS_RU_5;

  ws.getRow(1).values = ['Класс', 'Урок', 'Время', ...DAYS_RU];
  ws.getRow(1).font = { bold: true };
  ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF7C3AED' } };
  ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

  let rowIdx = 2;
  for (const cls of classes) {
    const slotsForShift = timeslots
      .filter(t => t.shift === cls.shift)
      .sort((a, b) => a.lesson_num - b.lesson_num);

    const startRow = rowIdx;

    for (const slot of slotsForShift) {
      const cells = [1, 2, 3, 4, 5, 6].slice(0, workDays).map(day => {
        const dayLessons = lessons.filter(l =>
          l.class_id === cls.id && l.weekday === day && l.lesson_num === slot.lesson_num
        );
        if (!dayLessons.length) return '';

        const subs = dayLessons.map(l => {
          const t = teachers.find(x => x.id === l.teacher_id);
          const s = subjects.find(x => x.id === l.subject_id);
          return `${s?.name || '?'} (${t?.full_name || '?'})`;
        });
        return subs.join('\n');
      });

      ws.getRow(rowIdx).values = [
        '',
        slot.lesson_num,
        `${slot.start_time}-${slot.end_time}`,
        ...cells
      ];
      ws.getRow(rowIdx).alignment = { vertical: 'top', wrapText: true };
      rowIdx++;
    }

    // Объединяем ячейку "Класс" по всем слотам класса.
    if (slotsForShift.length > 1) {
      ws.mergeCells(startRow, 1, rowIdx - 1, 1);
    }
    ws.getCell(startRow, 1).value = cls.name;
    ws.getCell(startRow, 1).alignment = { vertical: 'middle', horizontal: 'center' };
    ws.getCell(startRow, 1).font = { bold: true };
  }

  ws.columns = [
    { width: 12 },
    { width: 8 },
    { width: 14 },
    ...DAYS_RU.map(() => ({ width: 22 }))
  ];

  const buf = await wb.xlsx.writeBuffer();
  return buf;
}
