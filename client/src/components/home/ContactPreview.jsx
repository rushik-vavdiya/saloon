import { ArrowRight, Clock, Mail, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { useCatalog } from "../../context/CatalogContext.js";
import { useAudience } from "../../context/AudienceContext.js";
import Button from "../common/Button.jsx";
import Container from "../common/Container.jsx";
import HomeHeading from "./HomeHeading.jsx";

const Row = ({ icon: Icon, label, children }) => (
  <li className="flex gap-4 border-b border-line py-5 first:border-t">
    <Icon className="mt-0.5 size-5 shrink-0 text-accent" />
    <div className="min-w-0">
      <p className="text-xs font-bold tracking-[0.14em] text-muted uppercase">{label}</p>
      <div className="mt-1.5 font-medium break-words">{children}</div>
    </div>
  </li>
);

const ContactPreview = () => {
  const { site } = useCatalog();
  const { copy } = useAudience();

  return (
    <section className="py-20 sm:py-28">
      <Container>
        <HomeHeading
          kicker={copy.contactKicker} title={copy.contactTitle}
          text={copy.contactText}
        />
        <div className="mt-12 grid gap-10 lg:grid-cols-[0.8fr_1.4fr] lg:gap-16">
          <div>
            <ul>
              {site.address && (
                <Row icon={MapPin} label="Address">
                  {site.address}
                  {site.mapNote && <p className="mt-1 text-sm font-normal text-muted">{site.mapNote}</p>}
                </Row>
              )}
              {site.phone && (
                <Row icon={Phone} label="Phone">
                  <a href={site.phoneHref} className="transition hover:text-accent">
                    {site.phone}
                  </a>
                </Row>
              )}
              {site.whatsapp && (
                <Row icon={MessageCircle} label="WhatsApp">
                  <a href={site.whatsappHref} target="_blank" rel="noreferrer" className="transition hover:text-accent">
                    {site.whatsapp}
                  </a>
                </Row>
              )}
              {site.email && (
                <Row icon={Mail} label="Email">
                  <a href={site.emailHref} className="transition hover:text-accent">
                    {site.email}
                  </a>
                </Row>
              )}
              {site.hours.length > 0 && (
                <Row icon={Clock} label="Hours">
                  {site.hours.map((row) => (
                    <p key={row.day}>
                      {row.day}: <span className="text-muted">{row.time}</span>
                    </p>
                  ))}
                </Row>
              )}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to="/contact">
                Send an enquiry <ArrowRight className="size-4" />
              </Button>
              {site.address && (
                <Button href={site.mapsHref} target="_blank" rel="noreferrer" variant="secondary">
                  <Navigation className="size-4" /> Directions
                </Button>
              )}
            </div>
          </div>
          {site.address && (
            <div className="min-h-80 overflow-hidden rounded-2xl border border-line bg-card">
              <iframe
                title={`Map showing ${site.address}`}
                src={site.mapEmbed}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full min-h-80 w-full border-0 [filter:invert(0.92)_hue-rotate(180deg)_saturate(0.6)]"
              />
            </div>
          )}
        </div>
      </Container>
    </section>
  );
};

export default ContactPreview;
