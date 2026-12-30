import { galleryApi } from "../../api/admin.api.js";
import ResourcePage, { uniqueOptions } from "../../components/admin/ResourcePage.jsx";
import { AUDIENCE_OPTIONS, audienceLabel } from "../../components/admin/ui.jsx";

const fields = (items) => [
  { name: "image", label: "Photo", type: "image", wide: true },
  { name: "alt", label: "Caption", wide: true },
  { name: "category", label: "Category", suggestions: uniqueOptions(items, "category").map(([v]) => v) },
  { name: "audience", label: "For", type: "select", options: AUDIENCE_OPTIONS, default: "both" },
  { name: "sortOrder", label: "Display order", type: "number", default: items.length + 1, hint: "Lower numbers appear first" },
  { name: "isActive", label: "Visible", type: "toggle", default: true },
];

const card = (g) => (
  <>
    <img src={g.image} alt={g.alt} loading="lazy" className="h-56 w-full object-cover object-[center_25%]" />
    <div className="p-4">
      <h3 className="truncate text-sm font-medium text-stone-900">{g.alt}</h3>
      <p className="mt-0.5 text-xs text-stone-500">
        {g.category} · {audienceLabel(g.audience)}
      </p>
    </div>
  </>
);

const AdminGallery = () => (
  <ResourcePage
    title="Gallery"
    description="Photos shown on the website. The first ten appear on the home page."
    noun="photo"
    api={galleryApi}
    fields={fields}
    card={card}
    searchKeys={["alt", "category"]}
    filters={[
      { key: "category", label: "All categories", options: (items) => uniqueOptions(items, "category") },
      { key: "audience", label: "Everyone", options: AUDIENCE_OPTIONS },
    ]}
  />
);

export default AdminGallery;
