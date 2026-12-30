import { z } from "zod";
import { TIME_RE, isValidDate, toMinutes } from "./time.js";

// Shared validation rules for the salon modules
export const AUDIENCES = ["women", "men", "both"];

export const audienceField = z.enum(AUDIENCES);

// Limits a query to content meant for the audience chosen in Settings
export const audienceFilter = (audience) => (audience && audience !== "both" ? { audience: { $in: [audience, "both"] } } : {});
export const servesAudience = (item, audience) => !audience || audience === "both" || [audience, "both"].includes(item.audience);
export const idField = z.string().regex(/^[a-f\d]{24}$/i, "Invalid selection");
export const timeField = z.string().regex(TIME_RE, "Enter a valid time");
export const dateField = z.string().refine(isValidDate, "Enter a valid date");

export const text = (label, max = 120) =>
  z.string().trim().min(1, `${label} is required`).max(max, `${label} is too long`);
export const optionalText = (max = 500) => z.string().trim().max(max, `Use at most ${max} characters`);

export const intField = (label, min, max) =>
  z
    .number({ error: `${label} must be a number` })
    .int(`${label} must be a whole number`)
    .min(min, `${label} must be at least ${min}`)
    .max(max, `${label} must be at most ${max}`);

// An uploaded https image or one of the site's own /images files
export const imageField = z
  .string()
  .trim()
  .max(600)
  .refine((v) => v === "" || /^\/images\/[\w.-]+$/.test(v) || /^https:\/\/[^\s"'<>]+$/.test(v), "Use an https image link");

export const urlField = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || /^https?:\/\/[^\s"'<>]+$/.test(v), "Enter a link starting with https://");

// One day of a weekly schedule. day: 0 = Sunday ... 6 = Saturday
export const dayScheduleField = z
  .object({
    day: intField("Day", 0, 6),
    isOpen: z.boolean(),
    start: timeField,
    end: timeField,
    breakStart: z.union([timeField, z.literal("")]).default(""),
    breakEnd: z.union([timeField, z.literal("")]).default(""),
  })
  .superRefine((d, ctx) => {
    if (!d.isOpen) return;
    const fail = (message) => ctx.addIssue({ code: "custom", message });
    if (toMinutes(d.end) <= toMinutes(d.start)) return fail("Closing time must be after opening time");
    if (!d.breakStart && !d.breakEnd) return;
    if (!d.breakStart || !d.breakEnd) return fail("Enter both the start and end of the break");
    const [bs, be] = [toMinutes(d.breakStart), toMinutes(d.breakEnd)];
    if (be <= bs) return fail("Break end must be after break start");
    if (bs < toMinutes(d.start) || be > toMinutes(d.end)) fail("The break must be inside working hours");
  });

export const weekField = z
  .array(dayScheduleField)
  .length(7)
  .refine((days) => new Set(days.map((d) => d.day)).size === 7, "Each day must appear once");

export const updateOf = (schema) =>
  schema.partial().refine((data) => Object.keys(data).length > 0, { message: "Nothing to update" });
