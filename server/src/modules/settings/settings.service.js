import { Settings } from "./settings.model.js";
import { salonNow, addDays } from "../../utils/time.js";
import { applyBrand, brand } from "../../utils/brand.js";

const findSettings = async () => {
  const found = await Settings.findOne({ key: "main" });
  if (found) return found;
  try {
    return await Settings.create({ key: "main" });
  } catch (error) {
    if (error.code === 11000) return Settings.findOne({ key: "main" });
    throw error;
  }
};

export const getSettings = async () => {
  const settings = await findSettings();
  applyBrand(settings);
  return settings;
};

// Adds today's date in the salon time zone so the browser never guesses it
export const present = (settings) => {
  const { key, seeded, ...rest } = settings.toJSON();
  const { date: today, minutes } = salonNow();
  return {
    ...rest,
    timezone: brand.timezone,
    content: rest.content || {},
    images: rest.images || {},
    lists: rest.lists || {},
    today,
    nowMinutes: minutes,
    lastBookableDate: addDays(today, settings.booking.maxAdvanceDays),
  };
};

const withoutEmpty = (map) => Object.fromEntries(Object.entries(map).filter(([, v]) => v !== ""));

export const updateSettings = async (data) => {
  const settings = await getSettings();
  if (data.holidays) {
    const unique = new Map(data.holidays.map((h) => [h.date, h]));
    data = { ...data, holidays: [...unique.values()].sort((a, b) => a.date.localeCompare(b.date)) };
  }
  settings.set(data);
  // Mixed fields are replaced whole and must be flagged as changed
  for (const key of ["content", "images", "lists"]) {
    if (!data[key]) continue;
    settings[key] = key === "lists" ? data[key] : withoutEmpty(data[key]);
    settings.markModified(key);
  }
  await settings.save();
  applyBrand(settings);
  return settings;
};
