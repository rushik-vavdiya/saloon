import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ChevronDown, Clock, Scissors, Star, Tag } from "lucide-react";
import { filterByAudience } from "../../data/audience.js";
import { useCatalog } from "../../context/CatalogContext.js";
import { useAudience } from "../../context/AudienceContext.js";
import { formatPrice } from "../../utils/format.js";
import Container from "../common/Container.jsx";

const Hero = () => {
  const { audience, copy } = useAudience();
  const { staff, offers, reviews, services, site } = useCatalog();
  const navigate = useNavigate();
  const [choice, setChoice] = useState("");

  const paired = copy.heroImages.length > 1;
  const wide = !paired && copy.heroImages[0].wide;
  const menu = filterByAudience(services, audience);
  const team = filterByAudience(staff, audience);
  const faces = team.filter((p) => p.image).slice(0, 3);
  const offer = filterByAudience(offers, audience)[0];
  const ratings = filterByAudience(reviews, audience).map((r) => r.rating).filter(Boolean);
  const average = ratings.length ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : null;
  const ticker = menu.map((s) => s.name);

  const book = (event) => {
    event.preventDefault();
    navigate(choice ? `/book-appointment?service=${choice}` : "/book-appointment");
  };

  return (
    <section className="relative isolate flex flex-col overflow-hidden bg-deep text-white lg:min-h-[clamp(640px,calc(100svh-172px),940px)]">
      <div key={audience} className={`absolute inset-x-0 top-0 -z-10 flex h-[420px] animate-settle sm:h-[540px] lg:inset-y-0 lg:h-full ${paired || wide ? "" : "lg:left-[35%] lg:[mask-image:linear-gradient(to_right,transparent,black_30%)]"}`}>
        {copy.heroImages.map((image, index) => (
          <div
            key={image.src}
            className={`relative min-w-0 flex-1 overflow-hidden ${
              index > 0
                ? "-ml-[14%] [mask-image:linear-gradient(to_right,transparent,black_30%)]"
                : paired
                  ? "[mask-image:linear-gradient(to_right,black_70%,transparent)]"
                  : ""
            }`}
          >
            <img
              src={image.src}
              alt={image.alt}
              style={{ objectPosition: image.position }}
              className={`h-full w-full object-cover object-[center_18%] ${image.custom ? "" : wide ? "max-lg:-mt-[22%] max-lg:h-[122%] max-lg:origin-[85%_60%] max-lg:scale-125 lg:origin-[100%_85%] lg:scale-[1.15]" : ""}`}
            />
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-deep from-5% via-deep/30 via-35% to-transparent to-65% lg:hidden" />
      </div>
      <div className="absolute inset-0 -z-10 hidden lg:block lg:bg-gradient-to-r lg:from-deep/95 lg:from-10% lg:via-deep/60 lg:via-45% lg:to-deep/5" />
      <div className="absolute inset-x-0 bottom-0 -z-10 hidden h-1/2 bg-gradient-to-t from-deep to-transparent lg:block" />

      <Container className="flex flex-1 flex-col justify-end pt-72 pb-8 sm:pt-96 lg:pt-16 lg:pb-10">
        <div className="flex animate-rise flex-col gap-8">
          <div className="max-w-5xl">
            <p className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-black/30 px-4 py-2 text-[11px] font-semibold tracking-[0.16em] uppercase backdrop-blur-md sm:text-xs">
              <span className="size-2 shrink-0 rounded-full bg-accent" />
              {copy.eyebrow}
            </p>
            <h1 className="mt-6 font-display text-[3.1rem] leading-[0.92] font-extrabold tracking-tight text-balance uppercase sm:text-7xl lg:text-[4.5rem] xl:text-[5.25rem] 2xl:text-[6.5rem]">
              {copy.title}
              <span className="mt-1 block text-accent">{copy.accent}</span>
            </h1>
            <div className="mt-7 flex flex-col gap-6 sm:flex-row sm:items-center">
              <p className="max-w-md border-l-2 border-accent pl-5 leading-7 text-white/80">{copy.text}</p>
              <Link to="/services" className="group inline-flex items-center gap-2 self-start text-sm font-semibold whitespace-nowrap sm:self-auto">
                <span className="border-b border-white/50 pb-0.5 transition group-hover:border-accent group-hover:text-accent">View services</span>
                <ArrowUpRight className="size-4" />
              </Link>
            </div>
          </div>

          {(average || team.length > 0) && (
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
              {average && (
                <div className="flex items-center gap-3">
                  <span className="font-display text-4xl">{average}</span>
                  <div>
                    <div className="flex gap-0.5 text-star" aria-hidden="true">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`size-3.5 ${i < Math.round(average) ? "fill-current" : ""}`} />
                      ))}
                    </div>
                    <p className="mt-1 text-xs text-white/70">
                      {ratings.length} guest {ratings.length === 1 ? "review" : "reviews"}
                    </p>
                  </div>
                </div>
              )}
              {team.length > 0 && (
                <Link to="/team" className="group flex items-center gap-3 text-sm font-semibold">
                  <span className="flex -space-x-3">
                    {faces.map((p) => (
                      <img key={p.id} src={p.image} alt="" className="size-10 rounded-full object-cover object-top ring-2 ring-deep" />
                    ))}
                  </span>
                  <span className="transition group-hover:text-accent">
                    Meet our {team.length} {team.length === 1 ? "expert" : "experts"}
                  </span>
                </Link>
              )}
            </div>
          )}
        </div>

        <form onSubmit={book} className="mt-9 grid overflow-hidden rounded-2xl border border-white/15 bg-black/50 backdrop-blur-xl md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_auto] max-md:[&>button]:order-first max-md:[&>label]:order-first">
          <label className="relative flex focus-within:ring-2 focus-within:ring-accent focus-within:ring-inset cursor-pointer items-center gap-4 px-5 py-4 transition hover:bg-white/5 sm:px-6">
            <Scissors className="size-5 shrink-0 text-accent" />
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-semibold tracking-[0.14em] text-white/60 uppercase">Choose a service</span>
              <select
                value={choice}
                onChange={(e) => setChoice(e.target.value)}
                className="mt-0.5 w-full cursor-pointer appearance-none truncate bg-transparent pr-6 font-semibold outline-none [&>option]:bg-card"
              >
                <option value="">What are you looking for?</option>
                {menu.map((s) => (
                  <option key={s.id} value={s.slug}>
                    {s.name} · {formatPrice(s.price)}
                  </option>
                ))}
              </select>
            </span>
            <ChevronDown className="pointer-events-none absolute right-5 size-4 text-white/60" />
          </label>
          <div className="flex items-center gap-4 border-t border-white/10 px-5 py-4 sm:px-6 md:border-t-0 md:border-l">
            <Clock className="size-5 shrink-0 text-accent" />
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-white/60 uppercase">{site.today.label}</p>
              <p className="mt-0.5 font-semibold">{site.today.hours}</p>
            </div>
          </div>
          {offer ? (
            <Link
              to={`/book-appointment?offer=${offer.id}`}
              className="group flex items-center gap-4 border-t border-white/10 px-5 py-4 transition hover:bg-white/5 sm:px-6 lg:border-t-0 lg:border-l"
            >
              <Tag className="size-5 shrink-0 text-accent" />
              <span className="min-w-0">
                <span className="block truncate text-[11px] font-semibold tracking-[0.14em] text-white/60 uppercase">{offer.priceNote ? offer.title : "Offer"}</span>
                <span className="mt-0.5 block truncate font-semibold text-peach group-hover:text-white">{offer.priceNote || offer.title}</span>
              </span>
            </Link>
          ) : (
            <span className="hidden lg:block" />
          )}
          <button type="submit" className="group flex min-h-14 cursor-pointer items-center justify-center gap-3 bg-accent px-9 font-bold text-onaccent transition hover:bg-accent-dark">
            Book Appointment <ArrowRight className="size-5 transition group-hover:translate-x-1" />
          </button>
        </form>
      </Container>

      {ticker.length > 0 && (
        <div className="overflow-hidden border-t border-white/10 py-4" aria-hidden="true">
          <div className="flex w-max animate-marquee">
            {[0, 1].map((half) => (
              <div key={half} className="flex">
                {Array.from({ length: Math.max(1, Math.ceil(12 / ticker.length)) })
                  .flatMap(() => ticker)
                  .map((name, i) => (
                    <span key={i} className="flex items-center gap-8 pr-8 font-display text-sm tracking-[0.14em] whitespace-nowrap text-white/60 uppercase">
                      {name}
                      <span className="size-1.5 rotate-45 bg-accent" />
                    </span>
                  ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default Hero;
