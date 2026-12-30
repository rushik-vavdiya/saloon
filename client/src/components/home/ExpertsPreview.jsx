import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { filterByAudience } from "../../data/audience.js";
import { initials } from "../../utils/format.js";
import { useCatalog } from "../../context/CatalogContext.js";
import { useAudience } from "../../context/AudienceContext.js";
import Button from "../common/Button.jsx";
import Container from "../common/Container.jsx";
import HomeHeading, { TextLink } from "./HomeHeading.jsx";

const Portrait = ({ person, className }) =>
  person.image ? (
    <img src={person.image} alt="" loading="lazy" className={`object-cover object-top ${className}`} />
  ) : (
    <span className={`grid place-items-center bg-card font-display text-muted ${className}`}>{initials(person.name)}</span>
  );

const ExpertsPreview = () => {
  const { audience, copy } = useAudience();
  const { staff, services } = useCatalog();
  const [activeId, setActiveId] = useState(null);
  const people = filterByAudience(staff, audience);
  // Specialists for the chosen audience come first.
  const items = [...people.filter((p) => p.audience === audience), ...people.filter((p) => p.audience !== audience)].slice(0, 6);
  if (!items.length) return null;

  const active = items.find((p) => p.id === activeId) || items[0];
  const skills = filterByAudience(services, audience).filter((s) => active.services.includes(s.id));
  const bookable = active.isBookable && skills.length > 0;

  return (
    <section className="py-20 sm:py-28">
      <Container>
        <HomeHeading
          kicker={copy.teamKicker} title={copy.teamTitle}
          text={copy.teamText}
        >
          <TextLink to="/team">Meet the team</TextLink>
        </HomeHeading>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.25fr] lg:gap-14">
          <div className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-col lg:justify-center lg:gap-0 lg:overflow-visible lg:px-0" role="group" aria-label="Choose an expert">
            {items.map((person, i) => {
              const on = person.id === active.id;
              return (
                <button
                  key={person.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setActiveId(person.id)}
                  className={`group flex shrink-0 cursor-pointer items-center gap-3 rounded-full border py-1.5 pr-5 pl-1.5 text-left transition lg:gap-6 lg:rounded-none lg:border-x-0 lg:border-t-0 lg:border-line lg:px-0 lg:py-5 lg:first:border-t ${
                    on ? "border-accent bg-soft lg:bg-transparent" : "border-line"
                  }`}
                >
                  <Portrait person={person} className="size-10 rounded-full text-xs lg:hidden" />
                  <span className={`hidden w-8 font-display lg:block ${on ? "text-accent" : "text-muted"}`}>0{i + 1}</span>
                  <span className="flex-1">
                    <span className={`block font-display whitespace-nowrap transition-all duration-300 lg:text-4xl lg:font-bold lg:whitespace-normal lg:uppercase ${on ? "text-accent lg:translate-x-3" : "text-ink/70 group-hover:text-ink lg:text-ink/40"}`}>
                      {person.name}
                    </span>
                  </span>
                  <span className="hidden max-w-40 text-right text-xs text-muted xl:block">{person.role}</span>
                </button>
              );
            })}
          </div>

          <article key={active.id} className="grid animate-fade-in overflow-hidden rounded-2xl border border-line bg-card sm:grid-cols-2">
            <Portrait person={active} className="h-80 w-full text-7xl sm:h-full sm:min-h-[480px]" />
            <div className="flex flex-col p-6 sm:p-8">
              <p className="text-xs font-bold tracking-[0.14em] text-accent uppercase">{active.role}</p>
              <h3 className="mt-2 font-display text-3xl">{active.name}</h3>
              {active.specialisation && <p className="mt-2 text-sm text-ink/80">{active.specialisation}</p>}
              {active.intro && <p className="mt-5 text-sm leading-6 text-muted">{active.intro}</p>}
              {active.experience && (
                <div className="mt-6 border-t border-line pt-5">
                  <p className="font-display text-2xl">{active.experience}</p>
                  <p className="text-xs tracking-wider text-muted uppercase">Experience</p>
                </div>
              )}
              {skills.length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-2">
                  {skills.slice(0, 4).map((s) => (
                    <li key={s.id} className="rounded-full border border-line px-3 py-1 text-xs text-ink/80">
                      {s.name}
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-auto pt-8">
                {bookable ? (
                  <Button to={`/book-appointment?staff=${active.id}`} className="w-full">
                    Book with {active.name.split(" ")[0]} <ArrowRight className="size-4" />
                  </Button>
                ) : (
                  <Button to="/team" variant="secondary" className="w-full">
                    View team
                  </Button>
                )}
              </div>
            </div>
          </article>
        </div>
      </Container>
    </section>
  );
};

export default ExpertsPreview;
