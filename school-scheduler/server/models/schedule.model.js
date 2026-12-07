import { db } from '../config/db.js';

export const ScheduleModel = {
  findById(id) {
    return db.prepare('SELECT * FROM schedules WHERE id = ?').get(id);
  },

  findByIdAndUser(id, userId) {
    return db.prepare('SELECT * FROM schedules WHERE id = ? AND user_id = ?')
      .get(id, userId);
  },

  listByUser(userId) {
    return db.prepare(`
      SELECT id, title, created_at, status
      FROM schedules WHERE user_id = ?
      ORDER BY created_at DESC
    `).all(userId);
  },

  create({ id, userId, title, createdAt, inputJson, status = 'draft' }) {
    return db.prepare(`
      INSERT INTO schedules (id, user_id, title, created_at, input_json, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, userId, title, createdAt, inputJson, status);
  },

  update(id, { title, inputJson, status }) {
    return db.prepare(`
      UPDATE schedules SET title = ?, input_json = ?, status = ?
      WHERE id = ?
    `).run(title, inputJson, status, id);
  },

  updateStatus(id, status) {
    return db.prepare('UPDATE schedules SET status = ? WHERE id = ?').run(status, id);
  },

  delete(id) {
    return db.prepare('DELETE FROM schedules WHERE id = ?').run(id);
  }
};
