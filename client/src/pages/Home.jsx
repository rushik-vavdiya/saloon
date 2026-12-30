import { useAudience } from "../context/AudienceContext.js";
import AboutPreview from "../components/home/AboutPreview.jsx";
import BookingCta from "../components/home/BookingCta.jsx";
import ContactPreview from "../components/home/ContactPreview.jsx";
import ExpertsPreview from "../components/home/ExpertsPreview.jsx";
import FounderPreview from "../components/home/FounderPreview.jsx";
import GalleryPreview from "../components/home/GalleryPreview.jsx";
import Hero from "../components/home/Hero.jsx";
import OffersPreview from "../components/home/OffersPreview.jsx";
import ServicesPreview from "../components/home/ServicesPreview.jsx";
import Testimonials from "../components/home/Testimonials.jsx";
import WhyChoose from "../components/home/WhyChoose.jsx";

const SECTIONS = {
  services: ServicesPreview,
  offers: OffersPreview,
  about: AboutPreview,
  why: WhyChoose,
  gallery: GalleryPreview,
  team: ExpertsPreview,
  founder: FounderPreview,
  reviews: Testimonials,
  booking: BookingCta,
  contact: ContactPreview,
};

// Order and visibility come from Settings in the admin panel
const Home = () => {
  const { copy } = useAudience();
  return (
    <>
      <Hero />
      {copy.sections
        .filter((s) => s.visible)
        .map(({ id }) => {
          const Section = SECTIONS[id];
          return <Section key={id} />;
        })}
    </>
  );
};

export default Home;
