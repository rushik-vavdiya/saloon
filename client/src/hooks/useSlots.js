import { useCallback, useEffect, useRef, useState } from "react";
import { getErrorMessage } from "../utils/errors.js";

// Loads free times whenever `key` changes. An empty key means nothing to load yet.
export default function useSlots(key, load) {
  const [state, setState] = useState({ key: "", slots: [], reason: "" });
  const [version, setVersion] = useState(0);
  const loadRef = useRef(load);
  loadRef.current = load;
  const current = key ? `${key}#${version}` : "";

  useEffect(() => {
    if (!current) return;
    let active = true;
    loadRef
      .current()
      .then((res) => active && setState({ key: current, slots: res.slots, reason: res.reason }))
      .catch((err) => active && setState({ key: current, slots: [], reason: getErrorMessage(err) }));
    return () => {
      active = false;
    };
  }, [current]);

  const refresh = useCallback(() => setVersion((v) => v + 1), []);
  const ready = current && state.key === current;
  return {
    slots: ready ? state.slots : [],
    reason: ready ? state.reason : "",
    loading: Boolean(current) && !ready,
    refresh,
  };
}
