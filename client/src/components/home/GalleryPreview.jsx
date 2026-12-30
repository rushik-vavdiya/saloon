import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import { filterByAudience } from "../../data/audience.js";
import { useCatalog } from "../../context/CatalogContext.js";
import { useAudience } from "../../context/AudienceContext.js";
import Container from "../common/Container.jsx";
import HomeHeading, { Tabs, TextLink } from "./HomeHeading.jsx";

const lightButton = "grid size-11 shrink-0 place-items-center rounded-full bg-white/15 text-white transition hover:bg-white hover:text-deep";

const Lightbox = ({ items, index, onChange, onClose }) => {
  const ref = useRef(null);
  const item = items[index];
  const move = (step) => onChange((index + step + items.length) % items.length);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label="Photo viewer"
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") move(1);
        if (event.key === "ArrowLeft") move(-1);
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none animate-fade-in bg-deep/95 p-0 text-white backdrop:bg-transparent"
    >
      <div
        className="flex h-full flex-col items-center justify-center gap-5 px-4 pt-20 pb-6 sm:px-10 sm:pb-8"
        onClick={(event) => event.target === event.currentTarget && onClose()}
      >
        <button type="button" onClick={() => onClose()} aria-label="Close photo" className={`absolute top-4 right-4 ${lightButton}`}>
          <X className="size-5" />
        </button>
        <img src={item.image} alt={item.alt} className="min-h-0 max-w-full flex-1 rounded-2xl object-contain" />
        <div className="flex items-center gap-5">
          <button type="button" onClick={() => move(-1)} aria-label="Previous photo" className={lightButton}>
            <ArrowLeft className="size-5" />
          </button>
          <div className="min-w-40 text-center">
            <p className="font-medium">{item.alt}</p>
            <p className="mt-0.5 text-xs text-white/70">
              {index + 1} of {items.length}
            </p>
          </div>
          <button type="button" onClick={() => move(1)} aria-label="Next photo" className={lightButton}>
            <ArrowRight className="size-5" />
          </button>
        </div>
      </div>
    </dialog>
  );
};

// Six photos fill a 5 x 2 grid on desktop and a 2 x 5 grid on phones.
const mosaic = ["col-span-2 row-span-2", "row-span-2", "", "", "row-span-2 lg:row-span-1", ""];
const LIMIT = mosaic.length;

const GalleryPreview = () => {
  const { audience, copy } = useAudience();
  const { gallery } = useCatalog();
  const [category, setCategory] = useState("All");
  const [viewing, setViewing] = useState(null);

  const photos = filterByAudience(gallery, audience);
  if (!photos.length) return null;
  const categories = ["All", ...new Set(photos.map((p) => p.category))];
  const current = categories.includes(category) ? category : "All";
  const items = current === "All" ? photos : photos.filter((p) => p.category === current);
  const shown = items.slice(0, LIMIT);
  const full = shown.length === LIMIT;
  const extra = items.length - shown.length;

  return (
    <section className="border-y border-line bg-tint py-20 sm:py-28">
      <Container>
        <HomeHeading kicker={copy.galleryKicker} title={copy.galleryTitle} text={copy.galleryText}>
          <TextLink to="/gallery">View gallery</TextLink>
        </HomeHeading>

        {categories.length > 2 && <Tabs label="Gallery categories" tabs={categories} current={current} onChange={setCategory} className="mt-10" />}

        <div
          key={current}
          className={`mt-8 grid animate-fade-in grid-flow-dense gap-3 sm:gap-4 ${
            full ? "auto-rows-[150px] grid-cols-2 sm:auto-rows-[220px] lg:auto-rows-[320px] lg:grid-cols-5" : "auto-rows-[220px] grid-cols-2 sm:auto-rows-[320px] lg:grid-cols-4"
          }`}
        >
          {shown.map((item, index) => {
            const more = extra > 0 && index === shown.length - 1;
            const photo = (
              <img src={item.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[center_35%] transition duration-700 group-hover:scale-110" />
            );
            const tile = `group relative block cursor-pointer overflow-hidden rounded-xl bg-card text-left text-white ${full ? mosaic[index] : ""}`;
            return more ? (
              <Link key={item.id} to="/gallery" className={tile}>
                {photo}
                <span className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 transition group-hover:bg-accent group-hover:text-onaccent">
                  <span className="font-display text-5xl font-bold">+{extra}</span>
                  <span className="mt-1 text-xs font-bold tracking-[0.14em] uppercase">See all</span>
                </span>
              </Link>
            ) : (
              <button key={item.id} type="button" onClick={() => setViewing(index)} aria-label={`Open photo: ${item.alt}`} className={tile}>
                {photo}
                <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent transition duration-300 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-visible:opacity-100" />
                <span className="absolute top-4 right-4 hidden size-10 place-items-center rounded-full bg-accent text-onaccent opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100 sm:grid">
                  <Expand className="size-4" />
                </span>
                <span className="absolute inset-x-0 bottom-0 p-3 transition duration-300 sm:p-5 lg:translate-y-3 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-visible:translate-y-0 lg:group-focus-visible:opacity-100">
                  <span className="block text-[11px] font-bold tracking-[0.14em] text-peach uppercase">{item.category}</span>
                  <span className="mt-1 block text-sm font-medium sm:text-base">{item.alt}</span>
                </span>
              </button>
            );
          })}
        </div>
      </Container>

      {viewing !== null && items[viewing] && <Lightbox items={items} index={viewing} onChange={setViewing} onClose={() => setViewing(null)} />}
    </section>
  );
};

export default GalleryPreview;
