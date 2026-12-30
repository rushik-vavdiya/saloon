// Pulls the link out of a pasted <iframe> snippet
export const embedSrc = (value = "") => (value.match(/src=["']([^"']+)["']/)?.[1] || value).trim().replace(/&amp;/g, "&");
export const isEmbed = (src) => /^https:\/\/(www\.google\.com\/maps\/embed|maps\.google\.com\/maps\?)/.test(src);

// Directions and embedded map links. Custom values from Settings win over the address.
export const mapLinks = (address, map = {}) => {
  const place = encodeURIComponent(map.location || address || "");
  const embed = embedSrc(map.embedUrl);
  return {
    mapsHref: /^https?:\/\//.test(map.directionsUrl || "") ? map.directionsUrl : `https://www.google.com/maps/dir/?api=1&destination=${place}`,
    mapEmbed: isEmbed(embed) ? embed : `https://maps.google.com/maps?q=${place}&z=15&output=embed`,
  };
};
