import { useEffect, useState } from "react";

export default function SupervisorDashboard() {
  const [warehouses, setWarehouses] = useState([]);
  const [stats, setStats] = useState({
    inventory: 0,
    ready: 0,
    approved: 0,
    shipped: 0,
    delivered: 0,
  });

  const normalize = (v) =>
    (v || "").toString().trim().toUpperCase();

  const token = localStorage.getItem("token");

  const getSupervisorEmail = () => {
    const user = JSON.parse(localStorage.getItem("user")) || {};
    return (user.email || "").toLowerCase().trim();
  };

  const handleSessionExpire = () => {
    localStorage.clear();
    alert("Session expired. Please login again.");
    window.location.href = "/login";
  };

  const safeFetch = async (url) => {
    if (!token) {
      handleSessionExpire();
      return [];
    }

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (res.status === 401 || res.status === 403) {
      handleSessionExpire();
      return [];
    }

    return res.json();
  };

  const loadData = async () => {
    const email = getSupervisorEmail();
    if (!email) return;

    try {
      /* ================= Warehouses ================= */

      const allWH =
        JSON.parse(localStorage.getItem("warehouses")) || [];

      setWarehouses(
        allWH.filter(
          (w) =>
            (w.supervisor || "").toLowerCase().trim() === email
        )
      );

      /* ================= Inventory ================= */

      const inventory = await safeFetch(
        "http://localhost:8088/api/products"
      );

      /* ================= Orders ================= */

      const backendOrders = await safeFetch(
        "http://localhost:8089/api/orders"
      );

      const localOrders =
        JSON.parse(localStorage.getItem("sales_orders")) || [];

      // Merge without duplicates (based on orderId)
      const map = new Map();

      [...backendOrders, ...localOrders].forEach((o) => {
        const key = o.orderId || o.id;
        if (key) map.set(String(key), o);
      });

      const allOrders = Array.from(map.values());

      /* ================= STATUS COUNT ================= */

      setStats({
  inventory: inventory.length,

  ready: allOrders.filter((o) => {
  const s = normalize(o.status);
  return s.includes("READY") || s.includes("AUDIT");
}).length,

  approved: allOrders.filter((o) =>
    ["VERIFIED", "APPROVED", "PACKED"].includes(normalize(o.status))
  ).length,

  shipped: allOrders.filter((o) =>
    ["SHIPPED", "DISPATCHED", "DISPATCH"].includes(normalize(o.status))
  ).length,

  delivered: allOrders.filter((o) => {
  const s = normalize(o.status);

  return (
    s === "DELIVERED" ||
    s === "COMPLETED" ||
    s === "COMPLETE" ||
    s.includes("DELIVER")
  );
}).length,
});
    } catch (e) {
      console.log("Dashboard load error", e);
    }
  };

  useEffect(() => {
    loadData();

    const i = setInterval(loadData, 4000);
    window.addEventListener("storage", loadData);
    window.addEventListener("focus", loadData);

    return () => {
      clearInterval(i);
      window.removeEventListener("storage", loadData);
      window.removeEventListener("focus", loadData);
    };
  }, []);

  const card =
    "bg-slate-800 p-6 rounded-xl text-center shadow border";

  return (
    <div className="min-h-screen bg-slate-900 text-white p-10">
      <h1 className="text-4xl font-bold mb-6">
        Supervisor Live Dashboard
      </h1>

      {/* ================= STATS ================= */}

      <div className="grid grid-cols-5 gap-6 mb-14">
        {[
          ["Inventory", stats.inventory, "border-blue-500 text-blue-400"],
          ["Ready", stats.ready, "border-yellow-500 text-yellow-400"],
          ["Verified", stats.approved, "border-purple-500 text-purple-400"],
          ["Shipped", stats.shipped, "border-emerald-500 text-emerald-400"],
          ["Delivered", stats.delivered, "border-rose-500 text-rose-400"],
        ].map(([label, val, style]) => (
          <div key={label} className={`${card} ${style}`}>
            <p className="text-sm text-slate-400">{label}</p>
            <h2 className="text-3xl font-bold">{val}</h2>
          </div>
        ))}
      </div>

      {/* ================= WAREHOUSES ================= */}

      <h2 className="text-2xl text-amber-400 mb-4">
        Warehouses Assigned To You
      </h2>

      <div className="grid grid-cols-3 gap-6">
        {warehouses.length === 0 && (
          <p className="text-slate-400">
            No warehouse assigned by Admin
          </p>
        )}

        {warehouses.map((w) => (
          <div
            key={w.id}
            className="bg-slate-800 rounded-xl p-6 border"
          >
            <h3 className="text-blue-400 font-semibold">
              {w.name}
            </h3>
            <p className="text-sm text-slate-300 mt-2">
              📦 {w.type}
            </p>
            {w.location && (
              <p className="text-xs text-slate-400">
                📍 {w.location}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
