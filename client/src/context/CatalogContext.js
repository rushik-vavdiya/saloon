import { createContext, useContext } from "react";

export const CatalogContext = createContext(null);

// const { site, settings, services, staff, offers, gallery, reviews, reload } = useCatalog();
export const useCatalog = () => useContext(CatalogContext);
