export const AUDIENCES = [
  { id: "women", label: "Women" },
  { id: "men", label: "Men" },
  { id: "both", label: "Both" },
];

export const DEFAULT_AUDIENCE = "men";

export const matchesAudience = (itemAudience, selected) =>
  selected === "both" || itemAudience === "both" || itemAudience === selected;

export const filterByAudience = (items, selected) =>
  items.filter((item) => matchesAudience(item.audience, selected));

// Shared items can carry a separate photo for the men's view.
export const getAudienceImage = (item, selected) =>
  (selected === "men" && item.menImage) || item.image || "/images/salon.jpg";

export const getAudienceLabel = (itemAudience, selected) => {
  if (itemAudience !== "both") return itemAudience;
  return selected === "both" ? "Women & men" : selected;
};

const womenHero = { src: "/images/hero-women.jpg", alt: "Woman with glossy textured waves" };
const menHero = {
  src: "/images/hero-salon-men.jpg",
  alt: "Barber styling a client's hair inside a modern men's salon",
  position: "88% 40%",
  wide: true,
};

export const audienceCopy = {
  women: {
    tagline: "Fashion salon for women",
    description: "{name} is a fashion salon for women. Cuts, colour, hair care, skin and makeup with a current, personal finish.",
    eyebrow: "Women · Fashion salon · {area}",
    title: "Hair that moves",
    accent: "with your style.",
    text: "Editorial cuts, glossy colour, skin rituals and makeup for women who want a look that feels current and personal.",
    aboutTitle: "A fashion chair for women.",
    aboutText:
      "{name} styles women with modern cuts, lived-in colour, restorative hair care and skin rituals. The work stays wearable after you leave the studio.",
    storyText:
      "We work across fashion cuts, colour, hair treatments, skin, makeup and bridal. The floor is kept small so each guest is seen by the person doing the work.",
    servicesTitle: "Women’s fashion menu.",
    galleryTitle: "Cuts, colour and glow.",
    galleryText: "Fashion cuts, colour, styling and skin care for women.",
    offersTitle: "Packages for hair, skin and bridal.",
    ctaText: "Reserve a chair for a cut, colour, facial or bridal trial.",
    heroImages: [womenHero],
    pageImage: "/images/salon.jpg",
    aboutImage: "/images/w-look2.jpg",
    aboutAlt: "Woman with a fresh salon blow-dry",
    detailImage: "/images/w-style.jpg",
  },
  men: {
    tagline: "Fashion salon for men",
    description: "{name} is a fashion salon for men. Cuts, fades, beard work, colour and skin care with a sharp, modern finish.",
    eyebrow: "Men · Fashion salon · {area}",
    title: "Fresh cuts",
    accent: "with a clean edge.",
    text: "Textured cuts, sharp fades, beard work, colour and skin care for men who want a look that holds all week.",
    aboutTitle: "A modern grooming floor for men.",
    aboutText:
      "{name} cuts and grooms men with textured crops, precision fades, beard design, colour and skin care. The finish is sharp and easy to wear.",
    storyText:
      "We work across fashion cuts, fades, beard grooming, colour, hair treatments and skin care. The floor is kept small so each guest is seen by the person doing the work.",
    servicesTitle: "Men’s grooming menu.",
    galleryTitle: "Cuts, fades and texture.",
    galleryText: "Fades, textured crops, curls and beard work for men.",
    offersTitle: "Packages for cuts and grooming.",
    ctaText: "Reserve a chair for a cut, fade, beard trim or facial.",
    heroImages: [menHero],
    pageImage: "/images/barbershop.jpg",
    banners: {
      about: "/images/banner-about.jpg",
      services: "/images/banner-services.jpg",
      team: "/images/banner-team.jpg",
      gallery: "/images/banner-gallery.jpg",
      offers: "/images/banner-offers.jpg",
      contact: "/images/banner-contact.jpg",
      book: "/images/banner-book.jpg",
    },
    aboutImage: "/images/m-look2.jpg",
    aboutAlt: "Young man with styled textured curls",
    detailImage: "/images/tools.jpg",
  },
  both: {
    tagline: "Fashion salon for women and men",
    description: "{name} is a fashion salon for women and men. Hair, grooming, skin and makeup with a current, personal finish.",
    eyebrow: "Women · Men · Fashion salon · {area}",
    title: "Your hair,",
    accent: "your style.",
    text: "A fashion salon for women and men. Cuts, colour, grooming and skin care shaped around how you live.",
    aboutTitle: "One studio for women and men.",
    aboutText:
      "Women and men share the same floor at {name} for hair, grooming and skin care, with looks that feel current and personal.",
    storyText:
      "We work across fashion cuts, colour, skin, grooming, bridal and makeup. The floor is kept small so each guest is seen by the person doing the work.",
    servicesTitle: "A full menu for women and men.",
    galleryTitle: "Looks from our chairs.",
    galleryText: "Fashion hair, grooming, colour and skin care for women and men.",
    offersTitle: "Packages for hair, grooming and skin.",
    ctaText: "Reserve a chair for a cut, colour, grooming or facial.",
    heroImages: [womenHero, menHero],
    pageImage: "/images/salon.jpg",
    aboutImage: "/images/salon-2.jpg",
    aboutAlt: "Modern salon styling floor",
    detailImage: "/images/tools.jpg",
  },
};

// Each page has its own banner photo where one is set
export const getBanner = (copy, page) => copy.banners?.[page] || copy.pageImage;