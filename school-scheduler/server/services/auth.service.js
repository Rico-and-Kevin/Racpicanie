import { v4 as uuidv4 } from 'uuid';
import { UserModel } from '../models/user.model.js';
import { hashPassword, comparePassword } from '../utils/hash.js';
import { MailService } from './mail.service.js';

export const AuthService = {
  async register({ email, password, displayName }) {
    const existing = UserModel.findByEmail(email);
    if (existing) {
      throw new Error('Пользователь с таким email уже существует');
    }

    const id = uuidv4();
    const passwordHash = await hashPassword(password);
    const confirmToken = uuidv4();
    const createdAt = Date.now();

    UserModel.create({ id, email, passwordHash, displayName, confirmToken, createdAt });

    const confirmUrl = `${process.env.CLIENT_URL}/confirm-email.html?token=${confirmToken}`;
    await MailService.sendConfirmation(email, confirmUrl);

    return { id, email };
  },

  async login({ email, password }) {
    const user = UserModel.findByEmail(email);
    if (!user) {
      throw new Error('Неверный email или пароль');
    }

    const valid = await comparePassword(password, user.password_hash);
    if (!valid) {
      throw new Error('Неверный email или пароль');
    }

    if (!user.email_confirmed) {
      throw new Error('Подтвердите email перед входом');
    }

    return {
      id: user.id,
      email: user.email,
      displayName: user.display_name,
      role: user.role
    };
  },

  async confirmEmail(token) {
    const user = UserModel.findByConfirmToken(token);
    if (!user) {
      throw new Error('Неверный токен');
    }
    UserModel.confirmEmail(user.id);
    return user.id;
  },

  async forgotPassword(email) {
    const user = UserModel.findByEmail(email);
    if (!user) {
      // Не раскрываем существование
      return;
    }

    const resetToken = uuidv4();
    const resetExpires = Date.now() + 3600000; // 1 час
    UserModel.setResetToken(user.id, resetToken, resetExpires);

    const resetUrl = `${process.env.CLIENT_URL}/reset-password.html?token=${resetToken}`;
    await MailService.sendPasswordReset(user.email, resetUrl);
  },

  async resetPassword(token, newPassword) {
    const user = UserModel.findByResetToken(token);
    if (!user) {
      throw new Error('Неверный или истёкший токен');
    }

    const passwordHash = await hashPassword(newPassword);
    UserModel.resetPassword(user.id, passwordHash);
  }
};
