import { useEffect, useMemo, useState } from "react";

export default function AdminWorkerPerformance() {
  const [orders, setOrders] = useState([]);
  const [staff, setStaff] = useState([]);
 
const [page, setPage] = useState(1);
const rowsPerPage = 5;

 

  useEffect(() => {
    const load = () => {
      setOrders(JSON.parse(localStorage.getItem("sales_orders")) || []);
      setStaff(JSON.parse(localStorage.getItem("staff_accounts")) || []);
    };

    load();

   
    window.addEventListener("storage", load);
    return () => window.removeEventListener("storage", load);
  }, []);

  
  const stats = useMemo(() => {
    const map = {};

    orders.forEach((o) => {
      if (!o.workerId) return;

     
      const worker = staff.find(
        (s) => s.staffId === o.workerId && s.role === "Worker"
      );

     
      if (!worker) return;

      if (!map[o.workerId]) {
        map[o.workerId] = {
          name: worker.name,
          email: worker.email,
          picks: 0,
          packs: 0,
          ready: 0,
        };
      }

      if (o.pickStart) map[o.workerId].picks++;
      if (o.packedTime) map[o.workerId].packs++;
      if (o.readyTime) map[o.workerId].ready++;
    });

    return Object.entries(map).map(([id, w]) => ({
      id,
      ...w,
      efficiency:
        w.picks > 0 ? Math.round((w.ready / w.picks) * 100) : 0,
    }));
  }, [orders, staff]);

const totalPages = Math.ceil(stats.length / rowsPerPage);

const paginatedStats = useMemo(() => {
  const start = (page - 1) * rowsPerPage;
  return stats.slice(start, start + rowsPerPage);
}, [stats, page]);
  

  return (
    <div className="p-10 text-white min-h-screen bg-slate-900">
      <h1 className="text-3xl font-bold mb-8">
        Admin — Worker Performance Dashboard
      </h1>

      <div className="bg-slate-800 rounded-xl overflow-hidden shadow border border-slate-700">
        <table className="w-full text-sm">
          <thead className="bg-slate-700 text-slate-200">
            <tr>
              <th className="p-4 text-left">Worker ID</th>
              <th className="p-4 text-left">Name</th>
              <th className="p-4 text-left">Email</th>
              <th className="p-4 text-center">Picks</th>
              <th className="p-4 text-center">Packs</th>
              <th className="p-4 text-center">Ready</th>
              <th className="p-4 text-center">Efficiency</th>
            </tr>
          </thead>

          <tbody>
        {paginatedStats.map((w) => (
              <tr
                key={w.id}
                className="border-t border-slate-700 hover:bg-slate-750 transition"
              >
                <td className="p-4 text-blue-400 font-semibold">
                  {w.id}
                </td>

                <td className="p-4">{w.name}</td>

                <td className="p-4">{w.email}</td>

                <td className="p-4 text-center">{w.picks}</td>
                <td className="p-4 text-center">{w.packs}</td>
                <td className="p-4 text-center">{w.ready}</td>

                <td className="p-4 text-center">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      w.efficiency > 80
                        ? "bg-emerald-500/20 text-emerald-400"
                        : w.efficiency > 50
                        ? "bg-yellow-500/20 text-yellow-400"
                        : "bg-rose-500/20 text-rose-400"
                    }`}
                  >
                    {w.efficiency}%
                  </span>
                </td>
              </tr>
            ))}

            {stats.length === 0 && (
              <tr>
                <td
                  colSpan="7"
                  className="p-6 text-center text-slate-400"
                >
                  No worker activity yet
                </td>
              </tr>
            )}
          </tbody>
        </table>

<div className="flex justify-center items-center gap-4 py-4 border-t border-slate-700">

  <button
    disabled={page === 1}
    onClick={() => setPage((p) => p - 1)}
    className="px-4 py-1 bg-slate-700 rounded disabled:opacity-40"
  >
    Prev
  </button>

  <span className="text-sm text-slate-300">
    Page {page} of {totalPages || 1}
  </span>

  <button
    disabled={page === totalPages}
    onClick={() => setPage((p) => p + 1)}
    className="px-4 py-1 bg-slate-700 rounded disabled:opacity-40"
  >
    Next
  </button>

</div>
      </div>
    </div>
  );
}