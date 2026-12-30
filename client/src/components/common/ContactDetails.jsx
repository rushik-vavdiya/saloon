import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { useCatalog } from "../../context/CatalogContext.js";

export const ContactDetails = ({ className = "" }) => {
  const { site } = useCatalog();

  return (
    <ul className={`space-y-5 text-sm ${className}`}>
      <li className="flex gap-3">
        <MapPin className="mt-0.5 size-4 shrink-0 text-accent" />
        <span>{site.address}</span>
      </li>
      <li className="flex gap-3">
        <Phone className="mt-0.5 size-4 shrink-0 text-accent" />
        <a href={site.phoneHref}>{site.phone}</a>
      </li>
      <li className="flex gap-3">
        <Mail className="mt-0.5 size-4 shrink-0 text-accent" />
        <a href={site.emailHref}>{site.email}</a>
      </li>
      <li className="flex gap-3">
        <Clock className="mt-0.5 size-4 shrink-0 text-accent" />
        <span>
          {site.hours.map((row) => (
            <span key={row.day} className="block">
              {row.day}: {row.time}
            </span>
          ))}
        </span>
      </li>
    </ul>
  );
};

export const MapLink = ({ className = "" }) => {
  const { site } = useCatalog();

  return (
    <>
      <a
        href={site.mapsHref}
        target="_blank"
        rel="noreferrer"
        className={`flex h-56 flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-soft text-sm text-ink/75 transition hover:border-accent hover:text-accent ${className}`}
      >
        <MapPin className="size-6 text-accent" />
        Open in Google Maps
      </a>
      <div className="mt-5 flex flex-wrap gap-4 text-sm">
        {site.social.map((item) => (
          <a key={item.label} href={item.href} target="_blank" rel="noreferrer" className="text-muted hover:text-ink">
            {item.label}
          </a>
        ))}
      </div>
    </>
  );
};
