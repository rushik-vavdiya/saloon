import Rich from "../common/Rich.jsx";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useAudience } from "../../context/AudienceContext.js";
import { useCatalog } from "../../context/CatalogContext.js";
import Container from "../common/Container.jsx";
import { Kicker } from "./HomeHeading.jsx";

const BookingCta = () => {
  const { copy } = useAudience();
  const { site } = useCatalog();

  return (
    <section className="relative isolate overflow-hidden bg-deep py-24 text-white sm:py-36">
      <img src={copy.ctaImage} alt="" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-deep via-deep/85 to-deep/50" />
      <Container className="flex flex-col gap-12 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-4xl">
          <Kicker className="text-peach">{copy.ctaKicker}</Kicker>
          <h2 className="mt-5 font-display text-5xl leading-[0.92] font-extrabold tracking-tight text-balance uppercase sm:text-7xl xl:text-8xl">
            <Rich text={copy.ctaTitle} />
          </h2>
          <p className="mt-7 max-w-lg text-lg leading-8 text-white/80">{copy.ctaText}</p>
          {site.phone && (
            <p className="mt-4 text-sm text-white/70">
              Prefer to call?{" "}
              <a href={site.phoneHref} className="font-semibold text-white underline underline-offset-4 hover:text-accent">
                {site.phone}
              </a>
            </p>
          )}
        </div>
        <Link
          to="/book-appointment"
          className="group grid size-44 shrink-0 place-items-center rounded-full bg-accent text-center text-onaccent outline-1 outline-offset-8 outline-accent/50 transition duration-300 hover:scale-105 hover:bg-accent-dark sm:size-56"
        >
          <span className="flex flex-col items-center gap-2 font-display text-base leading-tight font-bold uppercase sm:text-xl">
            <ArrowUpRight className="size-9 transition duration-300 group-hover:rotate-45 sm:size-11" />
            Book
            <br />
            appointment
          </span>
        </Link>
      </Container>
    </section>
  );
};

export default BookingCta;
