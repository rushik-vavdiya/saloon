import Spinner from "../Spinner.jsx";
import { addDays, formatDate, formatTime, toMinutes, weekday } from "../../utils/format.js";

export const isClosed = (settings, date) =>
  settings.holidays.some((h) => h.date === date) || !settings.hours.find((d) => d.day === weekday(date))?.isOpen;

export const firstOpenDate = (settings, validDays = []) => {
  for (let i = 0; i <= settings.booking.maxAdvanceDays; i++) {
    const date = addDays(settings.today, i);
    if (!isClosed(settings, date) && (!validDays.length || validDays.includes(weekday(date)))) return date;
  }
  return settings.today;
};

const GROUPS = [
  ["Morning", 0, 720],
  ["Afternoon", 720, 1020],
  ["Evening", 1020, 1440],
];

const DateTimePicker = ({ settings, date, onDate, time, onTime, availability }) => {
  const days = Array.from({ length: Math.min(settings.booking.maxAdvanceDays + 1, 60) }, (_, i) => addDays(settings.today, i));
  const { slots, reason, loading } = availability;

  return (
    <div className="min-w-0">
      <div className="flex gap-2 overflow-x-auto pb-3" role="group" aria-label="Choose a date">
        {days.map((day) => {
          const closed = isClosed(settings, day);
          const active = day === date;
          return (
            <button
              key={day}
              type="button"
              disabled={closed}
              aria-pressed={active}
              aria-label={`${formatDate(day)}${closed ? ", closed" : ""}`}
              onClick={() => onDate(day)}
              className={`flex w-16 shrink-0 flex-col items-center rounded-2xl border py-2.5 transition disabled:cursor-not-allowed disabled:opacity-30 ${
                active ? "border-accent bg-accent text-onaccent" : "border-line bg-card hover:border-accent"
              }`}
            >
              <span className="text-[11px] uppercase">{day === settings.today ? "Today" : formatDate(day, { weekday: "short" })}</span>
              <span className="text-xl">{formatDate(day, { day: "numeric" })}</span>
              <span className="text-[11px]">{formatDate(day, { month: "short" })}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 min-h-24" aria-live="polite">
        {loading ? (
          <div className="flex justify-center py-8 text-accent">
            <Spinner />
          </div>
        ) : !slots.length ? (
          <p className="rounded-2xl border border-line bg-page px-4 py-6 text-center text-sm text-muted">
            {reason ? `${reason}. Try another date or expert.` : "Choose a service to see free times."}
          </p>
        ) : (
          GROUPS.map(([label, from, to]) => {
            const group = slots.filter((s) => toMinutes(s) >= from && toMinutes(s) < to);
            if (!group.length) return null;
            return (
              <div key={label} className="mb-4">
                <p className="mb-2 text-xs uppercase tracking-[0.16em] text-muted">{label}</p>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-6">
                  {group.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      aria-pressed={slot === time}
                      onClick={() => onTime(slot)}
                      className={`min-h-10 rounded-full border text-sm font-medium transition ${
                        slot === time ? "border-accent bg-accent text-onaccent" : "border-line bg-card hover:border-accent"
                      }`}
                    >
                      {formatTime(slot)}
                    </button>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default DateTimePicker;
