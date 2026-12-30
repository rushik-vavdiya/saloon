import { z } from "zod";
import { emailField } from "../auth/auth.validation.js";
import { isValidTimezone } from "../../utils/brand.js";
import {
  audienceField,
  dateField,
  imageField,
  intField,
  optionalText,
  text,
  updateOf,
  urlField,
  weekField,
} from "../../utils/fields.js";

const phoneField = text("Phone", 20).regex(/^\+?[\d\s()-]{8,}$/, "Enter a valid phone number");

const longUrl = (max) =>
  z
    .string()
    .trim()
    .max(max, "This link is too long")
    .refine((v) => v === "" || /^https?:\/\/[^\s"'<>]+$/.test(v), "Enter a link starting with https://");

// Accepts the link itself or the whole <iframe> snippet Google Maps gives out
const embedField = z
  .string()
  .trim()
  .transform((v) => (v.match(/src=["']([^"']+)["']/)?.[1] || v).replace(/&amp;/g, "&"))
  .pipe(
    z
      .string()
      .max(2000, "This link is too long")
      .refine(
        (v) => v === "" || /^https:\/\/(www\.google\.com\/maps\/embed|maps\.google\.com\/maps\?)[^\s"'<>]*$/.test(v),
        "Paste the embed code from Google Maps (Share → Embed a map)"
      )
  );

const isCurrency = (code) => /^[A-Z]{3}$/.test(code) && Intl.supportedValuesOf("currency").includes(code);

const contentMap = (value) =>
  z
    .record(z.string().regex(/^[a-zA-Z][a-zA-Z0-9]{0,39}$/, "Invalid content key"), value)
    .refine((map) => Object.keys(map).length <= 200, "Too many content fields");

export const updateSettingsSchema = updateOf(
  z.object({
    name: text("Salon name", 40),
    logo: imageField,
    showNameWithLogo: z.boolean(),
    favicon: imageField,
    accentColor: z.string().trim().regex(/^(#[0-9a-fA-F]{6})?$/, "Use a colour like #e2804f"),
    audience: audienceField,
    phone: phoneField,
    whatsapp: z.union([z.literal(""), phoneField], { error: "Enter a valid WhatsApp number" }),
    email: emailField,
    address: text("Address", 200),
    area: optionalText(40),
    map: z.object({
      directionsUrl: longUrl(1000).default(""),
      location: optionalText(200).default(""),
      embedUrl: embedField.default(""),
      note: optionalText(200).default(""),
    }),
    timezone: z.string().trim().max(60).refine((v) => v === "" || isValidTimezone(v), "Choose a valid time zone"),
    timeFormat: z.enum(["12h", "24h"]),
    currency: z.string().trim().toUpperCase().refine(isCurrency, "Choose a valid currency"),
    social: z.object({
      instagram: urlField.default(""),
      facebook: urlField.default(""),
      youtube: urlField.default(""),
      x: urlField.default(""),
      linkedin: urlField.default(""),
    }),
    content: contentMap(optionalText(10000)),
    images: contentMap(imageField),
    lists: contentMap(z.array(z.object({ title: text("Title", 200), text: optionalText(1000).default("") })).max(20, "Use at most 20 items")),
    homeSections: z.array(z.object({ id: z.string().regex(/^[a-zA-Z]{1,30}$/), visible: z.boolean() })).max(30),
    founder: z.object({
      name: text("Founder name", 60),
      role: optionalText(80),
      experience: optionalText(80),
      image: imageField,
      background: optionalText(1000),
      vision: optionalText(600),
      message: optionalText(300),
    }),
    hours: weekField,
    holidays: z.array(z.object({ date: dateField, reason: optionalText(100).default("") })).max(200),
    booking: z.object({
      enabled: z.boolean(),
      autoConfirm: z.boolean(),
      slotInterval: intField("Slot interval", 5, 120),
      bufferMinutes: intField("Gap between appointments", 0, 120),
      minNoticeMinutes: intField("Minimum notice", 0, 2880),
      maxAdvanceDays: intField("Booking window", 1, 365),
      cancelCutoffHours: intField("Cancellation cutoff", 0, 168),
      maxActivePerCustomer: intField("Bookings per customer", 1, 20),
    }),
  })
);
