import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Plus, RotateCcw, Trash2 } from "lucide-react";
import Button from "../Button.jsx";
import ImageField from "./ImageField.jsx";
import { IconButton, Panel, SearchInput, TextArea, TextField } from "./ui.jsx";
import { CONTENT_GROUPS, defaultFor } from "../../data/content.js";

const storeOf = (field) => (field.type === "image" ? "images" : field.type === "list" ? "lists" : "content");
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export const moveItem = (list, i, step) => {
  const next = [...list];
  [next[i], next[i + step]] = [next[i + step], next[i]];
  return next;
};

export const MoveButtons = ({ list, index, onChange, label }) => (
  <>
    <IconButton label={`Move ${label} up`} icon={ArrowUp} disabled={index === 0} className="disabled:opacity-30" onClick={() => onChange(moveItem(list, index, -1))} />
    <IconButton label={`Move ${label} down`} icon={ArrowDown} disabled={index === list.length - 1} className="disabled:opacity-30" onClick={() => onChange(moveItem(list, index, 1))} />
  </>
);

const ListEditor = ({ field, value, onChange, errors }) => {
  const [first, second] = field.names;
  const update = (i, patch) => onChange(value.map((item, n) => (n === i ? { ...item, ...patch } : item)));
  const err = (i, k) => errors[`lists.${field.key}.${i}.${k}`];
  return (
    <div>
      <p className="text-[13px] font-medium text-stone-700">{field.label}</p>
      {field.hint && <p className="mt-1 text-xs text-stone-500">{field.hint}</p>}
      <ol className="mt-2 space-y-3">
        {value.map((item, i) => (
          <li key={i} className="flex items-start gap-2 rounded-lg border border-stone-200 bg-stone-50 p-3">
            <div className="min-w-0 flex-1 space-y-3">
              <TextField label={`${first} ${i + 1}`} maxLength={200} value={item.title} error={err(i, "title")} onChange={(e) => update(i, { title: e.target.value })} />
              {second && <TextArea label={second} rows={2} maxLength={1000} value={item.text} error={err(i, "text")} onChange={(e) => update(i, { text: e.target.value })} />}
            </div>
            <div className="flex flex-col sm:flex-row">
              <MoveButtons list={value} index={i} onChange={onChange} label={`${first} ${i + 1}`} />
              <IconButton label={`Remove ${first} ${i + 1}`} icon={Trash2} danger onClick={() => onChange(value.filter((_, n) => n !== i))} />
            </div>
          </li>
        ))}
      </ol>
      {!value.length && !field.hint && <p className="mt-2 text-sm text-stone-500">Nothing here. This part is hidden on the website.</p>}
      {errors[`lists.${field.key}`] && <p className="mt-2 text-xs text-red-700">{errors[`lists.${field.key}`]}</p>}
      {value.length < 20 && (
        <Button variant="secondary" size="sm" className="mt-3" onClick={() => onChange([...value, { title: "", text: "" }])}>
          <Plus className="size-3.5" /> Add {first.toLowerCase()}
        </Button>
      )}
    </div>
  );
};

const ContentEditor = ({ form, setForm, errors }) => {
  const [open, setOpen] = useState("brand");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const write = (field, value) =>
    setForm((f) => {
      const store = { ...f[storeOf(field)] };
      if (value === undefined) delete store[field.key];
      else store[field.key] = value;
      return { ...f, [storeOf(field)]: store };
    });

  const render = (field) => {
    const def = defaultFor(field, form.audience);
    const store = storeOf(field);
    const saved = form[store][field.key];
    const error = errors[`${store}.${field.key}`];

    if (field.type === "image") {
      return (
        <div key={field.key} className="sm:col-span-2">
          <ImageField label={field.label} value={saved || ""} fallback={def} error={error} onChange={(v) => write(field, v || undefined)} />
        </div>
      );
    }
    if (field.type === "list") {
      return (
        <div key={field.key} className="border-t border-stone-100 pt-5 sm:col-span-2">
          <ListEditor field={field} value={saved || def} errors={errors} onChange={(v) => write(field, same(v, def) ? undefined : v)} />
          {saved && (
            <Button variant="ghost" size="sm" className="mt-2" onClick={() => write(field, undefined)}>
              <RotateCcw className="size-3.5" /> Restore default
            </Button>
          )}
        </div>
      );
    }
    const Input = field.type === "area" ? TextArea : TextField;
    return (
      <div key={field.key} className={field.type === "area" ? "sm:col-span-2" : ""}>
        <Input
          label={field.label}
          hint={field.hint}
          error={error}
          {...(field.type === "area" ? { rows: field.rows || 3 } : {})}
          value={saved ?? def}
          onChange={(e) => write(field, e.target.value === def ? undefined : e.target.value)}
        />
        {saved !== undefined && def && (
          <button type="button" onClick={() => write(field, undefined)} className="mt-1 text-xs text-stone-500 underline hover:text-stone-900">
            Restore default
          </button>
        )}
      </div>
    );
  };

  const groups = CONTENT_GROUPS.map((g) => ({
    ...g,
    shown: q && !g.title.toLowerCase().includes(q) ? g.fields.filter((f) => f.label.toLowerCase().includes(q) || String(form.content[f.key] ?? defaultFor(f, form.audience)).toLowerCase().includes(q)) : g.fields,
  })).filter((g) => g.shown.length);

  return (
    <div className="space-y-3">
      <SearchInput value={query} onChange={setQuery} placeholder="Search website text" />
      <p className="pb-1 text-xs leading-5 text-stone-500">
        You can type placeholders that fill in automatically: {"{name}, {area}, {phone}, {email}, {currency}, {cutoff}"} (cancellation cutoff), {"{advance}"} (booking window in days), {"{kind}"} (type of salon) and {"{confirm}"} (how bookings are confirmed). An emptied text field goes back to its default.
      </p>
      {!groups.length && <p className="py-8 text-center text-sm text-stone-500">No matching text.</p>}
      {groups.map((g) => {
        const edited = g.fields.filter((f) => form[storeOf(f)][f.key] !== undefined).length;
        const hasError = g.fields.some((f) => Object.keys(errors).some((k) => k === `${storeOf(f)}.${f.key}` || k.startsWith(`${storeOf(f)}.${f.key}.`)));
        const expanded = Boolean(q) || open === g.id || hasError;
        return (
          <Panel key={g.id} flush>
            <button type="button" aria-expanded={expanded} onClick={() => setOpen(open === g.id ? "" : g.id)} className="flex w-full items-center gap-3 px-5 py-4 text-left hover:bg-stone-50">
              <span className="flex-1 text-[15px] font-semibold text-stone-900">{g.title}</span>
              {hasError && <span className="text-xs text-red-700">Needs fixing</span>}
              {edited > 0 && <span className="text-xs text-stone-500">{edited} edited</span>}
              <ChevronDown className={`size-4 text-stone-500 transition ${expanded ? "rotate-180" : ""}`} />
            </button>
            {expanded && <div className="grid gap-5 border-t border-stone-100 p-5 sm:grid-cols-2">{g.shown.map(render)}</div>}
          </Panel>
        );
      })}
    </div>
  );
};

export default ContentEditor;
