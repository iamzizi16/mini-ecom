// src/App.jsx
import React, { useReducer, useEffect, useState } from "react";
import useFetchAdvanced from "./hooks/useFetchAdvanced";
import useOptimistic from "./hooks/useOptimistic";
import usePrevious from "./hooks/usePrevious";
import ProductList from "./components/ProductList";
import Cart from "./components/Cart";
import { fakeFetch } from "./services/fakeApi";

function cartReducer(state, action) {
  switch (action.type) {
    case "ADD": {
      const { product, qty = 1 } = action.payload;
      const exists = state.items.find((i) => i.id === product.id);
      if (exists) {
        return { ...state, items: state.items.map((i) => (i.id === product.id ? { ...i, qty: i.qty + qty } : i)) };
      }
      return { ...state, items: [...state.items, { id: product.id, title: product.title, price: product.price, qty }] };
    }
    case "UPDATE_QTY": {
      const { id, qty } = action.payload;
      return { ...state, items: state.items.map((i) => (i.id === id ? { ...i, qty } : i)) };
    }
    case "REMOVE":
      return { ...state, items: state.items.filter((i) => i.id !== action.payload) };
    case "CLEAR":
      return { ...state, items: [] };
    default:
      return state;
  }
}

export default function App() {
  const { data: products, loading, error } = useFetchAdvanced("/api/products", []);
  const [cart, dispatch] = useReducer(cartReducer, { items: [] });
  const optimistic = useOptimistic();
  const [lastTransaction, setLastTransaction] = useState(null);
  const prevTransaction = usePrevious(lastTransaction);

  // commit helper for optimistic updates — return promise from fakeFetch
  optimistic.commitFn = (items) => {
    const payload = { items };
    return fakeFetch("/api/checkout", { method: "POST", body: JSON.stringify(payload) }).then((r) => r.json());
  };

  function handleAdd(product) {
    dispatch({ type: "ADD", payload: { product, qty: 1 } });
    const key = `add-${product.id}-${Date.now()}`;
    const commit = optimistic.commitFn([{ id: product.id, qty: 1 }]);
    optimistic.apply(key, { id: product.id, qty: 1 }, commit)
      .then((res) => {
        setLastTransaction({ success: true, key, orderId: res.orderId, timestamp: Date.now() });
      })
      .catch((err) => {
        setLastTransaction({ success: false, key, error: err.message, timestamp: Date.now() });
      });
  }

  async function doCheckout() {
    const payloadItems = cart.items.map((i) => ({ id: i.id, qty: i.qty }));
    try {
      const res = await fakeFetch("/api/checkout", { method: "POST", body: JSON.stringify({ items: payloadItems }) });
      const json = await res.json();
      setLastTransaction({ success: true, orderId: json.orderId, payload: payloadItems, timestamp: Date.now() });
      dispatch({ type: "CLEAR" });
      localStorage.setItem("lastTx", JSON.stringify({ success: true, orderId: json.orderId }));
      return json;
    } catch (err) {
      setLastTransaction({ success: false, error: err.message, payload: payloadItems, timestamp: Date.now() });
      throw err;
    }
  }

  // load last transaction from localStorage
  useEffect(() => {
    const raw = localStorage.getItem("lastTx");
    if (raw) {
      try {
        setLastTransaction(JSON.parse(raw));
      } catch (e) {}
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <header className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold">Mini E-Commerce</h1>
            <div className="text-sm text-gray-600">Fitur: useFetchAdvanced · useReducer · useMemo · useOptimistic · usePrevious</div>
          </header>

          <ProductList products={products || []} loading={loading} error={error} onAdd={handleAdd} />
        </div>

        <aside>
          <Cart
            cart={cart}
            dispatch={dispatch}
            optimisticApply={(key, optimisticValue, commitPromise) => optimistic.apply(key, optimisticValue, commitPromise)}
            doCheckout={doCheckout}
          />

          <div className="mt-4 p-4 border rounded bg-white">
            <div className="font-medium">Transaksi Terakhir (usePrevious demo)</div>
            <div className="text-sm text-gray-600 mt-2">Current: {lastTransaction ? JSON.stringify(lastTransaction) : "-"}</div>
            <div className="text-sm text-gray-500 mt-2">Previous: {prevTransaction ? JSON.stringify(prevTransaction) : "-"}</div>
          </div>
        </aside>
      </div>
    </div>
  );
}
