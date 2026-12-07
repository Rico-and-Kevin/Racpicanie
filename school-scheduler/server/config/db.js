import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const dbDir = './data';
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = process.env.DB_PATH || './data/scheduler.db';
export const db = new Database(dbPath);

// Включаем WAL-режим для лучшей производительности
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDB() {
  const migrationsDir = './server/migrations';
  if (!fs.existsSync(migrationsDir)) return;

  const files = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort();

  for (const file of files) {
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
    db.exec(sql);
  }
  console.log('✅ База данных инициализирована');
}
