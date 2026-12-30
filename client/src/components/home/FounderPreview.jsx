import { Quote } from "lucide-react";
import { useCatalog } from "../../context/CatalogContext.js";
import { useAudience } from "../../context/AudienceContext.js";
import Container from "../common/Container.jsx";
import { Kicker, TextLink } from "./HomeHeading.jsx";

const FounderPreview = () => {
  const { founder } = useCatalog();
  const { copy } = useAudience();
  if (!founder.name) return null;

  return (
    <section className="grid border-y border-line bg-deep lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="relative min-h-[420px] lg:min-h-[680px]">
        <img src={founder.image} alt={founder.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top" />
        <div className="absolute inset-0 bg-gradient-to-t from-deep via-transparent to-transparent lg:bg-gradient-to-l lg:from-deep lg:via-transparent" />
        {founder.experience && (
          <p className="absolute bottom-6 left-5 max-w-52 rounded-xl bg-accent p-5 font-display text-xl leading-tight text-onaccent sm:left-8 lg:bottom-10 lg:left-10">
            {founder.experience}
          </p>
        )}
      </div>

      <div className="flex flex-col justify-center px-5 py-14 sm:px-8 sm:py-20 lg:max-w-4xl lg:px-16 xl:px-24">
        <Kicker>{copy.founderKicker}</Kicker>
        {founder.message && (
          <blockquote className="mt-8">
            <Quote className="size-12 fill-accent text-accent" aria-hidden="true" />
            <p className="mt-6 font-display text-3xl leading-[1.15] font-medium text-balance sm:text-5xl">{founder.message}</p>
          </blockquote>
        )}
        <div className="mt-10 grid gap-6 border-t border-line pt-8 sm:grid-cols-2">
          {founder.background && (
            <div>
              <p className="text-xs font-bold tracking-[0.14em] text-muted uppercase">Background</p>
              <p className="mt-3 text-sm leading-6 text-ink/80">{founder.background}</p>
            </div>
          )}
          {founder.vision && (
            <div>
              <p className="text-xs font-bold tracking-[0.14em] text-muted uppercase">Vision</p>
              <p className="mt-3 text-sm leading-6 text-ink/80">{founder.vision}</p>
            </div>
          )}
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl">{founder.name}</h2>
            {founder.role && <p className="mt-1 text-sm text-accent">{founder.role}</p>}
          </div>
          <TextLink to="/about">More about us</TextLink>
        </div>
      </div>
    </section>
  );
};

export default FounderPreview;
