import { useState } from "react";
import Button from "../Button.jsx";
import SlotPicker from "./SlotPicker.jsx";
import { Dialog, DialogActions, SelectField, StatusBadge, TextArea, TextField, Toggle, attempt } from "./ui.jsx";
import { bookingsApi, staffApi } from "../../api/admin.api.js";
import useFetch from "../../hooks/useFetch.js";
import useSlots from "../../hooks/useSlots.js";
import { formatDate, formatDuration, formatPrice, formatTime, currencySymbol } from "../../utils/format.js";

const PAYMENTS = [["cash", "Cash"], ["upi", "UPI"], ["card", "Card"]];

const Reschedule = ({ booking, today, onBack, onSaved }) => {
  const staff = useFetch(staffApi.list);
  const experts = (staff.data?.items || []).filter(
    (s) => s.isActive && s.isBookable && booking.items.every((i) => s.services.includes(i.service))
  );
  const [staffId, setStaffId] = useState(booking.staff);
  const [date, setDate] = useState(booking.date < today ? today : booking.date);
  const [time, setTime] = useState("");
  const [busy, setBusy] = useState(false);
  const chosenStaff = staff.data && !experts.some((s) => s.id === staffId) ? "" : staffId;
  const availability = useSlots(date ? `${chosenStaff}|${date}` : "", () =>
    bookingsApi.availability({ bookingId: booking.id, staffId: chosenStaff, date })
  );
  const chosen = availability.slots.includes(time) ? time : "";

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Staff" value={chosenStaff} onChange={(e) => setStaffId(e.target.value)} options={[["", "Any available"], ...experts.map((s) => [s.id, s.name])]} />
        <TextField label="Date" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <SlotPicker availability={availability} value={chosen} onChange={setTime} />
      <DialogActions>
        <Button variant="secondary" onClick={onBack}>
          Back
        </Button>
        <Button
          disabled={!chosen}
          loading={busy}
          onClick={async () => {
            setBusy(true);
            const ok = await attempt(() => bookingsApi.reschedule(booking.id, { date, time: chosen, staffId: chosenStaff }), onSaved);
            if (!ok) {
              availability.refresh();
              setBusy(false);
            }
          }}
        >
          Save new time
        </Button>
      </DialogActions>
    </div>
  );
};

const BookingDialog = ({ booking, today, onClose, onSaved }) => {
  const [mode, setMode] = useState("view");
  const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState("");
  const [form, setForm] = useState({
    total: String(booking.total),
    isPaid: booking.isPaid,
    paymentMethod: booking.paymentMethod || "cash",
    adminNotes: booking.adminNotes,
  });
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const active = ["pending", "confirmed"].includes(booking.status);
  const started = booking.date <= today;

  const done = () => {
    onSaved();
    onClose();
  };
  const run = async (request) => {
    setBusy(true);
    if (!(await attempt(request, done))) setBusy(false);
  };
  const edits = () => ({
    total: form.total === "" ? null : Number(form.total),
    isPaid: form.isPaid,
    paymentMethod: form.isPaid ? form.paymentMethod : "",
    adminNotes: form.adminNotes,
  });
  const update = (body) => run(() => bookingsApi.update(booking.id, body));

  return (
    <Dialog title={mode === "move" ? "Reschedule booking" : `Booking ${booking.code}`} onClose={onClose}>
      {mode === "move" ? (
        <Reschedule booking={booking} today={today} onBack={() => setMode("view")} onSaved={done} />
      ) : mode === "cancel" ? (
        <>
          <TextField label="Reason for cancelling (optional)" hint="The customer can see this." maxLength={200} value={reason} onChange={(e) => setReason(e.target.value)} />
          <DialogActions>
            <Button variant="secondary" onClick={() => setMode("view")}>
              Back
            </Button>
            <Button variant="danger" loading={busy} onClick={() => update({ status: "cancelled", cancelReason: reason })}>
              Cancel booking
            </Button>
          </DialogActions>
        </>
      ) : mode === "delete" ? (
        <>
          <p className="text-sm text-stone-600">This booking will be removed permanently, including from your revenue totals.</p>
          <DialogActions>
            <Button variant="secondary" onClick={() => setMode("view")}>
              Back
            </Button>
            <Button variant="danger" loading={busy} onClick={() => run(() => bookingsApi.remove(booking.id))}>
              Delete booking
            </Button>
          </DialogActions>
        </>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-medium">{booking.customerName}</p>
              <p className="text-sm text-stone-500">
                <a href={`tel:${booking.customerPhone}`} className="hover:underline">{booking.customerPhone}</a>
                {booking.customerEmail && ` · ${booking.customerEmail}`}
              </p>
            </div>
            <StatusBadge status={booking.status} />
          </div>

          <dl className="grid grid-cols-2 gap-4 rounded-lg bg-stone-50 p-4 text-sm">
            {[
              ["Date", formatDate(booking.date)],
              ["Time", `${formatTime(booking.startTime)} – ${formatTime(booking.endTime)}`],
              ["Staff", booking.staffName],
              ["Booked", booking.source === "admin" ? "By salon" : "Online"],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-stone-500">{k}</dt>
                <dd className="mt-0.5">{v}</dd>
              </div>
            ))}
          </dl>

          <ul className="space-y-1.5 text-sm">
            {booking.items.map((i) => (
              <li key={i.service} className="flex justify-between gap-4">
                <span>
                  {i.name} <span className="text-stone-500">· {formatDuration(i.duration)}</span>
                </span>
                <span>{formatPrice(i.price)}</span>
              </li>
            ))}
            {booking.offerTitle && (
              <li className="flex justify-between gap-4 text-emerald-700">
                <span>{booking.offerTitle}</span>
                <span>−{formatPrice(booking.discount)}</span>
              </li>
            )}
          </ul>

          {booking.notes && (
            <p className="text-sm text-stone-600">
              <span className="font-medium text-stone-900">Customer note:</span> {booking.notes}
            </p>
          )}
          {booking.status === "cancelled" && (
            <p className="text-sm text-stone-600">
              Cancelled by {booking.cancelledBy === "admin" ? "the salon" : "the customer"}
              {booking.cancelReason && `: ${booking.cancelReason}`}
            </p>
          )}

          {active && (
            <div className="flex flex-wrap gap-2">
              {booking.status === "pending" && (
                <Button size="sm" disabled={busy} onClick={() => update({ status: "confirmed" })}>
                  Confirm
                </Button>
              )}
              {started && (
                <>
                  <Button size="sm" variant={booking.status === "pending" ? "secondary" : "primary"} disabled={busy} onClick={() => update({ ...edits(), status: "completed" })}>
                    Mark completed
                  </Button>
                  <Button size="sm" variant="secondary" disabled={busy} onClick={() => update({ status: "no_show" })}>
                    No-show
                  </Button>
                </>
              )}
              <Button size="sm" variant="secondary" onClick={() => setMode("move")}>
                Reschedule
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setMode("cancel")}>
                <span className="text-red-700">Cancel booking</span>
              </Button>
            </div>
          )}

          <div className="grid gap-4 border-t border-stone-100 pt-5 sm:grid-cols-2">
            <TextField label={`Final amount (${currencySymbol()})`} type="number" min="0" value={form.total} onChange={(e) => set({ total: e.target.value })} />
            {form.isPaid ? (
              <SelectField label="Payment method" options={PAYMENTS} value={form.paymentMethod} onChange={(e) => set({ paymentMethod: e.target.value })} />
            ) : (
              <div className="hidden sm:block" />
            )}
            <div className="sm:col-span-2">
              <Toggle label="Payment received" checked={form.isPaid} onChange={(isPaid) => set({ isPaid })} />
            </div>
            <TextArea className="sm:col-span-2" label="Internal notes" rows={2} maxLength={500} value={form.adminNotes} onChange={(e) => set({ adminNotes: e.target.value })} />
          </div>

          <DialogActions>
            {!active && (
              <Button variant="ghost" className="mr-auto" onClick={() => setMode("delete")}>
                <span className="text-red-700">Delete</span>
              </Button>
            )}
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
            <Button loading={busy} onClick={() => update(edits())}>
              Save changes
            </Button>
          </DialogActions>
        </div>
      )}
    </Dialog>
  );
};

export default BookingDialog;
