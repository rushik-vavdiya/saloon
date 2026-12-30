import Rich from "../components/common/Rich.jsx";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Check, Quote, Star } from "lucide-react";
import { useCatalog } from "../context/CatalogContext.js";
import { useAudience } from "../context/AudienceContext.js";
import { filterByAudience, getAudienceImage, getBanner } from "../data/audience.js";
import { formatPrice } from "../utils/format.js";
import Button from "../components/common/Button.jsx";
import Container from "../components/common/Container.jsx";
import CtaBand from "../components/common/CtaBand.jsx";
import PageHero, { BannerStats } from "../components/common/PageHero.jsx";
import SectionHeading, { Eyebrow } from "../components/common/SectionHeading.jsx";

const About = () => {
  const { audience, copy } = useAudience();
  const { founder, services, staff, reviews, gallery } = useCatalog();
  const promises = copy.promises.map((p) => p.title);
  const steps = copy.visitSteps;
  const menu = filterByAudience(services, audience);
  const team = filterByAudience(staff, audience);
  const feedback = filterByAudience(reviews, audience);
  const photos = filterByAudience(gallery, audience).slice(0, 5);
  const ratings = feedback.map((r) => r.rating).filter(Boolean);
  const average = ratings.length ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : null;

  const categories = [...new Set(menu.map((s) => s.category))].map((name) => {
    const list = menu.filter((s) => s.category === name);
    return { name, count: list.length, from: Math.min(...list.map((s) => s.price)), image: getAudienceImage(list[0], audience) };
  });

  return (
    <>
      <PageHero eyebrow="About us" title={copy.aboutPageTitle} text={copy.description} image={getBanner(copy, "about")}>
        <BannerStats
          items={[
            { value: menu.length, label: "Services" },
            { value: team.length, label: "Experts" },
            { value: average, label: "Guest rating" },
          ]}
        />
      </PageHero>

      <section className="py-20 sm:py-28">
        <Container className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <div className="relative pb-16 sm:pr-16 sm:pb-20">
            <img src={copy.aboutImage} alt={copy.aboutAlt} loading="lazy" className="aspect-[4/5] w-full rounded-[2rem] object-cover object-[center_25%] sm:w-[85%]" />
            <img
              src={copy.detailImage}
              alt="Studio detail"
              loading="lazy"
              className="absolute right-0 bottom-0 aspect-square w-1/2 rounded-[2rem] border-8 border-page object-cover"
            />
          </div>
          <div>
            <Eyebrow>Our story</Eyebrow>
            <h2 className="mt-4 font-display text-4xl leading-[1.08] text-balance sm:text-5xl"><Rich text={copy.aboutTitle} /></h2>
            <p className="mt-6 text-lg leading-8 text-ink/85">{copy.aboutText}</p>
            <p className="mt-4 leading-7 text-muted">{copy.storyText}</p>
            <ul className="mt-8 space-y-4">
              {promises.map((p, i) => (
                <li key={i} className="flex items-center gap-3 font-medium">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-soft text-accent">
                    <Check className="size-4" />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button to="/book-appointment">
                Book appointment <ArrowRight className="size-4" />
              </Button>
              <Button to="/services" variant="secondary">
                See the menu
              </Button>
            </div>
          </div>
        </Container>
      </section>

      {categories.length > 0 && (
        <section className="border-y border-line bg-tint py-20 sm:py-24">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHeading eyebrow="What we do" title={copy.categoriesTitle} />
              <Button to="/services" variant="secondary">
                All services <ArrowRight className="size-4" />
              </Button>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {categories.map((c) => (
                <Link
                  key={c.name}
                  to={`/services?category=${encodeURIComponent(c.name)}`}
                  className="group relative isolate flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-3xl p-4 sm:p-6"
                >
                  <img src={c.image} alt="" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover object-[center_25%] transition duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                  <span className="absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-black/50 text-white backdrop-blur transition group-hover:bg-accent group-hover:text-onaccent sm:top-5 sm:right-5 sm:size-11">
                    <ArrowUpRight className="size-5" />
                  </span>
                  <h3 className="font-display text-xl text-white sm:text-3xl">{c.name}</h3>
                  <p className="mt-1 text-xs text-white/75 sm:text-sm">
                    {c.count} {c.count === 1 ? "service" : "services"} · from {formatPrice(c.from)}
                  </p>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}

      {steps.length > 0 && (
      <section className="py-20 sm:py-24">
        <Container>
          <SectionHeading eyebrow="Your visit" title={copy.visitTitle} />
          <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {steps.map((s, i) => (
              <li key={i} className="relative border-t border-line pt-8">
                <span className="absolute -top-px left-0 h-0.5 w-14 bg-accent" />
                <span className="font-display text-5xl font-bold text-accent/80">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-5 font-display text-2xl">{s.title}</h3>
                <p className="mt-2 leading-7 text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>
      )}

      {founder.name && (
        <section className="relative isolate overflow-hidden border-y border-line bg-deep py-20 sm:py-28">
          <div className="absolute top-0 -left-40 -z-10 size-[32rem] rounded-full bg-accent/10 blur-3xl" />
          <Container className="grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
            <div className="relative overflow-hidden rounded-[2rem]">
              <img src={founder.image} alt={founder.name} loading="lazy" className="h-[460px] w-full object-cover object-top sm:h-[600px]" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-7 pt-24">
                <p className="font-display text-2xl text-white">{founder.name}</p>
                {founder.role && <p className="mt-1 text-sm text-peach">{founder.role}</p>}
              </div>
            </div>
            <div>
              <Eyebrow>Meet the founder</Eyebrow>
              {founder.message ? (
                <blockquote className="mt-6">
                  <Quote className="size-10 fill-accent text-accent" />
                  <p className="mt-5 font-display text-3xl leading-snug font-medium text-balance sm:text-4xl">{founder.message}</p>
                </blockquote>
              ) : (
                <h2 className="mt-4 font-display text-4xl">{founder.name}</h2>
              )}
              {founder.background && <p className="mt-8 leading-7 text-muted">{founder.background}</p>}
              <div className="mt-8 grid gap-4 sm:grid-cols-[auto_1fr]">
                {founder.experience && (
                  <div className="rounded-2xl border border-line bg-card p-6 sm:max-w-56">
                    <p className="text-xs font-semibold tracking-[0.14em] text-accent uppercase">Experience</p>
                    <p className="mt-2 font-display text-xl">{founder.experience}</p>
                  </div>
                )}
                {founder.vision && (
                  <div className="rounded-2xl border border-line bg-card p-6">
                    <p className="text-xs font-semibold tracking-[0.14em] text-accent uppercase">Vision</p>
                    <p className="mt-2 text-sm leading-6 text-ink/80">{founder.vision}</p>
                  </div>
                )}
              </div>
            </div>
          </Container>
        </section>
      )}

      {team.length > 0 && (
        <section className="pt-20 sm:pt-24">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHeading eyebrow="The team" title={copy.aboutTeamTitle} />
              <Button to="/team" variant="secondary">
                Meet the team <ArrowRight className="size-4" />
              </Button>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {[...team.filter((p) => p.name !== founder.name), ...team.filter((p) => p.name === founder.name)].slice(0, 4).map((person) => (
                <Link key={person.id} to="/team" className="group">
                  <div className="overflow-hidden rounded-3xl bg-card">
                    <img src={getAudienceImage(person, audience)} alt={person.name} loading="lazy" className="aspect-[4/5] w-full object-cover object-top transition duration-700 group-hover:scale-105" />
                  </div>
                  <h3 className="mt-4 font-display text-lg transition group-hover:text-accent sm:text-xl">{person.name}</h3>
                  <p className="mt-1 text-sm text-muted">{person.role}</p>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}

      {feedback.length > 0 && (
        <section className="pt-20 sm:pt-24">
          <Container>
            <SectionHeading eyebrow="Reviews" title={copy.aboutReviewsTitle} />
            <div className="mt-10 grid gap-5 md:grid-cols-2 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
              {feedback.slice(0, 3).map((r) => (
                <figure key={r.id} className="flex flex-col rounded-3xl border border-line bg-card p-7">
                  <div className="flex gap-1 text-star" aria-label={`${r.rating} out of 5`}>
                    {Array.from({ length: r.rating }, (_, i) => (
                      <Star key={i} className="size-4 fill-current" />
                    ))}
                  </div>
                  <blockquote className="mt-5 flex-1 leading-7 text-ink/85">“{r.review}”</blockquote>
                  <figcaption className="mt-6 text-sm font-semibold text-accent">{r.name}</figcaption>
                </figure>
              ))}
            </div>
          </Container>
        </section>
      )}

      {photos.length > 0 && (
        <section className="pt-20 sm:pt-24" aria-label="Gallery">
          <div className="grid grid-cols-2 gap-2 px-2 sm:grid-cols-3 lg:grid-cols-5">
            {photos.map((p, i) => (
              <Link key={p.id} to="/gallery" className={`group relative overflow-hidden rounded-2xl ${i > 2 ? "max-lg:hidden" : ""} ${i === 2 ? "max-sm:hidden" : ""}`}>
                <img src={p.image} alt={p.alt} loading="lazy" className="aspect-square w-full object-cover object-[center_25%] transition duration-700 group-hover:scale-110" />
                <span className="absolute inset-0 grid place-items-center bg-black/60 text-sm font-semibold text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                  View gallery
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <CtaBand title={copy.aboutCtaTitle} text={copy.ctaText} secondary={{ to: "/contact", label: "Contact us" }} />
    </>
  );
};

export default About;
