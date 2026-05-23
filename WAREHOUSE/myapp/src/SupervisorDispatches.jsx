import { useEffect, useState } from "react";

export default function SupervisorDispatches() {
  const [orders, setOrders] = useState([]);
  const [tracking, setTracking] = useState({});
  const [trackPage, setTrackPage] = useState(1);
  const [dispatchedIds, setDispatchedIds] = useState([]);

  const token = localStorage.getItem("token");
  const TRACK_PAGE_SIZE = 2;

  const normalize = (v) => (v || "").toString().trim().toUpperCase();

  const loadOrders = async () => {
    try {
      const res = await fetch("http://localhost:8089/api/orders", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) return;

      const data = await res.json();

      const verified = data.filter(
        (o) =>
          normalize(o.status) === "VERIFIED" &&
          !dispatchedIds.includes(o.id)
      );

      setOrders(verified);
    } catch (e) {
      console.log("Load error", e);
    }
  };

  useEffect(() => {
    loadOrders();
    const i = setInterval(loadOrders, 3000);
    return () => clearInterval(i);
  }, [dispatchedIds, token]);

  const updateLocalStatus = (orderId, status) => {
    let local = JSON.parse(localStorage.getItem("sales_orders")) || [];

    local = local.map((o) =>
      String(o.orderId) === String(orderId) ? { ...o, status } : o
    );

    localStorage.setItem("sales_orders", JSON.stringify(local));
  };

  const persistTracking = (orderId, status, location) => {
  const saved = JSON.parse(localStorage.getItem("tracking")) || {};

  const next = {
    ...saved,
    [orderId]: [
      ...(saved[orderId] || []),
      { status, location, time: new Date().toLocaleString() },
    ],
  };

  localStorage.setItem("tracking", JSON.stringify(next));
  setTracking(next);

  /* ⭐ VERY IMPORTANT — CONNECT ADMIN DASHBOARD */
 if (status === "Delivered") {
  let orders =
    JSON.parse(localStorage.getItem("sales_orders")) || [];

  orders = orders.map((o) =>
    String(o.orderId) === String(orderId)
      ? { ...o, status: "DELIVERED" }
      : o
  );

  localStorage.setItem(
    "sales_orders",
    JSON.stringify(orders)
  );

  // ADD THIS LINE
  window.dispatchEvent(new Event("storage"));
}
};

  const dispatchOrder = async (order) => {
    const now = new Date().toLocaleString();

    if (order.id) {
      await fetch(`http://localhost:8089/api/orders/${order.id}/dispatch`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
    }

    setDispatchedIds((p) => [...p, order.id]);
    updateLocalStatus(order.orderId, "SHIPPED");

    setOrders((prev) =>
      prev.filter((o) => o.orderId !== order.orderId)
    );

    let saved = JSON.parse(localStorage.getItem("tracking")) || {};

    saved[order.orderId] = [
      { status: "Shipped", location: "Warehouse", time: now },
    ];

    localStorage.setItem("tracking", JSON.stringify(saved));
    setTracking(saved);        // ⭐ IMPORTANT FIX
    setTrackPage(1);

    setTimeout(() => persistTracking(order.orderId, "In Transit", "City Hub"), 3000);
    setTimeout(() => persistTracking(order.orderId, "Out For Delivery", "Local Hub"), 6000);
    setTimeout(() => persistTracking(order.orderId, "Delivered", "Customer Address"), 9000);
  };

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("tracking")) || {};
    setTracking(saved);
    setTrackPage(1);
  }, []);

  const trackingKeys = Object.keys(tracking).reverse();
  const totalPages = Math.ceil(trackingKeys.length / TRACK_PAGE_SIZE);

  const paginatedKeys = trackingKeys.slice(
    (trackPage - 1) * TRACK_PAGE_SIZE,
    trackPage * TRACK_PAGE_SIZE
  );

  useEffect(() => {
    if (trackPage > totalPages && totalPages !== 0) {
      setTrackPage(totalPages);
    }
  }, [tracking, totalPages]);

  return (
    <div className="max-w-6xl mx-auto text-white p-8">
      <h1 className="text-3xl font-bold mb-8">Supervisor Dispatch</h1>

      <div className="bg-slate-800 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-700">
            <tr>
              <th className="p-4 text-left">Order</th>
              <th className="p-4">SKU</th>
              <th className="p-4">Qty</th>
              <th className="p-4">Bin</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>

          <tbody>
            {orders.map((o) => (
              <tr key={o.orderId} className="border-t border-slate-700">
                <td className="p-4">{o.orderId}</td>
                <td className="p-4 text-blue-400">{o.sku}</td>
                <td className="p-4">{o.qty}</td>
                <td className="p-4">{o.bin}</td>
                <td className="p-4">
                  <button
                    onClick={() => dispatchOrder(o)}
                    className="px-4 py-2 bg-emerald-600 rounded"
                  >
                    Dispatch
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {paginatedKeys.map((orderId) => (
        <div key={orderId} className="mt-8 bg-slate-800 p-6 rounded-lg">
          <h2 className="text-xl font-semibold mb-4">Tracking — {orderId}</h2>

          {tracking[orderId].map((t, i) => (
            <div key={i} className="flex justify-between bg-slate-700 p-3 rounded mb-2">
              <div>
                <p className="font-semibold text-emerald-400">{t.status}</p>
                <p className="text-sm text-slate-300">{t.location}</p>
              </div>
              <p className="text-sm text-slate-400">{t.time}</p>
            </div>
          ))}
        </div>
      ))}

      {totalPages > 1 && (
        <div className="flex justify-center gap-3 mt-6">
          <button
            disabled={trackPage === 1}
            onClick={() => setTrackPage((p) => p - 1)}
            className="px-4 py-2 bg-slate-700 rounded disabled:opacity-40"
          >
            Prev
          </button>

          <span className="px-4 py-2 bg-slate-800 rounded">
            {trackPage} / {totalPages}
          </span>

          <button
            disabled={trackPage === totalPages}
            onClick={() => setTrackPage((p) => p + 1)}
            className="px-4 py-2 bg-slate-700 rounded disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

