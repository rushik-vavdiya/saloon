import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarCheck, Clock, IndianRupee, Plus, Users } from "lucide-react";
import { bookingsApi, getDashboard } from "../../api/admin.api.js";
import Button from "../../components/Button.jsx";
import BookingDialog from "../../components/admin/BookingDialog.jsx";
import NewBookingDialog from "../../components/admin/NewBookingDialog.jsx";
import { Empty, Loadable, PageHeader, Panel, StatusBadge, attempt } from "../../components/admin/ui.jsx";
import { useAuth } from "../../context/AuthContext.js";
import useFetch from "../../hooks/useFetch.js";
import { formatDate, formatPrice, formatTime, serviceNames } from "../../utils/format.js";

const Stat = ({ icon: Icon, label, value, note, to }) => (
  <Link to={to} className="rounded-xl border border-stone-200 bg-white p-5 transition hover:border-stone-400">
    <div className="flex items-center justify-between text-sm text-stone-500">
      {label}
      <span className="grid size-9 place-items-center rounded-lg bg-soft text-accent">
        <Icon className="size-4" />
      </span>
    </div>
    <p className="mt-2 text-3xl font-semibold tabular-nums">{value}</p>
    <p className="mt-1 text-xs text-stone-500">{note}</p>
  </Link>
);

const Ranking = ({ title, rows }) => {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <Panel title={title}>
      {!rows.length ? (
        <p className="py-6 text-center text-sm text-stone-500">No bookings yet.</p>
      ) : (
        <ul className="space-y-4">
          {rows.map((r) => (
            <li key={r.name} className="text-sm">
              <div className="flex justify-between gap-3">
                <span className="truncate">{r.name}</span>
                <span className="text-stone-500 tabular-nums">{r.count}</span>
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-stone-100">
                <div className="h-full rounded-full bg-accent" style={{ width: `${(r.count / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
};

const More = ({ to, children = "View all" }) => (
  <Link to={to} className="text-sm text-stone-500 hover:text-stone-900">{children}</Link>
);

const AdminDashboard = () => {
  const { user } = useAuth();
  const state = useFetch(getDashboard);
  const [open, setOpen] = useState(null);
  const [creating, setCreating] = useState(false);

  return (
    <>
      <PageHeader title={`Hello, ${user.name.split(" ")[0]}`} description="Here is what is happening at the salon today.">
        <Button onClick={() => setCreating(true)} disabled={!state.data}>
          <Plus className="size-4" /> New booking
        </Button>
      </PageHeader>
      <Loadable state={state}>
        {({ today, stats, schedule, recent, week, topServices, topStaff }) => {
          const max = Math.max(1, ...week.map((d) => d.bookings));
          const alerts = [
            stats.enquiries && [`${stats.enquiries} new enquir${stats.enquiries === 1 ? "y" : "ies"}`, "/admin/enquiries"],
            stats.reviews && [`${stats.reviews} review${stats.reviews === 1 ? "" : "s"} awaiting approval`, "/admin/reviews"],
          ].filter(Boolean);

          return (
            <div className="space-y-6">
              {alerts.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {alerts.map(([text, to]) => (
                    <Link key={to} to={to} className="rounded-full bg-amber-100 px-3 py-1.5 text-sm text-amber-900 hover:bg-amber-200">
                      {text} →
                    </Link>
                  ))}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Stat icon={CalendarCheck} label="Today's bookings" value={stats.todayCount} note={`${stats.upcoming} upcoming in total`} to="/admin/calendar" />
                <Stat icon={Clock} label="Awaiting confirmation" value={stats.pending} note="Pending requests" to="/admin/bookings?status=pending" />
                <Stat icon={IndianRupee} label="Revenue this month" value={formatPrice(stats.monthRevenue)} note={`${formatPrice(stats.todayRevenue)} today, from completed visits`} to="/admin/bookings?range=&status=completed" />
                <Stat icon={Users} label="Customers" value={stats.customers} note={`${stats.staff} staff · ${stats.services} services`} to="/admin/customers" />
              </div>

              <div className="grid gap-6 xl:grid-cols-5">
                <Panel title="Today's schedule" action={<More to="/admin/calendar">Open calendar</More>} flush className="xl:col-span-3">
                  {!schedule.length ? (
                    <Empty>No appointments today.</Empty>
                  ) : (
                    <ul className="divide-y divide-stone-100">
                      {schedule.map((b) => (
                        <li key={b.id} className="flex items-center gap-3 px-5 py-3 hover:bg-stone-50">
                          <button type="button" onClick={() => setOpen(b)} className="flex min-w-0 flex-1 items-center gap-4 text-left">
                            <span className="w-16 shrink-0 text-sm font-medium">{formatTime(b.startTime)}</span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium">{b.customerName}</span>
                              <span className="block truncate text-xs text-stone-500">{serviceNames(b)} · {b.staffName}</span>
                            </span>
                          </button>
                          {b.status === "pending" ? (
                            <Button size="sm" onClick={() => attempt(() => bookingsApi.update(b.id, { status: "confirmed" }), state.reload)}>Confirm</Button>
                          ) : (
                            <StatusBadge status={b.status} />
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </Panel>

                <Panel title="Bookings, last 7 days" className="xl:col-span-2">
                  <div className="flex h-52 items-end gap-3">
                    {week.map((d) => (
                      <div key={d.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5" title={`${d.bookings} bookings · ${formatPrice(d.revenue)}`}>
                        <span className="text-xs text-stone-600 tabular-nums">{d.bookings}</span>
                        <div className={`w-full max-w-10 rounded-t-md ${d.date === today ? "bg-orange-300" : "bg-accent"}`} style={{ height: `${Math.max(2, (d.bookings / max) * 75)}%` }} />
                        <span className="text-xs text-stone-500">{formatDate(d.date, { weekday: "short" })}</span>
                      </div>
                    ))}
                  </div>
                </Panel>
              </div>

              <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-4">
                <Panel title="Recent bookings" action={<More to="/admin/bookings?range=" />} flush className="lg:col-span-2">
                  {!recent.length ? (
                    <Empty>New bookings will show up here.</Empty>
                  ) : (
                    <ul className="divide-y divide-stone-100">
                      {recent.map((b) => (
                        <li key={b.id}>
                          <button type="button" onClick={() => setOpen(b)} className="flex w-full items-center gap-3 px-5 py-3 text-left hover:bg-stone-50">
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium">{b.customerName}</span>
                              <span className="block truncate text-xs text-stone-500">
                                {formatDate(b.date, { day: "numeric", month: "short" })}, {formatTime(b.startTime)} · {serviceNames(b)}
                              </span>
                            </span>
                            <span className="hidden text-sm sm:block">{formatPrice(b.total)}</span>
                            <StatusBadge status={b.status} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </Panel>
                <Ranking title="Top services" rows={topServices} />
                <Ranking title="Busiest staff" rows={topStaff} />
              </div>

              {open && <BookingDialog booking={open} today={today} onClose={() => setOpen(null)} onSaved={state.reload} />}
              {creating && <NewBookingDialog today={today} onClose={() => setCreating(false)} onSaved={state.reload} />}
            </div>
          );
        }}
      </Loadable>
    </>
  );
};

export default AdminDashboard;
