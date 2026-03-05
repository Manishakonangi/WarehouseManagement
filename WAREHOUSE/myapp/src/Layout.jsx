import { Outlet, useNavigate } from "react-router-dom";

export default function Layout() {
  const navigate = useNavigate();

  
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const role = (user.role || "").toUpperCase();
  const name = user.name || "User";   

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  const isAdmin = role === "ADMIN";
  const isSupervisor = role === "SUPERVISOR";
  const isWorker = role === "WORKER";

  return (
    <div className="flex h-screen bg-slate-900 text-slate-200">

    
      <aside className="w-64 bg-gradient-to-b from-slate-900 to-slate-950 p-6 flex flex-col border-r border-slate-800">

       
        <h2 className="text-xl font-bold text-blue-500 mb-6 tracking-wide">
          LogisticsOS
        </h2>


        <div className="mb-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center font-bold text-lg">
            {name.charAt(0).toUpperCase()}
          </div>

          <div>
            <p className="font-semibold capitalize">{name}</p>

            <span
              className={`text-xs px-2 py-0.5 rounded-full
                ${
                  isAdmin
                    ? "bg-purple-600"
                    : isSupervisor
                    ? "bg-amber-600"
                    : isWorker
                    ? "bg-emerald-600"
                    : "bg-slate-600"
                }`}
            >
              {role || "USER"}
            </span>
          </div>
        </div>

        
        <nav className="flex flex-col gap-1">

          {isAdmin && (
            <>
              <SidebarBtn label="Dashboard" onClick={() => navigate("/admin")} />
              <SidebarBtn label="Warehouse" onClick={() => navigate("/admin/warehouse")} />
              <SidebarBtn label="Staff" onClick={() => navigate("/admin/staff")} />
              <SidebarBtn label="Inbound" onClick={() => navigate("/admin/inbound")} />
              <SidebarBtn label="Inventory" onClick={() => navigate("/admin/inventory")} />
              <SidebarBtn label="Bin Allocation" onClick={() => navigate("/admin/bin")} />
              <SidebarBtn label="Reports" onClick={() => navigate("/admin/reports")} />
              <SidebarBtn label="Worker Performance" onClick={() => navigate("/admin/workers")} />
            </>
          )}

        
          {isSupervisor && (
            <>
              <SidebarBtn label="Dashboard" onClick={() => navigate("/supervisor")} />
              <SidebarBtn label="Inbound" onClick={() => navigate("/supervisor/inbound")} />
              <SidebarBtn label="Inventory" onClick={() => navigate("/supervisor/inventory")} />
              <SidebarBtn label="Dispatch" onClick={() => navigate("/supervisor/dispatches")} />
              <SidebarBtn label="Audits" onClick={() => navigate("/supervisor/audits")} />
            </>
          )}

       
          {isWorker && (
            <>
              <SidebarBtn label="Dashboard" onClick={() => navigate("/worker")} />
              <SidebarBtn label="Orders" onClick={() => navigate("/worker/orders")} />
              <SidebarBtn label="Audit" onClick={() => navigate("/worker/audit")} />
              <SidebarBtn label="Settings" onClick={() => navigate("/worker/settings")} />
            </>
          )}
        </nav>

       
        <button
          onClick={logout}
          className="mt-auto h-10 bg-red-500 hover:bg-red-600 rounded-md text-white font-medium"
        >
          Logout
        </button>
      </aside>

      
      <main className="flex-1 overflow-auto p-6">
        <Outlet />
      </main>
    </div>
  );
}


function SidebarBtn({ label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="h-11 text-left px-3 rounded hover:bg-slate-800 transition text-sm"
    >
      {label}
    </button>
  );
}