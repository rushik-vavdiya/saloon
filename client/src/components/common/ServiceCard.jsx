import { Link } from "react-router-dom";
import { ArrowUpRight, Clock } from "lucide-react";
import { getAudienceImage, getAudienceLabel } from "../../data/audience.js";
import { formatDuration, formatPrice } from "../../utils/format.js";
import { useAudience } from "../../context/AudienceContext.js";

const ServiceCard = ({ service }) => {
  const { audience } = useAudience();

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-card p-2.5 transition duration-300 hover:-translate-y-1 hover:shadow-card">
      <Link to={`/services/${service.slug}`} aria-label={service.name} className="relative block overflow-hidden rounded-2xl">
        <img
          src={getAudienceImage(service, audience)}
          alt={service.name}
          className="h-60 w-full object-cover object-[center_25%] transition duration-700 group-hover:scale-105"
        />
        <span className="absolute top-3 left-3 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white capitalize backdrop-blur">
          {getAudienceLabel(service.audience, audience)}
        </span>
      </Link>
      <div className="flex flex-1 flex-col px-3 pt-4 pb-2">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-xl leading-snug font-semibold tracking-tight">{service.name}</h3>
          <p className="shrink-0 text-right text-sm font-bold text-accent">
            <span className="block text-[11px] font-medium text-muted">From</span>
            {formatPrice(service.price)}
          </p>
        </div>
        <p className="mt-2 flex-1 text-sm leading-6 text-muted">{service.short}</p>
        <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-sm">
          <span className="inline-flex items-center gap-1.5 text-muted">
            <Clock className="size-4" />
            {formatDuration(service.duration)}
          </span>
          <Link
            to={`/services/${service.slug}`}
            className="inline-flex items-center gap-1 font-semibold text-ink transition hover:text-accent"
          >
            Explore<span className="sr-only"> {service.name}</span>
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default ServiceCard;
