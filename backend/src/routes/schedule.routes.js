import { Router } from 'express';
import { createSchedule, getAvailableSlots } from '../controllers/schedule.controller.js';
import { auth, allowRoles } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createScheduleValidator } from '../validators/schedule.validator.js';

const router = Router();
router.get('/available-slots', getAvailableSlots);
router.post('/', auth, allowRoles('doctor', 'admin'), createScheduleValidator, validate, createSchedule);
export default router;
