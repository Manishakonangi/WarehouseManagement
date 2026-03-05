import { useEffect, useMemo, useState } from "react";

export default function SupervisorInventory() {
  const [inventory, setInventory] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
const pageSize = 6;


  useEffect(() => {
    const safeParse = (key) => {
      try {
        return JSON.parse(localStorage.getItem(key)) || [];
      } catch {
        return [];
      }
    };

    const loadInventory = async () => {
      try {
        const res = await fetch("http://localhost:8088/api/products", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        let backend = [];
        if (res.ok) backend = await res.json();

        const local = safeParse("inventory_records");

        const normalized = [...backend, ...local].map((i) => ({
          sku: i.sku,
          qty:
            i.qty ??
            i.quantity ??
            i.stock ??
            i.availableQty ??
            i.currentQty ??
            0,
          bin: i.bin ?? i.category ?? "G-01-GEN",
          time: i.time
            ? new Date(i.time).toLocaleString()
            : "—",
        }));

        setInventory(normalized);
      } catch {
        setInventory(safeParse("inventory_records"));
      }
    };

    loadInventory();

    window.addEventListener("storage", loadInventory);
    window.addEventListener("focus", loadInventory);

    return () => {
      window.removeEventListener("storage", loadInventory);
      window.removeEventListener("focus", loadInventory);
    };
  }, []);


  const isLow = (q) => Number(q) < 20;


  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return inventory.filter(
      (i) =>
        i.sku.toLowerCase().includes(q) ||
        i.bin.toLowerCase().includes(q)
    );
  }, [search, inventory]);


  const binTotals = useMemo(() => {
    const map = {};
    inventory.forEach((i) => {
      map[i.bin] = (map[i.bin] || 0) + Number(i.qty);
    });
    return map;
  }, [inventory]);

  const boxColor = (qty) =>
    qty > 100
      ? "border-emerald-500 text-emerald-400"
      : qty > 40
      ? "border-yellow-500 text-yellow-400"
      : "border-rose-500 text-rose-400";
const totalPages = Math.ceil(filtered.length / pageSize);
const start = (page - 1) * pageSize;
const paginated = filtered.slice(start, start + pageSize);

useEffect(() => {
  setPage(1);
}, [search, inventory]);
  return (
    <div className="max-w-7xl mx-auto text-white">
      <h1 className="text-3xl font-bold mb-6">Inventory Dashboard</h1>

      <div className="mb-8">
        <input
          placeholder="Search by SKU or Bin..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full h-10 px-4 rounded-md bg-slate-900 border border-slate-600 outline-none"
        />
      </div>

      <h2 className="text-xl font-semibold mb-4">
        Warehouse Layout (Top View)
      </h2>

      <div className="space-y-8 mb-12">

        <div>
          <h3 className="text-blue-400 font-semibold mb-2">Electronics Zone (A)</h3>
          <div className="grid grid-cols-3 gap-4">
            {["A-01-EL","A-02-EL","A-03-EL"].map((b) => {
              const qty = binTotals[b] || 0;
              return (
                <div key={b} className={`p-6 rounded-lg border text-center bg-slate-800 ${boxColor(qty)}`}>
                  <p className="text-xs">{b}</p>
                  <p className="text-2xl font-bold">{qty}</p>
                </div>
              );
            })}
          </div>
        </div>

  
        <div>
          <h3 className="text-green-400 font-semibold mb-2">Food Zone (B)</h3>
          <div className="grid grid-cols-3 gap-4">
            {["B-01-FD","B-02-FD","B-03-FD"].map((b) => {
              const qty = binTotals[b] || 0;
              return (
                <div key={b} className={`p-6 rounded-lg border text-center bg-slate-800 ${boxColor(qty)}`}>
                  <p className="text-xs">{b}</p>
                  <p className="text-2xl font-bold">{qty}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="text-rose-400 font-semibold mb-2">Hazardous Zone (H)</h3>
          <div className="grid grid-cols-2 gap-4">
            {["H-01-HZ","H-02-HZ"].map((b) => {
              const qty = binTotals[b] || 0;
              return (
                <div key={b} className={`p-6 rounded-lg border text-center bg-slate-800 ${boxColor(qty)}`}>
                  <p className="text-xs">{b}</p>
                  <p className="text-2xl font-bold">{qty}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="text-yellow-400 font-semibold mb-2">General Zone (G)</h3>
          <div className="grid grid-cols-3 gap-4">
            {["G-01-GEN","G-02-GEN","G-03-GEN"].map((b) => {
              const qty = binTotals[b] || 0;
              return (
                <div key={b} className={`p-6 rounded-lg border text-center bg-slate-800 ${boxColor(qty)}`}>
                  <p className="text-xs">{b}</p>
                  <p className="text-2xl font-bold">{qty}</p>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      <h2 className="text-xl font-semibold mb-3">Low Stock Alerts</h2>

      <div className="space-y-2 mb-10">
        {inventory
          .filter((i) => isLow(i.qty))
          .map((i, idx) => (
            <div
              key={idx}
              className="bg-rose-500/10 border border-rose-500 p-3 rounded-md text-rose-400 text-sm"
            >
              Low stock: <b>{i.sku}</b> in <b>{i.bin}</b> — Qty: {i.qty}
            </div>
          ))}
      </div>

      <h2 className="text-xl font-semibold mb-3">Stock Audit Table</h2>

      <div className="border border-slate-700 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-700 text-slate-200">
            <tr>
              <th className="p-3 text-left">SKU</th>
              <th className="p-3 text-left">Qty</th>
              <th className="p-3 text-left">Bin</th>
              <th className="p-3 text-left">Added Time</th>
            </tr>
          </thead>

          <tbody className="bg-slate-800">
          {paginated.map((i, idx) => (
              <tr key={idx} className="border-t border-slate-700">
                <td className="p-3 text-blue-400">{i.sku}</td>
                <td className={`p-3 ${isLow(i.qty) ? "text-rose-400 font-semibold" : "text-slate-300"}`}>
                  {i.qty}
                </td>
                <td className="p-3">{i.bin}</td>
                <td className="p-3">{i.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex justify-center items-center gap-4 py-4 bg-slate-900">
  <button
    disabled={page === 1}
    onClick={() => setPage(page - 1)}
    className="px-4 py-1 bg-slate-700 rounded disabled:opacity-40"
  >
    Prev
  </button>

  <span className="px-4 py-1 bg-slate-800 rounded font-semibold">
    {page} / {totalPages || 1}
  </span>

  <button
    disabled={page === totalPages || totalPages === 0}
    onClick={() => setPage(page + 1)}
    className="px-4 py-1 bg-slate-700 rounded disabled:opacity-40"
  >
    Next
  </button>
</div>

      </div>
    </div>
  );
}
