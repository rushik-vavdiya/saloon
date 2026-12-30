import Button from "../components/common/Button.jsx";
import Container from "../components/common/Container.jsx";

const NotFound = () => (
  <Container className="py-32">
    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">Error 404</p>
    <h1 className="mt-4 font-display text-5xl font-semibold tracking-tight">This page is not in the studio.</h1>
    <p className="mt-4 max-w-md text-muted">The link may be old, or the address has a typo.</p>
    <Button to="/" className="mt-8">
      Back to home
    </Button>
  </Container>
);

export default NotFound;
