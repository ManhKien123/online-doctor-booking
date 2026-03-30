import { body } from 'express-validator';

export const registerValidator = [
  body('username').notEmpty(),
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  body('fullName').notEmpty(),
  body('role').optional().isIn(['patient', 'doctor', 'admin'])
];

export const loginValidator = [body('email').isEmail(), body('password').notEmpty()];
