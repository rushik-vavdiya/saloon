import { audienceCopy, DEFAULT_AUDIENCE } from "./audience.js";

// Every piece of website wording the owner can edit in Settings.
// {name}, {area}, {currency}, {phone}, {email}, {cutoff} and {advance} are filled in automatically.

const T = (key, label, def, extra = {}) => ({ key, label, def, type: "text", ...extra });
const A = (key, label, def, extra = {}) => ({ key, label, def, type: "area", ...extra });
const I = (key, label, def) => ({ key, label, def, type: "image" });
const L = (key, label, def, names = ["Title", "Description"], extra = {}) => ({ key, label, def, type: "list", names, ...extra });
const FAQ = (key, def) => L(key, "Questions and answers", def, ["Question", "Answer"]);
const items = (...rows) => rows.map(([title, text = ""]) => ({ title, text }));
const ACCENT_HINT = "Wrap words in *stars* to show them in the accent colour.";
const H = (key, def, label = "Heading") => T(key, label, def, { hint: ACCENT_HINT });
const banner = (page) => (c) => c.banners?.[page] || c.pageImage;
const from = (key) => (c) => c[key];

export const CONTENT_GROUPS = [
  {
    id: "brand",
    title: "Brand and footer",
    fields: [
      T("tagline", "Tagline under the logo", from("tagline")),
      A("description", "Short description", from("description")),
      T("seoTitle", "Browser tab title", "{name} · {kind}"),
      A("seoDescription", "Search engine description", "", { hint: "Leave empty to use the short description." }),
      T("announcement", "Announcement bar", "", { hint: "Shown above the header on every page. Leave empty to hide it." }),
      T("copyright", "Footer copyright line", "All rights reserved."),
    ],
  },
  {
    id: "hero",
    title: "Homepage hero",
    fields: [
      T("eyebrow", "Small label", from("eyebrow")),
      T("title", "Headline", from("title")),
      T("accent", "Headline in accent colour", from("accent")),
      A("text", "Text", from("text")),
      I("heroImage", "Hero photo", (c) => c.heroImages[0].src),
      T("heroAlt", "Photo description", (c) => c.heroImages[0].alt),
    ],
  },
  {
    id: "services",
    title: "Services",
    fields: [
      T("servicesKicker", "Small label", "Our services"),
      H("servicesTitle", from("servicesTitle")),
      A("servicesText", "Homepage text", "Prices are in {currency}. Durations are a guide and can change after consultation."),
      A("servicesPageText", "Services page text", "Prices are in {currency}. Final quotes are confirmed after consultation."),
      I("bannerServices", "Services page banner", banner("services")),
    ],
  },
  {
    id: "offers",
    title: "Offers",
    fields: [
      T("offersKicker", "Small label", "Special offers"),
      H("offersHomeTitle", "Current packages *and welcomes.*", "Homepage heading"),
      H("offersTitle", from("offersTitle"), "Offers page heading"),
      A("offersText", "Text", "Choose an offer and it is applied when you book."),
      I("bannerOffers", "Offers page banner", banner("offers")),
      H("offerStepsTitle", "Three steps to your offer.", "Steps heading"),
      L("offerSteps", "Steps", items(["Pick an offer", "Choose the deal you want and press its booking button."], ["Choose your time", "Select a service it covers and a day it runs on."], ["Pay at the salon", "Any discount shows on your booking. You pay after your visit."])),
      H("offerFaqTitle", "Questions about offers.", "Questions heading"),
      FAQ("offerFaq", items(["Do I need a code?", "No. When you book from this page, the offer is attached to your appointment automatically."], ["Can I use more than one offer?", "Each booking can carry one offer. Discounts apply only to the services listed on that offer."], ["What counts as a first visit?", "First-visit offers are for guests who have no other booking with us. Cancelled bookings do not count."], ["What if I need to move my appointment?", "You can reschedule online up to {cutoff} before your visit. The new date has to fall within the offer’s valid days."])),
      T("offerCtaTitle", "Bottom banner heading", "Not sure which one suits you?"),
      A("offerCtaText", "Bottom banner text", "Ask us and we will help you choose, or browse the full menu."),
    ],
  },
  {
    id: "about",
    title: "About",
    fields: [
      T("aboutKicker", "Small label", "About the salon"),
      H("aboutTitle", from("aboutTitle")),
      A("aboutText", "Text", from("aboutText")),
      A("storyText", "Our story (About page)", from("storyText")),
      A("philosophy", "Philosophy", "Time, honesty and a room that does not rush."),
      I("aboutImage", "Main photo", from("aboutImage")),
      T("aboutAlt", "Main photo description", from("aboutAlt")),
      I("detailImage", "Second photo", from("detailImage")),
      L("aboutSteps", "Homepage steps", items(["We listen first", "A short chat about how you wear your hair and how much time you spend on it."], ["We shape your look", "The person who does the work agrees the plan and price with you."], ["You keep it going", "Simple care advice so the look still works at home."])),
      L("aboutStats", "Custom stats", [], ["Number", "Label"], { hint: "Add your own, such as “12+ Years”. Leave empty to count services, experts and open days." }),
      H("aboutPageTitle", "A salon with time to do the work properly.", "About page heading"),
      I("bannerAbout", "About page banner", banner("about")),
      L("promises", "Promises (About page)", items(["A proper consultation before every visit"], ["The plan and price agreed up front"], ["Simple care advice to take home"]), ["Promise"]),
      H("categoriesTitle", "Everything under one roof.", "Categories heading"),
      H("visitTitle", "How every appointment runs.", "Visit steps heading"),
      L("visitSteps", "Visit steps (About page)", items(["Consultation", "We talk about how you wear your hair and how much time you want to spend on it."], ["The plan", "We explain the options and agree on the look and the price before we start."], ["The craft", "The person you spoke with does the work, without rushing the chair."], ["Aftercare", "You leave with a few simple tips so the look keeps working at home."])),
      H("aboutTeamTitle", "The people behind the chairs.", "Team heading"),
      H("aboutReviewsTitle", "What our guests say.", "Reviews heading"),
      T("aboutCtaTitle", "Bottom banner heading", "Come and sit with us."),
    ],
  },
  {
    id: "why",
    title: "Why choose us",
    fields: [
      T("whyKicker", "Small label", "Why choose us"),
      H("whyTitle", "Craft, cleanliness and *time well spent.*"),
      I("pageImage", "Photo", from("pageImage")),
      L("reasons", "Reasons", items(["Experienced professionals", "Stylists, colourists and therapists who work with a calm, exact hand."], ["Premium products", "Salon-grade formulas chosen for finish, comfort and hair health."], ["Hygienic environment", "Clean stations, fresh tools and a room that feels considered."], ["Personalised services", "Every visit starts with a conversation about the look you want."], ["Easy online booking", "Pick your expert and a free time online in under a minute."], ["Customer satisfaction", "We measure success by how the look holds after you leave."])),
    ],
  },
  {
    id: "gallery",
    title: "Gallery",
    fields: [
      T("galleryKicker", "Small label", "Gallery"),
      H("galleryTitle", from("galleryTitle")),
      A("galleryText", "Text", from("galleryText")),
      I("bannerGallery", "Gallery page banner", banner("gallery")),
    ],
  },
  {
    id: "team",
    title: "Experts and founder",
    fields: [
      T("teamKicker", "Small label", "Our experts"),
      H("teamTitle", "The people *behind the chair.*", "Homepage heading"),
      A("teamText", "Homepage text", "Stylists, colourists and therapists who give every guest their full attention."),
      H("teamPageTitle", "Professionals who take their time.", "Experts page heading"),
      A("teamPageText", "Experts page text", "Meet the people behind the chair and book directly with your favourite."),
      I("bannerTeam", "Experts page banner", banner("team")),
      T("founderKicker", "Founder label", "From the founder"),
    ],
  },
  {
    id: "reviews",
    title: "Reviews",
    fields: [T("reviewsKicker", "Small label", "Guest notes"), H("reviewsTitle", "What guests *remember.*")],
  },
  {
    id: "booking",
    title: "Booking",
    fields: [
      T("ctaKicker", "Small label", "Appointments"),
      H("ctaTitle", "Your style deserves *the best.*", "Homepage banner heading"),
      A("ctaText", "Homepage banner text", from("ctaText")),
      I("ctaImage", "Homepage banner photo", banner("book")),
      H("bookTitle", "Choose a service, a chair and a time.", "Booking page heading"),
      A("bookText", "Booking page text", "Pick what you need and see the times that are free right now. You pay at the salon."),
      I("bannerBook", "Booking page banner", banner("book")),
    ],
  },
  {
    id: "contact",
    title: "Contact",
    fields: [
      T("contactKicker", "Small label", "Contact"),
      H("contactTitle", "Come in, call, *or write.*", "Homepage heading"),
      A("contactText", "Homepage text", "Visit the studio or reach out with any question before you book."),
      H("contactPageTitle", "We would like to hear from you.", "Contact page heading"),
      A("contactPageText", "Contact page text", "Ask about a service, a wedding booking or anything else. We will get back to you."),
      I("bannerContact", "Contact page banner", banner("contact")),
      T("formTitle", "Form heading", "How can we help?"),
      L("topics", "Enquiry topics", items(["General"], ["Services"], ["Booking"], ["Wedding"], ["Feedback"]), ["Topic"]),
      H("faqTitle", "Quick answers.", "Questions heading"),
      A("faqText", "Questions text", "You might find what you need here."),
      FAQ("contactFaq", items(["How far ahead can I book?", "You can book online up to {advance} days ahead. {confirm}"], ["Can I cancel or reschedule?", "Yes. You can change a booking online from My Bookings up to {cutoff} before your visit. After that, please call us on {phone}."], ["When do I pay?", "You pay at the salon. Listed prices are starting prices, and we confirm the final amount after your consultation."], ["What if I am running late?", "Please call us on {phone}. Late arrivals may need a shorter service so the next guest is not delayed."])),
    ],
  },
  {
    id: "menu",
    title: "Menu labels",
    fields: [
      T("navHome", "Home", "Home"),
      T("navAbout", "About", "About"),
      T("navServices", "Services", "Services"),
      T("navTeam", "Experts", "Experts"),
      T("navGallery", "Gallery", "Gallery"),
      T("navOffers", "Offers", "Offers"),
      T("navContact", "Contact", "Contact"),
    ],
  },
  {
    id: "legal",
    title: "Policies",
    fields: [
      A("privacyText", "Privacy policy", "{name} keeps the details you share with us, such as your name, phone, email and booking notes, so we can manage your appointments and reply to enquiries.\n\nYou can delete your account from your profile. Booking records may be kept by the salon after that. To ask about or remove them, write to us.\n\nQuestions: {email}", { rows: 10, hint: "Leave a blank line between paragraphs." }),
      A("termsText", "Terms and conditions", "Listed prices are starting prices. The final amount is confirmed in the salon after consultation and paid at the salon.\n\nYou can cancel or reschedule online up to {cutoff} before your appointment. After that, please call us on {phone}.\n\nPlease arrive on time. Late arrivals may need to shorten the service so the next guest is not delayed.\n\nContact: {email}", { rows: 10, hint: "Leave a blank line between paragraphs." }),
    ],
  },
];

export const HOME_SECTIONS = [
  ["services", "Services"],
  ["offers", "Offers"],
  ["about", "About"],
  ["why", "Why choose us"],
  ["gallery", "Gallery"],
  ["team", "Experts"],
  ["founder", "Founder"],
  ["reviews", "Reviews"],
  ["booking", "Booking banner"],
  ["contact", "Contact"],
];

// Saved order first, then any section added to the site later
export const resolveSections = (saved = []) => {
  const known = new Set(HOME_SECTIONS.map(([id]) => id));
  const kept = saved.filter((s) => known.has(s.id)).map(({ id, visible }) => ({ id, visible: visible !== false }));
  return [...kept, ...HOME_SECTIONS.filter(([id]) => !kept.some((s) => s.id === id)).map(([id]) => ({ id, visible: true }))];
};

export const defaultFor = (field, audience) =>
  typeof field.def === "function" ? field.def(audienceCopy[audience] || audienceCopy[DEFAULT_AUDIENCE]) : field.def;

const NAV = [["/", "navHome"], ["/about", "navAbout"], ["/services", "navServices"], ["/team", "navTeam"], ["/gallery", "navGallery"], ["/offers", "navOffers"], ["/contact", "navContact"]];

export const plain = (text = "") => text.replace(/\*([^*]+)\*/g, "$1");

// Merges the owner's edits over the defaults for the chosen audience
export const buildCopy = (settings, audience) => {
  const base = audienceCopy[audience] || audienceCopy[DEFAULT_AUDIENCE];
  const s = settings || {};
  const b = s.booking || {};
  const vars = {
    name: s.name || "",
    area: s.area || "",
    currency: s.currency || "INR",
    phone: s.phone || "",
    email: s.email || "",
    kind: audience === "men" ? "Men’s Salon" : "Fashion Salon",
    cutoff: `${b.cancelCutoffHours ?? 0} ${b.cancelCutoffHours === 1 ? "hour" : "hours"}`,
    advance: b.maxAdvanceDays ?? "",
    confirm: b.autoConfirm ? "Bookings are confirmed straight away." : "We review each booking and confirm it.",
  };
  const fill = (text) =>
    text
      .replace(/\s*·\s*\{area\}/g, vars.area ? " · {area}" : "")
      .replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

  const copy = { ...base, banners: { ...base.banners } };
  for (const group of CONTENT_GROUPS) {
    for (const field of group.fields) {
      const def = defaultFor(field, audience);
      if (field.type === "image") copy[field.key] = s.images?.[field.key] || def;
      else if (field.type === "list") copy[field.key] = (s.lists?.[field.key] || def).map((i) => ({ title: fill(i.title), text: fill(i.text || "") }));
      else copy[field.key] = fill(s.content?.[field.key] || def);
    }
  }
  for (const page of ["about", "services", "team", "gallery", "offers", "contact", "book"]) {
    copy.banners[page] = copy[`banner${page[0].toUpperCase()}${page.slice(1)}`];
  }
  if (s.images?.heroImage) copy.heroImages = [{ src: s.images.heroImage, alt: copy.heroAlt, position: "center", wide: true, custom: true }];
  else if (s.content?.heroAlt) copy.heroImages = base.heroImages.map((img, i) => (i ? img : { ...img, alt: copy.heroAlt }));
  copy.seoDescription = copy.seoDescription || copy.description;
  copy.nav = NAV.map(([to, key]) => ({ to, label: copy[key] }));
  copy.sections = resolveSections(s.homeSections);
  return copy;
};
