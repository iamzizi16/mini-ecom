// src/services/fakeApi.js
const mockProducts = [
  {
    id: "p1",
    title: "iPhone 15 Pro Max",
    price: 23999000,
    stock: 8,
    image: "./public/img/ip.jpg"
  },
  {
    id: "p2",
    title: "MacBook Air M2",
    price: 18999000,
    stock: 5,
    image: "./public/img/aple.jpg"
  },
  {
    id: "p3",
    title: "iPad Pro 12.9”",
    price: 16999000,
    stock: 7,
    image: "./public/img/ipad.jpg"
  },
  {
    id: "p4",
    title: "AirPods Pro (2nd Gen)",
    price: 3999000,
    stock: 20,
    image: "./public/img/air.jpg"
  }
];

export function fakeFetch(url, options = {}) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (url === "/api/products") {
        resolve({ ok: true, json: async () => structuredClone(mockProducts) });
        return;
      }

      if (url === "/api/checkout" && options.method === "POST") {
        const body = JSON.parse(options.body || "{}");
        if (Math.random() < 0.12) {
          reject(new Error("Server gagal memproses transaksi"));
        } else {
          resolve({
            ok: true,
            json: async () => ({ success: true, orderId: "ORD" + Date.now(), payload: body })
          });
        }
        return;
      }

      reject(new Error("Endpoint tidak ditemukan: " + url));
    }, 600);
  });
}
