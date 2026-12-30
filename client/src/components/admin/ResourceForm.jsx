import { useState } from "react";
import toast from "react-hot-toast";
import Button from "../Button.jsx";
import ImageField from "./ImageField.jsx";
import { Dialog, DialogActions, SelectField, TextArea, TextField, Toggle } from "./ui.jsx";
import { getErrorMessage, getFieldErrors } from "../../utils/errors.js";
import { DAY_NAMES, WEEK_ORDER } from "../../utils/format.js";

export const MultiSelect = ({ label, hint, options, value, onChange, error }) => {
  const all = options.length > 0 && options.every(([id]) => value.includes(id));
  return (
    <fieldset>
      <div className="mb-1.5 flex items-center justify-between">
        <legend className="text-[13px] font-medium text-stone-700">
          {label} <span className="font-normal text-stone-400">({value.length} selected)</span>
        </legend>
        {options.length > 0 && (
          <button type="button" className="text-xs text-stone-600 underline" onClick={() => onChange(all ? [] : options.map(([id]) => id))}>
            {all ? "Clear all" : "Select all"}
          </button>
        )}
      </div>
      <div className="grid max-h-48 gap-1 overflow-y-auto rounded-md border border-stone-200 p-2 sm:grid-cols-2">
        {!options.length && <p className="p-2 text-sm text-stone-500">Nothing to choose yet.</p>}
        {options.map(([id, text]) => (
          <label key={id} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-stone-50">
            <input
              type="checkbox"
              className="size-4 accent-stone-900"
              checked={value.includes(id)}
              onChange={(e) => onChange(e.target.checked ? [...value, id] : value.filter((v) => v !== id))}
            />
            <span className="truncate">{text}</span>
          </label>
        ))}
      </div>
      {(error || hint) && <p className={`mt-1.5 text-xs ${error ? "text-red-700" : "text-stone-500"}`}>{error || hint}</p>}
    </fieldset>
  );
};

const DayPicker = ({ label, hint, value, onChange }) => (
  <fieldset>
    <legend className="mb-1.5 text-[13px] font-medium text-stone-700">{label}</legend>
    <div className="flex flex-wrap gap-1.5">
      {WEEK_ORDER.map((d) => (
        <button
          key={d}
          type="button"
          aria-pressed={value.includes(d)}
          onClick={() => onChange(value.includes(d) ? value.filter((v) => v !== d) : [...value, d])}
          className={`h-9 rounded-md border px-3 text-sm ${value.includes(d) ? "border-stone-900 bg-stone-900 text-white" : "border-stone-300 text-stone-700"}`}
        >
          {DAY_NAMES[d].slice(0, 3)}
        </button>
      ))}
    </div>
    {hint && <p className="mt-1.5 text-xs text-stone-500">{hint}</p>}
  </fieldset>
);

const toForm = (fields, item) =>
  Object.fromEntries(
    fields.map((f) => {
      const value = item[f.name] ?? f.default ?? "";
      return [f.name, f.type === "list" ? (value || []).join("\n") : value];
    })
  );

const toBody = (fields, form) =>
  Object.fromEntries(
    fields.map((f) => {
      const value = form[f.name];
      if (f.type === "number") return [f.name, value === "" ? null : Number(value)];
      if (f.type === "list") return [f.name, value.split("\n").map((v) => v.trim()).filter(Boolean)];
      return [f.name, value];
    })
  );

// A create / edit popup built from a list of field descriptions
const ResourceForm = ({ title, fields, item, onSave, onClose }) => {
  const [form, setForm] = useState(() => toForm(fields, item));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const set = (name, value) => {
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: "" }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await onSave(toBody(fields, form));
      toast.success(res.message);
      onClose();
    } catch (err) {
      const found = getFieldErrors(err);
      setErrors(Object.fromEntries(Object.entries(found).map(([k, v]) => [k.split(".")[0], v])));
      toast.error(getErrorMessage(err));
      setBusy(false);
    }
  };

  const render = (f) => {
    const value = form[f.name];
    const common = { label: f.label, hint: f.hint, error: errors[f.name] };
    const input = { ...common, value, placeholder: f.placeholder, onChange: (e) => set(f.name, e.target.value) };
    switch (f.type) {
      case "textarea":
      case "list":
        return <TextArea {...input} rows={f.rows || 3} />;
      case "select":
        return <SelectField {...input} options={f.options} />;
      case "number":
        return <TextField {...input} type="number" min={f.min ?? 0} max={f.max} step="1" />;
      case "toggle":
        return <Toggle label={f.label} hint={f.hint} checked={Boolean(value)} onChange={(v) => set(f.name, v)} />;
      case "image":
        return <ImageField {...common} value={value} onChange={(v) => set(f.name, v)} />;
      case "multi":
        return <MultiSelect {...common} options={f.options} value={value} onChange={(v) => set(f.name, v)} />;
      case "days":
        return <DayPicker {...common} value={value} onChange={(v) => set(f.name, v)} />;
      default:
        return (
          <>
            <TextField {...input} type={f.type || "text"} list={f.suggestions ? `list-${f.name}` : undefined} />
            {f.suggestions && (
              <datalist id={`list-${f.name}`}>
                {f.suggestions.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            )}
          </>
        );
    }
  };

  return (
    <Dialog title={title} onClose={onClose} width="max-w-2xl">
      <form onSubmit={submit} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields
            .filter((f) => !f.show || f.show(form))
            .map((f) => (
              <div key={f.name} className={f.wide ? "sm:col-span-2" : ""}>
                {render(f)}
              </div>
            ))}
        </div>
        <DialogActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={busy}>
            Save
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default ResourceForm;
