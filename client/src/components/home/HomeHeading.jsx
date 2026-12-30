import Rich from "../common/Rich.jsx";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

export const Kicker = ({ children, className = "text-accent" }) => (
  <p className={`flex items-center gap-2.5 text-xs font-bold tracking-[0.2em] uppercase ${className}`}>
    <span className="size-2 shrink-0 rotate-45 bg-current" />
    {children}
  </p>
);

export const Title = ({ children, className = "" }) => (
  <h2 className={`mt-4 font-display text-[2.5rem] leading-[0.98] font-bold tracking-tight text-balance uppercase sm:text-6xl ${className}`}>
    {children}
  </h2>
);

export const TextLink = ({ to, children, className = "" }) => (
  <Link to={to} className={`group inline-flex shrink-0 items-center gap-3 text-sm font-semibold ${className}`}>
    {children}
    <span className="grid size-10 place-items-center rounded-full border border-ink/25 transition group-hover:rotate-45 group-hover:border-accent group-hover:bg-accent group-hover:text-onaccent">
      <ArrowUpRight className="size-4" />
    </span>
  </Link>
);

export const Tabs = ({ label, tabs, current, onChange, className = "" }) => (
  <div className={`flex gap-6 overflow-x-auto border-b border-line [scrollbar-width:none] sm:gap-8 ${className}`} role="group" aria-label={label}>
    {tabs.map((name) => (
      <button
        key={name}
        type="button"
        aria-pressed={current === name}
        onClick={() => onChange(name)}
        className={`-mb-px shrink-0 cursor-pointer border-b-2 py-3 text-sm font-semibold tracking-wider uppercase transition ${
          current === name ? "border-accent text-accent" : "border-transparent text-muted hover:text-ink"
        }`}
      >
        {name}
      </button>
    ))}
  </div>
);

const HomeHeading = ({ kicker, title, text, children }) => (
  <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-16">
    <div>
      <Kicker>{kicker}</Kicker>
      <Title>{typeof title === "string" ? <Rich text={title} /> : title}</Title>
    </div>
    {(text || children) && (
      <div className="flex flex-col items-start gap-5 lg:items-end lg:text-right">
        {text && <p className="max-w-md leading-7 text-muted">{text}</p>}
        {children}
      </div>
    )}
  </div>
);

export default HomeHeading;
