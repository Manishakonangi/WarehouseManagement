import { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
export default function AdminStaff() {
  const empty = {
  staffId: "",
  name: "",
  email: "",
  supervisorId: "",
  role: "Worker",
  warehouse: "",
  shift: "Morning",
  status: "Active",
};

  const [form, setForm] = useState(empty);
  const [staff, setStaff] = useState([]);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");

 
  const [page, setPage] = useState(1);
  const PER_PAGE = 5;


  useEffect(() => {
    setStaff(JSON.parse(localStorage.getItem("staff_accounts")) || []);
  }, []);

  const saveAll = (data) => {
    localStorage.setItem("staff_accounts", JSON.stringify(data));
    setStaff(data);
  };

 
  const notify = async (payload) => {
    try {
      await fetch("http://localhost:8085/api/notifications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(payload),
      });
    } catch {
      console.log("notification failed");
    }
  };

 
  const saveStaff = async () => {
    const cleanEmail = (form.email || "").toLowerCase().trim();
    const emailExists = staff.find(
  (s) =>
    (s.email || "").toLowerCase().trim() === cleanEmail &&
    s.staffId !== editId
);

if (emailExists) {
  Swal.fire({
    icon: "error",
    title: "Duplicate Email",
    text: "This email already exists",
  });
  return;
}
   if (!form.staffId || !form.name) {
  alert("Fill required fields");
  return;
}

    if (form.role === "Worker" && !form.supervisorId) {
      alert("Worker must have Supervisor ID");
      return;
    }

    const id = form.staffId.toUpperCase();
if (!editId && staff.find((s) => s.staffId === id)) {
  Swal.fire("Duplicate Staff ID", "Staff ID already exists", "error");
  return;
}

if (form.role === "Supervisor") {
  const duplicateWarehouse = staff.find(
    (s) =>
      s.role === "Supervisor" &&
      s.warehouse?.toLowerCase().trim() === form.warehouse?.toLowerCase().trim() &&
      s.staffId !== editId
  );

  if (duplicateWarehouse) {
    Swal.fire({
      icon: "error",
      title: "Warehouse Already Assigned",
      text: "This warehouse already has a supervisor",
    });
    return;
  }
}

    let updated;

    if (editId) {
      updated = staff.map((s) =>
  s.staffId === editId
    ? { ...form, email: cleanEmail, staffId: editId }
    : s
);
    } else {
     
     updated = [
  {
    ...form,
    email: cleanEmail,
    staffId: id,

    password: "Worker@123",

    created: new Date().toLocaleString(),
  },
  ...staff,
];

      notify({
        type: "STAFF_CREATED",
        role: "ADMIN",
        message: `${form.role} ${form.name} created`,
        referenceId: id,
      });
    }

    saveAll(updated);
    Swal.fire({
  icon: "success",
  title: editId ? "Staff Updated ✅" : "Staff Added ✅",
  timer: 1400,
  showConfirmButton: false,
});
    setForm(empty);
    setEditId(null);
    setPage(1);
  };

  const editStaff = (s) => {
    setForm(s);
    setEditId(s.staffId);
  };

 const removeStaff = (id) => {
  Swal.fire({
    title: "Delete Staff?",
    text: `Are you sure you want to remove ${id}?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#ef4444",
    cancelButtonColor: "#64748b",
    confirmButtonText: "Yes, delete",
  }).then((result) => {
    if (result.isConfirmed) {
      const updated = staff.filter((s) => s.staffId !== id);
      saveAll(updated);
      setPage(1);

      notify({
        type: "STAFF_REMOVED",
        role: "ADMIN",
        message: `Staff ${id} removed`,
        referenceId: id,
      });

      Swal.fire({
        icon: "success",
        title: "Deleted",
        text: "Staff removed successfully",
        timer: 1400,
        showConfirmButton: false,
      });
    }
  });
};

 
  const filtered = useMemo(() => {
    return staff.filter(
      (s) =>
        s.staffId.toLowerCase().includes(search.toLowerCase()) ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        (s.email || "").toLowerCase().includes(search.toLowerCase())
    );
  }, [staff, search]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);

  const paginated = filtered.slice(
    (page - 1) * PER_PAGE,
    page * PER_PAGE
  );

  const input =
    "bg-slate-900 border border-slate-600 p-2 rounded w-full outline-none focus:border-emerald-500";

  return (
    <div className="max-w-7xl mx-auto p-8 text-white bg-slate-900 min-h-screen">

      <h1 className="text-3xl font-bold mb-6">
        Admin Staff Management
      </h1>

    
      <input
        placeholder="Search staff..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        className="mb-6 w-full p-3 rounded bg-slate-800 border border-slate-600"
      />

      
      <div className="bg-slate-800 p-6 rounded-xl mb-10">
        <div className="grid grid-cols-4 gap-4">

          <input
            placeholder="Staff ID"
            disabled={editId}
            value={form.staffId}
            onChange={(e) => setForm({ ...form, staffId: e.target.value })}
            className={input}
          />

          <input
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={input}
          />

      <input
  placeholder="Email"
  value={form.email}
  onChange={(e) =>
    setForm({
      ...form,
      email: e.target.value.toLowerCase().trim(),
    })
  }
  className={input}
/>

          

          {form.role === "Worker" && (
            <input
              placeholder="Supervisor ID"
              value={form.supervisorId}
              onChange={(e) =>
                setForm({ ...form, supervisorId: e.target.value })
              }
              className={input}
            />
          )}

          <input
            placeholder="Warehouse"
            value={form.warehouse}
            onChange={(e) => setForm({ ...form, warehouse: e.target.value })}
            className={input}
          />

          <select
            value={form.role}
            onChange={(e) =>
              setForm({
                ...form,
                role: e.target.value,
                supervisorId:
                  e.target.value === "Supervisor"
                    ? ""
                    : form.supervisorId,
              })
            }
            className={input}
          >
            <option>Worker</option>
            <option>Supervisor</option>
          </select>

          <select
            value={form.shift}
            onChange={(e) => setForm({ ...form, shift: e.target.value })}
            className={input}
          >
            <option>Morning</option>
            <option>Evening</option>
            <option>Night</option>
          </select>

          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className={input}
          >
            <option>Active</option>
            <option>Leave</option>
            <option>Disabled</option>
          </select>
        </div>

        <button
          onClick={saveStaff}
          className="mt-4 bg-emerald-600 hover:bg-emerald-700 px-6 py-2 rounded"
        >
          {editId ? "Update" : "Add"} Staff
        </button>
      </div>

      <div className="bg-slate-800 rounded-xl overflow-hidden border border-slate-700">
        <table className="w-full text-sm">
          <thead className="bg-slate-700 text-slate-300">
            <tr>
              <th className="px-6 py-4">ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Warehouse</th>
              <th>Shift</th>
              <th>Supervisor</th>
              <th>Status</th>
              <th className="text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {paginated.map((s) => (
              <tr key={s.staffId} className="border-t border-slate-700">
                <td className="px-6 py-4 text-blue-400">{s.staffId}</td>
                <td>{s.name}</td>
                <td>{s.email}</td>
                <td>{s.role}</td>
                <td>{s.warehouse}</td>
                <td>{s.shift}</td>
                <td>{s.supervisorId}</td>
                <td>{s.status}</td>

                <td className="text-center space-x-2">
                  <button
                    onClick={() => editStaff(s)}
                    className="px-3 py-1 bg-blue-600 rounded text-xs"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => removeStaff(s.staffId)}
                    className="px-3 py-1 bg-rose-600 rounded text-xs"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

   
   
<div className="flex justify-center items-center mt-8">
  <div className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-xl shadow-lg">

    
    <button
      onClick={() => setPage((p) => Math.max(1, p - 1))}
      disabled={page === 1}
      className="px-4 py-1 rounded-lg bg-slate-700 hover:bg-slate-600
                 disabled:opacity-40 disabled:cursor-not-allowed transition"
    >
      Prev
    </button>

  
    {[...Array(totalPages)].map((_, i) => (
      <button
        key={i}
        onClick={() => setPage(i + 1)}
        className={`px-3 py-1 rounded-lg font-semibold transition ${
          page === i + 1
            ? "bg-blue-600 text-white shadow-md"
            : "bg-slate-700 hover:bg-slate-600"
        }`}
      >
        {i + 1}
      </button>
    ))}

    
    <button
      onClick={() =>
        setPage((p) => Math.min(totalPages, p + 1))
      }
      disabled={page === totalPages}
      className="px-4 py-1 rounded-lg bg-slate-700 hover:bg-slate-600
                 disabled:opacity-40 disabled:cursor-not-allowed transition"
    >
      Next
    </button>

  </div>
</div>

     </div>
  );
}