import { useAudience } from "../context/AudienceContext.js";
import Container from "../components/common/Container.jsx";
import PageHero from "../components/common/PageHero.jsx";

const Privacy = () => {
  const { copy } = useAudience();

  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy Policy" text="How we use the details you share with us." />
      <section className="py-16">
        <Container>
          <div className="mx-auto max-w-3xl space-y-5 text-sm leading-7 text-muted">
            {copy.privacyText.split(/\n\s*\n/).map((para, i) => (
              <p key={i} className="whitespace-pre-line">
                {para}
              </p>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
};

export default Privacy;
