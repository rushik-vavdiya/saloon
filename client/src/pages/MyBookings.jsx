import { useState } from "react";
import { Star } from "lucide-react";
import toast from "react-hot-toast";
import { cancelBooking, getMyBookings, getRescheduleSlots, rescheduleBooking, reviewBooking } from "../api/salon.api.js";
import { useCatalog } from "../context/CatalogContext.js";
import useFetch from "../hooks/useFetch.js";
import useSlots from "../hooks/useSlots.js";
import { getErrorMessage } from "../utils/errors.js";
import { STATUS_LABELS, formatDate, formatPrice, formatTime, serviceNames } from "../utils/format.js";
import Button from "../components/common/Button.jsx";
import Container from "../components/common/Container.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import Spinner from "../components/Spinner.jsx";
import DateTimePicker, { firstOpenDate } from "../components/booking/DateTimePicker.jsx";
import { Field, inputClass } from "../components/booking/Field.jsx";

const TONES = {
  pending: "border-amber-400/30 bg-amber-400/10 text-amber-300",
  confirmed: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  completed: "border-accent/20 bg-soft text-accent",
  cancelled: "border-line text-muted",
  no_show: "border-red-400/30 bg-red-400/10 text-red-300",
};

const useAction = (onDone) => {
  const [busy, setBusy] = useState(false);
  const run = async (request, onError) => {
    setBusy(true);
    try {
      const res = await request();
      toast.success(res.message);
      onDone();
    } catch (err) {
      toast.error(getErrorMessage(err));
      onError?.();
    } finally {
      setBusy(false);
    }
  };
  return [busy, run];
};

const CancelPanel = ({ booking, onDone, onClose }) => {
  const [reason, setReason] = useState("");
  const [busy, run] = useAction(onDone);
  return (
    <div className="space-y-4">
      <Field label="Reason for cancelling (optional)">
        <input value={reason} maxLength={200} onChange={(e) => setReason(e.target.value)} className={inputClass} />
      </Field>
      <div className="flex flex-wrap gap-3">
        <Button disabled={busy} onClick={() => run(() => cancelBooking(booking.id, reason))}>
          Yes, cancel booking
        </Button>
        <Button variant="secondary" onClick={onClose}>
          Keep it
        </Button>
      </div>
    </div>
  );
};

const ReschedulePanel = ({ booking, onDone, onClose }) => {
  const { settings, staff } = useCatalog();
  const experts = staff.filter((s) => s.isBookable && booking.items.every((i) => s.services.includes(i.service)));
  const [staffId, setStaffId] = useState(experts.some((s) => s.id === booking.staff) ? booking.staff : "");
  const [date, setDate] = useState(booking.date <= settings.lastBookableDate ? booking.date : firstOpenDate(settings));
  const [time, setTime] = useState("");
  const availability = useSlots(`${staffId}|${date}`, () => getRescheduleSlots(booking.id, { staffId, date }));
  const chosen = availability.slots.includes(time) ? time : "";
  const [busy, run] = useAction(onDone);

  return (
    <div className="space-y-5">
      <Field label="Expert" className="max-w-xs">
        <select value={staffId} onChange={(e) => setStaffId(e.target.value)} className={inputClass}>
          <option value="">Any expert</option>
          {experts.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </Field>
      <DateTimePicker settings={settings} date={date} onDate={setDate} time={chosen} onTime={setTime} availability={availability} />
      <div className="flex flex-wrap gap-3">
        <Button
          disabled={!chosen || busy}
          onClick={() => run(() => rescheduleBooking(booking.id, { date, time: chosen, staffId }), availability.refresh)}
        >
          Save new time
        </Button>
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      </div>
    </div>
  );
};

const ReviewPanel = ({ booking, onDone, onClose }) => {
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState("");
  const [busy, run] = useAction(onDone);
  return (
    <div className="space-y-4">
      <div className="flex gap-1" role="group" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setRating(n)} className="p-1 text-accent">
            <Star className={`size-6 ${n <= rating ? "fill-accent" : "text-line"}`} />
          </button>
        ))}
      </div>
      <Field label="How was your visit?">
        <textarea rows="3" maxLength={500} value={review} onChange={(e) => setReview(e.target.value)} className={inputClass} />
      </Field>
      <div className="flex flex-wrap gap-3">
        <Button disabled={!review.trim() || busy} onClick={() => run(() => reviewBooking(booking.id, { rating, review }))}>
          Submit review
        </Button>
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      </div>
    </div>
  );
};

const PANELS = { cancel: CancelPanel, reschedule: ReschedulePanel, review: ReviewPanel };

const BookingCard = ({ booking, onChange }) => {
  const { services, site } = useCatalog();
  const [panel, setPanel] = useState("");
  const Panel = PANELS[panel];
  const active = ["pending", "confirmed"].includes(booking.status);
  const again = services.find((s) => s.id === booking.items[0]?.service);

  return (
    <article className="rounded-3xl border border-line bg-card p-5 sm:p-6">
      <div className="flex flex-col gap-5 md:flex-row md:items-center">
        <div className="flex w-20 shrink-0 flex-col items-center rounded-2xl bg-soft py-3">
          <span className="text-xs uppercase text-accent">{formatDate(booking.date, { month: "short" })}</span>
          <span className="font-display text-3xl">{formatDate(booking.date, { day: "numeric" })}</span>
          <span className="text-xs text-muted">{formatDate(booking.date, { weekday: "short" })}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-display text-2xl font-semibold">{serviceNames(booking)}</h2>
            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONES[booking.status]}`}>{STATUS_LABELS[booking.status]}</span>
          </div>
          <p className="mt-2 text-sm text-muted">
            {formatTime(booking.startTime)} – {formatTime(booking.endTime)} with {booking.staffName}
          </p>
          <p className="mt-1 text-sm text-muted">
            {booking.code} · {formatPrice(booking.total)}
            {booking.isPaid ? " · Paid" : ""}
            {booking.offerTitle ? ` · ${booking.offerTitle}` : ""}
          </p>
          {booking.cancelReason && <p className="mt-1 text-sm text-muted">Reason: {booking.cancelReason}</p>}
          {active && !booking.canChange && (
            <p className="mt-1 text-sm text-muted">
              To change this booking, call <a href={site.phoneHref} className="text-accent">{site.phone}</a>.
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {booking.canChange && (
            <>
              <Button variant="secondary" onClick={() => setPanel(panel === "reschedule" ? "" : "reschedule")}>
                Reschedule
              </Button>
              <Button variant="secondary" onClick={() => setPanel(panel === "cancel" ? "" : "cancel")}>
                Cancel
              </Button>
            </>
          )}
          {booking.status === "completed" && !booking.reviewed && (
            <Button onClick={() => setPanel(panel === "review" ? "" : "review")}>Leave a review</Button>
          )}
          {!active && again && (
            <Button variant="secondary" to={`/book-appointment?service=${again.slug}`}>
              Book again
            </Button>
          )}
        </div>
      </div>
      {Panel && (
        <div className="mt-6 border-t border-line pt-6">
          <Panel
            booking={booking}
            onClose={() => setPanel("")}
            onDone={() => {
              setPanel("");
              onChange();
            }}
          />
        </div>
      )}
    </article>
  );
};

const MyBookings = () => {
  const { settings } = useCatalog();
  const { data, error, reload } = useFetch(getMyBookings);
  const [tab, setTab] = useState("upcoming");

  const isUpcoming = (b) => ["pending", "confirmed"].includes(b.status) && b.date >= settings.today;
  const all = data?.items || [];
  const upcoming = all.filter(isUpcoming).reverse();
  const past = all.filter((b) => !isUpcoming(b));
  const items = tab === "upcoming" ? upcoming : past;

  return (
    <Container className="max-w-5xl py-14 sm:py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">My bookings</h1>
        <Button to="/book-appointment">New booking</Button>
      </div>
      <div className="mt-8 flex gap-2">
        {[
          ["upcoming", `Upcoming (${upcoming.length})`],
          ["past", `History (${past.length})`],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`min-h-10 rounded-full px-5 text-sm font-medium ${tab === id ? "bg-accent text-onaccent" : "border border-line bg-card text-muted hover:text-ink"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-8 space-y-4">
        {error ? (
          <EmptyState>{error}</EmptyState>
        ) : !data ? (
          <div className="flex justify-center py-12 text-accent">
            <Spinner />
          </div>
        ) : items.length ? (
          items.map((b) => <BookingCard key={b.id} booking={b} onChange={reload} />)
        ) : (
          <EmptyState>{tab === "upcoming" ? "You have no upcoming appointments." : "Your past appointments will appear here."}</EmptyState>
        )}
      </div>
    </Container>
  );
};

export default MyBookings;
