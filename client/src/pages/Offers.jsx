import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Clock, Scissors, Tag, UserCheck, Wallet } from "lucide-react";
import { filterByAudience, getAudienceImage, getBanner } from "../data/audience.js";
import { useAudience } from "../context/AudienceContext.js";
import { useCatalog } from "../context/CatalogContext.js";
import { DAY_NAMES, WEEK_ORDER, formatDate, formatPrice, weekday } from "../utils/format.js";
import Button from "../components/common/Button.jsx";
import Container from "../components/common/Container.jsx";
import CtaBand from "../components/common/CtaBand.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import Faq from "../components/common/Faq.jsx";
import PageHero, { BannerStats } from "../components/common/PageHero.jsx";
import SectionHeading, { Eyebrow } from "../components/common/SectionHeading.jsx";

const hasDiscount = (offer) => offer.discountType !== "none" && offer.discountValue > 0;
const saving = (offer) => (offer.discountType === "percent" ? `${offer.discountValue}%` : formatPrice(offer.discountValue));
const discountOn = (offer, price) =>
  offer.discountType === "percent" ? Math.round((price * offer.discountValue) / 100) : Math.min(price, offer.discountValue);
const runsOn = (offer, day) => !offer.validDays.length || offer.validDays.includes(day);

const describeDays = (days) => {
  if (!days.length || days.length === 7) return "Valid every day";
  const order = WEEK_ORDER.filter((d) => days.includes(d));
  const short = order.map((d) => DAY_NAMES[d].slice(0, 3));
  const together = WEEK_ORDER.indexOf(order.at(-1)) - WEEK_ORDER.indexOf(order[0]) === order.length - 1;
  return `Valid ${together && order.length > 2 ? `${short[0]} – ${short.at(-1)}` : short.join(", ")}`;
};

const Fact = ({ icon: Icon, children }) => (
  <li className="flex items-center gap-2.5 text-sm text-ink/80">
    <Icon className="size-4 shrink-0 text-accent" />
    {children}
  </li>
);

const OfferTicket = ({ offer, audience, services, featured }) => {
  const eligible = services.filter((s) => offer.services.includes(s.id));
  const discounted = hasDiscount(offer);
  const headline = offer.priceNote || (discounted ? `${saving(offer)} off` : "Special offer");
  const showSaving = discounted && !headline.includes(saving(offer));

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-[2rem] border border-line bg-card transition duration-300 hover:border-accent/50 ${
        featured ? "lg:grid lg:grid-cols-[1.1fr_1fr]" : ""
      }`}
    >
      <div className={`relative overflow-hidden ${featured ? "min-h-72 lg:min-h-[480px]" : "h-64"}`}>
        <img
          src={getAudienceImage(offer, audience)}
          alt={offer.title}
          loading={featured ? "eager" : "lazy"}
          className="absolute inset-0 h-full w-full object-cover object-[center_25%] transition duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
        {offer.label && (
          <span className="absolute top-5 left-5 rounded-full border border-white/20 bg-black/50 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-white uppercase backdrop-blur-md">
            {offer.label}
          </span>
        )}
        <div className="absolute inset-x-5 bottom-5 flex flex-wrap items-end gap-3 sm:inset-x-7 sm:bottom-7">
          <p className={`font-display leading-none font-bold text-white ${featured ? "text-5xl sm:text-6xl" : "text-4xl"}`}>{headline}</p>
          {showSaving && <span className="rounded-full bg-accent px-3 py-1 text-sm font-bold text-onaccent">{saving(offer)} off</span>}
        </div>
      </div>

      <div className="flex flex-1 flex-col">
        <div className={`flex-1 ${featured ? "p-6 sm:p-10" : "p-6 sm:p-7"}`}>
          {featured && (
            <div className="mb-3">
              <Eyebrow>Featured offer</Eyebrow>
            </div>
          )}
          <h3 className={`font-display leading-tight ${featured ? "text-3xl sm:text-4xl" : "text-2xl"}`}>{offer.title}</h3>
          <p className="mt-3 leading-7 text-muted">{offer.detail}</p>

          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2.5">
            <Fact icon={CalendarDays}>{describeDays(offer.validDays)}</Fact>
            {offer.firstVisitOnly && <Fact icon={UserCheck}>First visit only</Fact>}
            {offer.validUntil && <Fact icon={Clock}>Ends {formatDate(offer.validUntil, { day: "numeric", month: "short", year: "numeric" })}</Fact>}
            {!offer.services.length && <Fact icon={Scissors}>All services</Fact>}
          </ul>

          {eligible.length > 0 && (
            <ul className="mt-6 divide-y divide-line rounded-2xl bg-page/60 px-4">
              {eligible.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <Link to={`/services/${s.slug}`} className="font-medium transition hover:text-accent">
                    {s.name}
                  </Link>
                  <span className="shrink-0 whitespace-nowrap">
                    {discounted ? (
                      <>
                        <s className="mr-2 text-muted">{formatPrice(s.price)}</s>
                        <span className="font-semibold text-peach">{formatPrice(s.price - discountOn(offer, s.price))}</span>
                      </>
                    ) : (
                      <span className="text-muted">{formatPrice(s.price)}</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={`relative border-t border-dashed border-white/15 py-5 ${featured ? "px-6 sm:px-10" : "px-6 sm:px-7"}`}>
          <span className={`absolute -top-3 -left-3 size-6 rounded-full bg-page ${featured ? "lg:hidden" : ""}`} />
          <span className="absolute -top-3 -right-3 size-6 rounded-full bg-page" />
          <Button to={`/book-appointment?offer=${offer.id}`} className={featured ? "w-full sm:w-auto" : "w-full"}>
            {offer.cta || "Book now"} <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </article>
  );
};

const stepIcons = [Tag, CalendarDays, Wallet];

const Offers = () => {
  const { audience, copy } = useAudience();
  const { offers, services, settings } = useCatalog();
  const [filter, setFilter] = useState("all");
  const today = weekday(settings.today);
  const items = filterByAudience(offers, audience);
  const menu = filterByAudience(services, audience);

  const filters = [
    { id: "all", label: "All offers", test: () => true },
    { id: "today", label: "Valid today", test: (o) => runsOn(o, today) },
    { id: "discount", label: "Discounts", test: hasDiscount },
    { id: "package", label: "Packages", test: (o) => !hasDiscount(o) },
  ]
    .map((f) => ({ ...f, items: items.filter(f.test) }))
    .filter((f) => f.id === "all" || (f.items.length && f.items.length < items.length));
  const active = filters.find((f) => f.id === filter) || filters[0];
  const featured = active.items.length > 1 ? active.items[0] : null;
  const rest = featured ? active.items.slice(1) : active.items;

  const topPercent = Math.max(0, ...items.filter((o) => o.discountType === "percent").map((o) => o.discountValue));
  const steps = copy.offerSteps.map((s, i) => ({ ...s, icon: stepIcons[i % stepIcons.length] }));

  return (
    <>
      <PageHero
        eyebrow="Offers"
        title={copy.offersTitle}
        text={copy.offersText}
        image={getBanner(copy, "offers")}
      >
        <BannerStats
          items={[
            { value: items.length, label: items.length === 1 ? "Live offer" : "Live offers" },
            { value: topPercent ? `${topPercent}%` : null, label: "Top discount" },
          ]}
        />
      </PageHero>

      <section className="py-14 sm:py-20">
        <Container>
          {!items.length && <EmptyState>There are no offers running right now. Check back soon.</EmptyState>}

          {filters.length > 1 && (
            <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter offers">
              {filters.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={f.id === active.id}
                  onClick={() => setFilter(f.id)}
                  className={`min-h-11 cursor-pointer rounded-full border px-5 text-sm font-semibold transition ${
                    f.id === active.id ? "border-accent bg-accent text-onaccent" : "border-line text-muted hover:border-accent hover:text-ink"
                  }`}
                >
                  {f.label} <span className="ml-1 opacity-70">{f.items.length}</span>
                </button>
              ))}
            </div>
          )}

          {featured && <OfferTicket offer={featured} audience={audience} services={menu} featured />}
          {rest.length > 0 && (
            <div className={`grid gap-6 md:grid-cols-2 ${rest.length === 3 || rest.length > 4 ? "lg:grid-cols-3" : ""} ${featured ? "mt-6" : ""}`}>
              {rest.map((offer) => (
                <OfferTicket key={offer.id} offer={offer} audience={audience} services={menu} />
              ))}
            </div>
          )}
        </Container>
      </section>

      {(steps.length > 0 || copy.offerFaq.length > 0) && (
      <section className="border-y border-line bg-tint py-16 sm:py-24">
        <Container>
          {steps.length > 0 && (
          <>
          <SectionHeading eyebrow="How it works" title={copy.offerStepsTitle} />
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <li key={i} className="relative overflow-hidden rounded-3xl border border-line bg-card p-7">
                <span className="absolute top-3 right-6 font-display text-7xl font-bold text-white/5" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="grid size-12 place-items-center rounded-2xl bg-soft text-accent">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-6 font-display text-xl">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
              </li>
            ))}
          </ol>
          </>
          )}

          {copy.offerFaq.length > 0 && (
          <div className={`${steps.length ? "mt-16" : ""} grid gap-8 lg:grid-cols-[0.8fr_1.4fr] lg:gap-16`}>
            <SectionHeading eyebrow="Good to know" title={copy.offerFaqTitle} />
            <Faq items={copy.offerFaq} />
          </div>
          )}
        </Container>
      </section>
      )}

      <CtaBand
        title={copy.offerCtaTitle}
        text={copy.offerCtaText}
        primary={{ to: "/contact", label: "Ask a question" }}
        secondary={{ to: "/services", label: "View services" }}
      />
    </>
  );
};

export default Offers;
