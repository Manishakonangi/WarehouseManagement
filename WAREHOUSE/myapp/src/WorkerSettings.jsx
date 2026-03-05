import { useEffect, useState } from "react";
import Swal from "sweetalert2";

export default function WorkerSettings() {
  const [edit, setEdit] = useState(false);

  const [worker, setWorker] = useState({
    staffId: "",
    name: "",
    email: "",
    role: "",
    lastLogin: "",
  });

  const [passwords, setPasswords] = useState({
    oldPass: "",
    newPass: "",
  });

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);

  

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user")) || {};
    const staff = JSON.parse(localStorage.getItem("staff_accounts")) || [];

    const found = staff.find(
      (s) => s.email?.toLowerCase() === user.email?.toLowerCase()
    );

    if (found) {
      setWorker({
        ...found,
        lastLogin: new Date().toLocaleString(),
      });
    }
  }, []);


  const saveProfile = async () => {
    const result = await Swal.fire({
      title: "Save changes?",
      text: "Your profile will be updated",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#22c55e",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, save",
    });

    if (!result.isConfirmed) return;

    const staff = JSON.parse(localStorage.getItem("staff_accounts")) || [];

    const updated = staff.map((s) =>
      s.staffId === worker.staffId ? worker : s
    );

    localStorage.setItem("staff_accounts", JSON.stringify(updated));
    setEdit(false);

    Swal.fire({
      icon: "success",
      title: "Profile Updated",
      timer: 1400,
      showConfirmButton: false,
    });
  };

  

  const changePassword = async () => {
  const oldPassword = passwords.oldPass.trim();
  const newPassword = passwords.newPass.trim();

  if (!oldPassword || !newPassword) {
    Swal.fire("Warning", "All fields are required", "warning");
    return;
  }

  const user = JSON.parse(localStorage.getItem("user")) || {};
  const staff = JSON.parse(localStorage.getItem("staff_accounts")) || [];

  const currentWorker = staff.find(
    (s) => s.email?.toLowerCase() === user.email?.toLowerCase()
  );

  if (!currentWorker) {
    Swal.fire("Error", "User not found", "error");
    return;
  }

  const storedPassword =
    (currentWorker.password || user.password || "Worker@123").trim();

  if (storedPassword !== oldPassword) {
    Swal.fire({
      icon: "error",
      title: "Incorrect Password",
      text: "Old password is incorrect.",
    });
    return;
  }

  if (oldPassword === newPassword) {
    Swal.fire("Warning", "New password must be different", "warning");
    return;
  }

  if (newPassword.length < 6) {
    Swal.fire("Warning", "Password must be at least 6 characters", "warning");
    return;
  }

  const confirm = await Swal.fire({
    title: "Change password?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#f59e0b",
    confirmButtonText: "Update",
  });

  if (!confirm.isConfirmed) return;

  const updatedStaff = staff.map((s) =>
    s.email?.toLowerCase() === user.email?.toLowerCase()
      ? { ...s, password: newPassword }
      : s
  );

  localStorage.setItem("staff_accounts", JSON.stringify(updatedStaff));

  localStorage.setItem(
    "user",
    JSON.stringify({ ...user, password: newPassword })
  );

  Swal.fire({
    icon: "success",
    title: "Password Updated Successfully ✅",
    timer: 1500,
    showConfirmButton: false,
  });

  setPasswords({ oldPass: "", newPass: "" });
};
  const input =
    "w-full h-10 px-4 rounded-md bg-slate-900 border border-slate-600 outline-none";

  return (
    <div className="max-w-6xl mx-auto p-8 text-white">
      <h1 className="text-3xl font-bold mb-8">Worker Settings</h1>
   
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-8 mb-8">
        <div className="flex justify-between mb-6">
          <h2 className="text-xl font-semibold">Profile</h2>

          <button
            onClick={() => setEdit(!edit)}
            className="bg-blue-600 px-4 py-1 rounded"
          >
            {edit ? "Cancel" : "Edit"}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-6 text-sm">
          <div>
            <label className="text-slate-400">Worker ID</label>
            <input value={worker.staffId} readOnly className={input} />
          </div>

          <div>
            <label className="text-slate-400">Role</label>
            <input value={worker.role} readOnly className={input} />
          </div>

          <div>
            <label className="text-slate-400">Name</label>
            <input
              value={worker.name}
              disabled={!edit}
              onChange={(e) =>
                setWorker({ ...worker, name: e.target.value })
              }
              className={input}
            />
          </div>

          <div>
            <label className="text-slate-400">Email</label>
            <input value={worker.email} readOnly className={input} />
          </div>

          <div>
            <label className="text-slate-400">Last Login</label>
            <input value={worker.lastLogin} readOnly className={input} />
          </div>
        </div>

        {edit && (
          <div className="mt-6 text-right">
            <button
              onClick={saveProfile}
              className="bg-emerald-600 px-6 py-2 rounded"
            >
              Save
            </button>
          </div>
        )}
      </div>

   
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-8">
        <h2 className="text-xl font-semibold mb-6">Change Password</h2>

        <div className="grid grid-cols-2 gap-6">
          
          <div className="relative">
            <input
              type={showOld ? "text" : "password"}
              placeholder="Old password"
              value={passwords.oldPass}
              onChange={(e) =>
                setPasswords({ ...passwords, oldPass: e.target.value })
              }
              className={input}
            />
            <span
              onClick={() => setShowOld(!showOld)}
              className="absolute right-3 top-2 cursor-pointer text-sm text-slate-400"
            >
              {showOld ? "Hide" : "Show"}
            </span>
          </div>

   
          <div className="relative">
            <input
              type={showNew ? "text" : "password"}
              placeholder="New password"
              value={passwords.newPass}
              onChange={(e) =>
                setPasswords({ ...passwords, newPass: e.target.value })
              }
              className={input}
            />
            <span
              onClick={() => setShowNew(!showNew)}
              className="absolute right-3 top-2 cursor-pointer text-sm text-slate-400"
            >
              {showNew ? "Hide" : "Show"}
            </span>
          </div>
        </div>

        <div className="mt-6 text-right">
          <button
            onClick={changePassword}
            className="bg-amber-500 px-6 py-2 rounded"
          >
            Update Password
          </button>
        </div>
      </div>
    </div>
  );
}