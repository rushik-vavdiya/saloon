import { getSettings, present } from "../settings/settings.service.js";
import { serviceService } from "../service/service.service.js";
import { staffService } from "../staff/staff.service.js";
import { offerService } from "../offer/offer.service.js";
import { galleryService } from "../gallery/gallery.service.js";
import { reviewService } from "../review/review.service.js";

// Everything the public website shows, in one request
export const getCatalog = async () => {
  const [settings, services, staff, offers, gallery, reviews] = await Promise.all([
    getSettings(),
    serviceService.listPublic(),
    staffService.listPublic(),
    offerService.listPublic(),
    galleryService.listPublic(),
    reviewService.listPublic(),
  ]);
  return { settings: present(settings), services, staff, offers, gallery, reviews };
};
