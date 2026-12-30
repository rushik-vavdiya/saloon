const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a, b, t) => `#${rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
const luminance = (hex) => {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const DEFAULT_ACCENT = "#e2804f";
const VARS = ["accent", "accent-dark", "onaccent", "soft", "peach"];

// Derives the site's accent shades from one colour. Empty restores the default.
export const applyAccent = (color) => {
  const style = document.documentElement.style;
  if (!/^#[0-9a-f]{6}$/i.test(color || "")) {
    VARS.forEach((v) => style.removeProperty(`--color-${v}`));
    return;
  }
  const values = [color, mix(color, "#ffffff", 0.2), luminance(color) > 0.2 ? mix(color, "#000000", 0.88) : "#ffffff", mix(color, "#141518", 0.85), mix(color, "#ffffff", 0.25)];
  VARS.forEach((v, i) => style.setProperty(`--color-${v}`, values[i]));
};
