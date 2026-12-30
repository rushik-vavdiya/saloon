import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { filterByAudience, getAudienceImage } from "../../data/audience.js";
import { useCatalog } from "../../context/CatalogContext.js";
import { useAudience } from "../../context/AudienceContext.js";
import Container from "../common/Container.jsx";
import HomeHeading, { TextLink } from "./HomeHeading.jsx";

const OffersPreview = () => {
  const { audience, copy } = useAudience();
  const { offers } = useCatalog();
  const [activeId, setActiveId] = useState(null);
  const items = filterByAudience(offers, audience).slice(0, 5);
  if (!items.length) return null;
  const active = items.find((o) => o.id === activeId) || items[0];

  return (
    <section className="py-20 sm:py-28">
      <Container>
        <HomeHeading
          kicker={copy.offersKicker} title={copy.offersHomeTitle} text={copy.offersText}
        >
          <TextLink to="/offers">All offers</TextLink>
        </HomeHeading>

        <div className="mt-12 flex flex-col gap-3 lg:h-[540px] lg:flex-row">
          {items.map((offer, i) => {
            const on = offer.id === active.id;
            return (
              <article
                key={offer.id}
                onMouseEnter={() => window.matchMedia("(hover: hover) and (min-width: 1024px)").matches && setActiveId(offer.id)}
                className={`relative isolate flex min-w-0 flex-col justify-end overflow-hidden rounded-2xl bg-card text-white transition-all duration-500 ease-out ${
                  on ? "h-[420px] lg:flex-[4]" : "h-24 lg:flex-1"
                } lg:h-auto`}
              >
                <img src={getAudienceImage(offer, audience)} alt="" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover object-[center_25%]" />
                <div className={`absolute inset-0 -z-10 transition duration-500 ${on ? "bg-gradient-to-t from-black/95 via-black/50 to-black/10" : "bg-black/65"}`} />

                {on ? (
                  <div key="open" className="animate-fade-in p-6 sm:p-10 lg:w-[min(36rem,45vw)]">
                    {offer.label && <p className="text-xs font-bold tracking-[0.18em] text-peach uppercase">{offer.label}</p>}
                    {offer.priceNote && <p className="mt-3 font-display text-5xl leading-none font-extrabold uppercase sm:text-7xl">{offer.priceNote}</p>}
                    <h3 className="mt-4 font-display text-2xl">{offer.title}</h3>
                    <p className="mt-2 max-w-md leading-7 text-white/80">{offer.detail}</p>
                    <Link
                      to={`/book-appointment?offer=${offer.id}`}
                      className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-7 text-sm font-bold text-onaccent transition hover:bg-accent-dark"
                    >
                      {offer.cta || "Book now"} <ArrowRight className="size-4" />
                    </Link>
                  </div>
                ) : (
                  <button
                    type="button"
                    aria-expanded="false"
                    onClick={() => setActiveId(offer.id)}
                    className="absolute inset-0 flex cursor-pointer items-center gap-4 px-6 text-left lg:flex-col lg:justify-between lg:px-3 lg:py-8"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-full border border-white/40 text-sm font-semibold">0{i + 1}</span>
                    <span className="min-w-0 flex-1 truncate font-display text-lg lg:flex-none lg:overflow-visible lg:rotate-180 lg:text-2xl lg:uppercase lg:[writing-mode:vertical-rl]">{offer.title}</span>
                    <span className="shrink-0 text-sm font-bold text-peach lg:hidden">{offer.priceNote}</span>
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
};

export default OffersPreview;
