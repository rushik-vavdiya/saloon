import { ArrowRight } from "lucide-react";
import Button from "./Button.jsx";
import Container from "./Container.jsx";

const CtaBand = ({ title, text, primary = { to: "/book-appointment", label: "Book appointment" }, secondary }) => (
  <section className="py-16 sm:py-24">
    <Container>
      <div className="relative isolate flex flex-col gap-8 overflow-hidden rounded-[2rem] border border-accent/25 bg-soft px-7 py-12 sm:px-14 sm:py-16 lg:flex-row lg:items-center lg:justify-between">
        <div className="absolute -top-32 -right-20 -z-10 size-96 rounded-full bg-accent/20 blur-3xl" />
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl leading-tight text-balance sm:text-5xl">{title}</h2>
          {text && <p className="mt-4 leading-7 text-ink/70">{text}</p>}
        </div>
        <div className="flex flex-wrap gap-3">
          <Button to={primary.to}>
            {primary.label} <ArrowRight className="size-4" />
          </Button>
          {secondary && (
            <Button to={secondary.to} variant="secondary">
              {secondary.label}
            </Button>
          )}
        </div>
      </div>
    </Container>
  </section>
);

export default CtaBand;
