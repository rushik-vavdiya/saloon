// Editable salon details. Change these once and the header, footer and contact page follow.
export const site = {
  name: "Aurelia",
  tagline: "Fashion salon for women and men",
  description:
    "Aurelia is a fashion salon for women and men. Hair, grooming, skin and makeup with a current, personal finish.",
  phone: "+91 98200 44120",
  phoneHref: "tel:+919820044120",
  email: "hello@aurelia.studio",
  emailHref: "mailto:hello@aurelia.studio",
  address: "14 Linking Road, Bandra West, Mumbai 400050",
  mapsQuery: "Linking Road Bandra West Mumbai",
  hours: [
    { day: "Monday – Saturday", time: "10:00 AM – 8:00 PM" },
    { day: "Sunday", time: "11:00 AM – 6:00 PM" },
  ],
  social: [
    { label: "Instagram", href: "https://instagram.com" },
    { label: "Facebook", href: "https://facebook.com" },
    { label: "YouTube", href: "https://youtube.com" },
  ],
  stats: [
    { value: "12+", label: "Years of craft" },
    { value: "18k", label: "Guests welcomed" },
    { value: "4.9", label: "Average rating" },
  ],
};

export const founder = {
  name: "Ananya Mehra",
  role: "Founder & Creative Director",
  experience: "Sample profile · 14 years in hair and beauty",
  image: "/images/staff-1.jpg",
  background:
    "Ananya trained in editorial hair and later led colour studios in Mumbai. She opened Aurelia as a quieter alternative to rushed salon floors — a place where consultation comes first and every cut is built around how a person actually lives.",
  vision:
    "To make premium grooming feel calm, honest and lasting. No rushed chairs. No trend that does not suit the person in it.",
  message:
    "Come as you are. We will listen first, then shape a look you can keep. That is the whole of the work.",
};

export const navLinks = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us" },
  { to: "/services", label: "Services" },
  { to: "/team", label: "Our Experts" },
  { to: "/gallery", label: "Gallery" },
  { to: "/offers", label: "Offers" },
  { to: "/contact", label: "Contact Us" },
];
