import { api } from "./client.js";
import { data } from "./request.js";

// Server: /api/v1/admin (salon owner only)
const resource = (name) => ({
  list: (params) => data(api.get(`/admin/${name}`, { params })),
  create: (body) => data(api.post(`/admin/${name}`, body)),
  update: (id, body) => data(api.patch(`/admin/${name}/${id}`, body)),
  remove: (id) => data(api.delete(`/admin/${name}/${id}`)),
});

export const servicesApi = resource("services");
export const offersApi = resource("offers");
export const galleryApi = resource("gallery");
export const reviewsApi = resource("reviews");
export const enquiriesApi = resource("enquiries");

export const staffApi = {
  ...resource("staff"),
  saveSchedule: (id, body) => data(api.put(`/admin/staff/${id}/schedule`, body)),
};

export const bookingsApi = {
  ...resource("bookings"),
  day: (date) => data(api.get("/admin/bookings/day", { params: { date } })),
  availability: (params) => data(api.get("/admin/bookings/availability", { params })),
  reschedule: (id, body) => data(api.patch(`/admin/bookings/${id}/reschedule`, body)),
};

export const getDashboard = () => data(api.get("/admin/dashboard"));
export const getSettings = () => data(api.get("/admin/settings"));
export const saveSettings = (body) => data(api.patch("/admin/settings", body));

export const uploadImage = (file) => {
  const body = new FormData();
  body.append("image", file);
  return data(api.post("/admin/upload", body));
};
