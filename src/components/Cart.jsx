// src/components/Cart.jsx
import React, { useMemo, useState } from "react";

export default function Cart({ cart, dispatch, optimisticApply, doCheckout }) {
  const [loadingCheckout, setLoadingCheckout] = useState(false);
  const [msg, setMsg] = useState(null);

  const total = useMemo(() => cart.items.reduce((s, it) => s + it.price * it.qty, 0), [cart.items]);

  async function checkout() {
    setLoadingCheckout(true);
    setMsg(null);
    try {
      const res = await doCheckout();
      setMsg({ type: "success", text: `Transaksi berhasil — ${res.orderId}` });
      setLoadingCheckout(false);
    } catch (err) {
      setMsg({ type: "error", text: `Checkout gagal: ${err.message}` });
      setLoadingCheckout(false);
    }
  }

  return (
    <div className="p-4 border rounded-lg bg-white shadow-sm">
      <div className="font-semibold mb-2">Keranjang</div>
      {cart.items.length === 0 && <div className="text-sm text-gray-500">Keranjang kosong</div>}
      <ul className="space-y-2">
        {cart.items.map((it) => (
          <li key={it.id} className="flex items-center justify-between">
            <div>
              <div className="font-medium">{it.title}</div>
              <div className="text-sm text-gray-600">Rp {it.price.toLocaleString("id-ID")}</div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => {
                  const newQty = Math.max(1, it.qty - 1);
                  // optimistic update locally
                  dispatch({ type: "UPDATE_QTY", payload: { id: it.id, qty: newQty } });
                  // commit to server (simulate)
                  optimisticApply(
                    `update-${it.id}-${Date.now()}`,
                    { id: it.id, qty: newQty },
                    // do a fake server commit (we'll call checkout endpoint but with single item)
                    optimisticApply.commitFn
                      ? optimisticApply.commitFn([{ id: it.id, qty: newQty }])
                      : Promise.resolve()
                  ).catch(() => {
                    // on fail: naive rollback — set back to previous qty (could be improved)
                    // best approach: reload from server
                  });
                }}
                className="px-2 py-1 rounded bg-gray-200"
              >
                -
              </button>

              <div>{it.qty}</div>

              <button
                onClick={() => {
                  const newQty = it.qty + 1;
                  dispatch({ type: "UPDATE_QTY", payload: { id: it.id, qty: newQty } });
                  optimisticApply(
                    `update-${it.id}-${Date.now()}`,
                    { id: it.id, qty: newQty },
                    optimisticApply.commitFn ? optimisticApply.commitFn([{ id: it.id, qty: newQty }]) : Promise.resolve()
                  ).catch(() => {});
                }}
                className="px-2 py-1 rounded bg-gray-200"
              >
                +
              </button>

              <button onClick={() => dispatch({ type: "REMOVE", payload: it.id })} className="ml-2 text-sm text-red-600">
                Hapus
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-4 font-semibold">Total: Rp {total.toLocaleString("id-ID")}</div>

      <div className="mt-4 flex space-x-2">
        <button
          onClick={checkout}
          disabled={cart.items.length === 0 || loadingCheckout}
          className="py-2 px-3 rounded bg-green-600 text-white disabled:opacity-60"
        >
          {loadingCheckout ? "Proses…" : "Checkout"}
        </button>
        <button onClick={() => dispatch({ type: "CLEAR" })} className="py-2 px-3 rounded border">
          Kosongkan
        </button>
      </div>

      {msg && (
        <div className={`mt-3 text-sm ${msg.type === "error" ? "text-red-600" : "text-green-700"}`}>{msg.text}</div>
      )}
    </div>
  );
}
