export function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Требуется авторизация' });
  }
  next();
}

export function requireConfirmedEmail(req, res, next) {
  if (!req.session.emailConfirmed) {
    return res.status(403).json({ error: 'Подтвердите email' });
  }
  next();
}

export function requireRoot(req, res, next) {
  if (!req.session.isRoot) {
    return res.status(403).json({ error: 'Требуются права администратора' });
  }
  next();
}
