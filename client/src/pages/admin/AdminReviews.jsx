import { Star } from "lucide-react";
import { reviewsApi } from "../../api/admin.api.js";
import ResourcePage from "../../components/admin/ResourcePage.jsx";
import { AUDIENCE_OPTIONS, Badge, audienceLabel } from "../../components/admin/ui.jsx";

const fields = [
  { name: "name", label: "Customer name" },
  { name: "rating", label: "Rating (1–5)", type: "number", min: 1, max: 5, default: 5 },
  { name: "review", label: "Review", type: "textarea", rows: 4, wide: true },
  { name: "audience", label: "Show in", type: "select", options: AUDIENCE_OPTIONS, default: "both" },
  { name: "isActive", label: "Published", type: "toggle", default: true },
];

const card = (r) => (
  <div className="p-5">
    <div className="flex items-center justify-between">
      <div className="flex gap-0.5" aria-label={`${r.rating} out of 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} className={`size-4 ${n <= r.rating ? "fill-amber-400 text-amber-400" : "text-stone-300"}`} />
        ))}
      </div>
      {r.booking && <Badge tone={r.isActive ? "blue" : "amber"}>{r.isActive ? "From a booking" : "Awaiting approval"}</Badge>}
    </div>
    <p className="mt-3 text-sm leading-6 text-stone-700">{r.review}</p>
    <p className="mt-4 text-sm font-medium text-stone-900">
      {r.name} <span className="font-normal text-stone-500">· {audienceLabel(r.audience)}</span>
    </p>
  </div>
);

const AdminReviews = () => (
  <ResourcePage
    title="Reviews"
    description="Reviews from customers stay hidden until you publish them."
    noun="review"
    api={reviewsApi}
    fields={fields}
    card={card}
    activeLabel="Published"
    searchKeys={["name", "review"]}
    filters={[
      { key: "state", label: "All reviews", options: [["on", "Published"], ["off", "Hidden"]], match: (r, v) => r.isActive === (v === "on") },
    ]}
  />
);

export default AdminReviews;
