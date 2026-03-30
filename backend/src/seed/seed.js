import bcrypt from 'bcryptjs';
import { db } from '../config/firebase.js';
import { generateId, nowIso } from '../utils/helpers.js';
import { SLOT_STATUS } from '../utils/constants.js';

if (!db) {
  throw new Error('Firebase is not initialized. Please set FIREBASE_SERVICE_ACCOUNT_BASE64 in .env');
}

async function upsert(collection, id, data) {
  await db.collection(collection).doc(id).set(data, { merge: true });
}

async function seed() {
  const adminUserId = 'usr_admin';
  const doctorUserId = 'usr_doctor1';
  const patientUserId = 'usr_patient1';
  const clinicId = 'clinic_1';
  const specialtyId = 'spec_cardio';
  const doctorId = 'doc_1';
  const scheduleId = 'sch_1';

  await upsert('user_accounts', adminUserId, {
    user_id: adminUserId,
    username: 'admin',
    email: 'admin@example.com',
    password_hash: await bcrypt.hash('Admin@123', 10),
    role: 'admin',
    status: 'ACTIVE',
    created_at: nowIso(),
    last_login: null
  });

  await upsert('user_accounts', doctorUserId, {
    user_id: doctorUserId,
    username: 'doctor1',
    email: 'doctor1@example.com',
    password_hash: await bcrypt.hash('Doctor@123', 10),
    role: 'doctor',
    status: 'ACTIVE',
    created_at: nowIso(),
    last_login: null
  });

  await upsert('user_accounts', patientUserId, {
    user_id: patientUserId,
    username: 'patient1',
    email: 'patient1@example.com',
    password_hash: await bcrypt.hash('Patient@123', 10),
    role: 'patient',
    status: 'ACTIVE',
    created_at: nowIso(),
    last_login: null
  });

  await upsert('patients', 'pat_1', {
    patient_id: 'pat_1',
    user_id: patientUserId,
    full_name: 'Nguyen Van Patient',
    date_of_birth: '1998-01-01',
    gender: 'male',
    phone: '0900000001',
    email: 'patient1@example.com',
    address: 'HCMC',
    insurance_number: 'INS001'
  });

  await upsert('specialties', specialtyId, {
    specialty_id: specialtyId,
    name: 'Cardiology',
    description: 'Heart specialist'
  });

  await upsert('clinics', clinicId, {
    clinic_id: clinicId,
    name: 'OpenAI Clinic',
    address: '123 Main St',
    phone: '0289999999'
  });

  await upsert('doctors', doctorId, {
    doctor_id: doctorId,
    user_id: doctorUserId,
    specialty_id: specialtyId,
    clinic_id: clinicId,
    full_name: 'Dr. Tran Example',
    qualification: 'MD',
    experience_years: 10,
    phone: '0900000002',
    email: 'doctor1@example.com',
    bio: 'Experienced cardiologist',
    status: 'ACTIVE'
  });

  await upsert('doctor_schedules', scheduleId, {
    schedule_id: scheduleId,
    doctor_id: doctorId,
    working_date: '2026-01-15',
    start_time: '08:00',
    end_time: '11:00',
    status: 'ACTIVE',
    created_at: nowIso()
  });

  const slots = [
    ['08:00', '08:30'],
    ['08:30', '09:00'],
    ['09:00', '09:30'],
    ['09:30', '10:00'],
    ['10:00', '10:30'],
    ['10:30', '11:00']
  ];

  for (const [start, end] of slots) {
    const slotId = generateId('slot_');
    await upsert('time_slots', slotId, {
      slot_id: slotId,
      schedule_id: scheduleId,
      doctor_id: doctorId,
      working_date: '2026-01-15',
      start_time: start,
      end_time: end,
      status: SLOT_STATUS.AVAILABLE,
      lockUntil: null,
      lockedBy: null,
      created_at: nowIso(),
      updated_at: nowIso()
    });
  }

  console.log('Seed completed');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
