import { Router } from 'express';
import { requireAuth, requireConfirmedEmail } from '../middleware/auth.js';
import { validate, scheduleSchema } from '../middleware/validate.js';
import * as scheduleController from '../controllers/schedule.controller.js';

export const scheduleRoutes = Router();

scheduleRoutes.get('/', requireAuth, scheduleController.list);
scheduleRoutes.post('/', requireAuth, requireConfirmedEmail, validate(scheduleSchema), scheduleController.create);
scheduleRoutes.get('/:id', requireAuth, scheduleController.get);
scheduleRoutes.put('/:id', requireAuth, requireConfirmedEmail, validate(scheduleSchema), scheduleController.update);
scheduleRoutes.delete('/:id', requireAuth, scheduleController.remove);
scheduleRoutes.post('/:id/generate', requireAuth, scheduleController.generate);
scheduleRoutes.get('/:id/export/teachers', requireAuth, scheduleController.exportTeachers);
scheduleRoutes.get('/:id/export/classes', requireAuth, scheduleController.exportClasses);
