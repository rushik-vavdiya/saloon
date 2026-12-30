import fs from "node:fs";
import { Settings } from "../modules/settings/settings.model.js";
import { getSettings } from "../modules/settings/settings.service.js";
import { Service } from "../modules/service/service.model.js";
import { Staff } from "../modules/staff/staff.model.js";
import { Offer } from "../modules/offer/offer.model.js";
import { GalleryItem } from "../modules/gallery/gallery.model.js";
import { Review } from "../modules/review/review.model.js";
import { defaultWeek } from "../utils/crud.js";

const ordered = (list) => list.map((item, i) => ({ ...item, sortOrder: i + 1 }));

// Fills an empty database once. Content the owner later deletes stays deleted.
export const seedDefaults = async () => {
  await getSettings();
  const claimed = await Settings.updateOne({ key: "main", seeded: false }, { seeded: true });
  if (!claimed.modifiedCount) return;
  if (await Service.exists({})) return;

  try {
    const data = JSON.parse(fs.readFileSync(new URL("./seed-data.json", import.meta.url), "utf8"));
    const services = await Service.insertMany(ordered(data.services));
    const ids = (slugs) => services.filter((s) => slugs.includes(s.slug)).map((s) => s._id);

    await Staff.insertMany(
      ordered(data.staff).map((s) => ({
        ...s,
        services: ids(s.services),
        schedule: defaultWeek().map((d) => (d.day === 0 ? d : { ...d, breakStart: "14:00", breakEnd: "14:30" })),
      }))
    );
    await Offer.insertMany(ordered(data.offers).map((o) => ({ ...o, services: ids(o.services) })));
    await GalleryItem.insertMany(ordered(data.gallery));
    await Review.insertMany(ordered(data.reviews));
    console.log("Starter salon content added");
  } catch (error) {
    await Settings.updateOne({ key: "main" }, { seeded: false });
    throw error;
  }
};
