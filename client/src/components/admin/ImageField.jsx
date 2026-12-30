import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../Button.jsx";
import { uploadImage } from "../../api/admin.api.js";
import { getErrorMessage } from "../../utils/errors.js";
import { control } from "./ui.jsx";

const TYPES = ["image/jpeg", "image/png", "image/webp"];

const ImageField = ({ label, value, onChange, error, fallback, logo, hint }) => {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!TYPES.includes(file.type)) return toast.error("Choose a JPG, PNG or WEBP image");
    if (file.size > 5 * 1024 * 1024) return toast.error("Image must be smaller than 5 MB");
    setBusy(true);
    try {
      onChange((await uploadImage(file)).url);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <p className="mb-1.5 text-[13px] font-medium text-stone-700">{label}</p>
      <div className="flex items-center gap-4">
        <div className={`relative grid size-24 shrink-0 place-items-center overflow-hidden rounded-lg border border-stone-200 text-stone-400 ${logo ? "bg-[#0e0f11] p-2" : "bg-stone-50"}`}>
          {value || fallback ? <img src={value || fallback} alt="" className={`size-full ${logo ? "object-contain" : "object-cover"}`} /> : <ImagePlus className="size-6" />}
          {!value && fallback && <span className="absolute inset-x-0 bottom-0 bg-black/60 py-0.5 text-center text-[10px] text-white">Default</span>}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" loading={busy} onClick={() => input.current.click()}>
              {value || fallback ? "Replace" : "Upload image"}
            </Button>
            {value && (
              <Button variant="ghost" size="sm" onClick={() => onChange("")}>
                <X className="size-3.5" /> {fallback ? "Use default" : "Remove"}
              </Button>
            )}
          </div>
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="or paste an https:// link"
            aria-label={`${label} link`}
            className={`${control} h-9`}
          />
        </div>
        <input ref={input} type="file" accept={TYPES.join(",")} hidden onChange={pick} />
      </div>
      {(error || hint) && <p className={`mt-1.5 text-xs ${error ? "text-red-700" : "text-stone-500"}`}>{error || hint}</p>}
    </div>
  );
};

export default ImageField;
