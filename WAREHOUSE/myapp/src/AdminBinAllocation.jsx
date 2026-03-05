import { useEffect, useState, useCallback } from "react";

export default function AdminBinAllocation() {
  const [inventory, setInventory] = useState([]);
  const [newBins, setNewBins] = useState({});
  const [search, setSearch] = useState("");
  const [loadingId, setLoadingId] = useState(null);

  
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  const BIN_LIMIT = 700;

  
  const loadInventory = useCallback(async () => {
    try {
      const res = await fetch("http://localhost:8088/api/products", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (!res.ok) return;

      const data = await res.json();
      setInventory(data);
    } catch {
      console.log("Inventory load error");
    }
  }, []);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  
  const binLoad = inventory.reduce((acc, item) => {
    if (!item.bin || item.quantity <= 0) return acc;
    acc[item.bin] = (acc[item.bin] || 0) + item.quantity;
    return acc;
  }, {});


  const filtered = inventory.filter(
    (i) =>
      i.sku?.toLowerCase().includes(search.toLowerCase()) ||
      i.bin?.toLowerCase().includes(search.toLowerCase())
  );

  
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);

  const paginatedData = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

 
const suggestBin = (item) => {
  if (!item?.bin) return "-";

  const parts = item.bin.split("-");
  if (parts.length !== 3) return item.bin;

  const zone = parts[0];
  let number = parseInt(parts[1]);
  const type = parts[2];

  let nextBin;


  do {
    number++;
    nextBin = `${zone}-${String(number).padStart(2, "0")}-${type}`;
  } while (binLoad[nextBin] > BIN_LIMIT);

  return nextBin;
};
  const handleInput = (id, value) => {
    setNewBins((prev) => ({ ...prev, [id]: value }));
  };

 /
  const reassignBin = async (item) => {
  const newBin = (newBins[item.id] || "").trim().toUpperCase();
  if (!newBin) return;

  try {
    setLoadingId(item.id);

    const res = await fetch(`http://localhost:8088/api/products/${item.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({ ...item, bin: newBin }),
    });

    if (!res.ok) {
      Swal.fire("Error", "Bin update failed", "error");
      return;
    }

 
    await fetch("http://localhost:8085/api/notifications", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({
        type: "BIN_OVERLOAD_FIXED",
        message: `Overloaded BIN ${item.bin} reassigned → ${newBin} for SKU ${item.sku}`,
        role: "ADMIN",
        referenceId: item.sku,
        read: false,
      }),
    });


    Swal.fire({
      icon: "success",
      title: "Bin Reassigned ✅",
      text: `${item.sku} moved from ${item.bin} → ${newBin}`,
      timer: 1500,
      showConfirmButton: false,
    });

    setNewBins({});
    loadInventory();
  } catch {
    Swal.fire("Error", "Reassign failed", "error");
  } finally {
    setLoadingId(null);
  }
};

  return (
    <div className="max-w-7xl mx-auto text-white p-8">
      <h1 className="text-3xl font-bold mb-6 text-blue-400">
        Admin Bin Allocation
      </h1>


      <input
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setCurrentPage(1);
        }}
        placeholder="Search SKU or BIN..."
        className="w-full mb-6 bg-slate-800 border border-slate-600 p-3 rounded-lg outline-none"
      />

      <div className="bg-slate-800 rounded-xl overflow-hidden shadow-xl">
        <table className="w-full text-sm">
          <thead className="bg-slate-700 text-slate-300">
            <tr>
              <th className="p-4 text-left">SKU</th>
              <th className="p-4 text-left">Qty</th>
              <th className="p-4 text-left">Current Bin</th>
              <th className="p-4 text-left">Suggested</th>
              <th className="p-4 text-left">New Bin</th>
              <th className="p-4 text-left">Action</th>
            </tr>
          </thead>

          <tbody>
            {paginatedData.map((item) => {
              const overloaded = binLoad[item.bin] > BIN_LIMIT;

              return (
                <tr key={item.id} className="border-t border-slate-700">
                  <td className="p-4 text-blue-400 font-semibold">
                    {item.sku}
                  </td>

                  <td className="p-4">{item.quantity}</td>

                  <td
                    className={`p-4 font-mono ${
                      overloaded ? "text-red-400" : "text-amber-400"
                    }`}
                  >
                    {item.bin}
                    {overloaded && (
                      <span className="ml-2 text-xs bg-red-600 px-2 py-0.5 rounded">
                        OVERLOAD
                      </span>
                    )}
                  </td>

                  <td className="p-4 text-green-400 font-mono">
                    {overloaded ? suggestBin(item) : "-"}
                  </td>

                  <td className="p-4">
                    <input
                      value={newBins[item.id] || ""}
                      onChange={(e) =>
                        handleInput(item.id, e.target.value)
                      }
                      placeholder="Enter New Bin"
                      className="bg-slate-900 border border-slate-600 px-3 py-1 rounded text-xs"
                    />
                  </td>

                  <td className="p-4">
                    <button
                      disabled={!overloaded || loadingId === item.id}
                      onClick={() => reassignBin(item)}
                      className={`px-4 py-1 rounded text-xs font-semibold ${
                        overloaded
                          ? "bg-blue-600 hover:bg-blue-700"
                          : "bg-slate-600 cursor-not-allowed"
                      }`}
                    >
                      {loadingId === item.id ? "Updating..." : "Reassign"}
                    </button>
                  </td>
                </tr>
              );
            })}

            {paginatedData.length === 0 && (
              <tr>
                <td colSpan="6" className="p-6 text-center text-slate-400">
                  No inventory found
                </td>
              </tr>
            )}
          </tbody>
        </table>

      
<div className="flex justify-center items-center gap-2 p-4 bg-slate-900 border-t border-slate-700">


  <button
    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
    disabled={currentPage === 1}
    className="px-4 py-1 rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-40 transition"
  >
    Previous
  </button>


  {[...Array(totalPages || 1)].map((_, i) => (
    <button
      key={i}
      onClick={() => setCurrentPage(i + 1)}
      className={`px-3 py-1 rounded transition ${
        currentPage === i + 1
          ? "bg-blue-600 text-white"
          : "bg-slate-700 hover:bg-slate-600"
      }`}
    >
      {i + 1}
    </button>
  ))}

  
  <button
    onClick={() =>
      setCurrentPage((p) => Math.min(p + 1, totalPages || 1))
    }
    disabled={currentPage === totalPages}
    className="px-4 py-1 rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-40 transition"
  >
    Next
  </button>

</div>

          
      </div>
    </div>
  );
}