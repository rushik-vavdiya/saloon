import crypto from "node:crypto";
import { Booking, BookingLock, ACTIVE_STATUSES } from "./booking.model.js";
import { Staff } from "../staff/staff.model.js";
import { isOnLeave } from "../staff/staff.service.js";
import { ApiError } from "../../utils/ApiError.js";
import { audienceFilter } from "../../utils/fields.js";
import { addDays, minutesUntil, overlaps, salonNow, toMinutes, toTime, weekday } from "../../utils/time.js";

const breakOf = (day) => (day.breakStart && day.breakEnd ? [toMinutes(day.breakStart), toMinutes(day.breakEnd)] : null);

// Why the salon takes no bookings on this date, or "" when it is open
export const closedReason = (settings, date, isAdmin) => {
  const today = salonNow().date;
  if (date < today) return "This date has passed";
  if (!isAdmin) {
    if (!settings.booking.enabled) return "Online booking is paused right now";
    if (date > addDays(today, settings.booking.maxAdvanceDays)) {
      return `Bookings open up to ${settings.booking.maxAdvanceDays} days ahead`;
    }
  }
  const holiday = settings.holidays.find((h) => h.date === date);
  if (holiday) return holiday.reason ? `Closed: ${holiday.reason}` : "The salon is closed on this date";
  const hours = settings.hours.find((d) => d.day === weekday(date));
  return hours?.isOpen ? "" : "The salon is closed on this day";
};

// The hours one staff member works on a date, limited by the salon's hours
export const workingWindow = (settings, staff, date) => {
  if (settings.holidays.some((h) => h.date === date)) return null;
  if (isOnLeave(staff, date)) return null;
  const day = weekday(date);
  const salon = settings.hours.find((d) => d.day === day);
  const shift = staff.schedule.find((d) => d.day === day);
  if (!salon?.isOpen || !shift?.isOpen) return null;
  const start = Math.max(toMinutes(salon.start), toMinutes(shift.start));
  const end = Math.min(toMinutes(salon.end), toMinutes(shift.end));
  if (end <= start) return null;
  return { start, end, breaks: [breakOf(salon), breakOf(shift)].filter(Boolean) };
};

// Free start times for a date. Each slot lists the staff who can take it, least busy first.
export const findSlots = async ({ settings, date, serviceIds, duration, staffId, excludeId, isAdmin = false }) => {
  const reason = closedReason(settings, date, isAdmin);
  if (reason) return { slots: [], reason };

  const filter = { isActive: true, isBookable: true, services: { $all: serviceIds } };
  // Existing bookings can still move with their original expert
  if (!excludeId) Object.assign(filter, audienceFilter(settings.audience));
  if (staffId) filter._id = staffId;
  const staff = await Staff.find(filter).sort({ sortOrder: 1 });
  if (!staff.length) return { slots: [], reason: "No expert is available for this combination of services" };

  const taken = await Booking.find({
    date,
    staff: { $in: staff.map((s) => s._id) },
    status: { $in: [...ACTIVE_STATUSES, "completed"] },
    ...(excludeId && { _id: { $ne: excludeId } }),
  }).select("staff startMin endMin");

  const { slotInterval, bufferMinutes, minNoticeMinutes } = settings.booking;
  // The owner can still book a walk-in for a slot that has just started
  const notice = isAdmin ? -slotInterval : minNoticeMinutes;
  const byTime = new Map();
  let anyoneWorking = false;

  const candidates = staff
    .map((person) => ({ person, busy: taken.filter((b) => String(b.staff) === String(person._id)) }))
    .sort((a, b) => a.busy.length - b.busy.length);

  for (const { person, busy } of candidates) {
    const window = workingWindow(settings, person, date);
    if (!window) continue;
    anyoneWorking = true;
    for (let start = window.start; start + duration <= window.end; start += slotInterval) {
      const end = start + duration;
      if (minutesUntil(date, start) < notice) continue;
      if (window.breaks.some(([bs, be]) => overlaps(start, end, bs, be))) continue;
      if (busy.some((b) => overlaps(start, end + bufferMinutes, b.startMin, b.endMin + bufferMinutes))) continue;
      if (!byTime.has(start)) byTime.set(start, []);
      byTime.get(start).push(person);
    }
  }

  const slots = [...byTime.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([start, people]) => ({ time: toTime(start), people }));

  if (slots.length) return { slots, reason: "" };
  return { slots, reason: anyoneWorking ? "No free times left on this date" : "No expert is working on this date" };
};

// Runs `work` while holding the lock for one date
export const withDayLock = async (date, work) => {
  const owner = crypto.randomUUID();
  let locked = false;
  for (let attempt = 0; attempt < 40 && !locked; attempt++) {
    try {
      await BookingLock.create({ _id: date, owner, expiresAt: new Date(Date.now() + 15000) });
      locked = true;
    } catch (error) {
      if (error.code !== 11000) throw error;
      await BookingLock.deleteOne({ _id: date, expiresAt: { $lt: new Date() } });
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  if (!locked) throw new ApiError(409, "The schedule is busy. Please try again.");
  try {
    return await work();
  } finally {
    await BookingLock.deleteOne({ _id: date, owner });
  }
};
