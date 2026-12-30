import { Plus } from "lucide-react";

const Faq = ({ items }) => (
  <div className="divide-y divide-line border-y border-line">
    {items.map(({ title, text }, i) => (
      <details key={i} className="group">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-lg transition hover:text-accent [&::-webkit-details-marker]:hidden">
          {title}
          <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line transition group-open:rotate-45 group-open:border-accent group-open:bg-accent group-open:text-onaccent">
            <Plus className="size-4" />
          </span>
        </summary>
        <p className="max-w-2xl pb-6 leading-7 text-muted">{text}</p>
      </details>
    ))}
  </div>
);

export default Faq;
