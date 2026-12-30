import { createContext, useContext } from "react";

export const AudienceContext = createContext(null);

export const useAudience = () => useContext(AudienceContext);
