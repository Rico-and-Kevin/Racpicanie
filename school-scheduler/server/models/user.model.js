import { db } from '../config/db.js';

export const UserModel = {
  findById(id) {
    return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  },

  findByEmail(email) {
    return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  },

  findByConfirmToken(token) {
    return db.prepare('SELECT * FROM users WHERE confirm_token = ?').get(token);
  },

  findByResetToken(token) {
    return db.prepare('SELECT * FROM users WHERE reset_token = ? AND reset_expires > ?')
      .get(token, Date.now());
  },

  create({ id, email, passwordHash, displayName, confirmToken, createdAt }) {
    return db.prepare(`
      INSERT INTO users (id, email, password_hash, display_name, confirm_token, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, email, passwordHash, displayName, confirmToken, createdAt);
  },

  confirmEmail(id) {
    return db.prepare('UPDATE users SET email_confirmed = 1, confirm_token = NULL WHERE id = ?')
      .run(id);
  },

  setResetToken(id, token, expires) {
    return db.prepare('UPDATE users SET reset_token = ?, reset_expires = ? WHERE id = ?')
      .run(token, expires, id);
  },

  resetPassword(id, passwordHash) {
    return db.prepare(`
      UPDATE users SET password_hash = ?, reset_token = NULL, reset_expires = NULL
      WHERE id = ?
    `).run(passwordHash, id);
  },

  updateDisplayName(id, displayName) {
    return db.prepare('UPDATE users SET display_name = ? WHERE id = ?')
      .run(displayName, id);
  },

  updateRole(id, role) {
    return db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);
  },

  delete(id) {
    return db.prepare('DELETE FROM users WHERE id = ?').run(id);
  },

  listAll() {
    return db.prepare(`
      SELECT id, email, display_name, role, email_confirmed, created_at
      FROM users ORDER BY created_at DESC
    `).all();
  },

  countSchedules(userId) {
    return db.prepare('SELECT COUNT(*) as cnt FROM schedules WHERE user_id = ?')
      .get(userId).cnt;
  }
};
