import { useEffect, useId, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import toast from "react-hot-toast";
import Modal from "../Modal.jsx";
import Button from "../Button.jsx";
import Spinner from "../Spinner.jsx";
import { getErrorMessage } from "../../utils/errors.js";
import { STATUS_LABELS } from "../../utils/format.js";

export const control =
  "block w-full rounded-md border border-stone-300 bg-white px-3 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 hover:border-stone-400 focus:border-stone-900 focus:ring-[3px] focus:ring-stone-900/10 disabled:bg-stone-100 disabled:text-stone-500";

export const PageHeader = ({ title, description, children }) => (
  <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="font-display text-3xl tracking-tight text-stone-900">{title}</h1>
      {description && <p className="mt-1.5 text-sm text-stone-500">{description}</p>}
    </div>
    {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
  </header>
);

export const Panel = ({ title, action, children, className = "", flush = false }) => (
  <section className={`min-w-0 overflow-hidden rounded-xl border border-stone-200 bg-white ${className}`}>
    {(title || action) && (
      <div className="flex items-center justify-between gap-3 border-b border-stone-100 px-5 py-4">
        <h2 className="text-[15px] font-semibold text-stone-900">{title}</h2>
        {action}
      </div>
    )}
    <div className={flush ? "" : "p-5"}>{children}</div>
  </section>
);

export const Loading = () => (
  <div className="flex justify-center py-16 text-stone-400">
    <Spinner />
  </div>
);

export const Empty = ({ children }) => <p className="px-5 py-14 text-center text-sm text-stone-500">{children}</p>;

// Shows a spinner or an error until data is ready
export const Loadable = ({ state, children }) => {
  if (state.error && !state.data) {
    return (
      <Panel>
        <div className="py-8 text-center">
          <p className="text-sm text-red-700">{state.error}</p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={state.reload}>
            Try again
          </Button>
        </div>
      </Panel>
    );
  }
  return state.data ? children(state.data) : <Loading />;
};

const TONES = {
  amber: "bg-amber-50 text-amber-800 ring-amber-600/20",
  green: "bg-emerald-50 text-emerald-800 ring-emerald-600/20",
  blue: "bg-sky-50 text-sky-800 ring-sky-600/20",
  red: "bg-red-50 text-red-700 ring-red-600/20",
  gray: "bg-stone-100 text-stone-600 ring-stone-500/20",
};
const STATUS_TONES = { pending: "amber", confirmed: "blue", completed: "green", cancelled: "gray", no_show: "red" };

export const Badge = ({ tone = "gray", children }) => (
  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset ${TONES[tone]}`}>
    {children}
  </span>
);

export const StatusBadge = ({ status }) => <Badge tone={STATUS_TONES[status]}>{STATUS_LABELS[status]}</Badge>;

export const Field = ({ label, error, hint, children, className = "" }) => {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium text-stone-700">
        {label}
      </label>
      {children({ id, "aria-invalid": Boolean(error), className: error ? control.replace("border-stone-300", "border-red-600") : control })}
      {(error || hint) && <p className={`mt-1.5 text-xs ${error ? "text-red-700" : "text-stone-500"}`}>{error || hint}</p>}
    </div>
  );
};

export const TextField = ({ label, error, hint, className, ...props }) => (
  <Field label={label} error={error} hint={hint} className={className}>
    {(p) => <input {...p} className={`${p.className} h-10`} {...props} />}
  </Field>
);

export const TextArea = ({ label, error, hint, className, ...props }) => (
  <Field label={label} error={error} hint={hint} className={className}>
    {(p) => <textarea rows={3} {...p} className={`${p.className} py-2`} {...props} />}
  </Field>
);

export const Options = ({ options }) =>
  options.map(([value, label]) => (
    <option key={value} value={value}>
      {label}
    </option>
  ));

export const SelectField = ({ label, error, hint, className, options, ...props }) => (
  <Field label={label} error={error} hint={hint} className={className}>
    {(p) => (
      <select {...p} className={`${p.className} h-10`} {...props}>
        <Options options={options} />
      </select>
    )}
  </Field>
);

export const FilterSelect = ({ label, options, ...props }) => (
  <div className="sm:w-auto">
    <select aria-label={label} className={`${control} h-10`} {...props}>
      <Options options={options} />
    </select>
  </div>
);

export const Toggle = ({ label, ariaLabel, hint, checked, onChange, disabled }) => (
  <label className="flex cursor-pointer items-start gap-3">
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel || label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition disabled:opacity-50 ${checked ? "bg-stone-900" : "bg-stone-300"}`}
    >
      <span className={`absolute top-0.5 left-0.5 size-4 rounded-full bg-white transition ${checked ? "translate-x-4" : ""}`} />
    </button>
    {label && (
      <span className="text-sm text-stone-800">
        {label}
        {hint && <span className="block text-xs text-stone-500">{hint}</span>}
      </span>
    )}
  </label>
);

export const SearchInput = ({ value, onChange, placeholder = "Search" }) => (
  <div className="relative min-w-48 flex-1">
    <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stone-400" />
    <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className={`${control} h-10 pl-9`} />
  </div>
);

export const useDebounced = (value, delay = 300) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
};

export const Tabs = ({ tabs, value, onChange, wrap = false }) => (
  <div className={`mb-5 flex gap-1 border-b border-stone-200 ${wrap ? "flex-wrap" : "overflow-x-auto overflow-y-hidden"}`} role="tablist">
    {tabs.map(([id, label]) => (
      <button
        key={id}
        type="button"
        role="tab"
        aria-selected={value === id}
        onClick={() => onChange(id)}
        className={`-mb-px border-b-2 px-4 py-2.5 text-sm whitespace-nowrap transition ${
          value === id ? "border-stone-900 font-medium text-stone-900" : "border-transparent text-stone-500 hover:text-stone-800"
        }`}
      >
        {label}
      </button>
    ))}
  </div>
);

export const Dialog = ({ title, onClose, children, width = "max-w-xl" }) => {
  const id = useId();
  return (
    <Modal open onClose={onClose} labelledBy={id} width={width}>
      <div className="text-stone-900 [color-scheme:light]">
        <h2 id={id} className="mb-6 pr-8 font-display text-2xl text-stone-900">
          {title}
        </h2>
        {children}
      </div>
    </Modal>
  );
};

export const DialogActions = ({ children }) => (
  <div className="mt-7 flex flex-wrap justify-end gap-2 border-t border-stone-100 pt-5">{children}</div>
);

// Runs a request, shows the result as a toast and returns true on success
export const attempt = async (request, onSuccess) => {
  try {
    const res = await request();
    toast.success(res.message);
    await onSuccess?.(res);
    return true;
  } catch (err) {
    toast.error(getErrorMessage(err));
    return false;
  }
};

export const ConfirmDialog = ({ title, text, confirmLabel = "Delete", onConfirm, onClose }) => {
  const [busy, setBusy] = useState(false);
  return (
    <Dialog title={title} onClose={onClose} width="max-w-md">
      <p className="text-sm leading-6 text-stone-600">{text}</p>
      <DialogActions>
        <Button variant="secondary" onClick={onClose}>
          Keep
        </Button>
        <Button
          variant="danger"
          loading={busy}
          onClick={async () => {
            setBusy(true);
            await onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export const IconButton = ({ label, icon: Icon, danger, className = "", ...props }) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    className={`rounded-md p-2 text-stone-500 transition ${danger ? "hover:bg-red-50 hover:text-red-700" : "hover:bg-stone-100 hover:text-stone-900"} ${className}`}
    {...props}
  >
    <Icon className="size-4" />
  </button>
);

export const Pagination = ({ result, onPage }) => (
  <div className="flex items-center justify-between border-t border-stone-100 px-4 py-3 text-xs text-stone-500">
    <span>
      {result.total} total · page {result.page} of {result.pages}
    </span>
    <div className="flex gap-1">
      <IconButton label="Previous page" icon={ChevronLeft} disabled={result.page <= 1} onClick={() => onPage(result.page - 1)} style={{ opacity: result.page <= 1 ? 0.3 : 1 }} />
      <IconButton label="Next page" icon={ChevronRight} disabled={result.page >= result.pages} onClick={() => onPage(result.page + 1)} style={{ opacity: result.page >= result.pages ? 0.3 : 1 }} />
    </div>
  </div>
);

export const AUDIENCE_OPTIONS = [
  ["both", "Women & men"],
  ["women", "Women"],
  ["men", "Men"],
];
export const audienceLabel = (value) => AUDIENCE_OPTIONS.find(([v]) => v === value)?.[1] || value;
