import { Router } from 'express';
import { createPayment, mockCallback, payAtClinic, retryPayment } from '../controllers/payment.controller.js';
import { auth } from '../middlewares/auth.middleware.js';

const router = Router();
router.post('/appointments/:appointmentId/create', auth, createPayment);
router.post('/appointments/:appointmentId/pay-at-clinic', auth, payAtClinic);
router.post('/appointments/:appointmentId/retry', auth, retryPayment);
router.post('/:paymentId/mock-callback', mockCallback);
export default router;
