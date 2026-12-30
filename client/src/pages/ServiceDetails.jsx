import { Link, useParams } from "react-router-dom";
import { Clock } from "lucide-react";
import { filterByAudience, getAudienceImage } from "../data/audience.js";
import { formatDuration, formatPrice } from "../utils/format.js";
import { useCatalog } from "../context/CatalogContext.js";
import { useAudience } from "../context/AudienceContext.js";
import Button from "../components/common/Button.jsx";
import Container from "../components/common/Container.jsx";
import PageHero from "../components/common/PageHero.jsx";
import ServiceCard from "../components/common/ServiceCard.jsx";

const ServiceDetails = () => {
  const { slug } = useParams();
  const { audience } = useAudience();
  const { services } = useCatalog();
  const service = filterByAudience(services, audience).find((item) => item.slug === slug);

  if (!service) {
    return (
      <Container className="py-32">
        <h1 className="font-display text-4xl font-semibold">Service not found</h1>
        <p className="mt-4 text-muted">That service is not on the current menu.</p>
        <Button to="/services" className="mt-8">
          Back to services
        </Button>
      </Container>
    );
  }

  const image = getAudienceImage(service, audience);
  const related = filterByAudience(services, audience === "both" ? service.audience : audience)
    .filter((item) => item.slug !== service.slug)
    .slice(0, 3);

  return (
    <>
      <PageHero
        parent={{ to: "/services", label: "Services" }}
        eyebrow={service.category}
        title={service.name}
        text={service.short}
      />

      <section className="py-16 sm:py-24">
        <Container className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <img src={image} alt={service.name} className="h-80 w-full rounded-3xl object-cover object-[center_25%] sm:h-[480px]" />
            <p className="mt-8 text-base leading-7 text-muted">{service.description}</p>
            {service.includes.length > 0 && (
              <>
                <h2 className="mt-10 font-display text-2xl font-semibold">What is included</h2>
                <ul className="mt-4 space-y-2 text-sm text-muted">
                  {service.includes.map((item, index) => (
                    <li key={index}>· {item}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
          <aside className="h-fit rounded-3xl border border-line bg-card p-6">
            <p className="text-sm text-muted">Starting price</p>
            <p className="mt-1 font-display text-4xl font-semibold">{formatPrice(service.price)}</p>
            <p className="mt-4 inline-flex items-center gap-2 text-sm text-muted">
              <Clock className="size-4" />
              {formatDuration(service.duration)}
            </p>
            <Button to={`/book-appointment?service=${service.slug}`} className="mt-8 w-full">
              Book this service
            </Button>
            <Link to="/services" className="mt-4 block text-center text-sm text-muted hover:text-ink">
              Back to all services
            </Link>
          </aside>
        </Container>
      </section>

      {related.length > 0 && (
        <section className="bg-tint py-16">
          <Container>
            <h2 className="font-display text-3xl font-semibold">You may also like</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {related.map((item) => (
                <ServiceCard key={item.slug} service={item} />
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
};

export default ServiceDetails;
