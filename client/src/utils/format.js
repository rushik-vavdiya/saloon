const priceFormat = (currency) =>
  new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en", { style: "currency", currency, maximumFractionDigits: 0 });
let prices = priceFormat("INR");
let clock24 = false;

// Currency and clock style come from Settings
export const setFormatPrefs = ({ currency = "INR", timeFormat = "12h" } = {}) => {
  try {
    prices = priceFormat(currency);
  } catch {
    prices = priceFormat("INR");
  }
  clock24 = timeFormat === "24h";
};

export const currencySymbol = () => prices.formatToParts(0).find((p) => p.type === "currency")?.value || "";

export const formatPrice = (amount) => prices.format(amount || 0);

export const formatDuration = (minutes) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} hr ${m} min` : `${h} hr`;
};

export const toMinutes = (time) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

export const formatTime = (value) => {
  const minutes = typeof value === "number" ? value : toMinutes(value);
  const h = Math.floor(minutes / 60);
  const m = String(minutes % 60).padStart(2, "0");
  if (clock24) return `${String(h).padStart(2, "0")}:${m}`;
  return `${h % 12 || 12}:${m} ${h < 12 ? "AM" : "PM"}`;
};

const parse = (date) => new Date(`${date}T00:00:00Z`);

export const formatDate = (date, options = { weekday: "short", day: "numeric", month: "short", year: "numeric" }) =>
  date ? parse(date).toLocaleDateString("en-IN", { ...options, timeZone: "UTC" }) : "";

export const addDays = (date, days) => {
  const d = parse(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

export const weekday = (date) => parse(date).getUTCDay();

export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

// Groups consecutive days with the same hours: "Monday – Saturday: 10:00 AM – 8:00 PM"
export const groupHours = (hours) => {
  const rows = [];
  for (const day of WEEK_ORDER) {
    const d = hours.find((h) => h.day === day);
    if (!d) continue;
    const time = d.isOpen ? `${formatTime(d.start)} – ${formatTime(d.end)}` : "Closed";
    const last = rows[rows.length - 1];
    if (last?.time === time) last.to = day;
    else rows.push({ from: day, to: day, time });
  }
  return rows.map((r) => ({
    day: r.from === r.to ? DAY_NAMES[r.from] : `${DAY_NAMES[r.from]} – ${DAY_NAMES[r.to]}`,
    time: r.time,
  }));
};

export const initials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

export const serviceNames = (booking) => booking.items.map((i) => i.name).join(", ");

export const STATUS_LABELS = {
  pending: "Pending",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
  no_show: "No-show",
};

// Same rules as the server, used to preview the price
export const previewOffer = (offer, services, date) => {
  if (!offer) return { discount: 0, error: "" };
  if (offer.validUntil && date > offer.validUntil) return { discount: 0, error: "This offer ends before that date." };
  if (offer.validDays.length && !offer.validDays.includes(weekday(date))) {
    const days = WEEK_ORDER.filter((d) => offer.validDays.includes(d)).map((d) => DAY_NAMES[d].slice(0, 3));
    return { discount: 0, error: `This offer is valid on ${days.join(", ")}.` };
  }
  const eligible = offer.services.length ? services.filter((s) => offer.services.includes(s.id)) : services;
  if (!eligible.length) return { discount: 0, error: "Choose a service this offer applies to." };
  const base = eligible.reduce((sum, s) => sum + s.price, 0);
  if (offer.discountType === "percent") return { discount: Math.round((base * offer.discountValue) / 100), error: "" };
  if (offer.discountType === "flat") return { discount: Math.min(base, offer.discountValue), error: "" };
  return { discount: 0, error: "" };
};

export const FALLBACK_IMAGE = "/images/salon.jpg";
