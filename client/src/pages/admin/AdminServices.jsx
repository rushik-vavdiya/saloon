import { currencySymbol } from "../../utils/format.js";
import { servicesApi, staffApi } from "../../api/admin.api.js";
import ResourcePage, { Thumb, uniqueOptions } from "../../components/admin/ResourcePage.jsx";
import { AUDIENCE_OPTIONS, Badge, audienceLabel } from "../../components/admin/ui.jsx";
import { formatDuration, formatPrice } from "../../utils/format.js";

const staffFor = (staff, id) => staff.filter((s) => s.services.includes(id));

const fields = (items, { staff }) => [
  { name: "name", label: "Service name" },
  { name: "category", label: "Category", suggestions: uniqueOptions(items, "category").map(([v]) => v), placeholder: "Hair, Skin, Grooming…" },
  { name: "price", get label() { return `Price (${currencySymbol()})`; }, type: "number" },
  { name: "duration", label: "Duration (minutes)", type: "number", min: 5, default: 45 },
  { name: "audience", label: "For", type: "select", options: AUDIENCE_OPTIONS, default: "both" },
  { name: "short", label: "Short summary", wide: true },
  { name: "description", label: "Full description", type: "textarea", wide: true },
  { name: "includes", label: "What's included", type: "list", default: [], hint: "One item per line", wide: true },
  { name: "image", label: "Photo", type: "image", wide: true },
  { name: "menImage", label: "Photo for the men's view (optional)", type: "image", wide: true, show: (f) => f.audience === "both" },
  {
    name: "staffIds",
    label: "Staff who perform this service",
    type: "multi",
    default: [],
    options: staff.map((s) => [s.id, s.name]),
    hint: "Customers can book this service only when at least one staff member is assigned.",
    wide: true,
  },
  { name: "popular", label: "Show on home page", type: "toggle", default: true },
  { name: "isActive", label: "Visible and bookable", type: "toggle", default: true },
];

const columns = [
  {
    label: "Service",
    render: (s) => (
      <div className="flex min-w-52 items-center gap-3">
        <Thumb src={s.image} />
        <div>
          <p className="font-medium text-stone-900">{s.name}</p>
          <p className="text-xs text-stone-500">{s.category}</p>
        </div>
      </div>
    ),
  },
  { label: "For", render: (s) => <span className="whitespace-nowrap">{audienceLabel(s.audience)}</span> },
  { label: "Duration", render: (s) => <span className="whitespace-nowrap">{formatDuration(s.duration)}</span> },
  { label: "Price", render: (s) => <span className="font-medium text-stone-900">{formatPrice(s.price)}</span> },
  {
    label: "Staff",
    render: (s, { staff }) => {
      const count = staffFor(staff, s.id).length;
      return count ? <span className="whitespace-nowrap">{count} assigned</span> : <Badge tone="red">None assigned</Badge>;
    },
  },
];

const AdminServices = () => (
  <ResourcePage
    title="Services"
    description="Manage your menu, prices and durations."
    noun="service"
    api={servicesApi}
    fields={fields}
    columns={columns}
    searchKeys={["name", "category"]}
    filters={[
      { key: "category", label: "All categories", options: (items) => uniqueOptions(items, "category") },
      { key: "audience", label: "Everyone", options: AUDIENCE_OPTIONS },
    ]}
    loadExtra={async () => ({ staff: (await staffApi.list()).items })}
    toForm={(item, { staff }) => ({ ...item, staffIds: staffFor(staff, item.id).map((s) => s.id) })}
  />
);

export default AdminServices;
