import { useEffect, useMemo, useState } from "react";
 import { useRef } from "react";
export default function Admin() {
  const [notify, setNotify] = useState(null);
  const [grns, setGrns] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [lastId, setLastId] = useState(null);
const lowShown = useRef(false);
const [page, setPage] = useState(1);
const PER_PAGE = 3;

  
  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(
          "http://localhost:8085/api/notifications/role/ADMIN",
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (!res.ok) return;

        const data = await res.json();

        if (data.length) {
          const latest = data[data.length - 1];

          if (latest.id !== lastId) {
            setNotify(latest);
            setLastId(latest.id);
            setTimeout(() => setNotify(null), 6000);
          }
        }
      } catch {
        console.log("notification error");
      }
    };

    load();
    const i = setInterval(load, 4000);
    return () => clearInterval(i);
  }, [lastId]);
  useEffect(() => {
  if (lowShown.current) return;

  const low = inventory.filter(
    (i) => (i.quantity ?? i.qty ?? i.stock ?? 0) <= 5
  );

  if (low.length) {
    setNotify({ message: `⚠ ${low.length} products running low stock` });
    lowShown.current = true;
    setTimeout(() => setNotify(null), 5000);
  }
}, [inventory]);
const totalPages = Math.ceil(warehouses.length / PER_PAGE);

const paginatedWarehouses = warehouses.slice(
  (page - 1) * PER_PAGE,
  page * PER_PAGE
);

 
  const loadOrders = async () => {
    try {
      const res = await fetch("http://localhost:8089/api/orders", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      let backend = [];
      if (res.ok) backend = await res.json();

      const local = JSON.parse(localStorage.getItem("sales_orders")) || [];

      setOrders([...backend, ...local]);
    } catch {
      console.log("order load error");
    }
  };

  useEffect(() => {
    loadOrders();

    const i = setInterval(loadOrders, 2500);
    window.addEventListener("storage", loadOrders);

    return () => {
      clearInterval(i);
      window.removeEventListener("storage", loadOrders);
    };
  }, []);

  
  useEffect(() => {
    const safeParse = (key) => {
      try {
        return JSON.parse(localStorage.getItem(key)) || [];
      } catch {
        return [];
      }
    };

    const loadBackendInventory = async () => {
      try {
        const res = await fetch("http://localhost:8088/api/products", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        let backend = [];
        if (res.ok) backend = await res.json();

        const local = safeParse("inventory_records");

        setInventory([...backend, ...local]);
      } catch {
        setInventory(safeParse("inventory_records"));
      }
    };

    const loadAll = () => {
      setGrns(safeParse("grn_records"));
      loadBackendInventory();

      let wh = safeParse("warehouses");
      if (!wh.length) wh = safeParse("warehouse_records");
      if (!wh.length) wh = safeParse("warehouse_config");

      const cleaned = wh.map((w) => ({
        ...w,
        type: w.type || "General",
      }));

      setWarehouses(cleaned);
    };

    loadAll();

    window.addEventListener("storage", loadAll);
    window.addEventListener("focus", loadAll);

    return () => {
      window.removeEventListener("storage", loadAll);
      window.removeEventListener("focus", loadAll);
    };
  }, []);

 
  const stats = useMemo(() => {
    const inbound = grns.length;

    const totalStock = inventory.reduce((sum, item) => {
      const value =
        item?.qty ??
        item?.quantity ??
        item?.stock ??
        item?.availableQty ??
        item?.currentQty ??
        0;

      const num = Number(value);
      return sum + (isNaN(num) ? 0 : num);
    }, 0);

    const pendingDispatch = orders.filter((o) =>
      (o.status || "").toLowerCase().includes("dispatch")
    ).length;

   const normalize = (v) =>
  (v || "").toString().trim().toUpperCase();

const delivered = orders.filter(
  (o) => normalize(o.status) === "DELIVERED"
).length;
    const lowStock = inventory.filter(
  (i) => (i.quantity ?? i.qty ?? i.stock ?? 0) <= 5
).length;

return { inbound, totalStock, pendingDispatch, delivered, lowStock };


  }, [grns, inventory, orders]);

  const card =
    "bg-slate-800 p-8 rounded-xl text-center shadow border border-slate-700";

  
  return (
    <div className="p-10 text-white min-h-screen bg-slate-900">
      {notify && (
        <div className="fixed inset-0 flex items-start justify-center pt-6 z-50">
          <div className="bg-blue-600 text-white px-6 py-3 rounded-lg shadow text-lg font-semibold animate-pulse">
            {notify.message}
          </div>
        </div>
      )}

      <h1 className="text-4xl font-bold mb-12">Admin Control Dashboard</h1>

      <div className="grid grid-cols-5 gap-8 mb-14">
        <div className={card}>
          <p className="text-slate-400">Inbound GRNs</p>
          <h2 className="text-4xl text-blue-400 font-bold">{stats.inbound}</h2>
        </div>

        <div className={card}>
          <p className="text-slate-400">Total Inventory Stock</p>
          <h2 className="text-4xl text-emerald-400 font-bold">
            {stats.totalStock}
          </h2>
        </div>

        <div className={card}>
          <p className="text-slate-400">Ready For Dispatch</p>
          <h2 className="text-4xl text-yellow-400 font-bold">
            {stats.pendingDispatch}
          </h2>
        </div>

        <div className={card}>
          <p className="text-slate-400">Delivered Orders</p>
          <h2 className="text-4xl text-rose-400 font-bold">
            {stats.delivered}
          </h2>
        </div>
        <div className={card}>
  <p className="text-slate-400">Low Stock Items</p>
  <h2 className="text-4xl text-red-400 font-bold">
    {stats.lowStock}
  </h2>
</div>
      </div>

      <h2 className="text-2xl text-amber-400 mb-4">Warehouses Configured</h2>

  
  <div className="grid grid-cols-3 gap-6">
  {paginatedWarehouses.map((w, index) => (
    <div
      key={w.id || index}
      className="bg-slate-800 p-5 rounded-xl border border-slate-700 shadow hover:shadow-lg transition"
    >
     
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-blue-400 font-bold">{w.name}</h3>

        <span
          className={`text-xs px-2 py-1 rounded ${
            w.type === "Cold Storage"
              ? "bg-blue-600"
              : w.type === "Hazardous"
              ? "bg-red-600"
              : "bg-amber-600"
          }`}
        >
          {w.type}
        </span>
      </div>


      <p className="font-semibold">{w.supervisorName || "-"}</p>
      <p className="text-xs text-slate-400">{w.supervisor}</p>

      
      <div className="mt-2 text-sm text-slate-300 space-y-1">
        {w.location && <p>📍 {w.location}</p>}
        {w.capacity && <p>Capacity: {w.capacity}</p>}
        {w.contact && <p>📞 {w.contact}</p>}
        {w.temperature && <p>🌡 {w.temperature}</p>}
      </div>

      
      <p
        className={`text-xs font-semibold mt-2 ${
          w.status === "Active"
            ? "text-emerald-400"
            : w.status === "Maintenance"
            ? "text-yellow-400"
            : "text-rose-400"
        }`}
      >
        {w.status}
      </p>
    </div>
  ))}

  {warehouses.length === 0 && (
    <p className="text-slate-400">No warehouses created yet</p>
  )}
</div>

       {totalPages > 1 && (
  <div className="flex justify-center gap-2 mt-8">
    <button
      onClick={() => setPage((p) => Math.max(1, p - 1))}
      className="px-3 py-1 bg-slate-700 rounded"
    >
      Prev
    </button>

    {Array.from({ length: totalPages }, (_, i) => (
      <button
        key={i}
        onClick={() => setPage(i + 1)}
        className={`px-3 py-1 rounded ${
          page === i + 1 ? "bg-blue-500" : "bg-slate-700"
        }`}
      >
        {i + 1}
      </button>
    ))}

    <button
      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
      className="px-3 py-1 bg-slate-700 rounded"
    >
      Next
    </button>
  </div>
)}
    </div>
  );
}
