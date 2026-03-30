import { Router } from 'express';
import { dashboard, listUsers, createUser, updateUser, deleteUser } from '../controllers/admin.controller.js';
import { auth, allowRoles } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createUserValidator, updateUserValidator, deleteUserValidator } from '../validators/user.validator.js';

const router = Router();
router.get('/dashboard', auth, allowRoles('admin'), dashboard);
router.get('/users', auth, allowRoles('admin'), listUsers);
router.post('/users', auth, allowRoles('admin'), createUserValidator, validate, createUser);
router.put('/users/:userId', auth, allowRoles('admin'), updateUserValidator, validate, updateUser);
router.delete('/users/:userId', auth, allowRoles('admin'), deleteUserValidator, validate, deleteUser);
export default router;
