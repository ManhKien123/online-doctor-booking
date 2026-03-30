import { createDoc } from './firestore.service.js';
import { generateId, nowIso } from '../utils/helpers.js';
import { sendEmail } from './email.service.js';
import { sendSms } from './sms.service.js';

export async function notifyAppointment({ appointment, patient, doctor }) {
  const message = `Appointment ${appointment.appointmentCode} confirmed with Dr. ${doctor.fullName} on ${appointment.workingDate} ${appointment.slotStartTime}-${appointment.slotEndTime}`;

  const emailResult = await sendEmail({
    to: patient.email,
    subject: 'Appointment Confirmation',
    html: `<p>${message}</p>`
  });

  const smsResult = await sendSms({
    to: patient.phone,
    content: message
  });

  const emailId = generateId('noti_');
  const smsId = generateId('noti_');

  await createDoc('notifications', emailId, {
    notification_id: emailId,
    appointment_id: appointment.id,
    type: 'EMAIL',
    recipient: patient.email,
    content: message,
    status: emailResult.delivered ? 'SENT' : 'FAILED',
    sent_at: nowIso()
  });

  await createDoc('notifications', smsId, {
    notification_id: smsId,
    appointment_id: appointment.id,
    type: 'SMS',
    recipient: patient.phone,
    content: message,
    status: smsResult.delivered ? 'SENT' : 'FAILED',
    sent_at: nowIso()
  });

  return { emailResult, smsResult };
}
