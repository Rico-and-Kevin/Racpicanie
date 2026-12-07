-- Пользователи
CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  display_name  TEXT,
  role          TEXT NOT NULL DEFAULT 'user',
  email_confirmed INTEGER NOT NULL DEFAULT 0,
  confirm_token TEXT,
  reset_token   TEXT,
  reset_expires INTEGER,
  created_at    INTEGER NOT NULL
);

-- Расписания
CREATE TABLE IF NOT EXISTS schedules (
  id            TEXT PRIMARY KEY,
  user_id       TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title         TEXT NOT NULL,
  created_at    INTEGER NOT NULL,
  input_json    TEXT NOT NULL,
  status        TEXT NOT NULL DEFAULT 'draft'
);
CREATE INDEX IF NOT EXISTS idx_schedules_user ON schedules(user_id);

-- Учителя
CREATE TABLE IF NOT EXISTS teachers (
  id          TEXT PRIMARY KEY,
  schedule_id TEXT NOT NULL REFERENCES schedules(id) ON DELETE CASCADE,
  full_name   TEXT NOT NULL,
  UNIQUE (schedule_id, full_name)
);

-- Предметы
CREATE TABLE IF NOT EXISTS subjects (
  id          TEXT PRIMARY KEY,
  schedule_id TEXT NOT NULL REFERENCES schedules(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  UNIQUE (schedule_id, name)
);

-- Классы
CREATE TABLE IF NOT EXISTS classes (
  id          TEXT PRIMARY KEY,
  schedule_id TEXT NOT NULL REFERENCES schedules(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  shift       INTEGER NOT NULL,
  UNIQUE (schedule_id, name)
);

-- Назначения
CREATE TABLE IF NOT EXISTS assignments (
  id           TEXT PRIMARY KEY,
  schedule_id  TEXT NOT NULL REFERENCES schedules(id) ON DELETE CASCADE,
  teacher_id   TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  class_id     TEXT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
  subject_id   TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  lessons_week INTEGER NOT NULL,
  is_subgroup  INTEGER NOT NULL DEFAULT 0
);

-- Временные слоты
CREATE TABLE IF NOT EXISTS timeslots (
  id          TEXT PRIMARY KEY,
  schedule_id TEXT NOT NULL REFERENCES schedules(id) ON DELETE CASCADE,
  lesson_num  INTEGER NOT NULL,
  shift       INTEGER NOT NULL,
  start_time  TEXT NOT NULL,
  end_time    TEXT NOT NULL
);

-- Методические дни
CREATE TABLE IF NOT EXISTS method_days (
  teacher_id TEXT NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  weekday    INTEGER NOT NULL,
  PRIMARY KEY (teacher_id, weekday)
);

-- Итоговое расписание
CREATE TABLE IF NOT EXISTS lessons (
  id          TEXT PRIMARY KEY,
  schedule_id TEXT NOT NULL REFERENCES schedules(id) ON DELETE CASCADE,
  teacher_id  TEXT NOT NULL REFERENCES teachers(id),
  class_id    TEXT NOT NULL REFERENCES classes(id),
  subject_id  TEXT NOT NULL REFERENCES subjects(id),
  weekday     INTEGER NOT NULL,
  lesson_num  INTEGER NOT NULL,
  is_subgroup INTEGER NOT NULL DEFAULT 0,
  subgroup_idx INTEGER
);
CREATE INDEX IF NOT EXISTS idx_lessons_slot ON lessons(schedule_id, weekday, lesson_num);
CREATE INDEX IF NOT EXISTS idx_lessons_teacher ON lessons(schedule_id, teacher_id);
