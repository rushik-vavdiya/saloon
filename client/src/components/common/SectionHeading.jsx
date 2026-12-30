import Rich from "./Rich.jsx";
export const Eyebrow = ({ children, light = false }) => (
  <p className={`inline-flex items-center gap-3 text-xs font-semibold tracking-[0.18em] uppercase ${light ? "text-peach" : "text-accent"}`}>
    <span className="h-px w-8 shrink-0 bg-current" />
    {children}
  </p>
);

const SectionHeading = ({ eyebrow, title, text, align = "left", light = false }) => {
  const alignClass = align === "center" ? "mx-auto text-center" : "";

  return (
    <div className={`max-w-2xl ${alignClass}`}>
      {eyebrow && <Eyebrow light={light}>{eyebrow}</Eyebrow>}
      <h2 className="mt-4 font-display text-3xl leading-tight font-semibold tracking-tight text-balance text-ink sm:text-[2.75rem]">
        {typeof title === "string" ? <Rich text={title} /> : title}
      </h2>
      {text && <p className="mt-4 text-base leading-7 text-muted">{text}</p>}
    </div>
  );
};

export default SectionHeading;
