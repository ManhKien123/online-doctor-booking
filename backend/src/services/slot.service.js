import dayjs from 'dayjs';
import { env } from '../config/env.js';
import { db } from '../config/firebase.js';
import { SLOT_STATUS } from '../utils/constants.js';
import { getById, updateDoc } from './firestore.service.js';
import { nowIso } from '../utils/helpers.js';

export async function ensureSlotAvailableOrRelease(slotId) {
  const slot = await getById('time_slots', slotId);
  if (!slot) throw new Error('Slot not found');

  if (slot.status === SLOT_STATUS.LOCKED && slot.lockUntil && new Date(slot.lockUntil).getTime() < Date.now()) {
    await updateDoc('time_slots', slotId, {
      status: SLOT_STATUS.AVAILABLE,
      lockUntil: null,
      lockedBy: null,
      updated_at: nowIso()
    });
    return { ...(await getById('time_slots', slotId)) };
  }

  return slot;
}

export async function lockSlot({ slotId, userId }) {
  const slotRef = db.collection('time_slots').doc(slotId);
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(slotRef);
    if (!snap.exists) throw new Error('Slot not found');
    const slot = snap.data();

    const expired = slot.status === SLOT_STATUS.LOCKED && slot.lockUntil && new Date(slot.lockUntil).getTime() < Date.now();
    if (expired) {
      tx.update(slotRef, { status: SLOT_STATUS.AVAILABLE, lockUntil: null, lockedBy: null, updated_at: nowIso() });
      slot.status = SLOT_STATUS.AVAILABLE;
    }

    if (slot.status !== SLOT_STATUS.AVAILABLE) {
      throw new Error('Slot is not available');
    }

    const lockUntil = dayjs().add(env.lockMinutes, 'minute').toISOString();
    tx.update(slotRef, {
      status: SLOT_STATUS.LOCKED,
      lockedBy: userId,
      lockUntil,
      updated_at: nowIso()
    });

    return { slot_id: slotId, status: SLOT_STATUS.LOCKED, lockUntil, lockedBy: userId };
  });
}

export async function releaseSlot(slotId) {
  return updateDoc('time_slots', slotId, {
    status: SLOT_STATUS.AVAILABLE,
    lockUntil: null,
    lockedBy: null,
    updated_at: nowIso()
  });
}

export async function bookSlot(slotId) {
  return updateDoc('time_slots', slotId, {
    status: SLOT_STATUS.BOOKED,
    lockUntil: null,
    lockedBy: null,
    updated_at: nowIso()
  });
}
