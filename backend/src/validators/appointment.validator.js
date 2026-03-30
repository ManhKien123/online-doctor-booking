import { body } from 'express-validator';

export const createAppointmentValidator = [
  body('doctorId').notEmpty(),
  body('slotId').notEmpty(),
  body('workingDate').notEmpty(),
  body('visitType').optional().isString(),
  body('symptoms').optional().isString(),
  body('notes').optional().isString()
];
