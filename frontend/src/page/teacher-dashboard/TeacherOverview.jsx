import React from "react";
import { Link } from "react-router-dom";

export default function TeacherOverview() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const stats = [
    { label: "Total Courses", value: "0", icon: "📚", color: "bg-blue-50 text-blue-600" },
    { label: "Enrolled Students", value: "0", icon: "🎓", color: "bg-violet-50 text-violet-600" },
    { label: "Total Earnings", value: "₹0", icon: "💰", color: "bg-emerald-50 text-emerald-600" },
    { label: "Account Status", value: user?.status || "Approved", icon: "✅", color: "bg-amber-50 text-amber-600" },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white shadow-lg sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold">
            Welcome back, {user?.name || "Instructor"}! 👋
          </h2>
          <p className="mt-1 text-sm text-blue-100">
            Manage your courses, upload new lectures, and track student progress.
          </p>
        </div>
        <Link
          to="/teacher-dashboard/create-course"
          className="inline-flex items-center justify-center rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-blue-700 shadow-sm transition hover:bg-blue-50"
        >
          + Create New Course
        </Link>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                {item.label}
              </p>
              <p className="mt-1 text-2xl font-extrabold text-slate-800 capitalize">
                {item.value}
              </p>
            </div>
            <span
              className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${item.color}`}
            >
              {item.icon}
            </span>
          </div>
        ))}
      </div>

      {/* Recent Enrollments Placeholder */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h3 className="text-base font-bold text-slate-800">
          Recent Student Enrollments
        </h3>
        <p className="mt-4 text-center text-sm text-slate-400 py-8">
          No recent enrollments yet. Create and publish your first course to get started!
        </p>
      </div>
    </div>
  );
}