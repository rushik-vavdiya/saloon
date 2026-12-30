import { getAudienceImage } from "../../data/audience.js";
import { useAudience } from "../../context/AudienceContext.js";
import Button from "./Button.jsx";

const OfferCard = ({ offer }) => {
  const { audience } = useAudience();

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-card p-2.5 transition duration-300 hover:shadow-card">
      <div className="relative overflow-hidden rounded-2xl">
        <img
          src={getAudienceImage(offer, audience)}
          alt={offer.title}
          className="h-60 w-full object-cover object-[center_25%]"
        />
        {offer.priceNote && (
          <span className="absolute right-3 bottom-3 rounded-full bg-peach px-4 py-1.5 text-sm font-bold text-deep">
            {offer.priceNote}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-3 pt-5 pb-3">
        <p className="text-xs font-semibold tracking-[0.12em] text-accent uppercase">{offer.label}</p>
        <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight">{offer.title}</h3>
        <p className="mt-3 flex-1 text-sm leading-6 text-muted">{offer.detail}</p>
        <Button to={`/book-appointment?offer=${offer.id}`} className="mt-6 w-full">
          {offer.cta || "Book now"}
        </Button>
      </div>
    </article>
  );
};

export default OfferCard;
