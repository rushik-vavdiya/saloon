import { Link } from "react-router-dom";
import { useCatalog } from "../../context/CatalogContext.js";
import { useAudience } from "../../context/AudienceContext.js";

const Logo = ({ light = false, centered = false, compact = false }) => {
  const { site } = useCatalog();
  const { copy } = useAudience();
  const tone = light ? "text-white" : "text-ink";
  const label = `${site.name} home`;

  if (site.logo) {
    const height = compact ? "h-8" : centered ? "h-10 lg:h-14" : "h-12";
    return (
      <Link to="/" className={`inline-flex min-w-0 items-center gap-3 ${centered ? "max-w-[55vw] lg:max-w-sm" : "max-w-full"}`} aria-label={label}>
        <img src={site.logo} alt="" className={`${height} w-auto min-w-0 object-contain ${site.showNameWithLogo ? "max-w-28 shrink-0" : "max-w-full"}`} />
        {site.showNameWithLogo && (
          <span className={`flex min-w-0 flex-col leading-none ${tone}`}>
            <span className={`truncate font-display font-bold tracking-tight ${compact ? "text-xl" : "text-xl lg:text-2xl"}`}>{site.name}</span>
            {!compact && <span className={`mt-1 truncate text-[10px] font-semibold tracking-[0.12em] uppercase ${centered ? "hidden sm:block" : ""} ${light ? "text-peach" : "text-muted"}`}>{copy.tagline}</span>}
          </span>
        )}
      </Link>
    );
  }

  if (compact) {
    return (
      <Link to="/" className={`block truncate font-display text-xl font-bold tracking-tight ${tone}`} aria-label={label}>
        {site.name}
        <span className="text-peach">.</span>
      </Link>
    );
  }

  return (
    <Link
      to="/"
      className={`inline-flex min-w-0 leading-none ${centered ? "max-w-[60vw] flex-col items-center text-center lg:max-w-md" : "max-w-full flex-col"}`}
      aria-label={label}
    >
      <span className={`max-w-full truncate pb-0.5 font-display font-bold tracking-tight ${centered ? "text-2xl lg:text-[34px]" : "text-[28px]"} ${tone}`}>
        {site.name}
        <span className={light ? "text-peach" : "text-accent"}>.</span>
      </span>
      <span
        className={`mt-1 max-w-full truncate text-[10px] font-semibold tracking-[0.12em] uppercase ${
          centered ? "hidden sm:block" : ""
        } ${light ? "text-peach" : "text-muted"}`}
      >
        {copy.tagline}
      </span>
    </Link>
  );
};

export default Logo;
