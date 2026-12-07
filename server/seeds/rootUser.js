import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../config/db.js';
import dotenv from 'dotenv';

dotenv.config();

async function seedRoot() {
  const email = process.env.ROOT_EMAIL || 'admin@school-scheduler.local';
  const password = process.env.ROOT_PASSWORD || 'Admin123!';

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    console.log('⚠️  Root-пользователь уже существует');
    return;
  }

  const id = uuidv4();
  const passwordHash = await bcrypt.hash(password, 10);
  const createdAt = Date.now();

  db.prepare(`
    INSERT INTO users (id, email, password_hash, display_name, role, email_confirmed, created_at)
    VALUES (?, ?, ?, ?, 'root', 1, ?)
  `).run(id, email, passwordHash, 'Root Admin', createdAt);

  console.log(`✅ Root-пользователь создан: ${email}`);
}

seedRoot().catch(console.error);
