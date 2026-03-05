import { useEffect, useState } from "react";
import Swal from "sweetalert2";

export default function SupervisorAudit() {
  const [orders, setOrders] = useState([]);
  const [active, setActive] = useState(null);
  const [page, setPage] = useState(1);
  const [adminNote, setAdminNote] = useState("");

  const pageSize = 6;
  const norm = (v) => (v || "").toString().trim().toUpperCase();

 
const loadOrders = async () => {
  try {
    const res = await fetch("http://localhost:8089/api/orders", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    if (!res.ok) return;

    const data = await res.json();

    const ready = data.filter((o) => norm(o.status) === "READY");

    setOrders(ready);

  } catch (err) {
    console.log("Load error", err);
  }
};
  useEffect(() => {
    loadOrders();
    const i = setInterval(loadOrders, 4000);
    return () => clearInterval(i);
  }, []);

  
const approve = async (order) => {
  const confirm = await Swal.fire({
    title: "Approve & Send to Dispatch?",
    icon: "question",
    showCancelButton: true,
    confirmButtonColor: "#10b981",
  });

  if (!confirm.isConfirmed) return;

  try {
    await fetch(
      `http://localhost:8089/api/orders/${order.id}/verify`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

   
    setOrders((prev) => prev.filter((o) => o.id !== order.id));

    Swal.fire("Approved!", "Moved to Dispatch", "success");

    setAdminNote("");
    setActive(null);
  } catch {
    Swal.fire("Error", "Approve failed", "error");
  }
};
  

  const reject = async (order) => {
    const confirm = await Swal.fire({
      title: "Reject Order?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Reject",
    });

    if (!confirm.isConfirmed) return;

    try {
      await fetch(`http://localhost:8089/api/orders/${order.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ status: "READY" }),
      });

      let local = JSON.parse(localStorage.getItem("sales_orders")) || [];

      local = local.map((o) =>
        String(o.orderId) === String(order.orderId)
          ? {
              ...o,
              status: "READY",
              dispatchReady: false,
              adminNote: adminNote || "Rejected",
            }
          : o
      );

      localStorage.setItem("sales_orders", JSON.stringify(local));
      window.dispatchEvent(new Event("storage"));

      setOrders((prev) =>
        prev.filter((o) => o.orderId !== order.orderId)
      );

      await loadOrders();

      Swal.fire("Rejected", "Returned to packing", "success");

      setAdminNote("");
      setActive(null);
    } catch {
      Swal.fire("Error", "Reject failed", "error");
    }
  };

 

  const totalPages = Math.ceil(orders.length / pageSize);
  const start = (page - 1) * pageSize;
  const paginated = orders.slice(start, start + pageSize);

  useEffect(() => setPage(1), [orders]);

 
  return (
    <div className="max-w-7xl mx-auto text-white p-8">
      <h1 className="text-3xl font-bold mb-6">Supervisor Audit</h1>

      <div className="grid grid-cols-3 gap-6">

        
        <div className="col-span-2 bg-slate-800 rounded-lg">
          <table className="w-full text-sm">
            <thead className="bg-slate-700">
              <tr>
                <th className="p-3 text-left">Order</th>
                <th className="p-3">SKU</th>
                <th className="p-3">Qty</th>
                <th className="p-3">Bin</th>
              </tr>
            </thead>

            <tbody>
              {paginated.map((o) => (
                <tr
                  key={o.orderId}
                  onClick={() => setActive(o)}
                  className="cursor-pointer hover:bg-slate-700"
                >
                  <td className="p-3 font-semibold">{o.orderId}</td>
                  <td className="p-3 text-blue-400">{o.sku}</td>
                  <td className="p-3">{o.qty}</td>
                  <td className="p-3 text-emerald-400">{o.bin}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

   
        <div className="bg-slate-800 p-4 rounded-lg">
          {!active && <p>Select order</p>}

          {active && (
            <>
              <p>Order: {active.orderId}</p>
              <p>SKU: {active.sku}</p>
              <p>Qty: {active.qty}</p>
              <p>Bin: {active.bin}</p>

              <textarea
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                placeholder="Admin note"
                className="w-full mt-3 p-2 bg-slate-700 rounded"
              />

              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => approve(active)}
                  className="flex-1 bg-emerald-600 py-2 rounded"
                >
                  Approve
                </button>

                <button
                  onClick={() => reject(active)}
                  className="flex-1 bg-rose-600 py-2 rounded"
                >
                  Reject
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}