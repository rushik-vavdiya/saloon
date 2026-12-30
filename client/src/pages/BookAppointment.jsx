import { useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { CalendarCheck, Check, Users } from "lucide-react";
import { getBanner, filterByAudience, getAudienceImage } from "../data/audience.js";
import { useAudience } from "../context/AudienceContext.js";
import { useCatalog } from "../context/CatalogContext.js";
import { useAuth } from "../context/AuthContext.js";
import useAuthModal from "../hooks/useAuthModal.js";
import useSlots from "../hooks/useSlots.js";
import { createBooking, getAvailability } from "../api/salon.api.js";
import { getErrorCode, getErrorMessage, getFieldErrors } from "../utils/errors.js";
import { formatDate, formatDuration, formatPrice, formatTime, initials, previewOffer, serviceNames } from "../utils/format.js";
import Button from "../components/common/Button.jsx";
import Container from "../components/common/Container.jsx";
import PageHero from "../components/common/PageHero.jsx";
import DateTimePicker, { firstOpenDate } from "../components/booking/DateTimePicker.jsx";
import { Field, inputClass } from "../components/booking/Field.jsx";

const MAX_SERVICES = 5;

const Step = ({ number, title, hint, children }) => (
  <section className="min-w-0 rounded-3xl border border-line bg-card p-5 sm:p-7">
    <div className="mb-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <span className="font-display text-xl text-accent">{number}</span>
      <h2 className="font-display text-2xl font-semibold">{title}</h2>
      {hint && <p className="text-sm text-muted">{hint}</p>}
    </div>
    {children}
  </section>
);

const choice = (active) =>
  `rounded-2xl border text-left transition ${active ? "border-accent bg-soft" : "border-line bg-page hover:border-accent/60"}`;

const BookAppointment = () => {
  const { audience, copy } = useAudience();
  const { settings, site, services, staff, offers } = useCatalog();
  const { user } = useAuth();
  const { openAuth } = useAuthModal();
  const location = useLocation();
  const [params] = useSearchParams();

  const visibleServices = filterByAudience(services, audience);
  const visibleOffers = filterByAudience(offers, audience);
  const bookable = filterByAudience(staff, audience).filter((s) => s.isBookable);

  const [initial] = useState(() => {
    const offer = visibleOffers.find((o) => o.id === params.get("offer"));
    const person = bookable.find((s) => s.id === params.get("staff"));
    const preset =
      visibleServices.find((s) => s.slug === params.get("service")) ||
      (offer && visibleServices.find((s) => offer.services.includes(s.id))) ||
      (person && visibleServices.find((s) => person.services.includes(s.id)));
    return {
      offerId: offer?.id || "",
      staffId: person?.id || "",
      serviceIds: preset ? [preset.id] : [],
      date: firstOpenDate(settings, offer?.validDays),
    };
  });

  const [serviceIds, setServiceIds] = useState(initial.serviceIds);
  const [staffId, setStaffId] = useState(initial.staffId);
  const [offerId, setOfferId] = useState(initial.offerId);
  const [date, setDate] = useState(initial.date);
  const [time, setTime] = useState("");
  const [category, setCategory] = useState("All");
  const [details, setDetails] = useState({ customerName: null, customerPhone: null, notes: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [booked, setBooked] = useState(null);

  const menu = visibleServices;
  const categories = ["All", ...new Set(menu.map((s) => s.category))];
  const selected = serviceIds.map((id) => services.find((s) => s.id === id)).filter(Boolean);
  const experts = bookable.filter((s) => serviceIds.every((id) => s.services.includes(id)));
  const expert = experts.find((s) => s.id === staffId);
  const expertId = expert?.id || "";

  const availability = useSlots(serviceIds.length ? `${serviceIds.join(",")}|${expertId}|${date}` : "", () =>
    getAvailability({ serviceIds: serviceIds.join(","), staffId: expertId, date })
  );
  const chosenTime = availability.slots.includes(time) ? time : "";

  const offer = offers.find((o) => o.id === offerId);
  const { discount, error: offerError } = previewOffer(offer, selected, date);
  const subtotal = selected.reduce((sum, s) => sum + s.price, 0);
  const duration = selected.reduce((sum, s) => sum + s.duration, 0);

  const customerName = details.customerName ?? user?.name ?? "";
  const customerPhone = details.customerPhone ?? user?.phone ?? "";

  const toggleService = (id) => {
    setError("");
    setServiceIds((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : ids.length < MAX_SERVICES ? [...ids, id] : ids));
  };

  const chooseOffer = (id) => {
    setOfferId(id);
    setError("");
    const next = offers.find((o) => o.id === id);
    if (next?.services.length && !serviceIds.some((s) => next.services.includes(s))) {
      const match = menu.find((s) => next.services.includes(s.id));
      if (match) setServiceIds([match.id]);
    }
  };

  const change = (e) => {
    setDetails({ ...details, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const submit = async () => {
    if (!user) {
      openAuth("login", { from: location.pathname + location.search });
      return;
    }
    setSaving(true);
    setError("");
    setErrors({});
    try {
      const { item } = await createBooking({
        serviceIds,
        staffId: expertId,
        offerId,
        date,
        time: chosenTime,
        customerName,
        customerPhone,
        notes: details.notes,
      });
      setBooked(item);
      window.scrollTo(0, 0);
    } catch (err) {
      setErrors(getFieldErrors(err));
      setError(getErrorMessage(err));
      if (getErrorCode(err) === "SLOT_TAKEN") {
        setTime("");
        availability.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  if (booked) {
    return (
      <Container className="max-w-2xl py-20 text-center">
        <CalendarCheck className="mx-auto size-12 text-accent" />
        <h1 className="mt-6 font-display text-4xl font-semibold sm:text-5xl">
          {booked.status === "confirmed" ? "Your appointment is confirmed" : "Appointment requested"}
        </h1>
        <p className="mt-4 text-muted">
          {booked.status === "confirmed"
            ? "We look forward to seeing you."
            : "We have reserved your time. The salon will confirm it shortly."}
        </p>
        <dl className="mt-10 divide-y divide-line rounded-2xl border border-line bg-card text-left text-sm">
          {[
            ["Booking code", booked.code],
            ["Services", serviceNames(booked)],
            ["Expert", booked.staffName],
            ["When", `${formatDate(booked.date)}, ${formatTime(booked.startTime)} – ${formatTime(booked.endTime)}`],
            ["Pay at the salon", formatPrice(booked.total)],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-6 px-5 py-4">
              <dt className="text-muted">{label}</dt>
              <dd className="text-right">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button to="/my-bookings">View my bookings</Button>
          <Button to="/" variant="secondary">
            Back home
          </Button>
        </div>
      </Container>
    );
  }

  const hero = (
    <PageHero
      eyebrow="Book appointment"
      title={copy.bookTitle}
      text={copy.bookText}
      image={getBanner(copy, "book")}
    />
  );

  if (!settings.booking.enabled || !menu.length) {
    return (
      <>
        {hero}
        <Container className="py-20 text-center">
          <h2 className="font-display text-3xl font-semibold">Online booking is unavailable right now</h2>
          <p className="mt-4 text-muted">Call us and we will find a time for you.</p>
          <Button href={site.phoneHref} className="mt-8">
            Call {site.phone}
          </Button>
        </Container>
      </>
    );
  }

  return (
    <>
      {hero}
      <section className="py-12 sm:py-16">
        <Container className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0 space-y-6">
            <Step number="01" title="Services" hint={`Choose up to ${MAX_SERVICES}`}>
              <div className="mb-5 flex flex-wrap gap-2">
                {categories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={`min-h-9 rounded-full px-4 text-sm font-medium ${category === c ? "bg-accent text-onaccent" : "border border-line text-muted hover:text-ink"}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <div className="grid max-h-[460px] gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
                {menu
                  .filter((s) => category === "All" || s.category === category)
                  .map((s) => {
                    const active = serviceIds.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        aria-pressed={active}
                        disabled={!active && serviceIds.length >= MAX_SERVICES}
                        onClick={() => toggleService(s.id)}
                        className={`flex items-center gap-3 p-2.5 disabled:opacity-40 ${choice(active)}`}
                      >
                        <img src={getAudienceImage(s, audience)} alt="" className="size-16 shrink-0 rounded-xl object-cover" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate">{s.name}</span>
                          <span className="mt-1 block text-sm text-muted">
                            {formatDuration(s.duration)} · <span className="text-accent">{formatPrice(s.price)}</span>
                          </span>
                        </span>
                        <span className={`grid size-5 shrink-0 place-items-center rounded-full border ${active ? "border-accent bg-accent text-onaccent" : "border-line"}`}>
                          {active && <Check className="size-3.5" />}
                        </span>
                      </button>
                    );
                  })}
              </div>
            </Step>

            <Step number="02" title="Expert">
              {!serviceIds.length ? (
                <p className="text-sm text-muted">Choose a service first.</p>
              ) : !experts.length ? (
                <p className="text-sm text-muted">
                  {serviceIds.length > 1
                    ? "No single expert does all of these services. Remove one and book it separately."
                    : "This service cannot be booked online yet. Please call us."}
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                  {[{ id: "", name: "Any expert", role: "First available" }, ...experts].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      aria-pressed={expertId === p.id}
                      onClick={() => setStaffId(p.id)}
                      className={`flex flex-col items-center gap-2 p-4 text-center ${choice(expertId === p.id)}`}
                    >
                      {p.image ? (
                        <img src={p.image} alt="" className="size-16 rounded-full object-cover object-top" />
                      ) : (
                        <span className="grid size-16 place-items-center rounded-full bg-soft text-accent">
                          {p.id ? initials(p.name) : <Users className="size-6" />}
                        </span>
                      )}
                      <span className="text-sm">{p.name}</span>
                      <span className="text-xs text-muted">{p.role}</span>
                    </button>
                  ))}
                </div>
              )}
            </Step>

            <Step number="03" title="Date and time">
              <DateTimePicker settings={settings} date={date} onDate={setDate} time={chosenTime} onTime={setTime} availability={availability} />
            </Step>

            <Step number="04" title="Your details">
              {user ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Full name" error={errors.customerName}>
                    <input name="customerName" value={customerName} onChange={change} className={inputClass} />
                  </Field>
                  <Field label="Phone" error={errors.customerPhone}>
                    <input name="customerPhone" type="tel" value={customerPhone} onChange={change} className={inputClass} />
                  </Field>
                  <Field label="Notes (optional)" error={errors.notes} className="sm:col-span-2">
                    <textarea name="notes" rows="3" maxLength={500} value={details.notes} onChange={change} className={inputClass} />
                  </Field>
                </div>
              ) : (
                <p className="text-sm text-muted">You will be asked to log in or create an account when you confirm. Your choices stay here.</p>
              )}
            </Step>
          </div>

          <aside className="rounded-3xl border border-line bg-card p-6 shadow-card lg:sticky lg:top-28">
            <p className="text-[11px] uppercase tracking-[0.18em] text-accent">Your appointment</p>
            {selected.length ? (
              <ul className="mt-4 space-y-2 text-sm">
                {selected.map((s) => (
                  <li key={s.id} className="flex justify-between gap-4">
                    <span>{s.name}</span>
                    <span>{formatPrice(s.price)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-muted">No services chosen yet.</p>
            )}

            <dl className="mt-5 space-y-2 border-t border-line pt-5 text-sm">
              {[
                ["Expert", expert?.name || "Any expert"],
                ["Date", formatDate(date)],
                ["Time", chosenTime ? formatTime(chosenTime) : "—"],
                ["Duration", duration ? formatDuration(duration) : "—"],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-muted">{label}</dt>
                  <dd className="text-right">{value}</dd>
                </div>
              ))}
            </dl>

            {visibleOffers.length > 0 && (
              <Field label="Offer" error={selected.length ? offerError : ""} className="mt-5">
                <select value={offerId} onChange={(e) => chooseOffer(e.target.value)} className={inputClass}>
                  <option value="">No offer</option>
                  {(offer && !visibleOffers.includes(offer) ? [offer, ...visibleOffers] : visibleOffers).map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.title}
                      {o.priceNote ? ` (${o.priceNote})` : ""}
                    </option>
                  ))}
                </select>
              </Field>
            )}
            {offer?.firstVisitOnly && !offerError && <p className="mt-1.5 text-xs text-muted">For first-time guests only.</p>}

            {discount > 0 && (
              <p className="mt-4 flex justify-between text-sm text-emerald-400">
                <span>Discount</span>
                <span>−{formatPrice(discount)}</span>
              </p>
            )}
            <div className="mt-5 flex items-baseline justify-between border-t border-line pt-5">
              <span className="text-sm text-muted">Pay at the salon</span>
              <span className="font-display text-3xl">{formatPrice(subtotal - discount)}</span>
            </div>

            {error && (
              <p role="alert" className="mt-4 text-sm text-red-400">
                {error}
              </p>
            )}
            <Button className="mt-5 w-full" disabled={!chosenTime || Boolean(offerError) || saving} onClick={submit}>
              {saving ? "Booking…" : !chosenTime ? "Choose a time" : user ? "Confirm booking" : "Log in to book"}
            </Button>
            <p className="mt-3 text-center text-xs text-muted">
              Free changes up to {settings.booking.cancelCutoffHours} hour(s) before your visit.
            </p>
          </aside>
        </Container>
      </section>
    </>
  );
};

export default BookAppointment;
