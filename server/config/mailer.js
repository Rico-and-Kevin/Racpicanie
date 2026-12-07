import nodemailer from 'nodemailer';

let transporter;

if (process.env.SMTP_HOST && process.env.SMTP_USER) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
} else {
  // Заглушка для разработки — выводим в консоль
  transporter = {
    sendMail: async (options) => {
      console.log('\n📧 Письмо (dev mode):');
      console.log('Кому:', options.to);
      console.log('Тема:', options.subject);
      console.log('Текст:', options.text);
      console.log('HTML:', options.html);
      console.log('---\n');
      return { messageId: 'dev-mode' };
    }
  };
}

export async function sendMail(to, subject, text, html) {
  return transporter.sendMail({
    from: process.env.SMTP_FROM || 'noreply@school-scheduler.local',
    to,
    subject,
    text,
    html
  });
}
