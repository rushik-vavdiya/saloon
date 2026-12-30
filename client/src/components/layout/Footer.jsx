import { Link } from "react-router-dom";
import { ArrowRight, ArrowUp, Briefcase, Camera, Play, Share2, X } from "lucide-react";
import { filterByAudience } from "../../data/audience.js";
import { useCatalog } from "../../context/CatalogContext.js";
import { useAudience } from "../../context/AudienceContext.js";
import Button from "../common/Button.jsx";
import Logo from "../common/Logo.jsx";
import Container from "../common/Container.jsx";

const socialIcons = { Instagram: Camera, Facebook: Share2, YouTube: Play, X, LinkedIn: Briefcase };
const linkClass = "transition hover:text-accent";

const Column = ({ title, children, className = "" }) => (
  <div className={className}>
    <p className="text-xs font-bold tracking-[0.18em] text-white uppercase">{title}</p>
    <ul className="mt-5 space-y-3 text-sm text-white/60">{children}</ul>
  </div>
);

const Footer = () => {
  const { audience, copy } = useAudience();
  const { site, popularServices } = useCatalog();
  const footerServices = filterByAudience(popularServices, audience).slice(0, 6);

  return (
    <footer className="overflow-hidden border-t border-line bg-deep text-white">
      <Container>
        <div className="flex flex-col gap-6 border-b border-white/10 py-10 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-2 md:flex-row md:items-baseline md:gap-6">
            <p className="text-xs font-bold tracking-[0.18em] text-white/50 uppercase">Get in touch</p>
            {site.email && (
              <a href={site.emailHref} className={`font-display text-2xl break-all sm:text-4xl ${linkClass}`}>
                {site.email}
              </a>
            )}
          </div>
          <Button to="/book-appointment" className="self-start md:self-auto">
            Book appointment <ArrowRight className="size-4" />
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-12 py-14 lg:grid-cols-[1.4fr_0.8fr_1fr_1.2fr] lg:gap-10">
          <div className="col-span-2 lg:col-span-1">
            <Logo light />
            <p className="mt-5 max-w-xs text-sm leading-6 text-white/60">{copy.description}</p>
            <div className="mt-6 flex gap-3">
              {site.social.map((item) => {
                const Icon = socialIcons[item.label];
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={item.label}
                    className="grid size-11 place-items-center rounded-full border border-white/20 transition hover:border-accent hover:bg-accent hover:text-onaccent"
                  >
                    <Icon className="size-4" />
                  </a>
                );
              })}
            </div>
          </div>

          <Column title="Explore">
            {copy.nav.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </Column>

          <Column title="Services">
            {footerServices.map((service) => (
              <li key={service.slug}>
                <Link to={`/services/${service.slug}`} className={linkClass}>
                  {service.name}
                </Link>
              </li>
            ))}
          </Column>

          <Column title="Visit us" className="col-span-2 lg:col-span-1">
            <li>
              <a href={site.mapsHref} target="_blank" rel="noreferrer" className={linkClass}>
                {site.address}
              </a>
            </li>
            <li>
              <a href={site.phoneHref} className={linkClass}>
                {site.phone}
              </a>
            </li>
            {site.hours.map((row) => (
              <li key={row.day}>
                <span className="block text-white/85">{row.day}</span>
                {row.time}
              </li>
            ))}
          </Column>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 py-6 text-xs text-white/55">
          <p>{`© ${new Date().getFullYear()} ${site.name}. ${copy.copyright}`}</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/privacy" className={linkClass}>
              Privacy Policy
            </Link>
            <Link to="/terms" className={linkClass}>
              Terms and Conditions
            </Link>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Back to top"
              className="grid size-10 cursor-pointer place-items-center rounded-full border border-white/20 text-white transition hover:border-accent hover:bg-accent hover:text-onaccent"
            >
              <ArrowUp className="size-4" />
            </button>
          </div>
        </div>
      </Container>

      <p
        aria-hidden="true"
        style={{ fontSize: `min(26vw, ${Math.floor(175 / Math.max(site.name.length, 4))}vw)` }}
        className="-mb-[0.12em] bg-gradient-to-b from-accent/40 to-transparent bg-clip-text text-center font-display leading-[0.85] font-extrabold whitespace-nowrap text-transparent uppercase select-none"
      >
        {site.name}
      </p>
    </footer>
  );
};

export default Footer;
