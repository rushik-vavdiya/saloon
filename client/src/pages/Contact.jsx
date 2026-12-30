import { useState } from "react";
import { ArrowUpRight, CalendarCheck, CheckCircle2, Clock, Mail, MapPin, MessageCircle, Navigation, Phone, Send } from "lucide-react";
import { sendEnquiry } from "../api/salon.api.js";
import { useAudience } from "../context/AudienceContext.js";
import { useAuth } from "../context/AuthContext.js";
import { useCatalog } from "../context/CatalogContext.js";
import { getBanner } from "../data/audience.js";
import { getErrorMessage, getFieldErrors } from "../utils/errors.js";
import { DAY_NAMES, WEEK_ORDER, formatDate, formatTime, weekday } from "../utils/format.js";
import Button from "../components/common/Button.jsx";
import Container from "../components/common/Container.jsx";
import Faq from "../components/common/Faq.jsx";
import PageHero from "../components/common/PageHero.jsx";
import SectionHeading, { Eyebrow } from "../components/common/SectionHeading.jsx";
import { Field, inputClass } from "../components/booking/Field.jsx";

const hoursText = (h) => (h?.isOpen ? `${formatTime(h.start)} – ${formatTime(h.end)}` : "Closed");

const Contact = () => {
  const { copy } = useAudience();
  const { user } = useAuth();
  const { site, settings } = useCatalog();
  const [form, setForm] = useState({ name: user?.name || "", email: user?.email || "", phone: user?.phone || "", message: "" });
  const topics = copy.topics.map((t) => t.title.slice(0, 30));
  const [picked, setTopic] = useState(null);
  const topic = topics.includes(picked) ? picked : topics[0];
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const today = weekday(settings.today);
  const todayHours = settings.hours.find((h) => h.day === today);
  const holidays = (settings.holidays || []).filter((h) => h.date >= settings.today).sort((a, b) => a.date.localeCompare(b.date));
  const holidayToday = holidays.find((h) => h.date === settings.today);
  const openToday = todayHours?.isOpen && !holidayToday;

  const bind = (name) => ({
    name,
    value: form[name],
    className: inputClass,
    onChange: (e) => {
      setForm({ ...form, [name]: e.target.value });
      setErrors({ ...errors, [name]: "" });
    },
  });

  const onSubmit = async (event) => {
    event.preventDefault();
    setSending(true);
    setError("");
    try {
      const message = topic === topics[0] || !form.message.trim() ? form.message : `[${topic}] ${form.message}`;
      await sendEnquiry({ ...form, message });
      setSent(true);
    } catch (err) {
      setErrors(getFieldErrors(err));
      setError(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  const reset = () => {
    setForm({ ...form, message: "" });
    setTopic(null);
    setErrors({});
    setSent(false);
  };

  const channels = [
    { icon: Phone, label: "Call us", value: site.phone, href: site.phoneHref },
    { icon: MessageCircle, label: "WhatsApp", value: site.whatsapp, href: site.whatsappHref, external: true },
    { icon: Mail, label: "Email us", value: site.email, href: site.emailHref },
    { icon: MapPin, label: "Visit us", value: site.address, href: site.mapsHref, external: true },
  ].filter((c) => c.value);

  return (
    <>
      <PageHero
        eyebrow="Contact us"
        title={copy.contactPageTitle}
        text={copy.contactPageText}
        image={getBanner(copy, "contact")}
      >
        <div className="inline-flex items-center gap-4 rounded-2xl border border-white/15 bg-black/40 px-5 py-4 backdrop-blur-md">
          <span className={`size-2.5 shrink-0 rounded-full ${site.today.openNow ? "bg-accent ring-4 ring-accent/25" : "bg-white/40"}`} />
          <div>
            <p className="text-xs text-white/70">{site.today.label}</p>
            <p className="mt-0.5 font-display text-lg text-white">{openToday ? hoursText(todayHours) : "Closed today"}</p>
          </div>
        </div>
      </PageHero>

      <section className="py-14 sm:py-20">
        <Container>
          <div className={`grid gap-4 md:grid-cols-2 ${channels.length === 4 ? "xl:grid-cols-4" : "lg:grid-cols-3"}`}>
            {channels.map(({ icon: Icon, label, value, href, external }) => (
              <a
                key={label}
                href={href}
                {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                className="group flex items-center gap-4 rounded-3xl border border-line bg-card p-5 transition hover:border-accent/60 sm:p-6"
              >
                <span className="grid size-13 shrink-0 place-items-center rounded-2xl bg-soft text-accent transition group-hover:bg-accent group-hover:text-onaccent">
                  <Icon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold tracking-[0.14em] text-muted uppercase">{label}</span>
                  <span className="mt-1 block font-medium break-words">{value}</span>
                </span>
                <ArrowUpRight className="size-5 shrink-0 text-muted transition group-hover:text-accent" />
              </a>
            ))}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <form onSubmit={onSubmit} className="rounded-[2rem] border border-line bg-card p-6 sm:p-10">
              <Eyebrow>Send a message</Eyebrow>
              <h2 className="mt-4 font-display text-3xl sm:text-4xl">{copy.formTitle}</h2>
              {sent ? (
                <div className="flex flex-col items-center py-16 text-center" role="status">
                  <span className="grid size-16 place-items-center rounded-full bg-soft text-accent">
                    <CheckCircle2 className="size-8" />
                  </span>
                  <p className="mt-6 font-display text-2xl">Message received</p>
                  <p className="mt-2 max-w-sm leading-7 text-muted">Thank you, {form.name.split(" ")[0]}. We will reply to {form.email} soon.</p>
                  <Button variant="secondary" className="mt-8" onClick={reset}>
                    Send another message
                  </Button>
                </div>
              ) : (
                <>
                  {topics.length > 1 && (
                  <fieldset className="mt-8">
                    <legend className="text-sm">Topic</legend>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {topics.map((t) => (
                        <button
                          key={t}
                          type="button"
                          aria-pressed={t === topic}
                          onClick={() => setTopic(t)}
                          className={`min-h-10 cursor-pointer rounded-full border px-4 text-sm font-medium transition ${
                            t === topic ? "border-accent bg-accent text-onaccent" : "border-line text-muted hover:border-accent hover:text-ink"
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  )}
                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    <Field label="Name" error={errors.name} className="sm:col-span-2">
                      <input required autoComplete="name" placeholder="Your full name" {...bind("name")} />
                    </Field>
                    <Field label="Email" error={errors.email}>
                      <input required type="email" autoComplete="email" placeholder="you@example.com" {...bind("email")} />
                    </Field>
                    <Field label="Phone (optional)" error={errors.phone}>
                      <input type="tel" autoComplete="tel" placeholder="Your phone number" {...bind("phone")} />
                    </Field>
                    <Field label="Message" error={errors.message} className="sm:col-span-2">
                      <textarea required rows="6" maxLength={1960} placeholder="Tell us what you have in mind" {...bind("message")} />
                    </Field>
                  </div>
                  {error && !Object.values(errors).some(Boolean) && <p className="mt-4 text-sm text-red-400">{error}</p>}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                    <p className="text-xs text-muted">{form.message.length} / 1960</p>
                    <Button type="submit" disabled={sending} className="w-full sm:w-auto">
                      {sending ? "Sending…" : "Send message"} <Send className="size-4" />
                    </Button>
                  </div>
                </>
              )}
            </form>

            <div className="flex flex-col gap-6">
              <div className="rounded-[2rem] border border-line bg-card p-6 sm:p-8">
                <h2 className="flex items-center gap-3 font-display text-2xl">
                  <Clock className="size-5 text-accent" /> Opening hours
                </h2>
                <dl className="mt-5 space-y-1 text-sm">
                  {WEEK_ORDER.map((day) => {
                    const h = settings.hours.find((row) => row.day === day);
                    const isToday = day === today;
                    return (
                      <div key={day} className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 ${isToday ? "bg-soft text-peach" : "text-ink/80"}`}>
                        <dt className={isToday ? "font-semibold" : ""}>{DAY_NAMES[day]}</dt>
                        <dd className={`text-right ${h?.isOpen ? "" : "text-muted"}`}>
                          {hoursText(h)}
                          {h?.isOpen && h.breakStart && h.breakEnd && (
                            <span className="block text-xs text-muted">
                              Break {formatTime(h.breakStart)} – {formatTime(h.breakEnd)}
                            </span>
                          )}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
                {holidays.length > 0 && (
                  <div className="mt-5 border-t border-line pt-5 text-sm">
                    <p className="font-semibold">Upcoming closures</p>
                    <ul className="mt-2 space-y-1 text-muted">
                      {holidays.slice(0, 3).map((h) => (
                        <li key={h.date}>
                          {formatDate(h.date)}
                          {h.reason && ` · ${h.reason}`}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-center rounded-[2rem] border border-accent/25 bg-soft p-6 sm:p-8">
                <CalendarCheck className="size-7 text-accent" />
                <h2 className="mt-4 font-display text-2xl">Ready to book?</h2>
                <p className="mt-2 text-sm leading-6 text-ink/70">Pick a service and a free time online.</p>
                <Button to="/book-appointment" className="mt-5 self-start">
                  Book appointment
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {site.address && (
        <section className="pb-16 sm:pb-24">
          <Container>
            <div className="grid overflow-hidden rounded-[2rem] border border-line bg-card lg:grid-cols-[1fr_2fr]">
              <div className="flex flex-col justify-center p-6 sm:p-10">
                <Eyebrow>Find us</Eyebrow>
                <h2 className="mt-4 font-display text-3xl">{site.name}</h2>
                <p className="mt-3 leading-7 text-muted">{site.address}</p>
                {site.mapNote && <p className="mt-2 text-sm leading-6 text-ink/80">{site.mapNote}</p>}
                <Button href={site.mapsHref} target="_blank" rel="noreferrer" className="mt-6 self-start">
                  <Navigation className="size-4" /> Get directions
                </Button>
                {site.social.length > 0 && (
                  <div className="mt-8 border-t border-line pt-6">
                    <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">Follow us</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {site.social.map((item) => (
                        <a
                          key={item.label}
                          href={item.href}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-sm transition hover:border-accent hover:text-accent"
                        >
                          {item.label} <ArrowUpRight className="size-3.5" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <iframe
                title={`Map showing ${site.address}`}
                src={site.mapEmbed}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-80 w-full border-0 bg-tint [filter:invert(0.92)_hue-rotate(180deg)_saturate(0.6)] lg:h-full lg:min-h-[420px]"
              />
            </div>
          </Container>
        </section>
      )}

      {copy.contactFaq.length > 0 && (
        <section className="border-t border-line bg-tint py-16 sm:py-24">
          <Container className="grid gap-8 lg:grid-cols-[0.8fr_1.4fr] lg:gap-16">
            <SectionHeading eyebrow="FAQ" title={copy.faqTitle} text={copy.faqText} />
            <Faq items={copy.contactFaq} />
          </Container>
        </section>
      )}
    </>
  );
};

export default Contact;
