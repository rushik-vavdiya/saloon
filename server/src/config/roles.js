// ============================================================
//  ALL ROLE NAMES LIVE HERE. Change a value once, it changes everywhere.
//  Also change the same value in client/src/config/roles.js.
//  Already have users with the old name? Run:
//    npm run rename-role -- <old> <new>
// ============================================================
export const ROLES = {
  CUSTOMER: "customer",
  OWNER: "salon_owner", // salon owner is the admin of this app
};

export const ROLE_LIST = Object.values(ROLES);

// Roles a visitor can pick on the sign-up form (never the salon owner)
export const SIGNUP_ROLES = [ROLES.CUSTOMER];
