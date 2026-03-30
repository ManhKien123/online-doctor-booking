import { env } from '../config/env.js';
import { confirmPayAtClinic } from './appointment.controller.js';
import { getById, listDocs, updateDoc } from '../services/firestore.service.js';
import { bookSlot, releaseSlot } from '../services/slot.service.js';
import { PAYMENT_METHOD, PAYMENT_STATUS, APPOINTMENT_STATUS } from '../utils/constants.js';
import { generateAppointmentCode, nowIso } from '../utils/helpers.js';
import { notifyAppointment } from '../services/notification.service.js';

async function finalizeSuccess(appointmentId, paymentId) {
  const appointment = await getById('appointments', appointmentId);
  const code = generateAppointmentCode();

  await updateDoc('payments', paymentId, {
    status: PAYMENT_STATUS.PAID,
    method: PAYMENT_METHOD.ONLINE,
    amount: env.defaultClinicPaymentAmount,
    paid_at: nowIso()
  });

  await updateDoc('appointments', appointmentId, {
    status: APPOINTMENT_STATUS.CONFIRMED,
    appointment_code: code
  });

  await bookSlot(appointment.slot_id);

  const patient = (await listDocs('patients')).find((p) => p.patient_id === appointment.patient_id);
  const doctor = await getById('doctors', appointment.doctor_id);
  const updatedAppointment = await getById('appointments', appointmentId);
  await notifyAppointment({ appointment: { ...updatedAppointment, id: appointmentId, appointmentCode: code }, patient, doctor: { ...doctor, fullName: doctor.full_name } });
  return updatedAppointment;
}

async function finalizeFailure(appointmentId, paymentId) {
  const appointment = await getById('appointments', appointmentId);
  await updateDoc('payments', paymentId, { status: PAYMENT_STATUS.FAILED, method: PAYMENT_METHOD.ONLINE });
  await updateDoc('appointments', appointmentId, { status: APPOINTMENT_STATUS.PENDING });
  await releaseSlot(appointment.slot_id);
  return getById('appointments', appointmentId);
}

export async function createPayment(req, res, next) {
  try {
    const appointmentId = req.params.appointmentId;
    const payments = await listDocs('payments');
    const payment = payments.find((p) => p.appointment_id === appointmentId);
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });

    await updateDoc('payments', payment.payment_id, {
      method: PAYMENT_METHOD.ONLINE,
      status: PAYMENT_STATUS.PENDING,
      amount: env.defaultClinicPaymentAmount,
      payment_url: `${env.appUrl}/payment-result?paymentId=${payment.payment_id}`
    });

    res.json({
      success: true,
      message: 'Payment transaction created',
      data: {
        paymentId: payment.payment_id,
        amount: env.defaultClinicPaymentAmount,
        paymentUrl: `${env.appUrl}/payment-result?paymentId=${payment.payment_id}`,
        mockSuccessEndpoint: `/api/payments/${payment.payment_id}/mock-callback?status=success`,
        mockFailEndpoint: `/api/payments/${payment.payment_id}/mock-callback?status=fail`
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function mockCallback(req, res, next) {
  try {
    const payment = await getById('payments', req.params.paymentId);
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });

    const status = req.query.status || req.body.status;
    if (status === 'success') {
      const updatedAppointment = await finalizeSuccess(payment.appointment_id, payment.payment_id);
      return res.json({ success: true, message: 'Payment success', data: updatedAppointment });
    }

    const updatedAppointment = await finalizeFailure(payment.appointment_id, payment.payment_id);
    return res.json({ success: true, message: 'Payment failed and slot released', data: updatedAppointment });
  } catch (error) {
    next(error);
  }
}

export async function payAtClinic(req, res, next) {
  try {
    const appointmentId = req.params.appointmentId;
    const appointment = await confirmPayAtClinic(appointmentId);
    await bookSlot(appointment.slot_id);
    const patient = (await listDocs('patients')).find((p) => p.patient_id === appointment.patient_id);
    const doctor = await getById('doctors', appointment.doctor_id);
    await notifyAppointment({ appointment: { ...appointment, id: appointmentId, appointmentCode: appointment.appointment_code }, patient, doctor: { ...doctor, fullName: doctor.full_name } });
    res.json({ success: true, message: 'Appointment confirmed - pay at clinic', data: appointment });
  } catch (error) {
    next(error);
  }
}

export async function retryPayment(req, res, next) {
  try {
    const appointmentId = req.params.appointmentId;
    const payments = await listDocs('payments');
    const payment = payments.find((p) => p.appointment_id === appointmentId);
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
    await updateDoc('payments', payment.payment_id, { status: PAYMENT_STATUS.PENDING, method: PAYMENT_METHOD.ONLINE });
    res.json({ success: true, message: 'Payment reset to pending, create transaction again', data: { paymentId: payment.payment_id } });
  } catch (error) {
    next(error);
  }
}
