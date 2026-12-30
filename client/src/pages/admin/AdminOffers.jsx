import { offersApi, servicesApi } from "../../api/admin.api.js";
import ResourcePage from "../../components/admin/ResourcePage.jsx";
import { AUDIENCE_OPTIONS, Badge, audienceLabel } from "../../components/admin/ui.jsx";
import { DAY_NAMES, FALLBACK_IMAGE, WEEK_ORDER, currencySymbol, formatDate, formatPrice } from "../../utils/format.js";

const fields = (_items, { services }) => [
  { name: "title", label: "Title" },
  { name: "label", label: "Small label", placeholder: "New guests" },
  { name: "detail", label: "Description", type: "textarea", wide: true },
  {
    name: "discountType",
    label: "Discount type",
    type: "select",
    default: "percent",
    options: [["percent", "Percentage off"], ["flat", "Fixed amount off"], ["none", "No automatic discount"]],
  },
  { name: "discountValue", get label() { return `Discount (% or ${currencySymbol()})`; }, type: "number", default: 0, show: (f) => f.discountType !== "none" },
  { name: "priceNote", label: "Price text on card", placeholder: "Save 20%" },
  { name: "cta", label: "Button text", default: "Book now" },
  { name: "audience", label: "For", type: "select", options: AUDIENCE_OPTIONS, default: "both" },
  { name: "validUntil", label: "Valid until", type: "date", hint: "Leave empty for no end date" },
  { name: "validDays", label: "Valid days", type: "days", default: [], hint: "Leave empty for every day", wide: true },
  { name: "services", label: "Applies to", type: "multi", default: [], options: services.map((s) => [s.id, s.name]), hint: "Leave empty for every service", wide: true },
  { name: "image", label: "Photo", type: "image", wide: true },
  { name: "menImage", label: "Photo for the men's view (optional)", type: "image", wide: true, show: (f) => f.audience === "both" },
  { name: "firstVisitOnly", label: "First visit only", type: "toggle", default: false },
  { name: "isActive", label: "Active", type: "toggle", default: true },
];

const discountText = (o) =>
  o.discountType === "percent" ? `${o.discountValue}% off` : o.discountType === "flat" ? `${formatPrice(o.discountValue)} off` : "No discount";

const card = (o) => (
  <>
    <img src={o.image || FALLBACK_IMAGE} alt="" className="h-40 w-full object-cover object-[center_25%]" />
    <div className="p-4">
      <div className="flex flex-wrap gap-1.5">
        <Badge tone={o.discountType === "none" ? "gray" : "green"}>{discountText(o)}</Badge>
        <Badge>{audienceLabel(o.audience)}</Badge>
        {o.firstVisitOnly && <Badge tone="blue">First visit</Badge>}
      </div>
      <h3 className="mt-3 font-medium text-stone-900">{o.title}</h3>
      <p className="mt-1 line-clamp-2 text-sm text-stone-500">{o.detail}</p>
      <p className="mt-3 text-xs text-stone-500">
        {o.services.length ? `${o.services.length} service(s)` : "All services"} ·{" "}
        {o.validDays.length ? WEEK_ORDER.filter((d) => o.validDays.includes(d)).map((d) => DAY_NAMES[d].slice(0, 3)).join(", ") : "Every day"}
        {o.validUntil && ` · Until ${formatDate(o.validUntil, { day: "numeric", month: "short", year: "numeric" })}`}
      </p>
    </div>
  </>
);

const AdminOffers = () => (
  <ResourcePage
    title="Offers"
    description="Discounts are applied automatically when a customer books with an offer."
    noun="offer"
    api={offersApi}
    fields={fields}
    card={card}
    activeLabel="Active"
    searchKeys={["title", "label", "detail"]}
    filters={[{ key: "audience", label: "Everyone", options: AUDIENCE_OPTIONS }]}
    loadExtra={async () => ({ services: (await servicesApi.list()).items })}
  />
);

export default AdminOffers;
