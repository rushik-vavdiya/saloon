import { Staff } from "./staff.model.js";
import { Service } from "../service/service.model.js";
import { Booking, ACTIVE_STATUSES } from "../booking/booking.model.js";
import { getSettings } from "../settings/settings.service.js";
import { ApiError } from "../../utils/ApiError.js";
import { crudService } from "../../utils/crud.js";
import { salonNow, toMinutes, weekday } from "../../utils/time.js";

const upcomingFor = (staffId) => ({
  staff: staffId,
  status: { $in: ACTIVE_STATUSES },
  date: { $gte: salonNow().date },
});

const base = crudService(Staff, "Staff member", {
  beforeSave: async (data, item) => {
    if (data.services) {
      data.services = await Service.find({ _id: { $in: data.services } }).distinct("_id");
    }
    if (!item) {
      // New staff start with the salon's opening hours
      const settings = await getSettings();
      data.schedule = settings.toObject().hours;
    }
    return data;
  },
  beforeRemove: async (item) => {
    const upcoming = await Booking.countDocuments(upcomingFor(item._id));
    if (upcoming) {
      throw new ApiError(409, `${item.name} has ${upcoming} upcoming booking(s). Move or cancel them first.`);
    }
  },
});

// Contact details and leave reasons stay private
const PUBLIC_FIELDS = "name role specialisation experience intro image audience services isBookable sortOrder";

export const isOnLeave = (staff, date) => staff.leaves.some((l) => date >= l.from && date <= l.to);

export const staffService = {
  ...base,
  listPublic: () => Staff.find({ isActive: true }).select(PUBLIC_FIELDS).sort({ sortOrder: 1, createdAt: 1 }),

  updateSchedule: async (id, { schedule, leaves }) => {
    const staff = await base.getOne(id);
    staff.set({ schedule, leaves: [...leaves].sort((a, b) => a.from.localeCompare(b.from)) });
    await staff.save();

    // Existing bookings are kept; tell the owner which ones now fall outside the schedule
    const upcoming = await Booking.find(upcomingFor(staff._id));
    const conflicts = upcoming.filter((b) => {
      if (isOnLeave(staff, b.date)) return true;
      const day = staff.schedule.find((d) => d.day === weekday(b.date));
      if (!day?.isOpen) return true;
      if (b.startMin < toMinutes(day.start) || b.endMin > toMinutes(day.end)) return true;
      return day.breakStart && b.startMin < toMinutes(day.breakEnd) && toMinutes(day.breakStart) < b.endMin;
    }).length;
    return { item: staff, conflicts };
  },
};
