import { Router } from 'express';
import { requireAuth, requireRoot } from '../middleware/auth.js';
import * as adminController from '../controllers/admin.controller.js';

export const adminRoutes = Router();

adminRoutes.get('/users', requireAuth, requireRoot, adminController.listUsers);
adminRoutes.delete('/users/:id', requireAuth, requireRoot, adminController.deleteUser);
adminRoutes.put('/users/:id/role', requireAuth, requireRoot, adminController.changeRole);
