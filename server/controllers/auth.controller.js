import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../config/db.js';
import { sendMail } from '../config/mailer.js';

export async function register(req, res, next) {
  try {
    const { email, password, displayName } = req.body;

    // Проверяем, существует ли пользователь
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      return res.status(409).json({ error: 'Пользователь с таким email уже существует' });
    }

    const id = uuidv4();
    const passwordHash = await bcrypt.hash(password, 10);
    const confirmToken = uuidv4();
    const createdAt = Date.now();

    db.prepare(`
      INSERT INTO users (id, email, password_hash, display_name, confirm_token, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, email, passwordHash, displayName, confirmToken, createdAt);

    // Отправляем письмо с подтверждением
    const confirmUrl = `${process.env.CLIENT_URL}/confirm-email.html?token=${confirmToken}`;
    await sendMail(
      email,
      'Подтверждение регистрации',
      `Перейдите по ссылке для подтверждения: ${confirmUrl}`,
      `<p>Перейдите по ссылке для подтверждения:</p><a href="${confirmUrl}">${confirmUrl}</a>`
    );

    res.status(201).json({ message: 'Регистрация успешна. Проверьте email для подтверждения.' });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }

    if (!user.email_confirmed) {
      return res.status(403).json({ error: 'Подтвердите email перед входом' });
    }

    req.session.userId = user.id;
    req.session.email = user.email;
    req.session.displayName = user.display_name;
    req.session.emailConfirmed = true;
    req.session.isRoot = user.role === 'root';

    res.json({
      message: 'Вход выполнен',
      user: {
        id: user.id,
        email: user.email,
        displayName: user.display_name,
        role: user.role
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res) {
  req.session.destroy();
  res.json({ message: 'Выход выполнен' });
}

export async function confirmEmail(req, res, next) {
  try {
    const { token } = req.query;

    const user = db.prepare('SELECT id FROM users WHERE confirm_token = ?').get(token);
    if (!user) {
      return res.status(400).json({ error: 'Неверный токен' });
    }

    db.prepare('UPDATE users SET email_confirmed = 1, confirm_token = NULL WHERE id = ?').run(user.id);

    res.redirect(`${process.env.CLIENT_URL}/login.html?confirmed=1`);
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;

    const user = db.prepare('SELECT id, email FROM users WHERE email = ?').get(email);
    if (!user) {
      // Не раскрываем существование пользователя
      return res.json({ message: 'Если email зарегистрирован, письмо отправлено' });
    }

    const resetToken = uuidv4();
    const resetExpires = Date.now() + 3600000; // 1 час

    db.prepare('UPDATE users SET reset_token = ?, reset_expires = ? WHERE id = ?')
      .run(resetToken, resetExpires, user.id);

    const resetUrl = `${process.env.CLIENT_URL}/reset-password.html?token=${resetToken}`;
    await sendMail(
      user.email,
      'Восстановление пароля',
      `Перейдите по ссылке для сброса пароля: ${resetUrl}`,
      `<p>Перейдите по ссылке для сброса пароля:</p><a href="${resetUrl}">${resetUrl}</a>`
    );

    res.json({ message: 'Если email зарегистрирован, письмо отправлено' });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { token, newPassword } = req.body;

    const user = db.prepare('SELECT id FROM users WHERE reset_token = ? AND reset_expires > ?')
      .get(token, Date.now());

    if (!user) {
      return res.status(400).json({ error: 'Неверный или истёкший токен' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    db.prepare('UPDATE users SET password_hash = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?')
      .run(passwordHash, user.id);

    res.json({ message: 'Пароль изменён' });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Не авторизован' });
  }

  const user = db.prepare('SELECT id, email, display_name, role FROM users WHERE id = ?')
    .get(req.session.userId);

  res.json({ user });
}
