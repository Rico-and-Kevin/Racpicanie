import { sendMail } from '../config/mailer.js';
import { logger } from '../utils/logger.js';

export const MailService = {
  async sendConfirmation(to, confirmUrl) {
    try {
      await sendMail(
        to,
        'Подтверждение регистрации — School Scheduler',
        `Перейдите по ссылке для подтверждения: ${confirmUrl}`,
        `<p>Здравствуйте!</p>
         <p>Для подтверждения email перейдите по ссылке:</p>
         <p><a href="${confirmUrl}">${confirmUrl}</a></p>
         <p>Если вы не регистрировались — проигнорируйте это письмо.</p>`
      );
      logger.info(`Confirmation email sent to ${to}`);
    } catch (err) {
      logger.error('Failed to send confirmation email', { to, error: err.message });
      throw new Error('Не удалось отправить письмо. Попробуйте позже.');
    }
  },

  async sendPasswordReset(to, resetUrl) {
    try {
      await sendMail(
        to,
        'Восстановление пароля — School Scheduler',
        `Перейдите по ссылке для сброса пароля: ${resetUrl}`,
        `<p>Здравствуйте!</p>
         <p>Вы запросили сброс пароля. Перейдите по ссылке:</p>
         <p><a href="${resetUrl}">${resetUrl}</a></p>
         <p>Ссылка действительна 1 час.</p>
         <p>Если вы не запрашивали сброс — проигнорируйте это письмо.</p>`
      );
      logger.info(`Password reset email sent to ${to}`);
    } catch (err) {
      logger.error('Failed to send reset email', { to, error: err.message });
      throw new Error('Не удалось отправить письмо. Попробуйте позже.');
    }
  }
};
