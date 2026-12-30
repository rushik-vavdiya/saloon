import { useSearchParams } from "react-router-dom";
import { getBanner, filterByAudience } from "../data/audience.js";
import { useAudience } from "../context/AudienceContext.js";
import { useCatalog } from "../context/CatalogContext.js";
import Container from "../components/common/Container.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import PageHero from "../components/common/PageHero.jsx";
import ServiceCard from "../components/common/ServiceCard.jsx";

const Services = () => {
  const { audience, copy } = useAudience();
  const { services } = useCatalog();
  const [params, setParams] = useSearchParams();
  const visible = filterByAudience(services, audience);
  const categories = ["All", ...new Set(visible.map((s) => s.category))];
  const requested = params.get("category");
  const category = categories.includes(requested) ? requested : "All";
  const setCategory = (item) => setParams(item === "All" ? {} : { category: item }, { replace: true });
  const items = category === "All" ? visible : visible.filter((s) => s.category === category);

  return (
    <>
      <PageHero
        eyebrow="Services"
        title={copy.servicesTitle}
        text={copy.servicesPageText}
        image={getBanner(copy, "services")}
      />
      <section className="py-16 sm:py-24">
        <Container>
          {categories.length > 2 && (
            <div className="mb-10 flex flex-wrap gap-2">
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  className={`min-h-10 rounded-full px-5 text-sm font-medium transition ${
                    category === item ? "bg-accent text-onaccent" : "border border-line bg-card text-muted hover:text-ink"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          )}
          {!items.length && <EmptyState>Our service menu is being updated. Please check back soon.</EmptyState>}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((service) => (
              <ServiceCard key={service.slug} service={service} />
            ))}
          </div>
        </Container>
      </section>
    </>
  );
};

export default Services;
