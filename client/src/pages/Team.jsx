import { getBanner, filterByAudience } from "../data/audience.js";
import { useAudience } from "../context/AudienceContext.js";
import { useCatalog } from "../context/CatalogContext.js";
import Container from "../components/common/Container.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import PageHero from "../components/common/PageHero.jsx";
import StaffCard from "../components/common/StaffCard.jsx";

const Team = () => {
  const { audience, copy } = useAudience();
  const { staff } = useCatalog();
  const people = filterByAudience(staff, audience);

  return (
    <>
      <PageHero
        eyebrow="Our experts"
        title={copy.teamPageTitle}
        text={copy.teamPageText}
        image={getBanner(copy, "team")}
      />
      <section className="py-16 sm:py-24">
        <Container>
          {!people.length && <EmptyState>Team profiles are coming soon.</EmptyState>}
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {people.map((person) => (
              <StaffCard key={person.id} person={person} />
            ))}
          </div>
        </Container>
      </section>
    </>
  );
};

export default Team;
