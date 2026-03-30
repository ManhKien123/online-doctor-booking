import { StatusCodes } from 'http-status-codes';
import { createDoc, getById, listDocs, updateDoc } from '../services/firestore.service.js';
import { lockSlot, releaseSlot } from '../services/slot.service.js';
import { generateAppointmentCode, generateId, nowIso, paginate } from '../utils/helpers.js';
import { APPOINTMENT_STATUS, PAYMENT_METHOD, PAYMENT_STATUS, ROLES } from '../utils/constants.js';

export async function createAppointment(req, res, next) {
  try {
    const { doctorId, slotId, workingDate, visitType = 'CONSULTATION', symptoms = '', notes = '' } = req.body;

    if (req.user.role !== ROLES.PATIENT) {
      return res.status(StatusCodes.FORBIDDEN).json({ success: false, message: 'Only patient can create appointment' });
    }

    const patient = (await listDocs('patients')).find((p) => p.user_id === req.user.user_id);
    if (!patient) return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: 'Patient profile not found' });

    const slotLock = await lockSlot({ slotId, userId: req.user.user_id });
    const slot = await getById('time_slots', slotId);

    const appointmentId = generateId('apt_');
    const appointment = {
      appointment_id: appointmentId,
      patient_id: patient.patient_id,
      doctor_id: doctorId,
      slot_id: slotId,
      appointment_code: null,
      visit_type: visitType,
      symptoms,
      notes,
      status: APPOINTMENT_STATUS.PENDING,
      workingDate,
      slotStartTime: slot.start_time,
      slotEndTime: slot.end_time,
      created_at: nowIso(),
      cancelled_at: null
    };

    await createDoc('appointments', appointmentId, appointment);
    const paymentId = generateId('pay_');
    await createDoc('payments', paymentId, {
      payment_id: paymentId,
      appointment_id: appointmentId,
      amount: 0,
      method: null,
      status: PAYMENT_STATUS.PENDING,
      paid_at: null,
      created_at: nowIso()
    });

    res.status(StatusCodes.CREATED).json({ success: true, message: 'Appointment pending created and slot locked', data: { appointmentId, paymentId, slotLock } });
  } catch (error) {
    next(error);
  }
}

export async function listAppointments(req, res, next) {
  try {
    const { page = 1, limit = 10, status } = req.query;
    let appointments = await listDocs('appointments');
    const patients = await listDocs('patients');
    const doctors = await listDocs('doctors');

    if (req.user.role === ROLES.PATIENT) {
      const patient = patients.find((p) => p.user_id === req.user.user_id);
      appointments = appointments.filter((a) => a.patient_id === patient?.patient_id);
    }

    if (req.user.role === ROLES.DOCTOR) {
      const doctor = doctors.find((d) => d.user_id === req.user.user_id);
      appointments = appointments.filter((a) => a.doctor_id === doctor?.doctor_id);
    }

    if (status) appointments = appointments.filter((a) => a.status === status);
    appointments.sort((a, b) => (a.created_at < b.created_at ? 1 : -1));

    const { page: p, limit: l, offset } = paginate({ page, limit });
    res.json({ success: true, data: appointments.slice(offset, offset + l), pagination: { page: p, limit: l, total: appointments.length } });
  } catch (error) {
    next(error);
  }
}

export async function cancelAppointment(req, res, next) {
  try {
    const appointment = await getById('appointments', req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    await updateDoc('appointments', appointment.appointment_id, { status: APPOINTMENT_STATUS.CANCELLED, cancelled_at: nowIso() });
    await releaseSlot(appointment.slot_id);
    res.json({ success: true, message: 'Appointment cancelled and slot released' });
  } catch (error) {
    next(error);
  }
}

export async function markCompleted(req, res, next) {
  try {
    const appointment = await getById('appointments', req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    await updateDoc('appointments', appointment.appointment_id, { status: APPOINTMENT_STATUS.COMPLETED });
    res.json({ success: true, message: 'Appointment completed' });
  } catch (error) {
    next(error);
  }
}

export async function confirmPayAtClinic(appointmentId) {
  const code = generateAppointmentCode();
  await updateDoc('appointments', appointmentId, {
    status: APPOINTMENT_STATUS.CONFIRMED,
    appointment_code: code
  });
  const payments = await listDocs('payments');
  const payment = payments.find((p) => p.appointment_id === appointmentId);
  if (payment) {
    await updateDoc('payments', payment.payment_id, {
      method: PAYMENT_METHOD.PAY_AT_CLINIC,
      status: PAYMENT_STATUS.PAID,
      amount: 0,
      paid_at: nowIso()
    });
  }
  return getById('appointments', appointmentId);
}
