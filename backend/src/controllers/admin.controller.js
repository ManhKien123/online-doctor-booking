import bcrypt from 'bcryptjs';
import { StatusCodes } from 'http-status-codes';
import { listDocs, getById, createDoc, updateDoc, deleteDoc } from '../services/firestore.service.js';
import { generateId, nowIso } from '../utils/helpers.js';
import { ROLES } from '../utils/constants.js';

export async function dashboard(req, res, next) {
  try {
    const [users, doctors, patients, appointments, payments, specialties, clinics] = await Promise.all([
      listDocs('user_accounts'),
      listDocs('doctors'),
      listDocs('patients'),
      listDocs('appointments'),
      listDocs('payments'),
      listDocs('specialties'),
      listDocs('clinics')
    ]);

    res.json({
      success: true,
      data: {
        users: users.length,
        doctors: doctors.length,
        patients: patients.length,
        appointments: appointments.length,
        payments: payments.length,
        specialties: specialties.length,
        clinics: clinics.length
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function listUsers(req, res, next) {
  try {
    const users = await listDocs('user_accounts');
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
}

export async function createUser(req, res, next) {
  try {
    const { username, email, password, fullName, phone = '', role = ROLES.PATIENT, dateOfBirth = '', gender = '', address = '' } = req.body;
    const existing = (await listDocs('user_accounts')).find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.status(StatusCodes.CONFLICT).json({ success: false, message: 'Email already exists' });
    }

    const userId = generateId('usr_');
    const passwordHash = await bcrypt.hash(password, 10);
    const user = {
      user_id: userId,
      username,
      email,
      password_hash: passwordHash,
      role,
      status: 'ACTIVE',
      created_at: nowIso(),
      last_login: null
    };

    await createDoc('user_accounts', userId, user);

    if (role === ROLES.PATIENT) {
      const patientId = generateId('pat_');
      await createDoc('patients', patientId, {
        patient_id: patientId,
        user_id: userId,
        full_name: fullName,
        date_of_birth: dateOfBirth,
        gender,
        phone,
        email,
        address,
        insurance_number: ''
      });
    }

    res.status(StatusCodes.CREATED).json({ success: true, message: 'User created successfully', data: user });
  } catch (error) {
    next(error);
  }
}

export async function updateUser(req, res, next) {
  try {
    const { userId } = req.params;
    const { username, email, password, fullName, phone, role, dateOfBirth, gender, address, status } = req.body;

    const user = await getById('user_accounts', userId);
    if (!user) {
      return res.status(StatusCodes.NOT_FOUND).json({ success: false, message: 'User not found' });
    }

    const updateData = {};
    if (username) updateData.username = username;
    if (email) updateData.email = email;
    if (role) updateData.role = role;
    if (status) updateData.status = status;
    if (password) updateData.password_hash = await bcrypt.hash(password, 10);

    await updateDoc('user_accounts', userId, updateData);

    if (role === ROLES.PATIENT) {
      const patients = await listDocs('patients');
      const patient = patients.find(p => p.user_id === userId);
      if (patient) {
        const patientUpdate = {};
        if (fullName) patientUpdate.full_name = fullName;
        if (dateOfBirth) patientUpdate.date_of_birth = dateOfBirth;
        if (gender) patientUpdate.gender = gender;
        if (phone) patientUpdate.phone = phone;
        if (email) patientUpdate.email = email;
        if (address) patientUpdate.address = address;
        await updateDoc('patients', patient.patient_id, patientUpdate);
      }
    }

    res.json({ success: true, message: 'User updated successfully' });
  } catch (error) {
    next(error);
  }
}

export async function deleteUser(req, res, next) {
  try {
    const { userId } = req.params;
    const user = await getById('user_accounts', userId);
    if (!user) {
      return res.status(StatusCodes.NOT_FOUND).json({ success: false, message: 'User not found' });
    }

    await deleteDoc('user_accounts', userId);

    // Also delete from patients if exists
    const patients = await listDocs('patients');
    const patient = patients.find(p => p.user_id === userId);
    if (patient) {
      await deleteDoc('patients', patient.patient_id);
    }

    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
}
