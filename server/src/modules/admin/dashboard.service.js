import { Booking, ACTIVE_STATUSES } from "../booking/booking.model.js";
import { Service } from "../service/service.model.js";
import { Staff } from "../staff/staff.model.js";
import { Enquiry } from "../enquiry/enquiry.model.js";
import { Review } from "../review/review.model.js";
import { User } from "../user/user.model.js";
import { ROLES } from "../../config/roles.js";
import { addDays, salonNow } from "../../utils/time.js";

const sumTotal = async (match) => {
  const [row] = await Booking.aggregate([{ $match: match }, { $group: { _id: null, total: { $sum: "$total" } } }]);
  return row?.total || 0;
};

// Revenue counts completed bookings only
export const getDashboard = async () => {
  const today = salonNow().date;
  const monthStart = `${today.slice(0, 7)}-01`;
  const weekStart = addDays(today, -6);
  const live = { $nin: ["cancelled", "no_show"] };

  const [todayCount, pending, upcoming, monthRevenue, todayRevenue, customers, services, staff, enquiries, reviews, schedule, recent, week, topServices, topStaff] =
    await Promise.all([
      Booking.countDocuments({ date: today, status: live }),
      Booking.countDocuments({ status: "pending", date: { $gte: today } }),
      Booking.countDocuments({ status: { $in: ACTIVE_STATUSES }, date: { $gte: today } }),
      sumTotal({ status: "completed", date: { $gte: monthStart, $lte: today } }),
      sumTotal({ status: "completed", date: today }),
      User.countDocuments({ role: ROLES.CUSTOMER }),
      Service.countDocuments({ isActive: true }),
      Staff.countDocuments({ isActive: true }),
      Enquiry.countDocuments({ status: "new" }),
      Review.countDocuments({ isActive: false, booking: { $ne: null } }),
      Booking.find({ date: today, status: { $ne: "cancelled" } }).sort({ startMin: 1 }),
      Booking.find().sort({ createdAt: -1 }).limit(6),
      Booking.aggregate([
        { $match: { date: { $gte: weekStart, $lte: today }, status: live } },
        {
          $group: {
            _id: "$date",
            bookings: { $sum: 1 },
            revenue: { $sum: { $cond: [{ $eq: ["$status", "completed"] }, "$total", 0] } },
          },
        },
      ]),
      Booking.aggregate([
        { $match: { status: live } },
        { $unwind: "$items" },
        { $group: { _id: "$items.name", count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
        { $limit: 5 },
      ]),
      Booking.aggregate([
        { $match: { status: live } },
        { $group: { _id: "$staffName", count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
        { $limit: 5 },
      ]),
    ]);

  return {
    today,
    stats: { todayCount, pending, upcoming, monthRevenue, todayRevenue, customers, services, staff, enquiries, reviews },
    schedule,
    recent,
    week: Array.from({ length: 7 }, (_, i) => {
      const date = addDays(weekStart, i);
      const row = week.find((w) => w._id === date);
      return { date, bookings: row?.bookings || 0, revenue: row?.revenue || 0 };
    }),
    topServices: topServices.map((r) => ({ name: r._id, count: r.count })),
    topStaff: topStaff.map((r) => ({ name: r._id, count: r.count })),
  };
};
