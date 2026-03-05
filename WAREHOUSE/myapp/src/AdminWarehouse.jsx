import { useEffect, useState, useCallback } from "react";
import Swal from "sweetalert2";
export default function AdminWarehouse() {
  const empty = {
    warehouseCode: "",
    name: "",
    supervisor: "",
    supervisorName: "",
    type: "General",
    location: "",
    capacity: "",
   
    temperature: "",
    status: "Active",
  };

  const [form, setForm] = useState(empty);
  const [warehouses, setWarehouses] = useState([]);
  const [editId, setEditId] = useState(null);

  const [page, setPage] = useState(1);
  const PER_PAGE = 3;

  const load = useCallback(() => {
    const data = JSON.parse(localStorage.getItem("warehouses")) || [];
    setWarehouses(data);
  }, []);

  useEffect(() => {
    load();
    window.addEventListener("storage", load);
    return () => window.removeEventListener("storage", load);
  }, [load]);

  const save = (data) => {
    localStorage.setItem("warehouses", JSON.stringify(data));
    setWarehouses(data);
  };
const addWarehouse = async () => {
 
  if (!form.name.trim() || !form.supervisor.trim() || !form.supervisorName.trim()) {
    Swal.fire({
      icon: "warning",
      title: "Missing fields",
      text: "Please fill required fields",
    });
    return;
  }

const duplicate = warehouses.find(
  (w) =>
    w.name.toLowerCase().trim() === form.name.toLowerCase().trim() &&
    w.id !== editId
);

if (duplicate) {
  Swal.fire({
    icon: "error",
    title: "Duplicate Warehouse",
    text: "Warehouse with this name already exists",
  });
  return;
}
const emailUsed = warehouses.find(
  (w) =>
    w.supervisor.toLowerCase().trim() ===
      form.supervisor.toLowerCase().trim() &&
    w.id !== editId
);

if (emailUsed) {
  Swal.fire({
    icon: "error",
    title: "Supervisor Already Assigned",
    text: "This supervisor is already managing another warehouse",
  });
  return;
}
  const newWH = {
    id: editId || "WH-" + Date.now(),
    warehouseCode: form.warehouseCode || "WHC-" + Date.now(),
    ...form,
    supervisor: form.supervisor.toLowerCase().trim(),
    created: new Date().toLocaleString(),
  };

  let updated;
  if (editId) updated = warehouses.map((w) => (w.id === editId ? newWH : w));
  else updated = [newWH, ...warehouses];

  save(updated);


  try {
    await fetch("http://localhost:8085/api/notifications", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({
        type: "WAREHOUSE_ASSIGNED",
        message: `Warehouse ${form.name} assigned to ${form.supervisorName}`,
        role: "ADMIN",
        referenceId: form.supervisor.toLowerCase().trim(),
        read: false,
      }),
    });
  } catch (e) {
    console.log("notification error");
  }

 
  Swal.fire({
    icon: "success",
    title: editId ? "Warehouse Updated" : "Warehouse Assigned",
    text: `${form.name} assigned to ${form.supervisorName}`,
    timer: 1600,
    showConfirmButton: false,
  });

  setForm(empty);
  setEditId(null);
  setPage(1);
};

  const editWarehouse = (w) => {
    setForm(w);
    setEditId(w.id);
  };

const deleteWarehouse = (id) => {
  Swal.fire({
    title: "Delete Warehouse?",
    text: "This action cannot be undone!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#ef4444",
    cancelButtonColor: "#64748b",
    confirmButtonText: "Yes, delete",
  }).then((result) => {
    if (result.isConfirmed) {
      const filtered = warehouses.filter((w) => w.id !== id);
      save(filtered);
      setPage(1);

      Swal.fire("Deleted!", "Warehouse removed successfully", "success");
    }
  });
};
  const totalPages = Math.ceil(warehouses.length / PER_PAGE);
  const paginated = warehouses.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const typeColor = (t) =>
    t === "Cold Storage"
      ? "bg-blue-600"
      : t === "Hazardous"
      ? "bg-red-600"
      : "bg-amber-600";

  const statusColor = (s) =>
    s === "Active"
      ? "text-emerald-400"
      : s === "Maintenance"
      ? "text-yellow-400"
      : "text-rose-400";

  return (
    <div className="max-w-6xl mx-auto p-8 text-white bg-slate-900 min-h-screen">
      <h1 className="text-3xl font-bold mb-8">Admin — Warehouse Assignment</h1>

      <div className="bg-slate-800 p-6 rounded-xl mb-10 border border-slate-700">
        <h2 className="text-blue-400 mb-4">{editId ? "Edit" : "Create"} Warehouse</h2>

        <div className="grid grid-cols-3 gap-4">
          <input placeholder="Warehouse Name" value={form.name}
            onChange={(e)=>setForm({...form,name:e.target.value})}
            className="bg-slate-900 p-2 rounded border border-slate-600"/>

          <input placeholder="Supervisor Name" value={form.supervisorName}
            onChange={(e)=>setForm({...form,supervisorName:e.target.value})}
            className="bg-slate-900 p-2 rounded border border-slate-600"/>

          <input placeholder="Supervisor Email" value={form.supervisor}
            onChange={(e)=>setForm({...form,supervisor:e.target.value})}
            className="bg-slate-900 p-2 rounded border border-slate-600"/>

          <input placeholder="Location" value={form.location}
            onChange={(e)=>setForm({...form,location:e.target.value})}
            className="bg-slate-900 p-2 rounded border border-slate-600"/>

          <input placeholder="Capacity" value={form.capacity}
            onChange={(e)=>setForm({...form,capacity:e.target.value})}
            className="bg-slate-900 p-2 rounded border border-slate-600"/>

          

          <input placeholder="Temperature Range" value={form.temperature}
            onChange={(e)=>setForm({...form,temperature:e.target.value})}
            className="bg-slate-900 p-2 rounded border border-slate-600"/>

          <select value={form.type}
            onChange={(e)=>setForm({...form,type:e.target.value})}
            className="bg-slate-900 p-2 rounded border border-slate-600">
            <option>General</option>
            <option>Cold Storage</option>
            <option>Hazardous</option>
          </select>

          <select value={form.status}
            onChange={(e)=>setForm({...form,status:e.target.value})}
            className="bg-slate-900 p-2 rounded border border-slate-600">
            <option>Active</option>
            <option>Maintenance</option>
            <option>Closed</option>
          </select>
        </div>

        <button onClick={addWarehouse} className="mt-4 bg-emerald-600 hover:bg-emerald-700 px-6 py-2 rounded">
          {editId ? "Update" : "Add"} Warehouse
        </button>
      </div>

    
      <h2 className="text-amber-400 mb-4">Assigned Warehouses</h2>

      <div className="grid grid-cols-3 gap-6">
        {paginated.map((w) => (
          
       <div
  key={w.id}
  className="bg-slate-800/70 backdrop-blur border border-slate-700 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition duration-300"
>
 
  <div className="flex justify-between items-start mb-3">
    <h3 className="text-blue-400 text-lg font-bold tracking-wide">{w.name}</h3>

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

  
  <div className="mb-3">
    <p className="font-semibold text-white">{w.supervisorName}</p>
    <p className="text-xs text-slate-400">{w.supervisor}</p>
  </div>


  <div className="space-y-1 text-sm text-slate-300">
    {w.location && <p>📍 {w.location}</p>}
    <p>Capacity: {w.capacity || "-"}</p>
  
    {w.temperature && <p>🌡 {w.temperature}</p>}
  </div>


  <div className="flex justify-between items-center mt-4">
    <span
      className={`text-xs font-semibold ${
        w.status === "Active"
          ? "text-emerald-400"
          : w.status === "Maintenance"
          ? "text-yellow-400"
          : "text-rose-400"
      }`}
    >
      {w.status}
    </span>

    <div className="flex gap-2">
      <button
        onClick={() => editWarehouse(w)}
        className="text-xs bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded"
      >
        Edit
      </button>

      <button
        onClick={() => deleteWarehouse(w.id)}
        className="text-xs bg-rose-600 hover:bg-rose-700 px-3 py-1 rounded"
      >
        Delete
      </button>
    </div>
  </div>
</div>
        ))}
      </div>

     
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          <button onClick={()=>setPage(p=>Math.max(1,p-1))} className="px-3 py-1 bg-slate-700 rounded">Prev</button>
          {Array.from({length:totalPages},(_,i)=>(
            <button key={i} onClick={()=>setPage(i+1)}
              className={`px-3 py-1 rounded ${page===i+1?"bg-blue-500":"bg-slate-700"}`}>
              {i+1}
            </button>
          ))}
          <button onClick={()=>setPage(p=>Math.min(totalPages,p+1))} className="px-3 py-1 bg-slate-700 rounded">Next</button>
        </div>
      )}
    </div>
  );
}