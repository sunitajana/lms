import React from "react";

export default function TeacherProfile() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-2xl font-bold text-white">
          {user?.name ? user.name.charAt(0).toUpperCase() : "T"}
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            {user?.name || "Teacher Name"}
          </h2>
          <p className="text-sm text-slate-500">{user?.email}</p>
          <span className="mt-1 inline-block rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-bold text-emerald-700 capitalize">
            Status: {user?.status || "Approved"}
          </span>
        </div>
      </div>

      <div className="mt-6 border-t border-slate-100 pt-6 space-y-4 text-sm">
        <div>
          <p className="font-semibold text-slate-500">Role</p>
          <p className="mt-0.5 font-bold text-slate-800 capitalize">
            {user?.role || "Teacher"}
          </p>
        </div>
        <div>
          <p className="font-semibold text-slate-500">User ID</p>
          <p className="mt-0.5 font-mono text-xs text-slate-600">
            {user?._id || "N/A"}
          </p>
        </div>
      </div>
    </div>
  );
}