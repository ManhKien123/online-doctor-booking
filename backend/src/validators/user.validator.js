import { body, param } from 'express-validator';

export const createUserValidator = [
  body('username').notEmpty().withMessage('Username is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('fullName').optional(),
  body('phone').optional(),
  body('role').optional().isIn(['patient', 'doctor', 'admin']).withMessage('Role must be patient, doctor, or admin'),
  body('dateOfBirth').optional(),
  body('gender').optional(),
  body('address').optional()
];

export const updateUserValidator = [
  param('userId').notEmpty().withMessage('User ID is required'),
  body('username').optional().notEmpty().withMessage('Username cannot be empty'),
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('fullName').optional(),
  body('phone').optional(),
  body('role').optional().isIn(['patient', 'doctor', 'admin']).withMessage('Role must be patient, doctor, or admin'),
  body('dateOfBirth').optional(),
  body('gender').optional(),
  body('address').optional(),
  body('status').optional().isIn(['ACTIVE', 'INACTIVE']).withMessage('Status must be ACTIVE or INACTIVE')
];

export const deleteUserValidator = [
  param('userId').notEmpty().withMessage('User ID is required')
];