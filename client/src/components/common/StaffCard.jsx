import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { initials } from "../../utils/format.js";

const StaffCard = ({ person }) => (
  <article className="group">
    <div className="overflow-hidden rounded-3xl bg-soft">
      {person.image ? (
        <img
          src={person.image}
          alt={person.name}
          className="h-96 w-full object-cover object-top transition duration-700 group-hover:scale-105"
        />
      ) : (
        <div className="grid h-96 place-items-center font-display text-6xl font-semibold text-accent">
          {initials(person.name)}
        </div>
      )}
    </div>
    <div className="px-1 pt-5">
      <p className="text-xs font-semibold tracking-[0.12em] text-accent uppercase">{person.role}</p>
      <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight">{person.name}</h3>
      <p className="mt-1.5 text-sm font-medium text-ink/75">
        {[person.specialisation, person.experience].filter(Boolean).join(" · ")}
      </p>
      <p className="mt-3 text-sm leading-6 text-muted">{person.intro}</p>
      {person.isBookable && person.services.length > 0 && (
        <Link
          to={`/book-appointment?staff=${person.id}`}
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-accent-dark"
        >
          Book with {person.name.split(" ")[0]}
          <ArrowRight className="size-4" />
        </Link>
      )}
    </div>
  </article>
);

export default StaffCard;
