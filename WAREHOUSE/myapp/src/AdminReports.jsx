import { useEffect, useMemo, useState, useRef } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function AdminReports() {
  const [grns, setGrns] = useState([]);
  const [orders, setOrders] = useState([]);
  const [inventory, setInventory] = useState([]);
  const reportRef = useRef(null);
const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 5; 


 
  const load = async () => {
    const safe = (k) => {
      try {
        return JSON.parse(localStorage.getItem(k)) || [];
      } catch {
        return [];
      }
    };

    setInventory(safe("inventory_records"));

    let backendGrn = [];
    try {
      const res = await fetch("http://localhost:8088/api/products", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      if (res.ok) backendGrn = await res.json();
    } catch {}

    setGrns([...backendGrn, ...safe("grn_records")]);

    let backendOrders = [];
    try {
      const res = await fetch("http://localhost:8089/api/orders", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      if (res.ok) backendOrders = await res.json();
    } catch {}

    setOrders([...backendOrders, ...safe("sales_orders")]);
  };

  useEffect(() => {
    load();
    const i = setInterval(load, 3000);
    return () => clearInterval(i);
  }, []);


  const dailyFlow = useMemo(() => {
    const map = {};

    const key = (t) => {
      const d = new Date(t || Date.now());
      return isNaN(d.getTime())
        ? new Date().toISOString().slice(0, 10)
        : d.toISOString().slice(0, 10);
    };

    const fmt = (k) => {
      const d = new Date(k);
      return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
    };

    grns.forEach((g) => {
      const k = key(g.adminTime || g.time || g.createdAt);
      if (!map[k]) map[k] = { key: k, inbound: 0, outbound: 0 };
      map[k].inbound += Number(g.qty || g.quantity || 0);
    });

    orders.forEach((o) => {
      const s = (o.status || "").toLowerCase();
      if (s.includes("dispatch") || s.includes("deliver")) {
        const k = key(o.deliveredTime || o.readyTime || o.updatedAt || o.createdAt);
        if (!map[k]) map[k] = { key: k, inbound: 0, outbound: 0 };
        map[k].outbound += Number(o.qty || o.quantity || 0);
      }
    });

    return Object.values(map)
      .sort((a, b) => new Date(a.key) - new Date(b.key))
      .map((x) => ({ ...x, date: fmt(x.key) }));
  }, [grns, orders]);


  const turnover = useMemo(() => {
    const inbound = grns.reduce((a, b) => a + Number(b.qty || b.quantity || 0), 0);
    const outbound = orders.reduce((a, b) => a + Number(b.qty || b.quantity || 0), 0);
    return inbound ? (outbound / inbound).toFixed(2) : 0;
  }, [grns, orders]);
const space = useMemo(() => {
  const backendTotal = grns.reduce(
    (a, b) => a + Number(b.quantity || b.qty || 0),
    0
  );

  const localTotal = inventory.reduce(
    (a, b) => a + Number(b.quantity || b.qty || 0),
    0
  );

  const total = backendTotal + localTotal;

  const CAPACITY = 10000; 

  return {
    percent: Math.min(100, Math.ceil((total / CAPACITY) * 100)),
  };
}, [inventory, grns]);
const download = () => {
  const pdf = new jsPDF("p", "mm", "a4");

  const pageWidth = pdf.internal.pageSize.getWidth();

  
  pdf.setFontSize(18);
  pdf.text("Warehouse Report", pageWidth / 2, 15, { align: "center" });


  pdf.setFontSize(14);
  pdf.text("Warehouse Summary", 14, 30);

autoTable(pdf,{ 
    startY: 35,
    theme: "grid",
    head: [["Metric", "Value"]],
    body: [
      ["Inventory Turnover", turnover],
      ["Space Utilization (%)", `${space.percent}%`],
    ],
  });

 
  autoTable(pdf, {
    startY: pdf.lastAutoTable.finalY + 15,
    theme: "grid",
    head: [["Date", "Inbound", "Outbound"]],
    body: dailyFlow.map((d) => [
      d.date,
      d.inbound,
      d.outbound,
    ]),
  });

  pdf.save("Warehouse_Report.pdf");
};




  const chart = (cfg) =>
    `https://quickchart.io/chart?c=${encodeURIComponent(JSON.stringify(cfg))}`;

  const dailyChart = chart({
    type: "bar",
    data: {
      labels: dailyFlow.map((d) => d.date),
      datasets: [
        { label: "Inbound", data: dailyFlow.map((d) => d.inbound) },
        { label: "Outbound", data: dailyFlow.map((d) => d.outbound) },
      ],
    },
  });

  const turnoverChart = chart({
    type: "doughnut",
    data: { labels: ["Turnover", "Remaining"], datasets: [{ data: [Number(turnover), 1] }] },
  });

  const spaceChart = chart({
    type: "doughnut",
    data: { labels: ["Used", "Free"], datasets: [{ data: [space.percent, 100 - space.percent] }] },
  });
  const totalPages = Math.ceil(dailyFlow.length / rowsPerPage);
const startIndex = (currentPage - 1) * rowsPerPage;
const paginatedData = dailyFlow.slice(startIndex, startIndex + rowsPerPage);
const downloadExcel = () => {
  if (!dailyFlow.length) {
    alert("No data to export");
    return;
  }

  const excelData = dailyFlow.map((d) => ({
    Date: d.date,
    Inbound: d.inbound,
    Outbound: d.outbound,
  }));

  const worksheet = XLSX.utils.json_to_sheet(excelData);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Report");

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const blob = new Blob([excelBuffer], {
    type:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  saveAs(blob, "Warehouse_Report.xlsx");
};
 return (
  <div className="p-10 text-white bg-slate-900 min-h-screen">
  <div className="flex justify-between mb-10 items-center">
    <h1 className="text-4xl font-bold">Warehouse Reports</h1>

    <div className="flex gap-3">
      <button
        onClick={download}
        className="bg-emerald-600 px-5 py-2 rounded shadow hover:bg-emerald-700"
      >
        Download Full Report
      </button>

      <button
        onClick={downloadExcel}
        className="bg-green-600 px-5 py-2 rounded shadow hover:bg-green-700"
      >
        Download Excel
      </button>
    </div>
  </div>
    <div ref={reportRef}>
  
      <div className="grid grid-cols-2 gap-8 mb-10">
        <div className="bg-slate-800 p-6 rounded-xl text-center">
          <h2 className="text-emerald-400 mb-2">Inventory Turnover</h2>
          <p className="text-3xl font-bold mb-4">{turnover}</p>
          <img crossOrigin="anonymous" src={turnoverChart} className="mx-auto h-40" />
        </div>

        <div className="bg-slate-800 p-6 rounded-xl text-center">
          <h2 className="text-amber-400 mb-4">Space Utilization</h2>
          <div className="w-full bg-slate-700 h-4 rounded mb-4">
            <div
              className="bg-amber-500 h-4 rounded"
              style={{ width: `${space.percent}%` }}
            />
          </div>
          <img crossOrigin="anonymous" src={spaceChart} className="mx-auto h-40" />
        </div>
      </div>

     
      <div className="grid grid-cols-2 gap-8">

        <div className="bg-slate-800 p-6 rounded-xl">
          <h2 className="text-purple-400 mb-4 text-center">
            Daily Inbound vs Outbound
          </h2>
          <img
            crossOrigin="anonymous"
            src={dailyChart}
            className="w-full h-64 object-contain"
          />
        </div>

      
        <div className="bg-slate-800 rounded-2xl shadow border border-slate-700 overflow-hidden">
          <h2 className="text-blue-400 px-6 pt-5 pb-2 font-semibold text-lg">
            Daily Report Table
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-center">
              <thead className="bg-slate-700 text-slate-200 uppercase text-xs tracking-wider">
                <tr>
                  <th className="px-6 py-4 text-left">Date</th>
                  <th className="px-6 py-4">Inbound</th>
                  <th className="px-6 py-4">Outbound</th>
                </tr>
              </thead>

              <tbody>
              {paginatedData.map((d, i) => (
                  <tr
                    key={i}
                    className="border-t border-slate-700 hover:bg-slate-700/40"
                  >
                    <td className="px-6 py-4 text-left text-slate-300">{d.date}</td>
                    <td className="px-6 py-4 text-emerald-400 font-semibold">{d.inbound}</td>
                    <td className="px-6 py-4 text-rose-400 font-semibold">{d.outbound}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
           
            <div className="flex justify-center items-center gap-4 py-4">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
                className="px-3 py-1 bg-slate-700 rounded disabled:opacity-40"
              >
                Prev
              </button>

              <span>
                Page {currentPage} of {totalPages}
              </span>

              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
                className="px-3 py-1 bg-slate-700 rounded disabled:opacity-40"
              >
                Next
              </button>
            </div>
        </div>
      </div>
    </div>
  </div>
);
}