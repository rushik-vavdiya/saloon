import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { bookingsApi } from "../../api/admin.api.js";
import Avatar from "../../components/Avatar.jsx";
import Button from "../../components/Button.jsx";
import BookingDialog from "../../components/admin/BookingDialog.jsx";
import NewBookingDialog from "../../components/admin/NewBookingDialog.jsx";
import { Empty, IconButton, Loadable, PageHeader, Panel, control } from "../../components/admin/ui.jsx";
import { useCatalog } from "../../context/CatalogContext.js";
import useFetch from "../../hooks/useFetch.js";
import { addDays, formatDate, formatTime, serviceNames } from "../../utils/format.js";

const PX = 1.4; // pixels per minute
const TONES = {
  pending: "border-amber-500 bg-amber-50 text-amber-950",
  confirmed: "border-sky-500 bg-sky-50 text-sky-950",
  completed: "border-emerald-500 bg-emerald-50 text-emerald-950",
  no_show: "border-red-400 bg-red-50 text-red-950",
};

const AdminCalendar = () => {
  const { settings } = useCatalog();
  const today = settings.today;
  const [date, setDate] = useState(today);
  const [open, setOpen] = useState(null);
  const [creating, setCreating] = useState(null);
  const state = useFetch(() => bookingsApi.day(date), [date]);

  return (
    <>
      <PageHeader title="Calendar" description={formatDate(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}>
        <div className="flex items-center rounded-md border border-stone-300 bg-white">
          <IconButton label="Previous day" icon={ChevronLeft} onClick={() => setDate(addDays(date, -1))} />
          <button type="button" className="px-2 text-sm font-medium" onClick={() => setDate(today)}>Today</button>
          <IconButton label="Next day" icon={ChevronRight} onClick={() => setDate(addDays(date, 1))} />
        </div>
        <div>
          <input type="date" aria-label="Calendar date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} className={`${control} h-10`} />
        </div>
        <Button onClick={() => setCreating({ date })}>
          <Plus className="size-4" /> New booking
        </Button>
      </PageHeader>

      <Loadable state={state}>
        {({ columns, holiday }) => {
          if (!columns.length) return <Panel flush><Empty>Add staff to see the calendar.</Empty></Panel>;
          const starts = columns.flatMap((c) => [...(c.window ? [c.window.start] : []), ...c.bookings.map((b) => b.startMin)]);
          const ends = columns.flatMap((c) => [...(c.window ? [c.window.end] : []), ...c.bookings.map((b) => b.endMin)]);
          if (!starts.length) {
            return <Panel flush><Empty>{holiday ? `The salon is closed: ${holiday}.` : "No one is working on this day."}</Empty></Panel>;
          }
          const from = Math.floor(Math.min(...starts) / 60) * 60;
          const to = Math.ceil(Math.max(...ends) / 60) * 60;
          const y = (m) => (m - from) * PX;
          const hours = Array.from({ length: (to - from) / 60 }, (_, i) => from + i * 60);

          return (
            <Panel flush>
              <div className="overflow-x-auto">
                <div style={{ minWidth: 72 + columns.length * 220 }}>
                  <div className="flex border-b border-stone-200">
                    <div className="w-[72px] shrink-0" />
                    {columns.map((c) => (
                      <div key={c.id} className="flex min-w-0 flex-1 items-center gap-2 border-l border-stone-100 p-3">
                        <Avatar user={c} src={c.image} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{c.name}</p>
                          <p className="truncate text-xs text-stone-500">
                            {c.window ? `${formatTime(c.window.start)} – ${formatTime(c.window.end)}` : c.onLeave ? "On leave" : "Off"}
                          </p>
                        </div>
                        {c.window && c.active && date >= today && (
                          <IconButton label={`New booking with ${c.name}`} icon={Plus} onClick={() => setCreating({ date, staffId: c.id })} />
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="flex" style={{ height: y(to) }}>
                    <div className="relative w-[72px] shrink-0">
                      {hours.map((h) => (
                        <span key={h} className="absolute right-2 pt-1 text-[11px] text-stone-500" style={{ top: y(h) }}>
                          {formatTime(h)}
                        </span>
                      ))}
                    </div>
                    {columns.map((c) => (
                      <div key={c.id} className="relative min-w-0 flex-1 border-l border-stone-100 bg-stone-100">
                        {c.window && (
                          <>
                            <div className="absolute inset-x-0 bg-white" style={{ top: y(c.window.start), height: (c.window.end - c.window.start) * PX }} />
                            {c.window.breaks.map(([bs, be], i) => (
                              <div key={i} className="absolute inset-x-0 overflow-hidden bg-stone-100 px-2 text-[11px] text-stone-500" style={{ top: y(bs), height: (be - bs) * PX }}>
                                Break
                              </div>
                            ))}
                          </>
                        )}
                        {hours.map((h) => (
                          <div key={h} className="absolute inset-x-0 border-t border-stone-200/70" style={{ top: y(h) }} />
                        ))}
                        {c.bookings.map((b) => (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => setOpen(b)}
                            className={`absolute inset-x-1 overflow-hidden rounded-md border-l-4 px-2 py-1 text-left text-xs shadow-sm transition hover:brightness-95 ${TONES[b.status]}`}
                            style={{ top: y(b.startMin), height: Math.max(24, b.duration * PX - 2) }}
                          >
                            <span className="block truncate font-semibold">{b.customerName}</span>
                            <span className="block truncate">{formatTime(b.startTime)} · {serviceNames(b)}</span>
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Panel>
          );
        }}
      </Loadable>

      {open && <BookingDialog booking={open} today={today} onClose={() => setOpen(null)} onSaved={state.reload} />}
      {creating && <NewBookingDialog today={today} preset={creating} onClose={() => setCreating(null)} onSaved={state.reload} />}
    </>
  );
};

export default AdminCalendar;
