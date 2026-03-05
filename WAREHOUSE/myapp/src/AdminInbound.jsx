import { useEffect, useState } from "react";
import Swal from "sweetalert2";

export default function AdminInbound() {
  const [grns, setGrns] = useState([]);
  const [active, setActive] = useState(null);
  const [bin, setBin] = useState("");
  const [note, setNote] = useState("");

  
  const [page, setPage] = useState(1);
  const PER_PAGE = 6;

  useEffect(() => {
    loadGRNs();
  }, []);

  const loadGRNs = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:8088/api/products", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (Array.isArray(data)) setGrns(data.reverse());
    } catch {
      console.log("Failed to load GRNs");
    }
  };

  useEffect(() => {
    setPage(1);
  }, [grns]);

  const reload = () => {
    loadGRNs();
    setActive(null);
  };

  const onRowClick = (g) => {
    setActive(g);
    setBin(g.bin || "");
    setNote("");
  };

  const sendNotification = async (message) => {
    try {
      await fetch("http://localhost:8085/api/notifications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          message,
          role: "SUPERVISOR",
          time: new Date().toISOString(),
        }),
      });
    } catch {}
  };


  const approve = async () => {
    if (!active) return;

    const confirm = await Swal.fire({
      title: "Approve GRN?",
      text: `SKU ${active.sku} will be approved`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#10b981",
      confirmButtonText: "Approve",
    });

    if (!confirm.isConfirmed) return;

    const updated = {
      ...active,
      bin,
      status: "Approved",
      adminNote: note,
      adminTime: new Date().toISOString(),
    };

    try {
      await fetch(`http://localhost:8088/api/products/${active.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(updated),
      });

      await sendNotification(
        `GRN Approved: SKU ${active.sku} (Qty ${active.quantity})`
      );

      Swal.fire("Approved!", "GRN approved successfully", "success");
      reload();
    } catch {
      Swal.fire("Error", "Approve failed", "error");
    }
  };

  
  const reject = async () => {
    if (!active) return;

    if (!note.trim()) {
      Swal.fire("Admin Note Required", "Enter reject reason", "warning");
      return;
    }

    const confirm = await Swal.fire({
      title: "Reject GRN?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Reject",
    });

    if (!confirm.isConfirmed) return;

    const updated = {
      ...active,
      status: "Rejected by Admin",
      adminNote: note,
      adminTime: new Date().toISOString(),
    };

    try {
      await fetch(`http://localhost:8088/api/products/${active.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(updated),
      });

      await sendNotification(`GRN Rejected: SKU ${active.sku}`);

      Swal.fire("Rejected", "GRN rejected", "success");
      reload();
    } catch {
      Swal.fire("Error", "Reject failed", "error");
    }
  };


  const totalPages = Math.max(1, Math.ceil(grns.length / PER_PAGE));
  const paginated = grns.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div className="max-w-7xl mx-auto text-white p-6">
      <h1 className="text-3xl font-bold mb-6">Inbound — Admin GRN Review</h1>

      <div className="grid grid-cols-3 gap-6">
    
        <div className="col-span-2 bg-slate-800 border border-slate-700 rounded-lg">
          <div className="p-4 border-b border-slate-700 font-semibold">
            Supervisor GRNs
          </div>

          <table className="w-full text-sm">
            <thead className="bg-slate-700">
              <tr>
                <th className="p-3 text-left">Time</th>
                <th className="p-3 text-left">Supervisor</th>
                <th className="p-3 text-left">SKU</th>
                <th className="p-3 text-left">Qty</th>
                <th className="p-3 text-left">QC</th>
                <th className="p-3 text-left">Status</th>
              </tr>
            </thead>

            <tbody>
              {paginated.map((g) => (
                <tr
                  key={g.id}
                  onClick={() => onRowClick(g)}
                  className="border-t border-slate-700 hover:bg-slate-700/40 cursor-pointer"
                >
                  <td className="p-3">
                    {g.time ? new Date(g.time).toLocaleString() : "-"}
                  </td>
                  <td className="p-3">{g.supervisorId || "-"}</td>
                  <td className="p-3 text-blue-400">{g.sku}</td>
                  <td className="p-3">{g.quantity}</td>
                  <td className="p-3">{g.qc}</td>
                  <td className="p-3">{g.status}</td>
                </tr>
              ))}
            </tbody>
          </table>

     
          <div className="flex justify-center gap-4 py-4 border-t border-slate-700">
            <button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="px-4 py-1 bg-slate-700 rounded disabled:opacity-40"
            >
              Prev
            </button>

            <span className="px-4 py-1 bg-slate-900 rounded font-semibold">
              {page} / {totalPages}
            </span>

            <button
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
              className="px-4 py-1 bg-slate-700 rounded disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>

    
        <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
          {!active && <p className="text-slate-400">Click GRN to review</p>}

          {active && (
            <>
              <p><b>Supplier:</b> {active.supplier}</p>
              <p><b>SKU:</b> {active.sku}</p>
              <p><b>Qty:</b> {active.quantity}</p>

              <input
                value={bin}
                onChange={(e) => setBin(e.target.value)}
                className="w-full mt-3 p-2 rounded bg-slate-900 border border-slate-600"
              />

              <textarea
                placeholder="Admin note (required for reject)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full mt-3 p-2 rounded bg-slate-900 border border-slate-600"
              />

              <div className="flex gap-4 mt-4">
                <button onClick={approve} className="flex-1 bg-emerald-600 py-2 rounded">
                  Approve
                </button>
                <button onClick={reject} className="flex-1 bg-rose-600 py-2 rounded">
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