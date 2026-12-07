import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import * as userController from '../controllers/user.controller.js';

export const userRoutes = Router();

userRoutes.get('/profile', requireAuth, userController.getProfile);
userRoutes.put('/profile', requireAuth, userController.updateProfile);
userRoutes.delete('/account', requireAuth, userController.deleteAccount);
