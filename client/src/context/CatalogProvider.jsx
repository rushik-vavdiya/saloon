import { useCallback, useEffect, useMemo, useState } from "react";
import { getCatalog } from "../api/salon.api.js";
import { site as fallbackSite, founder as fallbackFounder } from "../data/site.js";
import { DEFAULT_AUDIENCE } from "../data/audience.js";
import { buildCopy, plain } from "../data/content.js";
import { getErrorMessage } from "../utils/errors.js";
import { applyAccent } from "../utils/theme.js";
import { mapLinks } from "../utils/maps.js";
import { FALLBACK_IMAGE, formatTime, groupHours, setFormatPrefs, toMinutes, weekday } from "../utils/format.js";
import { CatalogContext } from "./CatalogContext.js";
import { AudienceContext } from "./AudienceContext.js";

const SOCIAL = [
  ["instagram", "Instagram"],
  ["facebook", "Facebook"],
  ["youtube", "YouTube"],
  ["x", "X"],
  ["linkedin", "LinkedIn"],
];

const tel = (phone = "") => `tel:${phone.replace(/[^\d+]/g, "")}`;

// Whether the salon is open at the moment the catalog loaded, in the salon's own time zone
const todayStatus = (settings) => {
  const day = settings.hours.find((h) => h.day === weekday(settings.today));
  const holiday = settings.holidays?.find((h) => h.date === settings.today);
  if (!day?.isOpen || holiday) return { open: false, openNow: false, hours: "Closed", label: "Closed today" };
  const now = settings.nowMinutes;
  const inside = (a, b) => now >= toMinutes(a) && now < toMinutes(b);
  const openNow = now !== undefined && inside(day.start, day.end) && !(day.breakStart && day.breakEnd && inside(day.breakStart, day.breakEnd));
  return { open: true, openNow, hours: `${formatTime(day.start)} – ${formatTime(day.end)}`, label: openNow ? "Open now" : "Closed now" };
};

const buildSite = (settings) => {
  if (!settings) return fallbackSite;
  const hours = groupHours(settings.hours);
  return {
    name: settings.name,
    logo: settings.logo || "",
    showNameWithLogo: Boolean(settings.showNameWithLogo),
    phone: settings.phone,
    phoneHref: tel(settings.phone),
    whatsapp: settings.whatsapp || "",
    whatsappHref: settings.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}` : "",
    email: settings.email,
    emailHref: `mailto:${settings.email}`,
    address: settings.address,
    area: settings.area || "",
    mapNote: settings.map?.note || "",
    ...mapLinks(settings.address, settings.map),
    hours,
    today: todayStatus(settings),
    mainHours: hours.find((h) => h.time !== "Closed") || hours[0],
    social: SOCIAL.filter(([key]) => settings.social?.[key]).map(([key, label]) => ({ label, href: settings.social[key] })),
  };
};

// Loads the salon's content from the API. The audience view is chosen by the owner in Settings.
const CatalogProvider = ({ children }) => {
  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    try {
      const next = await getCatalog();
      setFormatPrefs(next.settings);
      setCatalog(next);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const value = useMemo(() => {
    const settings = catalog?.settings || null;
    const services = catalog?.services || [];
    const popular = services.filter((s) => s.popular);
    const founder = settings?.founder || fallbackFounder;
    return {
      loaded: Boolean(catalog),
      error,
      reload,
      settings,
      site: buildSite(settings),
      founder: { ...founder, image: founder.image || FALLBACK_IMAGE },
      services,
      popularServices: popular.length ? popular : services,
      staff: catalog?.staff || [],
      offers: catalog?.offers || [],
      gallery: catalog?.gallery || [],
      reviews: catalog?.reviews || [],
    };
  }, [catalog, error, reload]);

  const audience = catalog?.settings.audience || DEFAULT_AUDIENCE;
  const audienceValue = useMemo(() => ({ audience, copy: buildCopy(catalog?.settings, audience) }), [catalog, audience]);

  useEffect(() => {
    if (!catalog) return;
    const { copy } = audienceValue;
    document.title = plain(copy.seoTitle);
    document.querySelector('meta[name="description"]')?.setAttribute("content", copy.seoDescription);
    const icon = document.querySelector('link[rel="icon"]');
    if (icon) {
      const custom = catalog.settings.favicon;
      icon.href = custom || "/favicon.svg";
      if (custom) icon.removeAttribute("type");
      else icon.type = "image/svg+xml";
    }
    applyAccent(catalog.settings.accentColor);
  }, [catalog, audienceValue]);

  return (
    <CatalogContext.Provider value={value}>
      <AudienceContext.Provider value={audienceValue}>{children}</AudienceContext.Provider>
    </CatalogContext.Provider>
  );
};

export default CatalogProvider;
