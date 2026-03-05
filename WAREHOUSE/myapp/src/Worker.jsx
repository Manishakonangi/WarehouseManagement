import { useEffect, useMemo, useState } from "react";

export default function WorkerDashboard() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [scannedOrderId, setScannedOrderId] = useState(null);

 
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(5);

 

  const loadOrders = async () => {
    try {
      const res = await fetch("http://localhost:8089/api/orders", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      let backend = [];

      if (res.ok) {
        const data = await res.json();
        backend = data.filter((o) => o.status === "PENDING_PICK");
      }

      const local = JSON.parse(localStorage.getItem("sales_orders")) || [];
      const localPending = local.filter((o) => o.status === "PENDING_PICK");

      const merged = [
        ...backend,
        ...localPending.filter(
          (l) => !backend.find((b) => b.orderId === l.orderId)
        ),
      ];

      setOrders(merged);
    } catch (err) {
      console.log("Order load error", err);
    }
  };

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 2000);
    return () => clearInterval(interval);
  }, []);

 

  const handleRowScan = (order) => setScannedOrderId(order.id);


  const handlePick = async (order) => {
    const user = JSON.parse(localStorage.getItem("user")) || {};
    const email = user.email?.toLowerCase().trim();

    const staff = JSON.parse(localStorage.getItem("staff_accounts")) || [];

    const worker = staff.find(
      (s) => s.email?.toLowerCase().trim() === email && s.role === "Worker"
    );

    if (!worker) return alert("Worker not mapped");

    try {
      await fetch(`http://localhost:8089/api/orders/${order.id}/pick`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          workerId: worker.staffId,
          pickStart: new Date(),
          pickedTime: new Date(),
        }),
      });

      let local = JSON.parse(localStorage.getItem("sales_orders")) || [];

      if (!local.find((x) => x.id === order.id)) local.push(order);

      local = local.map((o) =>
        o.id === order.id
          ? {
              ...o,
              status: "PICK_STARTED",
              workerId: worker.staffId,
              pickStart: new Date().toISOString(),
              pickedTime: new Date().toISOString(),
            }
          : o
      );

      localStorage.setItem("sales_orders", JSON.stringify(local));
      window.dispatchEvent(new Event("storage"));

      setScannedOrderId(null);
      loadOrders();
    } catch (err) {
      console.log(err);
    }
  };

  
  const sorted = useMemo(
    () => [...orders].sort((a, b) => a.bin.localeCompare(b.bin)),
    [orders]
  );

  const filtered = sorted.filter(
    (o) =>
      o.orderId.toLowerCase().includes(search.toLowerCase()) ||
      o.sku.toLowerCase().includes(search.toLowerCase()) ||
      o.bin.toLowerCase().includes(search.toLowerCase())
  );

  

  const totalPages = Math.ceil(filtered.length / size);
  const start = (page - 1) * size;
  const paginated = filtered.slice(start, start + size);

  useEffect(() => {
    setPage(1);
  }, [search, size]);

 

  return (
    <div className="max-w-7xl mx-auto text-white p-8">
      <h1 className="text-3xl font-bold mb-6">Worker Pick Dashboard</h1>


      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="bg-slate-800 p-6 rounded text-center">
          <p className="text-slate-400 text-sm">Pending Picks</p>
          <h2 className="text-3xl font-bold">{sorted.length}</h2>
        </div>

        <div className="bg-slate-800 p-6 rounded text-center">
          <p className="text-slate-400 text-sm">Bins To Visit</p>
          <h2 className="text-3xl font-bold">
            {[...new Set(sorted.map((o) => o.bin))].length}
          </h2>
        </div>
      </div>

 
      <div className="bg-slate-800 p-4 rounded-lg mb-6">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search Order / SKU / Bin"
          className="w-full bg-slate-900 border border-slate-600 px-4 py-2 rounded-md"
        />
      </div>

     
      <div className="bg-slate-800 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-700">
            <tr>
              <th className="p-3 text-left">Order</th>
              <th className="p-3 text-left">SKU</th>
              <th className="p-3 text-left">Qty</th>
              <th className="p-3 text-left">Bin</th>
              <th className="p-3 text-left">Action</th>
            </tr>
          </thead>

          <tbody>
            {paginated.map((o) => (
              <tr key={o.id} className="border-t border-slate-700">
                <td className="p-3">{o.orderId}</td>
                <td className="p-3 text-blue-400 font-semibold">{o.sku}</td>
                <td className="p-3">{o.qty}</td>
                <td className="p-3 font-mono">{o.bin}</td>

                <td className="p-3 flex gap-2">
                  <button
                    onClick={() => handleRowScan(o)}
                    className={`px-3 py-1 rounded ${
                      scannedOrderId === o.id
                        ? "bg-green-600"
                        : "bg-yellow-600"
                    }`}
                  >
                    Scan
                  </button>

                  <button
                    disabled={scannedOrderId !== o.id}
                    onClick={() => handlePick(o)}
                    className={`px-3 py-1 rounded ${
                      scannedOrderId === o.id
                        ? "bg-blue-600"
                        : "bg-slate-600 cursor-not-allowed"
                    }`}
                  >
                    Pick
                  </button>
                </td>
              </tr>
            ))}

            {paginated.length === 0 && (
              <tr>
                <td colSpan="5" className="p-6 text-center text-slate-400">
                  No orders found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>


<div className="flex justify-center items-center gap-4 mt-6">

  <button
    disabled={page === 1}
    onClick={() => setPage(page - 1)}
    className="px-4 py-1 bg-slate-700 rounded disabled:opacity-40"
  >
    Prev
  </button>

  <span className="px-4 py-1 bg-slate-900 rounded font-semibold">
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
  );
}