import Rich from "../common/Rich.jsx";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Star } from "lucide-react";
import { filterByAudience } from "../../data/audience.js";
import { useCatalog } from "../../context/CatalogContext.js";
import { initials } from "../../utils/format.js";
import { useAudience } from "../../context/AudienceContext.js";
import Container from "../common/Container.jsx";
import { Kicker, Title } from "./HomeHeading.jsx";

const Stars = ({ value, size = "size-4" }) => (
  <div className="flex gap-1 text-star" role="img" aria-label={`${value} out of 5 stars`}>
    {Array.from({ length: 5 }).map((_, i) => (
      <Star key={i} className={`${size} ${i < Math.round(value) ? "fill-current" : "text-ink/20"}`} />
    ))}
  </div>
);

const arrow = "grid size-12 cursor-pointer place-items-center rounded-full border border-ink/25 transition hover:border-accent hover:bg-accent hover:text-onaccent";

const Testimonials = () => {
  const { audience, copy } = useAudience();
  const { reviews } = useCatalog();
  const [index, setIndex] = useState(0);
  const all = filterByAudience(reviews, audience);
  const items = all.slice(0, 8);
  if (!items.length) return null;

  const at = index % items.length;
  const item = items[at];
  const move = (step) => setIndex((at + step + items.length) % items.length);
  const average = (all.reduce((sum, r) => sum + (r.rating || 0), 0) / all.length).toFixed(1);

  return (
    <section className="py-20 sm:py-28">
      <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.4fr] lg:gap-20">
        <div className="flex flex-col">
          <Kicker>{copy.reviewsKicker}</Kicker>
          <Title>
            <Rich text={copy.reviewsTitle} />
          </Title>
          <div className="mt-8 flex items-center gap-5 lg:mt-auto lg:pt-10">
            <span className="font-display text-7xl leading-none font-extrabold">{average}</span>
            <div>
              <Stars value={average} />
              <p className="mt-2 text-sm text-muted">
                From {all.length} guest {all.length === 1 ? "review" : "reviews"}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col rounded-2xl border border-line bg-card p-7 sm:p-12">
          <figure key={item.id} className="flex min-h-64 flex-1 animate-fade-in flex-col" aria-live="polite">
            <Stars value={item.rating} size="size-5" />
            <blockquote className="mt-6 flex-1 font-display text-2xl leading-snug font-medium sm:text-4xl sm:leading-tight">“{item.review}”</blockquote>
            <figcaption className="mt-8 flex items-center gap-4">
              <span className="grid size-12 place-items-center rounded-full bg-accent text-sm font-bold text-onaccent">{initials(item.name)}</span>
              <span className="font-semibold">{item.name}</span>
            </figcaption>
          </figure>

          {items.length > 1 && (
            <div className="mt-8 flex items-center gap-5 border-t border-line pt-6">
              <span className="text-sm font-semibold whitespace-nowrap">
                {String(at + 1).padStart(2, "0")} <span className="text-muted">/ {String(items.length).padStart(2, "0")}</span>
              </span>
              <div className="flex flex-1 gap-1.5">
                {items.map((r, i) => (
                  <button key={r.id} type="button" onClick={() => setIndex(i)} aria-label={`Show review ${i + 1}`} aria-current={i === at} className="flex-1 cursor-pointer py-3">
                    <span className={`block h-1 rounded-full transition ${i === at ? "bg-accent" : "bg-white/15"}`} />
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => move(-1)} aria-label="Previous review" className={arrow}>
                  <ArrowLeft className="size-5" />
                </button>
                <button type="button" onClick={() => move(1)} aria-label="Next review" className={arrow}>
                  <ArrowRight className="size-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
};

export default Testimonials;
