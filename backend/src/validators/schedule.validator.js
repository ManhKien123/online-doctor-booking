import { body } from 'express-validator';

export const createScheduleValidator = [
  body('doctorId').notEmpty(),
  body('workingDate').notEmpty(),
  body('startTime').notEmpty(),
  body('endTime').notEmpty(),
  body('slotDurationMinutes').optional().isInt({ min: 5, max: 120 })
];
