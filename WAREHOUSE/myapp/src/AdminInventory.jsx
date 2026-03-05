import { useEffect, useState, useCallback } from "react";
import Swal from "sweetalert2";
export default function AdminInventory() {
  const [inventory, setInventory] = useState([]);
  const [loadingId, setLoadingId] = useState(null);
  const [createdOrders, setCreatedOrders] = useState(() => {
    return JSON.parse(localStorage.getItem("createdOrders")) || [];
  });

  const [notify, setNotify] = useState(null);

 
  const [page, setPage] = useState(1);
  const PER_PAGE = 6;

  useEffect(() => {
    const loadNotification = () => {
      const n = JSON.parse(localStorage.getItem("admin_notification"));
      if (n) {
        setNotify(n);
        setTimeout(() => setNotify(null), 4000);
      }
    };

    loadNotification();
    window.addEventListener("storage", loadNotification);
    return () => window.removeEventListener("storage", loadNotification);
  }, []);

  const load = useCallback(async () => {
    try {
      const res = await fetch("http://localhost:8088/api/products", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (!res.ok) return;

      const data = await res.json();
      setInventory(data);
      setPage(1); 
    } catch (err) {
      console.log("Inventory load failed", err);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleChange = (id, value) => {
    setInventory((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: Number(value) } : item
      )
    );
  };

 const handleUpdate = async (item) => {
  try {
    const res = await fetch(`http://localhost:8088/api/products/${item.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify(item),
    });

    if (!res.ok) {
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text: "Server error while updating",
      });
      return;
    }

    Swal.fire({
      icon: "success",
      title: "Updated Successfully ✅",
      text: `SKU ${item.sku} quantity updated`,
      timer: 1400,
      showConfirmButton: false,
    });

    load();
  } catch (err) {
    console.log("Update error", err);

    Swal.fire({
      icon: "error",
      title: "Update Failed",
      text: "Network error",
    });
  }
};

  const handleRemove = async (id) => {
  const result = await Swal.fire({
    title: "Remove Product?",
    text: "This will delete the product from inventory",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#ef4444",
    cancelButtonColor: "#64748b",
    confirmButtonText: "Yes, remove",
  });

  if (!result.isConfirmed) return;

  try {
    await fetch(`http://localhost:8088/api/products/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    Swal.fire({
      icon: "success",
      title: "Removed",
      text: "Product deleted successfully",
      timer: 1400,
      showConfirmButton: false,
    });

    load();
  } catch (err) {
    console.log("Delete error", err);

    Swal.fire({
      icon: "error",
      title: "Delete failed",
      text: "Server error while deleting product",
    });
  }
};

  const createOrder = async (item) => {
    if (createdOrders.includes(item.id) || item.quantity <= 0) return;

    setLoadingId(item.id);

    const orderId = "ORD-" + Date.now();

    try {
      const res = await fetch("http://localhost:8089/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          orderId,
          sku: item.sku,
          qty: Math.min(5, item.quantity),
          bin: item.bin,
        }),
      });

      if (!res.ok) {
        alert("Order creation failed");
        setLoadingId(null);
        return;
      }

      await fetch("http://localhost:8085/api/notifications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          type: "ORDER_CREATED",
          message: `New Order ${orderId} created`,
          role: "WORKER",
          referenceId: orderId,
        }),
      });

      const updated = [...createdOrders, item.id];
      setCreatedOrders(updated);
      localStorage.setItem("createdOrders", JSON.stringify(updated));

      localStorage.setItem(
        "admin_notification",
        JSON.stringify({
          message: `✅ Order ${orderId} created successfully`,
          time: new Date().toISOString(),
        })
      );

      window.dispatchEvent(new Event("storage"));

      load();
    } catch (e) {
      console.log(e);
    }

    setLoadingId(null);
  };


  const totalPages = Math.ceil(inventory.length / PER_PAGE);

  const paginatedInventory = inventory.slice(
    (page - 1) * PER_PAGE,
    page * PER_PAGE
  );

  const inputStyle =
    "w-20 bg-slate-900 border border-slate-600 px-2 py-1 rounded text-sm";

  return (
    <div className="max-w-7xl mx-auto text-white p-8">
      <h1 className="text-3xl font-bold mb-8">
        Admin Inventory Control
      </h1>

      <table className="w-full text-sm bg-slate-800 rounded-lg overflow-hidden">
        <thead className="bg-slate-700">
          <tr>
            <th className="p-4 text-left">SKU</th>
            <th className="p-4 text-left">Qty</th>
            <th className="p-4 text-left">Bin</th>
            <th className="p-4 text-left">Time</th>
            <th className="p-4 text-left">Actions</th>
          </tr>
        </thead>

        <tbody>
          {paginatedInventory.map((item, index) => (
            <tr
              key={item.id || item.sku || index}
              className="border-t border-slate-700"
            >
              <td className="p-4 text-blue-400">{item.sku}</td>

              <td className="p-4">
                <input
                  type="number"
                  value={item.quantity}
                  onChange={(e) =>
                    handleChange(item.id, e.target.value)
                  }
                  className={inputStyle}
                />
              </td>

              <td className="p-4">{item.bin}</td>

              <td className="p-4 text-slate-400 text-xs">
                {item.time
                  ? new Date(item.time).toLocaleString()
                  : "-"}
              </td>

              <td className="p-4 flex gap-2">
                <button
                  onClick={() => handleUpdate(item)}
                  className="bg-emerald-600 px-3 py-1 rounded text-xs"
                >
                  Update
                </button>

                <button
                  onClick={() => handleRemove(item.id)}
                  className="bg-rose-600 px-3 py-1 rounded text-xs"
                >
                  Remove
                </button>

                <button
                  disabled={
                    loadingId === item.id ||
                    createdOrders.includes(item.id)
                  }
                  onClick={() => createOrder(item)}
                  className={`px-3 py-1 rounded text-xs ${
                    createdOrders.includes(item.id)
                      ? "bg-slate-600 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  {loadingId === item.id
                    ? "Creating..."
                    : createdOrders.includes(item.id)
                    ? "Order Created"
                    : "Create Order"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

  
<div className="flex justify-center mt-6">
  <div className="flex items-center gap-2 bg-slate-900 px-4 py-2 rounded-lg">

    
    <button
      onClick={() => setPage((p) => Math.max(1, p - 1))}
      disabled={page === 1}
      className="px-4 py-1 bg-slate-700 rounded disabled:opacity-40"
    >
      Prev
    </button>

    
    {[...Array(totalPages)].map((_, i) => (
      <button
        key={i}
        onClick={() => setPage(i + 1)}
        className={`px-3 py-1 rounded ${
          page === i + 1
            ? "bg-blue-600"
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
      className="px-4 py-1 bg-slate-700 rounded disabled:opacity-40"
    >
      Next
    </button>

  </div>
</div>
      
    
    </div>
  );
}