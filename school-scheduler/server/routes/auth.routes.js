import { Router } from 'express';
import { validate, registerSchema, loginSchema } from '../middleware/validate.js';
import * as authController from '../controllers/auth.controller.js';

export const authRoutes = Router();

authRoutes.post('/register', validate(registerSchema), authController.register);
authRoutes.post('/login', validate(loginSchema), authController.login);
authRoutes.post('/logout', authController.logout);
authRoutes.get('/confirm', authController.confirmEmail);
authRoutes.post('/forgot', authController.forgotPassword);
authRoutes.post('/reset', authController.resetPassword);
authRoutes.get('/me', authController.getMe);
