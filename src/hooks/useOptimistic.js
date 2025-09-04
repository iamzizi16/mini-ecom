// src/hooks/useOptimistic.js
import { useState } from "react";

/**
 * useOptimistic:
 * - apply(key, optimisticValue, commitPromise)
 * - returns object { pending, apply }
 * - commitPromise should be a Promise that resolves on server success or rejects on failure.
 */
export default function useOptimistic() {
  const [pending, setPending] = useState([]);

  function apply(key, optimisticValue, commitPromise) {
    // add pending op
    setPending((p) => [...p, { key, optimisticValue }]);

    // when commit completes remove pending and return result
    commitPromise
      .then((res) => {
        setPending((p) => p.filter((op) => op.key !== key));
        return res;
      })
      .catch((err) => {
        setPending((p) => p.filter((op) => op.key !== key));
        throw err;
      });

    return commitPromise;
  }

  return { pending, apply };
}
