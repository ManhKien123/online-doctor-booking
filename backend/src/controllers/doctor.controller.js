import { listDocs, getById } from '../services/firestore.service.js';
import { paginate } from '../utils/helpers.js';

export async function searchDoctors(req, res, next) {
  try {
    const { specialty, name, date, page = 1, limit = 10 } = req.query;
    const allDoctors = await listDocs('doctors');
    const userAccounts = await listDocs('user_accounts');
    const schedules = await listDocs('doctor_schedules');
    const slots = await listDocs('time_slots');
    const specialties = await listDocs('specialties');
    const clinics = await listDocs('clinics');

    let filtered = allDoctors.filter((doctor) => doctor.status === 'ACTIVE');

    if (specialty) {
      const s = specialties.find((x) => x.name.toLowerCase().includes(String(specialty).toLowerCase()));
      filtered = filtered.filter((doctor) => doctor.specialty_id === s?.specialty_id || doctor.specialty_id === specialty);
    }

    if (name) {
      filtered = filtered.filter((doctor) => doctor.full_name.toLowerCase().includes(String(name).toLowerCase()));
    }

    if (date) {
      const doctorIdsWithDate = new Set(
        schedules
          .filter((sch) => sch.working_date === date)
          .filter((sch) => slots.some((slot) => slot.schedule_id === sch.schedule_id && slot.status === 'AVAILABLE'))
          .map((sch) => sch.doctor_id)
      );
      filtered = filtered.filter((doctor) => doctorIdsWithDate.has(doctor.doctor_id));
    }

    const { page: p, limit: l, offset } = paginate({ page, limit });
    const data = filtered.slice(offset, offset + l).map((doctor) => ({
      ...doctor,
      specialty: specialties.find((s) => s.specialty_id === doctor.specialty_id) || null,
      clinic: clinics.find((c) => c.clinic_id === doctor.clinic_id) || null,
      account: userAccounts.find((u) => u.user_id === doctor.user_id) || null
    }));

    res.json({ success: true, data, pagination: { page: p, limit: l, total: filtered.length } });
  } catch (error) {
    next(error);
  }
}

export async function getDoctorById(req, res, next) {
  try {
    const doctor = await getById('doctors', req.params.id);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    const specialty = await getById('specialties', doctor.specialty_id);
    const clinic = await getById('clinics', doctor.clinic_id);
    res.json({ success: true, data: { ...doctor, specialty, clinic } });
  } catch (error) {
    next(error);
  }
}

export async function createDoctor(req, res, next) {
  try {
    res.json({ success: true, message: 'Use seed or extend create doctor flow here' });
  } catch (error) {
    next(error);
  }
}
