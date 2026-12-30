import Rich from "../common/Rich.jsx";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { filterByAudience } from "../../data/audience.js";
import { useCatalog } from "../../context/CatalogContext.js";
import { useAudience } from "../../context/AudienceContext.js";
import Button from "../common/Button.jsx";
import Container from "../common/Container.jsx";
import { Kicker, Title } from "./HomeHeading.jsx";

const AboutPreview = () => {
  const { audience, copy } = useAudience();
  const { services, staff, settings, site } = useCatalog();
  const steps = copy.aboutSteps;
  const stats = copy.aboutStats.length ? copy.aboutStats.map((s) => ({ value: s.title, label: s.text })) : [
    { value: filterByAudience(services, audience).length, label: "Services" },
    { value: filterByAudience(staff, audience).length, label: "Experts" },
    { value: (settings?.hours || []).filter((h) => h.isOpen).length, label: "Days a week" },
  ].filter((s) => s.value > 0);
  const ring = `${site.name} · ${copy.tagline} · `.toUpperCase();

  return (
    <section className="border-t border-line py-20 sm:py-28">
      <Container>
        <div className="grid gap-14 lg:grid-cols-2 lg:items-center lg:gap-20">
          <div className="relative grid grid-cols-2 items-start gap-4">
            <img src={copy.aboutImage} alt={copy.aboutAlt} loading="lazy" className="aspect-[3/5] w-full rounded-t-full rounded-b-xl object-cover" />
            <div className="mt-16 space-y-4 sm:mt-24">
              <div className="rounded-xl bg-accent p-5 text-onaccent sm:p-7">
                <p className="text-xs font-bold tracking-[0.16em] uppercase">Our philosophy</p>
                <p className="mt-3 font-display text-lg leading-snug sm:text-2xl">{copy.philosophy}</p>
              </div>
              <img src={copy.detailImage} alt="Studio detail" loading="lazy" className="aspect-square w-full rounded-xl object-cover" />
            </div>
            <Link to="/about" aria-label="Read our story" className="group absolute bottom-2 left-1/2 grid size-28 -translate-x-1/2 place-items-center rounded-full bg-page ring-8 ring-page sm:size-36">
              <svg viewBox="0 0 100 100" className="absolute inset-0 animate-spin-slow" aria-hidden="true">
                <path id="about-ring" d="M50 50m-40 0a40 40 0 1 1 80 0a40 40 0 1 1-80 0" fill="none" />
                <text className="fill-ink text-[9px] font-bold">
                  <textPath href="#about-ring" textLength="248" lengthAdjust="spacing">
                    {ring}
                  </textPath>
                </text>
              </svg>
              <span className="grid size-12 place-items-center rounded-full bg-accent text-onaccent transition group-hover:rotate-45 sm:size-16">
                <ArrowUpRight className="size-6" />
              </span>
            </Link>
          </div>

          <div>
            <Kicker>{copy.aboutKicker}</Kicker>
            <Title><Rich text={copy.aboutTitle} /></Title>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted">{copy.aboutText}</p>

            <ol className="mt-8 border-t border-line">
              {steps.map((step, i) => (
                <li key={i} className="grid grid-cols-[3rem_1fr] gap-x-4 border-b border-line py-5 sm:grid-cols-[3rem_11rem_1fr]">
                  <span className="font-display text-xl text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="font-display text-lg">{step.title}</h3>
                  <p className="col-start-2 mt-1 text-sm leading-6 text-muted sm:col-start-3 sm:mt-0.5">{step.text}</p>
                </li>
              ))}
            </ol>

            <div className="mt-9 flex flex-wrap items-center justify-between gap-8">
              <dl className="flex flex-wrap gap-8 sm:gap-10">
                {stats.map((stat, i) => (
                  <div key={i} className="flex flex-col-reverse">
                    <dt className="mt-1 text-xs tracking-wider text-muted uppercase">{stat.label}</dt>
                    <dd className="font-display text-4xl font-bold">{stat.value}</dd>
                  </div>
                ))}
              </dl>
              <Button to="/about">
                Our story <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default AboutPreview;
