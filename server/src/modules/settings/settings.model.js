import mongoose from "mongoose";
import { makeSchema, daySchema, defaultWeek } from "../../utils/crud.js";
import { AUDIENCES } from "../../utils/fields.js";

const str = (value = "") => ({ type: String, trim: true, default: value });

const holidaySchema = new mongoose.Schema({ date: { type: String, required: true }, reason: str() }, { _id: false });

// One document holds the salon's details, opening hours and booking rules.
const settingsSchema = makeSchema({
  key: { type: String, default: "main", unique: true },
  seeded: { type: Boolean, default: false },

  name: str("Aurelia"),
  logo: str(),
  showNameWithLogo: { type: Boolean, default: false },
  favicon: str(),
  accentColor: str(),
  audience: { type: String, enum: AUDIENCES, default: "men" },
  phone: str("+91 98200 44120"),
  whatsapp: str(),
  email: str("hello@aurelia.studio"),
  address: str("14 Linking Road, Bandra West, Mumbai 400050"),
  area: str("Bandra"), // short place name used in headlines
  map: {
    directionsUrl: str(), // empty = directions to the address
    location: str(), // place or "lat,lng" for the embedded map; empty = address
    embedUrl: str(), // optional Google Maps embed link
    note: str(), // landmark or parking hint
  },
  timezone: str(), // empty = SALON_TIMEZONE from the environment
  timeFormat: { type: String, enum: ["12h", "24h"], default: "12h" },
  currency: str("INR"),
  social: {
    instagram: str("https://instagram.com"),
    facebook: str("https://facebook.com"),
    youtube: str("https://youtube.com"),
    x: str(),
    linkedin: str(),
  },

  // Website wording, photos and lists. Missing keys use the website's built-in defaults.
  content: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
  images: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
  lists: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
  homeSections: {
    type: [new mongoose.Schema({ id: String, visible: { type: Boolean, default: true } }, { _id: false })],
    default: [],
  },
  founder: {
    name: str("Ananya Mehra"),
    role: str("Founder & Creative Director"),
    experience: str("14 years in hair and beauty"),
    image: str("/images/staff-1.jpg"),
    background: str(
      "Ananya trained in editorial hair and later led colour studios in Mumbai. She opened Aurelia as a quieter alternative to rushed salon floors — a place where consultation comes first and every cut is built around how a person actually lives."
    ),
    vision: str(
      "To make premium grooming feel calm, honest and lasting. No rushed chairs. No trend that does not suit the person in it."
    ),
    message: str("Come as you are. We will listen first, then shape a look you can keep. That is the whole of the work."),
  },

  hours: { type: [daySchema], default: defaultWeek },
  holidays: { type: [holidaySchema], default: [] },

  booking: {
    enabled: { type: Boolean, default: true },
    autoConfirm: { type: Boolean, default: false },
    slotInterval: { type: Number, default: 30 }, // minutes between start times
    bufferMinutes: { type: Number, default: 0 }, // gap after each appointment
    minNoticeMinutes: { type: Number, default: 60 },
    maxAdvanceDays: { type: Number, default: 30 },
    cancelCutoffHours: { type: Number, default: 2 },
    maxActivePerCustomer: { type: Number, default: 3 },
  },
});

export const Settings = mongoose.model("Settings", settingsSchema);
