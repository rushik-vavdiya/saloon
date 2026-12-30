import { Service } from "./service.model.js";
import { Staff } from "../staff/staff.model.js";
import { Offer } from "../offer/offer.model.js";
import { Booking, ACTIVE_STATUSES } from "../booking/booking.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { crudService } from "../../utils/crud.js";
import { salonNow } from "../../utils/time.js";

const slugify = (name) =>
  name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "service";

const uniqueSlug = async (name) => {
  const base = slugify(name);
  let slug = base;
  for (let n = 2; await Service.exists({ slug }); n++) slug = `${base}-${n}`;
  return slug;
};

const base = crudService(Service, "Service", {
  // The slug stays fixed after creation so shared links keep working
  beforeSave: async (data, item) => (item ? data : { ...data, slug: await uniqueSlug(data.name) }),
  beforeRemove: async (item) => {
    const upcoming = await Booking.countDocuments({
      "items.service": item._id,
      status: { $in: ACTIVE_STATUSES },
      date: { $gte: salonNow().date },
    });
    if (upcoming) {
      throw new ApiError(409, `This service has ${upcoming} upcoming booking(s). Hide it instead, or move those bookings first.`);
    }
  },
  afterRemove: async (item) => {
    await Staff.updateMany({ services: item._id }, { $pull: { services: item._id } });
    // An offer limited to this one service would otherwise start applying to everything
    await Offer.updateMany({ services: [item._id] }, { isActive: false });
    await Offer.updateMany({ services: item._id }, { $pull: { services: item._id } });
  },
});

const assignStaff = async (serviceId, staffIds) => {
  await Staff.updateMany({ _id: { $in: staffIds } }, { $addToSet: { services: serviceId } });
  await Staff.updateMany({ _id: { $nin: staffIds }, services: serviceId }, { $pull: { services: serviceId } });
};

export const serviceService = {
  ...base,
  getBySlug: async (slug) => {
    const item = await Service.findOne({ slug, isActive: true });
    if (!item) throw new ApiError(404, "Service not found");
    return item;
  },
  create: async ({ staffIds, ...data }) => {
    const item = await base.create(data);
    if (staffIds) await assignStaff(item._id, staffIds);
    return item;
  },
  update: async (id, { staffIds, ...data }) => {
    const item = await base.update(id, data);
    if (staffIds) await assignStaff(item._id, staffIds);
    return item;
  },
};
