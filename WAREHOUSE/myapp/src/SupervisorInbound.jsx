import { useEffect, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";

export default function SupervisorInbound() {
  const empty = {
    supervisorId: "",
    supplier: "",
    sku: "",
    qty: "",
    bin: "",
    qc: "Pending",
  };

  const [form, setForm] = useState(empty);
  const [records, setRecords] = useState([]);
const [page, setPage] = useState(1);
const PER_PAGE = 6;
  useEffect(() => {
  loadGRNs();
}, []);

const loadGRNs = async () => {
  try {
    const token = localStorage.getItem("token");

    const res = await fetch("http://localhost:8088/api/products", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    if (Array.isArray(data)) {
      setRecords(data.reverse());
    }
  } catch (err) {
    console.log("Failed to load GRNs");
  }
};

  
  const suggestBin = (sku) => {
    if (sku.startsWith("EL")) return "A-01-EL";
    if (sku.startsWith("FD")) return "B-02-FD";
    if (sku.startsWith("HZ")) return "H-01-HZ";
    return "G-01-GEN";
  };

  
  const scanFromImage = async (file) => {
    if (!file) return;

    const reader = new BrowserMultiFormatReader();
    const img = new Image();
    img.src = URL.createObjectURL(file);

    img.onload = async () => {
      try {
        const result = await reader.decodeFromImageElement(img);
        const code = result.getText().toUpperCase();

        setForm((prev) => ({
          ...prev,
          sku: code,
          bin: suggestBin(code),
        }));

        document.getElementById("qtyInput").focus();
      } catch {
        alert("Barcode not detected. Use a clear image.");
      }
    };
  };

  
  const saveGRN = async () => {
    if (!form.supervisorId || !form.supplier || !form.sku || !form.qty) {
      alert("Fill all fields");
      return;
    }

    let status = "QC Pending";

    if (form.qc === "QC Verified") {
      status = "Waiting Admin Approval";
    } else if (form.qc === "Damaged") {
      status = "QC Failed - Damaged";
    } else if (form.qc === "Wrong Item") {
      status = "QC Failed - Wrong Item";
    } else if (form.qc === "Expired") {
      status = "QC Failed - Expired";
    }

    const rec = {
      ...form,
      id: Date.now(),
      time: new Date().toLocaleString(),
      status,
    };

    const updated = [rec, ...records];
    setRecords(updated);
    localStorage.setItem("grn_records", JSON.stringify(updated));
    window.dispatchEvent(new Event("forceSync"));

    
    try {
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:8088/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.supplier,
          sku: form.sku,
          price: 120,
          quantity: Number(form.qty),
          category: form.bin,
          supervisorId: form.supervisorId,
          supplier: form.supplier,
          bin: form.bin,
          qc: form.qc,
          status: status,
          time: new Date().toISOString(),
        }),
      });

      if (!res.ok) {
        alert("Failed to save GRN");
      }

    } catch (err) {
      alert("Backend server error");
    }

    setForm(empty);
  };

  const input =
    "w-full h-10 px-3 rounded-md bg-slate-900 border border-slate-600 text-sm outline-none focus:ring-1 focus:ring-blue-500";
  const label = "text-xs text-slate-400 mb-1";
  useEffect(() => {
  setPage(1);
}, [records]);
const totalPages = Math.max(1, Math.ceil(records.length / PER_PAGE));

const paginated = records.slice(
  (page - 1) * PER_PAGE,
  page * PER_PAGE
);

  return (
    <div className="max-w-6xl mx-auto text-white">
      <h1 className="text-3xl font-bold mb-6">Goods Received Note (GRN)</h1>

      
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-md">
        <div className="grid grid-cols-2 gap-6">

          
          <div>
            <label className={label}>Supervisor ID</label>
            <input
              value={form.supervisorId}
              onChange={(e) =>
                setForm({ ...form, supervisorId: e.target.value })
              }
              className={input}
              placeholder="Enter Supervisor ID"
            />
          </div>

          
          <div>
            <label className={label}>Supplier Name</label>
            <input
              value={form.supplier}
              onChange={(e) =>
                setForm({ ...form, supplier: e.target.value })
              }
              className={input}
            />
          </div>

          
          <div>
            <label className={label}>Upload Barcode</label>
            <div className="flex items-center gap-3">
              <label className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-md cursor-pointer text-sm">
                Choose
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => scanFromImage(e.target.files[0])}
                  className="hidden"
                />
              </label>
              <span className="text-slate-400 text-sm">
                {form.sku ? "Barcode Loaded" : "No file"}
              </span>
            </div>
          </div>

          
          <div>
            <label className={label}>Detected SKU</label>
            <input value={form.sku} readOnly className={input} />
          </div>

          
          <div>
            <label className={label}>Auto Bin</label>
            <input value={form.bin} readOnly className={input} />
          </div>

          
          <div>
            <label className={label}>Quantity</label>
            <input
              id="qtyInput"
              type="number"
              value={form.qty}
              onChange={(e) =>
                setForm({ ...form, qty: e.target.value })
              }
              className={input}
            />
          </div>

          
          <div>
            <label className={label}>QC Status (after physical check)</label>
            <select
              value={form.qc}
              onChange={(e) =>
                setForm({ ...form, qc: e.target.value })
              }
              className={input}
            >
              <option>Pending</option>
              <option>QC Verified</option>
              <option>Damaged</option>
              <option>Wrong Item</option>
              <option>Expired</option>
            </select>
          </div>
        </div>

        <div className="mt-6 text-right">
          <button
            onClick={saveGRN}
            className="bg-blue-600 hover:bg-blue-700 px-8 py-2 rounded-md text-sm font-semibold"
          >
            Save GRN
          </button>
        </div>
      </div>

      
      <h2 className="text-xl font-semibold mt-10 mb-3">GRN Records</h2>

      <div className="border border-slate-700 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-700 text-slate-200">
            <tr>
              <th className="p-3 text-left">Time</th>
              <th className="p-3 text-left">Supervisor</th>
              <th className="p-3 text-left">Supplier</th>
              <th className="p-3 text-left">SKU</th>
              <th className="p-3 text-left">Qty</th>
              <th className="p-3 text-left">Bin</th>
              <th className="p-3 text-left">QC</th>
              <th className="p-3 text-left">Status</th>
            </tr>
          </thead>

          <tbody className="bg-slate-800">
         {paginated.map((r) => (
              <tr key={r.id} className="border-t border-slate-700">
                <td className="p-3">{r.time}</td>
                <td className="p-3">{r.supervisorId}</td>
                <td className="p-3">{r.supplier}</td>
                <td className="p-3">{r.sku}</td>
                <td className="p-3">{r.qty}</td>
                <td className="p-3">{r.bin}</td>
                <td className="p-3">{r.qc}</td>
                <td className="p-3">
                  <span
                    className={
                      r.status.includes("Approved")
                        ? "text-emerald-400 font-semibold"
                        : r.status.includes("Rejected") || r.status.includes("Failed")
                        ? "text-rose-400 font-semibold"
                        : r.status.includes("Waiting")
                        ? "text-yellow-400 font-semibold"
                        : "text-slate-300"
                    }
                  >
                    {r.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}




