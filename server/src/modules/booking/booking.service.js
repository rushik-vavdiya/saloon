import crypto from "node:crypto";
import { Booking, ACTIVE_STATUSES, BOOKING_STATUSES } from "./booking.model.js";
import { findSlots, withDayLock, workingWindow } from "./availability.service.js";
import { Service } from "../service/service.model.js";
import { Staff } from "../staff/staff.model.js";
import { Offer } from "../offer/offer.model.js";
import { applyOffer } from "../offer/offer.service.js";
import { Review } from "../review/review.model.js";
import { User } from "../user/user.model.js";
import { getSettings } from "../settings/settings.service.js";
import { ApiError } from "../../utils/ApiError.js";
import { escapeRegex, queryText } from "../../utils/crud.js";
import { audienceFilter, servesAudience } from "../../utils/fields.js";
import { isValidDate, minutesUntil, salonNow, toMinutes, toTime } from "../../utils/time.js";

const isId = (value) => typeof value === "string" && /^[a-f\d]{24}$/i.test(value);

const TRANSITIONS = {
  pending: ["confirmed", "completed", "cancelled", "no_show"],
  confirmed: ["completed", "cancelled", "no_show"],
  completed: [],
  cancelled: [],
  no_show: [],
};

const loadServices = async (ids, audience) => {
  const unique = [...new Set(ids)];
  if (!unique.length || unique.length > 5 || !unique.every(isId)) throw new ApiError(400, "Choose between 1 and 5 services");
  const found = await Service.find({ _id: { $in: unique }, isActive: true, ...audienceFilter(audience) });
  if (found.length !== unique.length) throw new ApiError(400, "One of the chosen services is no longer available");
  const items = unique.map((id) => {
    const s = found.find((f) => String(f._id) === id);
    return { service: s._id, name: s.name, price: s.price, duration: s.duration };
  });
  return {
    items,
    duration: items.reduce((sum, i) => sum + i.duration, 0),
    subtotal: items.reduce((sum, i) => sum + i.price, 0),
  };
};

const timing = (time, duration) => {
  const startMin = toMinutes(time);
  return { startTime: time, endTime: toTime(startMin + duration), startMin, endMin: startMin + duration };
};

const takeSlot = async (options, time) => {
  const { slots, reason } = await findSlots(options);
  const slot = slots.find((s) => s.time === time);
  if (!slot) throw new ApiError(409, reason || "That time was just taken. Please choose another.", { code: "SLOT_TAKEN" });
  return slot.people[0];
};

const newCode = () => `BK${crypto.randomBytes(4).toString("hex").toUpperCase().slice(0, 7)}`;

const canChange = (booking, settings) =>
  ACTIVE_STATUSES.includes(booking.status) &&
  minutesUntil(booking.date, booking.startMin) >= settings.booking.cancelCutoffHours * 60;

const forCustomer = (booking, settings) => {
  const { adminNotes, ...rest } = booking.toJSON();
  return { ...rest, canChange: canChange(booking, settings) };
};

const findBooking = async (id, customer) => {
  const booking = await Booking.findOne({ _id: id, ...(customer && { customer }) });
  if (!booking) throw new ApiError(404, "Booking not found");
  return booking;
};

const assertChangeable = (booking, settings, isAdmin) => {
  if (!ACTIVE_STATUSES.includes(booking.status)) throw new ApiError(400, "This booking can no longer be changed");
  if (!isAdmin && !canChange(booking, settings)) {
    throw new ApiError(400, `Changes close ${settings.booking.cancelCutoffHours} hour(s) before the visit. Please call the salon.`);
  }
};

// ---------------- Availability ----------------
export const getAvailability = async (query, { isAdmin = false, customer } = {}) => {
  const { date } = query;
  if (!isValidDate(date)) throw new ApiError(400, "Enter a valid date");
  if (query.staffId && !isId(query.staffId)) throw new ApiError(400, "Invalid expert");
  const settings = await getSettings();

  let serviceIds;
  let duration;
  let excludeId;
  if (query.bookingId) {
    if (!isId(query.bookingId) || (!isAdmin && !customer)) throw new ApiError(400, "Invalid booking");
    const booking = await findBooking(query.bookingId, isAdmin ? null : customer);
    serviceIds = booking.items.map((i) => i.service);
    duration = booking.duration;
    excludeId = booking._id;
  } else {
    const ids = typeof query.serviceIds === "string" ? query.serviceIds.split(",").filter(Boolean) : [];
    const loaded = await loadServices(ids, settings.audience);
    serviceIds = loaded.items.map((i) => i.service);
    duration = loaded.duration;
  }

  const { slots, reason } = await findSlots({ settings, date, serviceIds, duration, staffId: query.staffId, excludeId, isAdmin });
  return { date, duration, reason, slots: slots.map((s) => s.time) };
};

// ---------------- Create ----------------
const createBooking = async (data, { customer, isAdmin }) => {
  const settings = await getSettings();
  const { items, duration, subtotal } = await loadServices(data.serviceIds, settings.audience);

  let offer = null;
  let discount = 0;
  if (data.offerId) {
    offer = await Offer.findById(data.offerId);
    if (offer && !servesAudience(offer, settings.audience)) offer = null;
    discount = applyOffer(offer, items, data.date);
  }

  return withDayLock(data.date, async () => {
    const who = customer ? { customer: customer._id } : { customerPhone: data.customerPhone };
    if (offer?.firstVisitOnly && (await Booking.exists({ ...who, status: { $ne: "cancelled" } }))) {
      throw new ApiError(400, "This offer is only for a first visit");
    }

    const { startMin, endMin } = timing(data.time, duration);
    if (!isAdmin) {
      const active = await Booking.find({ customer: customer._id, status: { $in: ACTIVE_STATUSES }, date: { $gte: salonNow().date } });
      if (active.length >= settings.booking.maxActivePerCustomer) {
        throw new ApiError(400, `You can have up to ${settings.booking.maxActivePerCustomer} upcoming bookings at a time`);
      }
      if (active.some((b) => b.date === data.date && startMin < b.endMin && b.startMin < endMin)) {
        throw new ApiError(409, "You already have a booking at this time");
      }
    }

    const staff = await takeSlot(
      { settings, date: data.date, serviceIds: items.map((i) => i.service), duration, staffId: data.staffId, isAdmin },
      data.time
    );

    return Booking.create({
      code: newCode(),
      customer: customer?._id || null,
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      customerEmail: data.customerEmail || customer?.email || "",
      items,
      staff: staff._id,
      staffName: staff.name,
      date: data.date,
      ...timing(data.time, duration),
      duration,
      subtotal,
      discount,
      total: subtotal - discount,
      offer: offer?._id || null,
      offerTitle: offer?.title || "",
      status: isAdmin || settings.booking.autoConfirm ? "confirmed" : "pending",
      source: isAdmin ? "admin" : "online",
      notes: data.notes || "",
      adminNotes: data.adminNotes || "",
    });
  }).then((booking) => (isAdmin ? booking : forCustomer(booking, settings)));
};

export const createForCustomer = (user, data) => createBooking(data, { customer: user, isAdmin: false });

export const createForAdmin = async (data) => {
  // Link a phone booking to an existing account when the details match
  const customer = await User.findOne({
    isActive: true,
    $or: [{ phone: data.customerPhone }, ...(data.customerEmail ? [{ email: data.customerEmail }] : [])],
  });
  return createBooking(data, { customer, isAdmin: true });
};

// ---------------- Customer ----------------
export const listMine = async (user) => {
  const settings = await getSettings();
  const bookings = await Booking.find({ customer: user._id }).sort({ date: -1, startMin: -1 }).limit(200);
  return bookings.map((b) => forCustomer(b, settings));
};

const moveBooking = async (id, data, customer) => {
  const isAdmin = !customer;
  const settings = await getSettings();
  return withDayLock(data.date, async () => {
    const booking = await findBooking(id, customer);
    assertChangeable(booking, settings, isAdmin);

    if (booking.offer && !isAdmin) {
      const offer = await Offer.findById(booking.offer);
      if (offer) applyOffer(offer, booking.items, data.date);
    }
    const next = timing(data.time, booking.duration);
    if (!isAdmin) {
      const clash = await Booking.exists({
        _id: { $ne: booking._id },
        customer,
        date: data.date,
        status: { $in: ACTIVE_STATUSES },
        startMin: { $lt: next.endMin },
        endMin: { $gt: next.startMin },
      });
      if (clash) throw new ApiError(409, "You already have a booking at this time");
    }

    const staff = await takeSlot(
      {
        settings,
        date: data.date,
        serviceIds: booking.items.map((i) => i.service),
        duration: booking.duration,
        staffId: data.staffId,
        excludeId: booking._id,
        isAdmin,
      },
      data.time
    );
    booking.set({ ...next, date: data.date, staff: staff._id, staffName: staff.name });
    if (!isAdmin && !settings.booking.autoConfirm) booking.status = "pending";
    await booking.save();
    return isAdmin ? booking : forCustomer(booking, settings);
  });
};

export const rescheduleMine = (user, id, data) => moveBooking(id, data, user._id);
export const rescheduleAny = (id, data) => moveBooking(id, data, null);

export const cancelMine = async (user, id, reason = "") => {
  const settings = await getSettings();
  const booking = await findBooking(id, user._id);
  assertChangeable(booking, settings, false);
  booking.set({ status: "cancelled", cancelledBy: "customer", cancelReason: reason });
  await booking.save();
  return forCustomer(booking, settings);
};

export const reviewMine = async (user, id, { rating, review }) => {
  const booking = await findBooking(id, user._id);
  if (booking.status !== "completed") throw new ApiError(400, "You can review a visit after it is completed");
  const claimed = await Booking.updateOne({ _id: booking._id, reviewed: false }, { reviewed: true });
  if (!claimed.modifiedCount) throw new ApiError(409, "You have already reviewed this visit");
  const service = await Service.findById(booking.items[0]?.service).select("audience");
  await Review.create({
    name: user.name,
    rating,
    review,
    booking: booking._id,
    audience: service?.audience || "both",
    isActive: false,
  });
};

// ---------------- Admin ----------------
export const listAll = async (query) => {
  const page = Math.max(1, Number.parseInt(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit) || 15));
  const today = salonNow().date;
  const filter = {};
  let sort = { date: -1, startMin: -1 };

  if (query.range === "upcoming") {
    filter.date = { $gte: today };
    sort = { date: 1, startMin: 1 };
  } else if (query.range === "today") {
    filter.date = today;
    sort = { startMin: 1 };
  } else if (query.range === "past") {
    filter.date = { $lt: today };
  }
  if (isValidDate(query.date)) {
    filter.date = query.date;
    sort = { startMin: 1 };
  }
  if (BOOKING_STATUSES.includes(query.status)) filter.status = query.status;
  if (isId(query.staffId)) filter.staff = query.staffId;
  if (isId(query.customerId)) filter.customer = query.customerId;

  const search = queryText(query.search);
  if (search) {
    const re = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ customerName: re }, { customerPhone: re }, { customerEmail: re }, { code: re }, { "items.name": re }];
  }

  const [items, total] = await Promise.all([
    Booking.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
    Booking.countDocuments(filter),
  ]);
  return { items, page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) };
};

export const getOne = (id) => findBooking(id);

export const update = async (id, data) => {
  const booking = await findBooking(id);
  if (data.status && data.status !== booking.status) {
    if (!TRANSITIONS[booking.status].includes(data.status)) {
      throw new ApiError(400, `A ${booking.status.replace("_", "-")} booking cannot be changed to ${data.status.replace("_", "-")}`);
    }
    if (["completed", "no_show"].includes(data.status) && booking.date > salonNow().date) {
      throw new ApiError(400, "This booking is on a future date");
    }
    if (data.status === "cancelled") booking.cancelledBy = "admin";
  }
  booking.set(data);
  if (!booking.isPaid) booking.paymentMethod = "";
  await booking.save();
  return booking;
};

export const remove = async (id) => {
  const booking = await findBooking(id);
  if (ACTIVE_STATUSES.includes(booking.status)) throw new ApiError(400, "Cancel this booking before deleting it");
  await booking.deleteOne();
};

// One day of the calendar: each staff member's hours and bookings
export const getDay = async (date) => {
  const day = isValidDate(date) ? date : salonNow().date;
  const settings = await getSettings();
  const [staff, bookings] = await Promise.all([
    Staff.find().sort({ sortOrder: 1, createdAt: 1 }),
    Booking.find({ date: day, status: { $ne: "cancelled" } }).sort({ startMin: 1 }),
  ]);
  const columns = staff
    .map((s) => ({
      id: s._id,
      name: s.name,
      role: s.role,
      image: s.image,
      onLeave: s.leaves.some((l) => day >= l.from && day <= l.to),
      window: workingWindow(settings, s, day),
      bookings: bookings.filter((b) => String(b.staff) === String(s._id)),
      active: s.isActive && s.isBookable,
    }))
    .filter((c) => c.active || c.bookings.length);

  const holiday = settings.holidays.find((h) => h.date === day);
  return { date: day, today: salonNow().date, holiday: holiday ? holiday.reason || "Holiday" : "", columns };
};
