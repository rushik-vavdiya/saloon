import Rich from "./Rich.jsx";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import Container from "./Container.jsx";

// Full-width page banner. `parent` adds a middle breadcrumb, `children` sits beside the title.
const PageHero = ({ eyebrow, title, text, image, parent, children }) => (
  <section className="relative isolate overflow-hidden border-b border-line bg-deep">
    {image ? (
      <>
        <img
          src={image}
          alt=""
          className="absolute inset-y-0 right-0 -z-10 h-full w-full animate-settle object-cover object-[center_35%] lg:w-[68%] lg:[mask-image:linear-gradient(to_right,transparent,black_45%)]"
        />
        <div className="absolute inset-0 -z-10 bg-deep/70 lg:bg-transparent lg:bg-gradient-to-r lg:from-deep lg:from-30% lg:via-deep/60 lg:via-50% lg:to-deep/10" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-gradient-to-t from-deep to-transparent" />
      </>
    ) : (
      <div className="absolute -top-40 left-1/4 -z-10 size-[30rem] rounded-full bg-accent/10 blur-3xl" />
    )}

    <Container className={`flex flex-col justify-end pt-16 pb-10 sm:pb-14 ${image ? "min-h-[340px] sm:min-h-[420px]" : "sm:min-h-[280px]"}`}>
      <div className="flex animate-rise flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase">
            <Link to="/" className="text-white/70 transition hover:text-white">
              Home
            </Link>
            {parent && (
              <>
                <ChevronRight className="size-3.5 text-white/40" />
                <Link to={parent.to} className="text-white/70 transition hover:text-white">
                  {parent.label}
                </Link>
              </>
            )}
            {eyebrow && (
              <>
                <ChevronRight className="size-3.5 text-white/40" />
                <span className="text-peach" aria-current="page">
                  {eyebrow}
                </span>
              </>
            )}
          </nav>
          <h1 className="mt-5 font-display text-4xl leading-[1.04] font-bold tracking-tight text-balance text-white sm:text-6xl lg:text-7xl">
            {typeof title === "string" ? <Rich text={title} /> : title}
          </h1>
          {text && <p className="mt-5 max-w-xl text-base leading-7 text-white/75 sm:text-lg sm:leading-8">{text}</p>}
        </div>
        {children && <div className="shrink-0">{children}</div>}
      </div>
    </Container>
  </section>
);

export const BannerStats = ({ items }) => {
  const shown = items.filter((item) => item.value);
  if (!shown.length) return null;
  return (
    <dl className="flex divide-x divide-white/15 rounded-2xl border border-white/15 bg-black/40 backdrop-blur-md">
      {shown.map((item) => (
        <div key={item.label} className="flex flex-1 flex-col-reverse px-4 py-4 sm:px-7">
          <dt className="mt-1 text-xs whitespace-nowrap text-white/70">{item.label}</dt>
          <dd className="font-display text-2xl text-white sm:text-3xl">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
};

export default PageHero;
