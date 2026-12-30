// ============================================================
//  ALL ROLE NAMES LIVE HERE. Change them once, the whole site follows.
//  Keep the values the same as server/src/config/roles.js.
// ============================================================
export const ROLES = {
  CUSTOMER: "customer",
  OWNER: "salon_owner", // salon owner is the admin of this app
};

// What the site shows for each role (badge = Tailwind classes, home = page after login)
export const ROLE_INFO = {
  [ROLES.CUSTOMER]: {
    label: "Customer",
    signupText: "Book and manage visits",
    badge: "border-stone-300 text-stone-600",
    home: "/profile",
  },
  [ROLES.OWNER]: {
    label: "Salon owner",
    signupText: "Manage the salon",
    badge: "border-stone-900 bg-stone-900 text-stone-50",
    home: "/admin",
  },
};

export const ROLE_LIST = Object.values(ROLES);

// Roles a visitor can pick on the sign-up form (never the salon owner)
export const SIGNUP_ROLES = [ROLES.CUSTOMER];

export const roleLabel = (role) => ROLE_INFO[role]?.label || role;
