import { api } from "./client.js";
import { data } from "./request.js";

// Public website and customer requests
export const getCatalog = () => data(api.get("/catalog"));
export const sendEnquiry = (body) => data(api.post("/enquiries", body));

export const getAvailability = (params) => data(api.get("/bookings/availability", { params }));
export const createBooking = (body) => data(api.post("/bookings", body));
export const getMyBookings = () => data(api.get("/bookings/mine"));
export const getRescheduleSlots = (id, params) => data(api.get(`/bookings/${id}/availability`, { params }));
export const cancelBooking = (id, reason) => data(api.patch(`/bookings/${id}/cancel`, { reason }));
export const rescheduleBooking = (id, body) => data(api.patch(`/bookings/${id}/reschedule`, body));
export const reviewBooking = (id, body) => data(api.post(`/bookings/${id}/review`, body));
