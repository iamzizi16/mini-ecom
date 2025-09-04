// src/hooks/useFetchAdvanced.js
import { useEffect, useState } from "react";
import { fakeFetch } from "../services/fakeApi";

export default function useFetchAdvanced(url, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    let attempts = 0;
    const maxAttempts = 2;

    async function load() {
      setLoading(true);
      setError(null);
      while (attempts <= maxAttempts && mounted) {
        try {
          attempts++;
          const res = await fakeFetch(url);
          const json = await res.json();
          if (!mounted) return;
          setData(json);
          setLoading(false);
          return;
        } catch (err) {
          if (!mounted) return;
          setError(err);
          if (attempts > maxAttempts) {
            setLoading(false);
            return;
          }
        }
      }
    }

    load();
    return () => (mounted = false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, loading, error };
}
