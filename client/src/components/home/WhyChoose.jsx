import Rich from "../common/Rich.jsx";
import { ArrowRight, CalendarCheck, HeartHandshake, ShieldCheck, Smile, Sparkles, UserRound } from "lucide-react";
import { useAudience } from "../../context/AudienceContext.js";
import Button from "../common/Button.jsx";
import Container from "../common/Container.jsx";
import { Kicker, Title } from "./HomeHeading.jsx";

const icons = [UserRound, Sparkles, ShieldCheck, HeartHandshake, CalendarCheck, Smile];

const Column = ({ items, flip }) => (
  <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-1 lg:content-between lg:gap-12 lg:py-4">
    {items.map(({ icon: Icon, title, text }, i) => (
      <article key={i} className={`group flex gap-5 ${flip ? "" : "lg:flex-row-reverse lg:text-right"}`}>
        <span className="grid size-14 shrink-0 place-items-center rounded-full border border-accent/40 text-accent transition duration-300 group-hover:bg-accent group-hover:text-onaccent">
          <Icon className="size-6" />
        </span>
        <div>
          <h3 className="font-display text-xl">{title}</h3>
          <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
        </div>
      </article>
    ))}
  </div>
);

const WhyChoose = () => {
  const { copy } = useAudience();
  const reasons = copy.reasons.map((r, i) => ({ ...r, icon: icons[i % icons.length] }));
  const half = Math.ceil(reasons.length / 2);
  if (!reasons.length) return null;
  return (
    <section className="relative isolate overflow-hidden border-y border-line bg-deep py-20 sm:py-28">
      <div className="absolute top-1/2 left-1/2 -z-10 size-[36rem] -translate-x-1/2 -translate-y-1/3 rounded-full bg-accent/15 blur-[120px]" />
      <Container>
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <Kicker>{copy.whyKicker}</Kicker>
          <Title>
            <Rich text={copy.whyTitle} />
          </Title>
        </div>
        <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_minmax(280px,0.9fr)_1fr] lg:gap-12">
          <Column items={reasons.slice(0, half)} />
          <div className="relative order-first mx-auto w-full max-w-sm lg:order-none lg:max-w-none">
            <div className="absolute -inset-3 rounded-t-full rounded-b-2xl border border-accent/30" />
            <img src={copy.pageImage} alt="" loading="lazy" className="relative aspect-[4/5] w-full rounded-t-full rounded-b-xl object-cover lg:aspect-auto lg:h-full lg:min-h-[500px]" />
          </div>
          <Column items={reasons.slice(half)} flip />
        </div>
        <div className="mt-14 text-center">
          <Button to="/book-appointment">
            Book your visit <ArrowRight className="size-4" />
          </Button>
        </div>
      </Container>
    </section>
  );
};

export default WhyChoose;
