import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Check, Clock, Flame } from "lucide-react";
import { filterByAudience, getAudienceImage, getAudienceLabel } from "../../data/audience.js";
import { formatDuration, formatPrice } from "../../utils/format.js";
import { useCatalog } from "../../context/CatalogContext.js";
import { useAudience } from "../../context/AudienceContext.js";
import Button from "../common/Button.jsx";
import Container from "../common/Container.jsx";
import HomeHeading from "./HomeHeading.jsx";

const POPULAR = "Popular";

const ServiceTile = ({ service, audience, showBadge }) => {
  const details = `/services/${service.slug}`;
  return (
    <article className="group flex w-[82%] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-line bg-card transition duration-300 hover:-translate-y-1 hover:border-accent/60 hover:shadow-card sm:w-auto">
      <Link to={details} tabIndex={-1} aria-hidden="true" className="relative block aspect-[4/3] overflow-hidden bg-deep">
        <img
          src={getAudienceImage(service, audience)}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover object-[center_25%] transition duration-700 group-hover:scale-105"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-black/30" />
        <span className="absolute top-4 left-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-black/60 px-3 py-1.5 text-[11px] font-bold tracking-[0.12em] text-white uppercase backdrop-blur-md">
            {service.category}
            {audience === "both" && ` · ${getAudienceLabel(service.audience, audience)}`}
          </span>
          {service.popular && showBadge && (
            <span className="inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1.5 text-[11px] font-bold tracking-[0.12em] text-onaccent uppercase">
              <Flame className="size-3.5" /> Popular
            </span>
          )}
        </span>
        <span className="absolute right-5 bottom-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/50 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
          <Clock className="size-3.5 text-peach" /> {formatDuration(service.duration)}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-2xl leading-tight">
            <Link to={details} className="transition hover:text-accent">
              {service.name}
            </Link>
          </h3>
          <p className="shrink-0 text-right leading-none">
            <span className="block text-[11px] tracking-wider text-muted uppercase">From</span>
            <span className="mt-1 block font-display text-2xl font-bold text-accent">{formatPrice(service.price)}</span>
          </p>
        </div>
        <p className="mt-3 text-sm leading-6 text-muted sm:min-h-12">{service.short}</p>

        {service.includes?.length > 0 && (
          <ul className="mt-5 space-y-2 border-t border-line pt-5">
            {service.includes.slice(0, 3).map((item, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-ink/80">
                <Check className="mt-0.5 size-4 shrink-0 text-accent" />
                {item}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex items-center gap-2 pt-6">
          <Link
            to={`/book-appointment?service=${service.slug}`}
            aria-label={`Book ${service.name}`}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-accent px-4 text-sm font-semibold whitespace-nowrap text-onaccent transition hover:bg-accent-dark"
          >
            Book now <ArrowRight className="size-4" />
          </Link>
          <Link
            to={details}
            aria-label={`View details for ${service.name}`}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-ink/20 px-4 text-sm font-semibold transition hover:border-accent hover:text-accent"
          >
            Details <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  );
};

const ServicesPreview = () => {
  const { audience, copy } = useAudience();
  const { services, popularServices } = useCatalog();
  const [tab, setTab] = useState(POPULAR);

  const menu = filterByAudience(services, audience);
  const popular = filterByAudience(popularServices, audience);
  if (!menu.length) return null;

  const categories = [...new Set(menu.map((s) => s.category))];
  const listFor = (name) => (name === POPULAR ? (popular.length ? popular : menu) : menu.filter((s) => s.category === name));
  const tabs = categories.length > 1 ? [POPULAR, ...categories] : [POPULAR];
  const current = tabs.includes(tab) ? tab : POPULAR;
  const items = listFor(current).slice(0, 6);
  const allLink = current === POPULAR ? "/services" : `/services?category=${encodeURIComponent(current)}`;

  return (
    <section className="border-b border-line bg-tint py-20 sm:py-28">
      <Container>
        <HomeHeading kicker={copy.servicesKicker} title={copy.servicesTitle} text={copy.servicesText} />

        {tabs.length > 1 && (
          <div className="-mx-5 mt-10 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Service categories">
            {tabs.map((name) => {
              const on = current === name;
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setTab(name)}
                  className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2.5 rounded-full border pl-5 text-sm font-semibold transition ${
                    name === POPULAR ? "pr-5" : "pr-2"
                  } ${on ? "border-accent bg-accent text-onaccent" : "border-line bg-card text-ink/80 hover:border-accent hover:text-ink"}`}
                >
                  {name === POPULAR && <Flame className="size-4" />}
                  {name}
                  {name !== POPULAR && (
                    <span className={`grid size-7 place-items-center rounded-full text-xs ${on ? "bg-black/15" : "bg-white/10"}`}>{listFor(name).length}</span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        <div
          key={current}
          className="-mx-5 mt-8 flex animate-fade-in snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3"
        >
          {items.map((service) => (
            <ServiceTile key={service.id} service={service} audience={audience} showBadge={current !== POPULAR} />
          ))}
        </div>

        <div className="mt-10 text-center sm:mt-12">
          <Button to={allLink} variant="secondary">
            {current === POPULAR ? `View all ${menu.length} services` : `View all in ${current}`} <ArrowRight className="size-4" />
          </Button>
        </div>
      </Container>
    </section>
  );
};

export default ServicesPreview;
