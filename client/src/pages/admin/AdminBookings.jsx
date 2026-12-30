import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";
import { bookingsApi, staffApi } from "../../api/admin.api.js";
import Button from "../../components/Button.jsx";
import BookingDialog from "../../components/admin/BookingDialog.jsx";
import NewBookingDialog from "../../components/admin/NewBookingDialog.jsx";
import { Badge, Empty, FilterSelect, Loadable, PageHeader, Pagination, Panel, SearchInput, StatusBadge, Tabs, attempt, control, useDebounced } from "../../components/admin/ui.jsx";
import { useCatalog } from "../../context/CatalogContext.js";
import useFetch from "../../hooks/useFetch.js";
import { STATUS_LABELS, formatDate, formatPrice, formatTime, serviceNames } from "../../utils/format.js";

const RANGES = [["upcoming", "Upcoming"], ["today", "Today"], ["past", "Past"], ["", "All"]];

const AdminBookings = () => {
  const [params, setParams] = useSearchParams();
  const { settings } = useCatalog();
  const today = settings.today;
  const customerId = params.get("customer") || "";
  const [range, setRange] = useState(params.get("range") ?? (customerId ? "" : "upcoming"));
  const [status, setStatus] = useState(params.get("status") || "");
  const [staffId, setStaffId] = useState("");
  const [date, setDate] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(null);
  const [creating, setCreating] = useState(false);
  const term = useDebounced(search);

  useEffect(() => setPage(1), [term]);

  const staff = useFetch(staffApi.list);
  const query = { range, status, staffId, date, search: term, customerId, page };
  const state = useFetch(() => bookingsApi.list(query), [range, status, staffId, date, term, customerId, page]);
  const filter = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  return (
    <>
      <PageHeader title="Bookings" description="Confirm, reschedule and complete appointments.">
        <Button onClick={() => setCreating(true)}>
          <Plus className="size-4" /> New booking
        </Button>
      </PageHeader>

      {customerId && (
        <div className="mb-4 flex items-center justify-between rounded-lg bg-white px-4 py-3 text-sm ring-1 ring-stone-200">
          Showing bookings for {params.get("name") || "one customer"}
          <Button size="sm" variant="secondary" onClick={() => setParams({})}>
            Show all
          </Button>
        </div>
      )}

      <Tabs tabs={RANGES} value={date ? null : range} onChange={(v) => { setDate(""); filter(setRange)(v); }} />

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <SearchInput value={search} onChange={setSearch} placeholder="Search customer, phone, code or service" />
        <FilterSelect label="Status" value={status} onChange={(e) => filter(setStatus)(e.target.value)} options={[["", "All statuses"], ...Object.entries(STATUS_LABELS)]} />
        <FilterSelect label="Staff" value={staffId} onChange={(e) => filter(setStaffId)(e.target.value)} options={[["", "All staff"], ...(staff.data?.items || []).map((s) => [s.id, s.name])]} />
        <div>
          <input type="date" aria-label="Filter by date" value={date} onChange={(e) => filter(setDate)(e.target.value)} className={`${control} h-10`} />
        </div>
      </div>

      <Loadable state={state}>
        {(result) => (
          <Panel flush>
            {!result.items.length ? (
              <Empty>No bookings match these filters.</Empty>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-stone-50 text-xs text-stone-500">
                    <tr>
                      {["When", "Customer", "Services", "Staff", "Amount", "Status", ""].map((h) => (
                        <th key={h} className="px-4 py-3 font-medium">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {result.items.map((b) => (
                      <tr key={b.id} onClick={() => setOpen(b)} className="cursor-pointer hover:bg-stone-50">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <p className="font-medium">{b.date === today ? "Today" : formatDate(b.date, { weekday: "short", day: "numeric", month: "short" })}</p>
                          <p className="text-xs text-stone-500">{formatTime(b.startTime)} – {formatTime(b.endTime)}</p>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <p className="font-medium">{b.customerName}</p>
                          <p className="text-xs text-stone-500">{b.customerPhone}</p>
                        </td>
                        <td className="max-w-56 px-4 py-3">
                          <p className="truncate">{serviceNames(b)}</p>
                          <p className="text-xs text-stone-500">{b.code}</p>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-stone-700">{b.staffName}</td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {formatPrice(b.total)} {b.isPaid && <Badge tone="green">Paid</Badge>}
                        </td>
                        <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          {b.status === "pending" && (
                            <Button
                              size="sm"
                              className="mr-2"
                              onClick={(e) => {
                                e.stopPropagation();
                                attempt(() => bookingsApi.update(b.id, { status: "confirmed" }), state.reload);
                              }}
                            >
                              Confirm
                            </Button>
                          )}
                          <Button size="sm" variant="secondary">Open</Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <Pagination result={result} onPage={setPage} />
          </Panel>
        )}
      </Loadable>

      {open && <BookingDialog booking={open} today={today} onClose={() => setOpen(null)} onSaved={state.reload} />}
      {creating && <NewBookingDialog today={today} preset={{ date }} onClose={() => setCreating(false)} onSaved={state.reload} />}
    </>
  );
};

export default AdminBookings;
