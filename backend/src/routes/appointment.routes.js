import { Router } from 'express';
import { cancelAppointment, createAppointment, listAppointments, markCompleted } from '../controllers/appointment.controller.js';
import { auth, allowRoles } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createAppointmentValidator } from '../validators/appointment.validator.js';

const router = Router();
router.get('/', auth, listAppointments);
router.post('/', auth, allowRoles('patient'), createAppointmentValidator, validate, createAppointment);
router.post('/:id/cancel', auth, cancelAppointment);
router.post('/:id/complete', auth, allowRoles('doctor', 'admin'), markCompleted);
export default router;
