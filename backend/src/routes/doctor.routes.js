import { Router } from 'express';
import { createDoctor, getDoctorById, searchDoctors } from '../controllers/doctor.controller.js';
import { auth, allowRoles } from '../middlewares/auth.middleware.js';

const router = Router();
router.get('/', searchDoctors);
router.get('/:id', getDoctorById);
router.post('/', auth, allowRoles('admin'), createDoctor);
export default router;
