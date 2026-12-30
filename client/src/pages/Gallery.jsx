import { useMemo, useState } from "react";
import { getBanner, filterByAudience } from "../data/audience.js";
import { useCatalog } from "../context/CatalogContext.js";
import EmptyState from "../components/common/EmptyState.jsx";
import { useAudience } from "../context/AudienceContext.js";
import Container from "../components/common/Container.jsx";
import PageHero from "../components/common/PageHero.jsx";

const Gallery = () => {
  const { audience, copy } = useAudience();
  const [category, setCategory] = useState("All");
  const { gallery } = useCatalog();
  const visible = useMemo(() => filterByAudience(gallery, audience), [gallery, audience]);
  const categories = ["All", ...new Set(visible.map((photo) => photo.category))];
  const active = categories.includes(category) ? category : "All";
  const items = active === "All" ? visible : visible.filter((item) => item.category === active);

  return (
    <>
      <PageHero eyebrow="Gallery" title={copy.galleryTitle} text={copy.galleryText} image={getBanner(copy, "gallery")} />
      <section className="py-16 sm:py-24">
        <Container>
          <div className="flex flex-wrap gap-2">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                className={`min-h-10 rounded-full px-5 text-sm font-medium transition ${
                  active === item ? "bg-accent text-onaccent" : "border border-line bg-card text-muted hover:text-ink"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
          {!items.length && (
            <div className="mt-10">
              <EmptyState>New photos are coming soon.</EmptyState>
            </div>
          )}
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <figure key={item.id} className="overflow-hidden rounded-2xl border border-line bg-card">
                <img src={item.image} alt={item.alt} className="h-80 w-full object-cover object-[center_25%]" />
                <figcaption className="px-4 py-3 text-sm text-muted">{item.alt}</figcaption>
              </figure>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
};

export default Gallery;
