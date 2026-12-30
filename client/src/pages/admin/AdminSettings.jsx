import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import toast from "react-hot-toast";
import { getSettings, saveSettings } from "../../api/admin.api.js";
import Button from "../../components/Button.jsx";
import ImageField from "../../components/admin/ImageField.jsx";
import ContentEditor, { MoveButtons } from "../../components/admin/ContentEditor.jsx";
import { Loadable, PageHeader, Panel, SelectField, Tabs, TextArea, TextField, Toggle } from "../../components/admin/ui.jsx";
import { useCatalog } from "../../context/CatalogContext.js";
import { HOME_SECTIONS, buildCopy, resolveSections } from "../../data/content.js";
import useFetch from "../../hooks/useFetch.js";
import { getErrorMessage, getFieldErrors } from "../../utils/errors.js";
import { mapLinks } from "../../utils/maps.js";
import { DEFAULT_ACCENT } from "../../utils/theme.js";
import { BookingRules, SalonHours } from "./AdminSchedule.jsx";

const AUDIENCES = [
  ["women", "Women", "Women's services, looks and offers"],
  ["men", "Men", "Men's grooming, looks and offers"],
  ["both", "Women & men", "The full unisex menu"],
];

const TABS = [
  ["general", "General"],
  ["location", "Contact & location"],
  ["hours", "Opening hours"],
  ["content", "Website content"],
  ["layout", "Homepage layout"],
  ["founder", "Founder"],
  ["booking", "Booking rules"],
];

// Which tab holds each field, so a failed save opens the right one
const TAB_OF = {
  phone: "location", whatsapp: "location", email: "location", address: "location", area: "location", map: "location", social: "location",
  content: "content", images: "content", lists: "content", homeSections: "layout", founder: "founder",
};

const SWATCHES = [DEFAULT_ACCENT, "#d4a853", "#e5484d", "#4f8ff7", "#2fb380", "#a78bfa", "#e5e5e5"];
const SOCIAL = [["instagram", "Instagram"], ["facebook", "Facebook"], ["youtube", "YouTube"], ["x", "X (Twitter)"], ["linkedin", "LinkedIn"]];

const pick = (s) => ({
  name: s.name,
  logo: s.logo || "",
  showNameWithLogo: Boolean(s.showNameWithLogo),
  favicon: s.favicon || "",
  accentColor: s.accentColor || "",
  audience: s.audience,
  phone: s.phone,
  whatsapp: s.whatsapp || "",
  email: s.email,
  address: s.address,
  area: s.area || "",
  map: { directionsUrl: "", location: "", embedUrl: "", note: "", ...s.map },
  timezone: s.timezone || "",
  timeFormat: s.timeFormat || "12h",
  currency: s.currency || "INR",
  social: Object.fromEntries(SOCIAL.map(([k]) => [k, s.social?.[k] || ""])),
  founder: s.founder,
  content: s.content || {},
  images: s.images || {},
  lists: s.lists || {},
  homeSections: resolveSections(s.homeSections),
});

const withCurrent = (list, current) => (current && !list.includes(current) ? [current, ...list] : list);

const Form = ({ settings, tab, setTab, onSaved }) => {
  const { reload } = useCatalog();
  const [saved, setSaved] = useState(() => pick(settings));
  const [form, setForm] = useState(saved);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const dirty = JSON.stringify(form) !== JSON.stringify(saved);

  const zones = useMemo(() => withCurrent(Intl.supportedValuesOf("timeZone"), settings.timezone).map((z) => [z, z.replace(/_/g, " ")]), [settings.timezone]);
  const currencies = useMemo(() => {
    const names = new Intl.DisplayNames(["en"], { type: "currency" });
    return withCurrent(Intl.supportedValuesOf("currency"), settings.currency).map((c) => [c, `${c} · ${names.of(c)}`]);
  }, [settings.currency]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const bind = (key) => ({ value: form[key], error: errors[key], onChange: (e) => set(key, e.target.value) });
  const setIn = (group, key, value) => setForm((f) => ({ ...f, [group]: { ...f[group], [key]: value } }));
  const bindIn = (group, key) => ({ value: form[group][key] || "", error: errors[`${group}.${key}`], onChange: (e) => setIn(group, key, e.target.value) });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      const res = await saveSettings(form);
      const next = pick(res.settings);
      setSaved(next);
      setForm(next);
      onSaved(res);
      toast.success(res.message);
      reload();
    } catch (err) {
      const fields = getFieldErrors(err);
      setErrors(fields);
      const first = Object.keys(fields)[0];
      if (first) setTab(TAB_OF[first.split(".")[0]] || "general");
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const links = mapLinks(form.address, form.map);
  const accent = form.accentColor || DEFAULT_ACCENT;
  const sectionName = Object.fromEntries(HOME_SECTIONS);

  return (
    <form onSubmit={submit} noValidate className="max-w-4xl space-y-6">
      {tab === "general" && (
        <>
          <Panel title="Brand">
            <div className="space-y-5">
              <TextField label="Salon name" maxLength={40} {...bind("name")} />
              <ImageField logo label="Logo" hint="Use a PNG or WEBP with a transparent background that shows well on dark. Without a logo, the salon name is shown." value={form.logo} error={errors.logo} onChange={(v) => set("logo", v)} />
              {form.logo && <Toggle label="Show the salon name next to the logo" checked={form.showNameWithLogo} onChange={(v) => set("showNameWithLogo", v)} />}
              <div className="flex min-h-24 items-center justify-center gap-3 rounded-lg bg-[#0e0f11] p-5 text-white" aria-label="Logo preview">
                {form.logo && <img src={form.logo} alt="" className="h-12 max-w-[60%] object-contain" />}
                {(!form.logo || form.showNameWithLogo) && (
                  <div className={form.logo ? "" : "text-center"}>
                    <p className="font-display text-3xl leading-none font-bold">
                      {form.name}
                      {!form.logo && <span style={{ color: accent }}>.</span>}
                    </p>
                    <p className="mt-1.5 text-[10px] font-semibold tracking-[0.12em] text-white/60 uppercase">{buildCopy(form, form.audience).tagline}</p>
                  </div>
                )}
              </div>
              <ImageField logo label="Browser tab icon" hint="A small square image works best." value={form.favicon} error={errors.favicon} onChange={(v) => set("favicon", v)} />
              <div>
                <p className="mb-2 text-[13px] font-medium text-stone-700">Accent colour</p>
                <div className="flex flex-wrap items-center gap-2">
                  {SWATCHES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-label={`Use colour ${c}`}
                      aria-pressed={accent.toLowerCase() === c}
                      onClick={() => set("accentColor", c === DEFAULT_ACCENT ? "" : c)}
                      style={{ background: c }}
                      className={`size-8 rounded-full border border-black/10 ${accent.toLowerCase() === c ? "ring-2 ring-stone-900 ring-offset-2" : ""}`}
                    />
                  ))}
                  <input type="color" aria-label="Custom accent colour" value={accent} onChange={(e) => set("accentColor", e.target.value)} className="h-8 w-12 cursor-pointer rounded border border-stone-300 bg-white" />
                  <span className="text-xs text-stone-500">{accent}</span>
                </div>
                {errors.accentColor && <p className="mt-1.5 text-xs text-red-700">{errors.accentColor}</p>}
              </div>
            </div>
          </Panel>

          <Panel title="Who the salon serves">
            <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Who the salon serves">
              {AUDIENCES.map(([id, label, text]) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={form.audience === id}
                  onClick={() => set("audience", id)}
                  className={`rounded-lg border p-4 text-left transition ${form.audience === id ? "border-stone-900 bg-stone-900 text-white" : "border-stone-200 hover:border-stone-400"}`}
                >
                  <span className="block font-medium">{label}</span>
                  <span className={`mt-1 block text-xs ${form.audience === id ? "text-stone-300" : "text-stone-500"}`}>{text}</span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-stone-500">This changes which services, staff and offers visitors see, and the default wording and photos. Anything you edited under Website content stays.</p>
          </Panel>

          <Panel title="Region">
            <div className="grid gap-4 sm:grid-cols-3">
              <SelectField label="Time zone" options={zones} {...bind("timezone")} />
              <SelectField label="Time format" options={[["12h", "12-hour (8:00 PM)"], ["24h", "24-hour (20:00)"]]} {...bind("timeFormat")} />
              <SelectField label="Currency" options={currencies} hint="Changes the symbol only. Prices are not converted." {...bind("currency")} />
            </div>
          </Panel>
        </>
      )}

      {tab === "location" && (
        <>
          <Panel title="Contact">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Phone" type="tel" {...bind("phone")} />
              <TextField label="WhatsApp (optional)" type="tel" placeholder="+91 98200 44120" hint="Include the country code." {...bind("whatsapp")} />
              <TextField label="Email" type="email" className="sm:col-span-2" {...bind("email")} />
            </div>
          </Panel>

          <Panel title="Location and directions">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Full address" className="sm:col-span-2" {...bind("address")} />
              <TextField label="Area or city" maxLength={40} hint="Short name shown in headlines." {...bind("area")} />
              <TextField label="Landmark or parking note" maxLength={200} placeholder="Opposite the metro station" {...bindIn("map", "note")} />
              <TextField label="Directions link" className="sm:col-span-2" placeholder="https://maps.app.goo.gl/..." hint="Paste a Google Maps share link. Leave empty to direct visitors to the address." {...bindIn("map", "directionsUrl")} />
              <TextField label="Map pin location" className="sm:col-span-2" placeholder="19.0607, 72.8362" hint="Coordinates or a place name for the map. Leave empty to use the address." {...bindIn("map", "location")} />
              <TextArea label="Google Maps embed code (optional)" rows={2} placeholder='<iframe src="https://www.google.com/maps/embed?..."></iframe>' hint="In Google Maps choose Share → Embed a map → Copy HTML." {...bindIn("map", "embedUrl")} />
            </div>
            <iframe key={links.mapEmbed} title="Map preview" src={links.mapEmbed} loading="lazy" className="mt-5 h-72 w-full rounded-lg border border-stone-200" />
            <a href={links.mapsHref} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-stone-700 hover:text-stone-900">
              Test directions link <ExternalLink className="size-3.5" />
            </a>
          </Panel>

          <Panel title="Social links">
            <div className="grid gap-4 sm:grid-cols-2">
              {SOCIAL.map(([key, label]) => (
                <TextField key={key} label={label} placeholder="https://" {...bindIn("social", key)} />
              ))}
            </div>
            <p className="mt-3 text-xs text-stone-500">Empty links are hidden on the website.</p>
          </Panel>
        </>
      )}

      {tab === "content" && <ContentEditor form={form} setForm={setForm} errors={errors} />}

      {tab === "layout" && (
        <Panel title="Homepage sections" flush action={<Button variant="ghost" size="sm" onClick={() => set("homeSections", resolveSections())}>Restore default</Button>}>
          <p className="border-b border-stone-100 bg-stone-50 px-5 py-2.5 text-xs text-stone-500">The hero always stays at the top. Reorder or hide the sections below it.</p>
          <ol className="divide-y divide-stone-100">
            {form.homeSections.map((s, i) => (
              <li key={s.id} className="flex items-center gap-3 px-5 py-2.5">
                <span className="w-5 text-xs text-stone-400">{i + 1}</span>
                <span className={`flex-1 text-sm font-medium ${s.visible ? "text-stone-900" : "text-stone-400 line-through"}`}>{sectionName[s.id]}</span>
                <Toggle ariaLabel={`Show ${sectionName[s.id]}`} checked={s.visible} onChange={(visible) => set("homeSections", form.homeSections.map((x) => (x.id === s.id ? { ...x, visible } : x)))} />
                <MoveButtons list={form.homeSections} index={i} label={sectionName[s.id]} onChange={(v) => set("homeSections", v)} />
              </li>
            ))}
          </ol>
        </Panel>
      )}

      {tab === "founder" && (
        <Panel title="Founder">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Name" {...bindIn("founder", "name")} />
            <TextField label="Title" {...bindIn("founder", "role")} />
            <TextField label="Experience" className="sm:col-span-2" {...bindIn("founder", "experience")} />
            <div className="sm:col-span-2">
              <ImageField label="Photo" value={form.founder.image || ""} error={errors["founder.image"]} onChange={(v) => setIn("founder", "image", v)} />
            </div>
            <TextArea label="Background" className="sm:col-span-2" {...bindIn("founder", "background")} />
            <TextArea label="Vision" rows={2} className="sm:col-span-2" {...bindIn("founder", "vision")} />
            <TextArea label="Quote" rows={2} className="sm:col-span-2" {...bindIn("founder", "message")} />
          </div>
        </Panel>
      )}

      <div className="sticky bottom-0 z-10 flex items-center justify-end gap-3 bg-stone-100/90 py-3 backdrop-blur">
        {dirty && (
          <>
            <span className="mr-auto text-sm text-stone-500">You have unsaved changes</span>
            <Button variant="ghost" onClick={() => { setForm(saved); setErrors({}); }}>Discard</Button>
          </>
        )}
        <Button type="submit" loading={busy}>Save settings</Button>
      </div>
    </form>
  );
};

const AdminSettings = () => {
  const state = useFetch(getSettings);
  const [params, setParams] = useSearchParams();
  const tab = TABS.some(([id]) => id === params.get("tab")) ? params.get("tab") : "general";
  const setTab = (t) => setParams({ tab: t }, { replace: true });
  const onSaved = ({ settings }) => state.setData({ settings });
  const separate = tab === "hours" || tab === "booking";

  return (
    <>
      <PageHeader title="Settings" description="Manage your salon's details and everything shown on the website.">
        <a href="/" target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-md border border-stone-300 bg-white px-4 text-sm font-medium hover:bg-stone-50">
          View website <ExternalLink className="size-4" />
        </a>
      </PageHeader>
      <Tabs wrap tabs={TABS} value={tab} onChange={setTab} />
      <Loadable state={state}>
        {({ settings }) => (
          <>
            {tab === "hours" && <SalonHours settings={settings} onSaved={onSaved} />}
            {tab === "booking" && <BookingRules settings={settings} onSaved={onSaved} />}
            {/* Stays mounted so unsaved edits survive switching tabs */}
            <div hidden={separate}>
              <Form settings={settings} tab={tab} setTab={setTab} onSaved={onSaved} />
            </div>
          </>
        )}
      </Loadable>
    </>
  );
};

export default AdminSettings;
