import { Link } from "react-router-dom";
import { CalendarClock } from "lucide-react";
import { servicesApi, staffApi } from "../../api/admin.api.js";
import Avatar from "../../components/Avatar.jsx";
import ResourcePage from "../../components/admin/ResourcePage.jsx";
import { AUDIENCE_OPTIONS, Badge, audienceLabel } from "../../components/admin/ui.jsx";
import { DAY_NAMES, WEEK_ORDER } from "../../utils/format.js";

const fields = (_items, { services }) => [
  { name: "name", label: "Full name" },
  { name: "role", label: "Job title", placeholder: "Senior stylist" },
  { name: "phone", label: "Phone", type: "tel", hint: "Private, not shown on the website" },
  { name: "email", label: "Email", type: "email", hint: "Private, not shown on the website" },
  { name: "specialisation", label: "Specialisation" },
  { name: "experience", label: "Experience", placeholder: "5 years" },
  { name: "audience", label: "Works with", type: "select", options: AUDIENCE_OPTIONS, default: "both" },
  { name: "intro", label: "Short bio", type: "textarea", wide: true },
  { name: "image", label: "Photo", type: "image", wide: true },
  { name: "services", label: "Services they perform", type: "multi", default: [], options: services.map((s) => [s.id, s.name]), wide: true },
  { name: "isBookable", label: "Accepts bookings", type: "toggle", default: true },
  { name: "isActive", label: "Active", hint: "Shown on the website", type: "toggle", default: true },
];

const workingDays = (schedule) => {
  const days = WEEK_ORDER.filter((d) => schedule.find((s) => s.day === d)?.isOpen);
  if (days.length === 7) return "Every day";
  return days.map((d) => DAY_NAMES[d].slice(0, 3)).join(", ") || "No working days";
};

const columns = [
  {
    label: "Staff member",
    render: (s) => (
      <div className="flex min-w-52 items-center gap-3">
        <Avatar user={s} src={s.image} />
        <div>
          <p className="font-medium text-stone-900">{s.name}</p>
          <p className="text-xs text-stone-500">{s.role}</p>
        </div>
      </div>
    ),
  },
  { label: "Contact", render: (s) => <span className="whitespace-nowrap">{s.phone || s.email || "—"}</span> },
  { label: "Works with", render: (s) => <span className="whitespace-nowrap">{audienceLabel(s.audience)}</span> },
  {
    label: "Services",
    render: (s) =>
      !s.isBookable ? <Badge>Not bookable</Badge> : s.services.length ? s.services.length : <Badge tone="red">None assigned</Badge>,
  },
  { label: "Working days", render: (s) => workingDays(s.schedule) },
];

const AdminStaff = () => (
  <ResourcePage
    title="Staff"
    description="Manage your team and the services each person performs. New staff start with the salon's opening hours."
    noun="staff member"
    api={staffApi}
    fields={fields}
    columns={columns}
    activeLabel="Active"
    searchKeys={["name", "role", "phone", "specialisation"]}
    filters={[{ key: "audience", label: "Everyone", options: AUDIENCE_OPTIONS }]}
    loadExtra={async () => ({ services: (await servicesApi.list()).items })}
    extraActions={(s) => (
      <Link
        to={`/admin/schedule?tab=staff&staff=${s.id}`}
        aria-label={`Schedule for ${s.name}`}
        title="Edit schedule"
        className="rounded-md p-2 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
      >
        <CalendarClock className="size-4" />
      </Link>
    )}
  />
);

export default AdminStaff;
