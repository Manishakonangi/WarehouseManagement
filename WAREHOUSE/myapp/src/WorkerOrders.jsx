import { useEffect, useMemo, useState } from "react";

export default function WorkerOrders() {
  const [orders, setOrders] = useState([]);
  const [verifiedId, setVerifiedId] = useState(null);
  const [search, setSearch] = useState("");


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
        backend = data.filter((o) => o.status === "PICK_STARTED");
      }

      const local = JSON.parse(localStorage.getItem("sales_orders")) || [];
      const localPicked = local.filter((o) => o.status === "PICK_STARTED");

      const merged = [
        ...backend,
        ...localPicked.filter((l) => !backend.find((b) => b.id === l.id)),
      ];

      setOrders(merged);
    } catch (err) {
      console.log("Load error", err);
    }
  };

  useEffect(() => {
    loadOrders();
    const i = setInterval(loadOrders, 2000);
    return () => clearInterval(i);
  }, []);



  const handleRowScan = (order) => setVerifiedId(order.id);

  

  const packOrder = async (id) => {
    try {
      await fetch(`http://localhost:8089/api/orders/${id}/pack`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      let local = JSON.parse(localStorage.getItem("sales_orders")) || [];
      const order = orders.find((o) => o.id === id);

      if (order && !local.find((x) => x.id === id)) local.push(order);

      local = local.map((o) =>
        o.id === id
          ? { ...o, status: "PACKED", packedTime: new Date().toISOString() }
          : o
      );

      localStorage.setItem("sales_orders", JSON.stringify(local));
      window.dispatchEvent(new Event("storage"));

      setVerifiedId(null);
      loadOrders();
    } catch (err) {
      console.log("Pack failed", err);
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
      <h1 className="text-3xl font-bold mb-6">Worker Picked Orders (Pack)</h1>

    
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
              <th className="p-4 text-left">Order</th>
              <th className="p-4 text-left">SKU</th>
              <th className="p-4 text-left">Qty</th>
              <th className="p-4 text-left">Bin</th>
              <th className="p-4 text-left">Action</th>
            </tr>
          </thead>

          <tbody>
            {paginated.map((o) => (
              <tr key={o.id} className="border-t border-slate-700">
                <td className="p-4">{o.orderId}</td>
                <td className="p-4 text-blue-400 font-semibold">{o.sku}</td>
                <td className="p-4">{o.qty}</td>
                <td className="p-4 font-mono">{o.bin}</td>

                <td className="p-4 flex gap-2">
                  <button
                    onClick={() => handleRowScan(o)}
                    className="bg-yellow-600 px-3 py-1 rounded text-xs"
                  >
                    Scan
                  </button>

                  <button
                    disabled={verifiedId !== o.id}
                    onClick={() => packOrder(o.id)}
                    className={`px-3 py-1 rounded text-xs ${
                      verifiedId === o.id
                        ? "bg-green-600 hover:bg-green-700"
                        : "bg-slate-600 cursor-not-allowed"
                    }`}
                  >
                    Pack
                  </button>
                </td>
              </tr>
            ))}

            {paginated.length === 0 && (
              <tr>
                <td colSpan="5" className="p-6 text-center text-slate-400">
                  No picked orders found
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