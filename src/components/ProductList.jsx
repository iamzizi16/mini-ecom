// src/components/ProductList.jsx
import React from "react";

export default function ProductList({ products, loading, error, onAdd }) {
  if (loading) return <div className="p-4">Loading products…</div>;
  if (error) return <div className="p-4 text-red-600">Error: {error.message}</div>;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((p) => (
        <div
          key={p.id}
          className="border rounded-2xl p-4 bg-white shadow-md hover:shadow-xl transition"
        >
          <img
            src={p.image}
            alt={p.title}
            className="w-full h-40 object-contain mb-3"
          />
          <div className="font-semibold text-lg">{p.title}</div>
          <div className="text-sm text-gray-500">Stock: {p.stock}</div>
          <div className="mt-2 font-bold text-sky-700 text-xl">
            Rp {p.price.toLocaleString("id-ID")}
          </div>
          <button
            onClick={() => onAdd(p)}
            className="mt-4 w-full py-2 rounded-xl bg-sky-600 text-white hover:bg-sky-700 transition"
          >
            Tambah ke Keranjang
          </button>
        </div>
      ))}
    </div>
  );
}
