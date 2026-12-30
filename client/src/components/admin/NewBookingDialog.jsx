import { useState } from "react";
import toast from "react-hot-toast";
import Button from "../Button.jsx";
import SlotPicker from "./SlotPicker.jsx";
import { MultiSelect } from "./ResourceForm.jsx";
import { Dialog, DialogActions, Loadable, SelectField, TextArea, TextField } from "./ui.jsx";
import { bookingsApi, offersApi, servicesApi, staffApi } from "../../api/admin.api.js";
import useFetch from "../../hooks/useFetch.js";
import { useAudience } from "../../context/AudienceContext.js";
import { filterByAudience } from "../../data/audience.js";
import useSlots from "../../hooks/useSlots.js";
import { getErrorMessage, getFieldErrors } from "../../utils/errors.js";
import { formatDuration, formatPrice, previewOffer } from "../../utils/format.js";

const load = async () => {
  const [services, staff, offers] = await Promise.all([servicesApi.list(), staffApi.list(), offersApi.list()]);
  return {
    services: services.items.filter((s) => s.isActive),
    staff: staff.items.filter((s) => s.isActive && s.isBookable),
    offers: offers.items.filter((o) => o.isActive),
  };
};

const Form = ({ services, staff, offers, today, preset, onClose, onSaved }) => {
  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    serviceIds: [],
    staffId: preset.staffId || "",
    offerId: "",
    date: preset.date && preset.date >= today ? preset.date : today,
    time: "",
    adminNotes: "",
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const bind = (name) => ({ value: form[name], error: errors[name], onChange: (e) => set({ [name]: e.target.value }) });

  const selected = services.filter((s) => form.serviceIds.includes(s.id));
  const experts = staff.filter((s) => form.serviceIds.every((id) => s.services.includes(id)));
  const staffId = experts.some((s) => s.id === form.staffId) ? form.staffId : "";
  const ids = form.serviceIds.join(",");
  const availability = useSlots(ids && form.date ? `${ids}|${staffId}|${form.date}` : "", () =>
    bookingsApi.availability({ serviceIds: ids, staffId, date: form.date })
  );
  const time = availability.slots.includes(form.time) ? form.time : "";

  const subtotal = selected.reduce((sum, s) => sum + s.price, 0);
  const duration = selected.reduce((sum, s) => sum + s.duration, 0);
  const offer = offers.find((o) => o.id === form.offerId);
  const { discount, error: offerError } = form.date ? previewOffer(offer, selected, form.date) : { discount: 0, error: "" };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const res = await bookingsApi.create({ ...form, staffId, time });
      toast.success(res.message);
      onSaved();
      onClose();
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
      availability.refresh();
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField label="Customer name" {...bind("customerName")} />
        <TextField label="Phone" type="tel" {...bind("customerPhone")} />
        <TextField label="Email (optional)" type="email" {...bind("customerEmail")} />
      </div>
      <MultiSelect
        label="Services"
        hint="Up to 5 services"
        options={services.map((s) => [s.id, `${s.name} · ${formatPrice(s.price)}`])}
        value={form.serviceIds}
        onChange={(serviceIds) => (serviceIds.length > 5 ? toast.error("Choose up to 5 services") : set({ serviceIds }))}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <SelectField label="Staff" value={staffId} onChange={(e) => set({ staffId: e.target.value })} options={[["", "Any available"], ...experts.map((s) => [s.id, s.name])]} />
        <TextField label="Date" type="date" min={today} {...bind("date")} />
        <SelectField label="Offer" {...bind("offerId")} error={selected.length ? offerError : ""} options={[["", "No offer"], ...offers.map((o) => [o.id, o.title])]} />
      </div>
      <SlotPicker availability={availability} value={time} onChange={(t) => set({ time: t })} />
      <TextArea label="Internal notes (optional)" rows={2} {...bind("adminNotes")} />
      <div className="flex justify-between rounded-md bg-stone-50 px-4 py-3 text-sm">
        <span className="text-stone-600">{duration ? formatDuration(duration) : "No services chosen"}</span>
        <span className="font-semibold">{formatPrice(subtotal - discount)}</span>
      </div>
      <DialogActions>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={busy} disabled={!time || Boolean(offerError)}>
          Create booking
        </Button>
      </DialogActions>
    </form>
  );
};

const NewBookingDialog = ({ preset = {}, ...props }) => {
  const state = useFetch(load);
  const { audience } = useAudience();
  const served = (data) => Object.fromEntries(Object.entries(data).map(([key, list]) => [key, filterByAudience(list, audience)]));
  return (
    <Dialog title="New booking" onClose={props.onClose} width="max-w-3xl">
      <Loadable state={state}>{(data) => <Form {...served(data)} {...props} preset={preset} />}</Loadable>
    </Dialog>
  );
};

export default NewBookingDialog;
