import { db } from '../config/db.js';

export async function getProfile(req, res, next) {
  try {
    const user = db.prepare('SELECT id, email, display_name, role, created_at FROM users WHERE id = ?')
      .get(req.session.userId);

    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const { displayName } = req.body;

    db.prepare('UPDATE users SET display_name = ? WHERE id = ?')
      .run(displayName, req.session.userId);

    req.session.displayName = displayName;
    res.json({ message: 'Профиль обновлён' });
  } catch (err) {
    next(err);
  }
}

export async function deleteAccount(req, res, next) {
  try {
    db.prepare('DELETE FROM users WHERE id = ?').run(req.session.userId);
    req.session.destroy();
    res.json({ message: 'Аккаунт удалён' });
  } catch (err) {
    next(err);
  }
}
