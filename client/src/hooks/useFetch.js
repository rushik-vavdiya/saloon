import { useCallback, useEffect, useRef, useState } from "react";
import { getErrorMessage } from "../utils/errors.js";

// Loads data and reloads when `deps` change. Only the latest response is kept.
export default function useFetch(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const id = ++latest.current;
    setLoading(true);
    try {
      const result = await fetcherRef.current();
      if (id === latest.current) {
        setData(result);
        setError("");
      }
    } catch (err) {
      if (id === latest.current) setError(getErrorMessage(err));
    } finally {
      if (id === latest.current) setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    reload();
  }, [reload, ...deps]);

  return { data, error, loading, reload, setData };
}
