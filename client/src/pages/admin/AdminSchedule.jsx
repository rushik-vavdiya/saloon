import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { getSettings, saveSettings, staffApi } from "../../api/admin.api.js";
import Avatar from "../../components/Avatar.jsx";
import Button from "../../components/Button.jsx";
import WeekEditor from "../../components/admin/WeekEditor.jsx";
import { Empty, IconButton, Loadable, PageHeader, Panel, SelectField, Tabs, TextField, Toggle, attempt } from "../../components/admin/ui.jsx";
import { useCatalog } from "../../context/CatalogContext.js";
import useFetch from "../../hooks/useFetch.js";
import { formatDate } from "../../utils/format.js";

const useSaver = (onSaved) => {
  const { reload } = useCatalog();
  const [busy, setBusy] = useState(false);
  const save = async (request) => {
    setBusy(true);
    await attempt(request, async (res) => {
      reload();
      await onSaved(res);
    });
    setBusy(false);
  };
  return [busy, save];
};

const SaveBar = ({ busy, onClick, children = "Save changes" }) => (
  <div className="sticky bottom-0 z-10 -mx-1 mt-6 flex justify-end bg-stone-100/90 px-1 py-3 backdrop-blur">
    <Button loading={busy} onClick={onClick}>{children}</Button>
  </div>
);

const OffList = ({ items, label, onRemove, empty }) =>
  items.length ? (
    <ul className="mt-4 divide-y divide-stone-100 rounded-md border border-stone-200">
      {items.map((item, i) => (
        <li key={i} className="flex items-center justify-between gap-3 px-4 py-2 text-sm">
          <span>
            <span className="font-medium">{label(item)}</span>
            {item.reason && <span className="text-stone-500"> · {item.reason}</span>}
          </span>
          <IconButton label="Remove" icon={Trash2} danger onClick={() => onRemove(i)} />
        </li>
      ))}
    </ul>
  ) : (
    <p className="mt-4 text-sm text-stone-500">{empty}</p>
  );

export const SalonHours = ({ settings, onSaved }) => {
  const [hours, setHours] = useState(settings.hours);
  const [holidays, setHolidays] = useState(settings.holidays);
  const [draft, setDraft] = useState({ date: "", reason: "" });
  const [busy, save] = useSaver(onSaved);

  const add = () => {
    if (!draft.date) return toast.error("Choose a date");
    if (holidays.some((h) => h.date === draft.date)) return toast.error("That date is already a holiday");
    setHolidays([...holidays, draft].sort((a, b) => a.date.localeCompare(b.date)));
    setDraft({ date: "", reason: "" });
  };

  return (
    <>
      <div className="space-y-6">
        <Panel title="Weekly opening hours" flush>
          <WeekEditor value={hours} onChange={setHours} />
        </Panel>
        <Panel title="Holidays and closures">
          <div className="grid items-end gap-3 sm:grid-cols-[180px_1fr_auto]">
            <TextField label="Date" type="date" min={settings.today} value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
            <TextField label="Reason (optional)" placeholder="Diwali" value={draft.reason} onChange={(e) => setDraft({ ...draft, reason: e.target.value })} />
            <Button variant="secondary" onClick={add}><Plus className="size-4" /> Add holiday</Button>
          </div>
          <OffList items={holidays} label={(h) => formatDate(h.date)} onRemove={(i) => setHolidays(holidays.filter((_, n) => n !== i))} empty="No holidays added." />
        </Panel>
      </div>
      <SaveBar busy={busy} onClick={() => save(() => saveSettings({ hours, holidays }))} />
    </>
  );
};

const StaffEditor = ({ person, settings, onSaved }) => {
  const [schedule, setSchedule] = useState(person.schedule);
  const [leaves, setLeaves] = useState(person.leaves);
  const [draft, setDraft] = useState({ from: "", to: "", reason: "" });
  const [busy, save] = useSaver((res) => {
    if (res.conflicts) toast(`${res.conflicts} upcoming booking(s) fall outside this schedule. Please review them in Bookings.`, { duration: 7000 });
    return onSaved();
  });

  const add = () => {
    const to = draft.to || draft.from;
    if (!draft.from) return toast.error("Choose a start date");
    if (to < draft.from) return toast.error("Leave must end on or after its start date");
    setLeaves([...leaves, { ...draft, to }]);
    setDraft({ from: "", to: "", reason: "" });
  };

  return (
    <div className="min-w-0">
      <div className="space-y-6">
        <Panel
          title={`${person.name}'s week`}
          flush
          action={<Button size="sm" variant="secondary" onClick={() => setSchedule(settings.hours)}>Use salon hours</Button>}
        >
          <p className="border-b border-stone-100 bg-stone-50 px-5 py-2.5 text-xs text-stone-500">
            Bookings are only offered when both the salon is open and this person is working.
          </p>
          <WeekEditor value={schedule} onChange={setSchedule} openLabel="Working" />
        </Panel>
        <Panel title="Leave">
          <div className="grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-[160px_160px_1fr_auto]">
            <TextField label="From" type="date" value={draft.from} onChange={(e) => setDraft({ ...draft, from: e.target.value })} />
            <TextField label="To" type="date" min={draft.from} value={draft.to} onChange={(e) => setDraft({ ...draft, to: e.target.value })} />
            <TextField label="Reason (optional)" value={draft.reason} onChange={(e) => setDraft({ ...draft, reason: e.target.value })} />
            <Button variant="secondary" onClick={add}><Plus className="size-4" /> Add leave</Button>
          </div>
          <OffList
            items={leaves}
            label={(l) => (l.from === l.to ? formatDate(l.from) : `${formatDate(l.from)} – ${formatDate(l.to)}`)}
            onRemove={(i) => setLeaves(leaves.filter((_, n) => n !== i))}
            empty="No leave planned."
          />
        </Panel>
      </div>
      <SaveBar busy={busy} onClick={() => save(() => staffApi.saveSchedule(person.id, { schedule, leaves }))}>Save schedule</SaveBar>
    </div>
  );
};

const RULES = [
  ["bufferMinutes", "Gap after each booking (minutes)", "Time to clean up between guests"],
  ["minNoticeMinutes", "Minimum notice (minutes)", "How soon before a slot customers can book"],
  ["maxAdvanceDays", "Booking window (days)", "How far ahead customers can book"],
  ["cancelCutoffHours", "Change cutoff (hours)", "Customers cannot cancel or reschedule after this"],
  ["maxActivePerCustomer", "Upcoming bookings per customer", ""],
];

export const BookingRules = ({ settings, onSaved }) => {
  const [rules, setRules] = useState(settings.booking);
  const [busy, save] = useSaver(onSaved);
  const set = (patch) => setRules({ ...rules, ...patch });
  const submit = () => {
    const body = { ...rules };
    for (const key of ["slotInterval", ...RULES.map(([k]) => k)]) body[key] = body[key] === "" ? null : Number(body[key]);
    save(() => saveSettings({ booking: body }));
  };
  const intervals = [...new Set([10, 15, 20, 30, 45, 60, settings.booking.slotInterval])].sort((a, b) => a - b);

  return (
    <div className="max-w-3xl">
      <Panel title="Online booking rules">
        <div className="space-y-4 border-b border-stone-100 pb-5">
          <Toggle label="Accept online bookings" hint="Turn off to pause booking on the website" checked={rules.enabled} onChange={(enabled) => set({ enabled })} />
          <Toggle label="Confirm bookings automatically" hint="When off, new bookings wait for your approval" checked={rules.autoConfirm} onChange={(autoConfirm) => set({ autoConfirm })} />
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <SelectField label="Time between start times" value={rules.slotInterval} onChange={(e) => set({ slotInterval: e.target.value })} options={intervals.map((n) => [n, `${n} minutes`])} />
          {RULES.map(([key, label, hint]) => (
            <TextField key={key} label={label} hint={hint} type="number" min="0" value={rules[key]} onChange={(e) => set({ [key]: e.target.value })} />
          ))}
        </div>
      </Panel>
      <SaveBar busy={busy} onClick={submit} />
    </div>
  );
};

const AdminSchedule = () => {
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") || "hours";
  const state = useFetch(async () => {
    const [{ settings }, { items }] = await Promise.all([getSettings(), staffApi.list()]);
    return { settings, staff: items };
  });

  return (
    <>
      <PageHeader title="Schedule" description="Set opening hours, staff shifts, time off and booking rules." />
      <Tabs tabs={[["hours", "Salon hours"], ["staff", "Staff schedules"], ["rules", "Booking rules"]]} value={tab} onChange={(t) => setParams({ tab: t }, { replace: true })} />
      <Loadable state={state}>
        {({ settings, staff }) => {
          if (tab === "rules") return <BookingRules settings={settings} onSaved={state.reload} />;
          if (tab !== "staff") return <SalonHours settings={settings} onSaved={state.reload} />;
          const person = staff.find((s) => s.id === params.get("staff")) || staff[0];
          if (!person) return <Panel flush><Empty>Add staff first to set their schedules.</Empty></Panel>;
          return (
            <div className="grid items-start gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
              <Panel flush>
                <ul className="flex gap-1 overflow-x-auto p-2 lg:flex-col">
                  {staff.map((s) => (
                    <li key={s.id} className="shrink-0">
                      <button
                        type="button"
                        onClick={() => setParams({ tab: "staff", staff: s.id }, { replace: true })}
                        className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm ${s.id === person.id ? "bg-stone-900 text-white" : "hover:bg-stone-100"}`}
                      >
                        <Avatar user={s} src={s.image} size="sm" />
                        <span className="truncate">{s.name}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </Panel>
              <StaffEditor key={person.id} person={person} settings={settings} onSaved={state.reload} />
            </div>
          );
        }}
      </Loadable>
    </>
  );
};

export default AdminSchedule;
