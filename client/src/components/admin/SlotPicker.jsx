import Spinner from "../Spinner.jsx";
import { formatTime } from "../../utils/format.js";

const SlotPicker = ({ availability, value, onChange }) => {
  const { slots, reason, loading } = availability;
  return (
    <div>
      <p className="mb-1.5 text-[13px] font-medium text-stone-700">Time</p>
      {loading ? (
        <div className="flex justify-center py-6 text-stone-400">
          <Spinner />
        </div>
      ) : !slots.length ? (
        <p className="rounded-md bg-stone-50 px-4 py-5 text-center text-sm text-stone-500">{reason || "Choose a service and date to see free times."}</p>
      ) : (
        <div className="grid max-h-44 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-5">
          {slots.map((slot) => (
            <button
              key={slot}
              type="button"
              aria-pressed={slot === value}
              onClick={() => onChange(slot)}
              className={`h-9 rounded-md border text-[13px] transition ${
                slot === value ? "border-stone-900 bg-stone-900 text-white" : "border-stone-300 hover:border-stone-500"
              }`}
            >
              {formatTime(slot)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default SlotPicker;
