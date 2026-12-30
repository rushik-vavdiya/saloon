import { site } from "../data/site.js";

export const APP_NAME = import.meta.env.VITE_APP_NAME || site.name;
export const APP_HEADLINE = "Beauty, grooming and a quieter kind of luxury.";
export const APP_INTRO = site.description;
