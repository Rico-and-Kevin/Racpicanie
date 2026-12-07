import { db } from '../config/db.js';

export async function listUsers(req, res, next) {
  try {
    const users = db.prepare(`
      SELECT id, email, display_name, role, email_confirmed, created_at
      FROM users
      ORDER BY created_at DESC
    `).all();

    res.json({ users });
  } catch (err) {
    next(err);
  }
}

export async function deleteUser(req, res, next) {
  try {
    const result = db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    res.json({ message: 'Пользователь удалён' });
  } catch (err) {
    next(err);
  }
}

export async function changeRole(req, res, next) {
  try {
    const { role } = req.body;

    if (!['user', 'root'].includes(role)) {
      return res.status(400).json({ error: 'Недопустимая роль' });
    }

    const result = db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    res.json({ message: 'Роль изменена' });
  } catch (err) {
    next(err);
  }
}
