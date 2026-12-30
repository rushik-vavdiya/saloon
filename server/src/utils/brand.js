import { env } from "../config/env.js";

// Live copies of the salon name and time zone from Settings, for code that runs outside a request.
export const brand = { name: env.MAIL_FROM_NAME, timezone: env.SALON_TIMEZONE };

export const isValidTimezone = (zone) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
    return Boolean(zone);
  } catch {
    return false;
  }
};

export const applyBrand = (settings) => {
  brand.name = settings.name || env.MAIL_FROM_NAME;
  brand.timezone = isValidTimezone(settings.timezone) ? settings.timezone : env.SALON_TIMEZONE;
};
