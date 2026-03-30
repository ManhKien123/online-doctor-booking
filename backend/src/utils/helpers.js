import { nanoid } from 'nanoid';
import dayjs from 'dayjs';

export const nowIso = () => new Date().toISOString();
export const generateId = (prefix = '') => `${prefix}${nanoid(10)}`;
export const generateAppointmentCode = () => `APT-${dayjs().format('YYYYMMDD')}-${nanoid(6).toUpperCase()}`;
export const paginate = ({ page = 1, limit = 10 }) => {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 10));
  return { page: safePage, limit: safeLimit, offset: (safePage - 1) * safeLimit };
};
export const isLockExpired = (lockUntil) => !lockUntil || new Date(lockUntil).getTime() < Date.now();
