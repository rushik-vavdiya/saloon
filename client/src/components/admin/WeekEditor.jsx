import { Toggle, control } from "./ui.jsx";
import { DAY_NAMES, WEEK_ORDER } from "../../utils/format.js";

const TimeInput = ({ label, value, onChange }) => (
  <label className="block min-w-0">
    <span className="mb-1 block text-[11px] text-stone-500">{label}</span>
    <input type="time" value={value} onChange={(e) => onChange(e.target.value)} className={`${control} h-9 px-2`} />
  </label>
);

const WeekEditor = ({ value, onChange, openLabel = "Open" }) => {
  const update = (day, patch) => onChange(value.map((d) => (d.day === day ? { ...d, ...patch } : d)));
  const copyToAll = (source) =>
    onChange(value.map((d) => (d.isOpen ? { ...source, day: d.day } : d)));

  return (
    <ul className="divide-y divide-stone-100">
      {WEEK_ORDER.map((day) => {
        const d = value.find((v) => v.day === day);
        return (
          <li key={day} className="grid items-center gap-3 px-5 py-4 xl:grid-cols-[150px_1fr_110px]">
            <Toggle label={DAY_NAMES[day]} hint={d.isOpen ? openLabel : "Off"} checked={d.isOpen} onChange={(isOpen) => update(day, { isOpen })} />
            {d.isOpen ? (
              <>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <TimeInput label="Start" value={d.start} onChange={(start) => update(day, { start })} />
                  <TimeInput label="End" value={d.end} onChange={(end) => update(day, { end })} />
                  <TimeInput label="Break start" value={d.breakStart} onChange={(breakStart) => update(day, { breakStart })} />
                  <TimeInput label="Break end" value={d.breakEnd} onChange={(breakEnd) => update(day, { breakEnd })} />
                </div>
                <div className="flex gap-3 text-xs text-stone-500 xl:flex-col xl:items-end xl:gap-1">
                  <button type="button" className="hover:text-stone-900 hover:underline" onClick={() => copyToAll(d)}>
                    Copy to all days
                  </button>
                  {(d.breakStart || d.breakEnd) && (
                    <button type="button" className="hover:text-stone-900 hover:underline" onClick={() => update(day, { breakStart: "", breakEnd: "" })}>
                      Clear break
                    </button>
                  )}
                </div>
              </>
            ) : (
              <p className="text-sm text-stone-400">No bookings on this day</p>
            )}
          </li>
        );
      })}
    </ul>
  );
};

export default WeekEditor;
