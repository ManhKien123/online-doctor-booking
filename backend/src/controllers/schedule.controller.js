import dayjs from 'dayjs';
import { createDoc, listDocs } from '../services/firestore.service.js';
import { generateId, nowIso } from '../utils/helpers.js';
import { SLOT_STATUS } from '../utils/constants.js';
import { ensureSlotAvailableOrRelease } from '../services/slot.service.js';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore.js';

dayjs.extend(isSameOrBefore);

function buildSlots(startTime, endTime, duration) {
  const baseDate = '2024-01-01';
  let cursor = dayjs(`${baseDate} ${startTime}`);
  const end = dayjs(`${baseDate} ${endTime}`);
  const items = [];
  while (cursor.add(duration, 'minute').isSameOrBefore(end)) {
    const next = cursor.add(duration, 'minute');
    items.push({ start: cursor.format('HH:mm'), end: next.format('HH:mm') });
    cursor = next;
  }
  return items;
}

export async function createSchedule(req, res, next) {
  try {
    const { doctorId, workingDate, startTime, endTime, slotDurationMinutes = 30 } = req.body;
    const scheduleId = generateId('sch_');
    await createDoc('doctor_schedules', scheduleId, {
      schedule_id: scheduleId,
      doctor_id: doctorId,
      working_date: workingDate,
      start_time: startTime,
      end_time: endTime,
      status: 'ACTIVE',
      created_at: nowIso()
    });

    const slots = buildSlots(startTime, endTime, Number(slotDurationMinutes));
    for (const slot of slots) {
      const slotId = generateId('slot_');
      await createDoc('time_slots', slotId, {
        slot_id: slotId,
        schedule_id: scheduleId,
        doctor_id: doctorId,
        working_date: workingDate,
        start_time: slot.start,
        end_time: slot.end,
        status: SLOT_STATUS.AVAILABLE,
        lockUntil: null,
        lockedBy: null,
        created_at: nowIso(),
        updated_at: nowIso()
      });
    }

    res.status(201).json({ success: true, message: 'Schedule created', data: { scheduleId, slotsCreated: slots.length } });
  } catch (error) {
    next(error);
  }
}

export async function getAvailableSlots(req, res, next) {
  try {
    const { doctorId, date } = req.query;
    const schedules = await listDocs('doctor_schedules');
    const slots = await listDocs('time_slots');

    const matchedSchedules = schedules.filter((s) => (!doctorId || s.doctor_id === doctorId) && (!date || s.working_date === date));
    const scheduleIds = new Set(matchedSchedules.map((s) => s.schedule_id));
    const filteredSlots = [];
    for (const slot of slots.filter((slot) => scheduleIds.has(slot.schedule_id))) {
      filteredSlots.push(await ensureSlotAvailableOrRelease(slot.slot_id));
    }
    res.json({ success: true, data: filteredSlots.filter((slot) => slot.status === SLOT_STATUS.AVAILABLE) });
  } catch (error) {
    next(error);
  }
}
