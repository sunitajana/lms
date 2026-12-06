import React, { useState } from "react";
import { NavLink, Outlet, useNavigate, Link } from "react-router-dom";

export default function TeacherLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/Login");
  };

  const navItems = [
    { name: "Overview", path: "/teacher-dashboard", icon: "📊", end: true },
    { name: "My Courses", path: "/teacher-dashboard/my-courses", icon: "📚" },
    { name: "Create Course", path: "/teacher-dashboard/create-course", icon: "➕" },
    { name: "Students", path: "/teacher-dashboard/students", icon: "🎓" },
    { name: "Earnings", path: "/teacher-dashboard/earnings", icon: "💰" },
    { name: "Profile", path: "/teacher-dashboard/profile", icon: "👤" },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 font-sans">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-20 bg-slate-900/50 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Fixed Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Logo */}
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-lg text-white shadow-md shadow-blue-200">
              👨‍🏫
            </span>
            <span className="text-xl font-extrabold text-slate-800">
              Learn<span className="text-blue-600">Next</span>
            </span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="text-slate-500 lg:hidden"
          >
            ✕
          </button>
        </div>

        {/* Teacher Badge */}
        <div className="mx-4 mt-4 rounded-xl border border-blue-100 bg-blue-50/70 p-3">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Instructor Panel
          </p>
          <p className="mt-0.5 truncate text-sm font-semibold text-slate-800">
            {user?.name || "Teacher"}
          </p>
        </div>

        {/* Navigation Links */}
        <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  isActive
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-200"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`
              }
            >
              <span className="text-base">{item.icon}</span>
              {item.name}
            </NavLink>
          ))}
        </nav>

        {/* Logout Button */}
        <div className="border-t border-slate-100 p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-600 hover:text-white"
          >
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200 bg-white/80 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              ☰
            </button>
            <h1 className="text-lg font-bold text-slate-800">
              Teacher Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-blue-500 hover:text-blue-600"
            >
              Visit Website ↗
            </Link>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
              {user?.name ? user.name.charAt(0).toUpperCase() : "T"}
            </div>
          </div>
        </header>

        {/* Isolated Scrollable Page Container */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}