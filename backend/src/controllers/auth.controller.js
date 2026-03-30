import bcrypt from 'bcryptjs';
import { StatusCodes } from 'http-status-codes';
import { createDoc, listDocs } from '../services/firestore.service.js';
import { signToken } from '../services/jwt.service.js';
import { generateId, nowIso } from '../utils/helpers.js';
import { ROLES } from '../utils/constants.js';

export async function register(req, res, next) {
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

    const token = signToken({ userId, role });
    res.status(StatusCodes.CREATED).json({ success: true, message: 'Register success', data: { token, user: { id: userId, username, email, role } } });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const users = await listDocs('user_accounts');
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) return res.status(StatusCodes.UNAUTHORIZED).json({ success: false, message: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(StatusCodes.UNAUTHORIZED).json({ success: false, message: 'Invalid credentials' });

    const token = signToken({ userId: user.user_id, role: user.role });
    res.json({
      success: true,
      message: 'Login success',
      data: {
        token,
        user: { id: user.user_id, username: user.username, email: user.email, role: user.role }
      }
    });
  } catch (error) {
    next(error);
  }
}

export async function me(req, res) {
  res.json({ success: true, data: req.user });
}
