import { ApiError } from "../../utils/ApiError.js";
import { User } from "../user/user.model.js";
import { ROLES, ROLE_LIST } from "../../config/roles.js";
import { Session } from "../auth/session.model.js";
import { Booking } from "../booking/booking.model.js";

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getStats = async () => {
  const [total, byRole, verified, blocked] = await Promise.all([
    User.countDocuments(),
    User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
    User.countDocuments({ isEmailVerified: true }),
    User.countDocuments({ isActive: false }),
  ]);
  const roles = Object.fromEntries(byRole.map((r) => [r._id, r.count]));
  return {
    total,
    customers: roles[ROLES.CUSTOMER] || 0,
    owners: roles[ROLES.OWNER] || 0,
    verified,
    blocked,
  };
};

export const listUsers = async (query) => {
  const page = Math.max(1, Number.parseInt(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(query.limit) || 10));

  const filter = {};
  if (ROLE_LIST.includes(query.role)) filter.role = query.role;
  if (query.status === "active") filter.isActive = true;
  if (query.status === "blocked") filter.isActive = false;
  if (typeof query.search === "string" && query.search.trim()) {
    const search = new RegExp(escapeRegex(query.search.trim().slice(0, 50)), "i");
    filter.$or = [{ name: search }, { email: search }, { phone: search }];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ]);

  const activity = await Booking.aggregate([
    { $match: { customer: { $in: users.map((u) => u._id) }, status: { $ne: "cancelled" } } },
    {
      $group: {
        _id: "$customer",
        bookings: { $sum: 1 },
        spent: { $sum: { $cond: [{ $eq: ["$status", "completed"] }, "$total", 0] } },
      },
    },
  ]);
  const withActivity = users.map((u) => {
    const row = activity.find((a) => String(a._id) === String(u._id));
    return { ...u.toJSON(), bookings: row?.bookings || 0, spent: row?.spent || 0 };
  });

  return { users: withActivity, page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) };
};

const findOtherUser = async (adminId, userId) => {
  if (String(adminId) === String(userId)) {
    throw new ApiError(400, "You cannot change your own account here");
  }
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");
  return user;
};

export const updateRole = async (adminId, userId, role) => {
  const user = await findOtherUser(adminId, userId);
  user.role = role;
  await user.save();
  await Session.deleteMany({ user: user._id }); // new role applies at next login
  return user;
};

export const updateStatus = async (adminId, userId, isActive) => {
  const user = await findOtherUser(adminId, userId);
  user.isActive = isActive;
  await user.save();
  if (!isActive) await Session.deleteMany({ user: user._id }); // kick out right away
  return user;
};
