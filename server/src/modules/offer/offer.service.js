import { Offer } from "./offer.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { crudService } from "../../utils/crud.js";
import { salonNow, weekday } from "../../utils/time.js";

export const offerService = crudService(Offer, "Offer", {
  publicFilter: () => ({ $or: [{ validUntil: "" }, { validUntil: { $gte: salonNow().date } }] }),
  beforeSave: (data, item) => {
    const type = data.discountType ?? item?.discountType ?? "none";
    const value = data.discountValue ?? item?.discountValue ?? 0;
    if (type === "none") return { ...data, discountValue: 0 };
    if (value <= 0) throw new ApiError(400, "Enter a discount amount");
    if (type === "percent" && value > 100) throw new ApiError(400, "A percentage discount cannot exceed 100");
    return data;
  },
});

// Checks an offer against a booking and returns the discount in rupees
export const applyOffer = (offer, items, date) => {
  if (!offer || !offer.isActive) throw new ApiError(400, "This offer is no longer available");
  if (offer.validUntil && date > offer.validUntil) throw new ApiError(400, "This offer has ended for that date");
  if (offer.validDays.length && !offer.validDays.includes(weekday(date))) {
    throw new ApiError(400, "This offer is not valid on that day of the week");
  }
  const allowed = offer.services.map(String);
  const eligible = allowed.length ? items.filter((i) => allowed.includes(String(i.service))) : items;
  if (!eligible.length) throw new ApiError(400, "This offer does not apply to the chosen services");

  const base = eligible.reduce((sum, i) => sum + i.price, 0);
  if (offer.discountType === "percent") return Math.round((base * offer.discountValue) / 100);
  if (offer.discountType === "flat") return Math.min(base, offer.discountValue);
  return 0;
};
