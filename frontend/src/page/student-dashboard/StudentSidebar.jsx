import React from "react";
import { Link, useLocation } from "react-router-dom";

const StudentSidebar = ({ sidebarOpen, setSidebarOpen }) => {
  const location = useLocation();

  const storedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      return {};
    }
  })();

  const studentName = storedUser?.name || storedUser?.username || "Student";
  const studentEmail = storedUser?.email || "student@learnnext.com";

  const isDashboardActive = location.pathname === "/student/dashboard";
  const isAttendanceActive = location.pathname === "/student/attendance";

  return (
    <>
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-xs transition-opacity lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar (Exact AdminLayout Dark Theme) */}
      <aside
        className={`sunita_sidebar fixed inset-y-0 left-0 z-40 flex w-72 flex-col justify-between border-r border-slate-800/80 bg-gradient-to-b from-[#0B1120] via-[#0F172A] to-[#090D16] text-white shadow-2xl transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-1 flex-col overflow-y-auto">
          {/* Brand Logo */}
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/[0.07] px-6">
            <Link to="/student/dashboard" className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-fuchsia-500 text-base font-extrabold text-white shadow-lg shadow-indigo-500/30 ring-1 ring-white/20">
                L
              </div>
              <div>
                <span className="block text-base font-extrabold tracking-tight text-white">
                  Learn
                  <span className="bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
                    Next
                  </span>
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                  Student Console
                </span>
              </div>
            </Link>

            <button
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Section Heading */}
          <div className="px-6 pt-6 pb-2.5">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Workspace
            </p>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 space-y-1.5 px-3.5">
            {/* 1. Dashboard */}
            <Link
              to="/student/dashboard"
              onClick={() => setSidebarOpen(false)}
              className={`group relative flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                isDashboardActive
                  ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/25 ring-1 ring-white/15"
                  : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <svg
                  className={`h-5 w-5 transition-colors ${
                    isDashboardActive ? "text-white" : "text-slate-500 group-hover:text-indigo-400"
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                  />
                </svg>
                <span>Dashboard</span>
              </div>
              {isDashboardActive && (
                <span className="h-2 w-2 rounded-full bg-white shadow-xs"></span>
              )}
            </Link>

            {/* 2. Attendance */}
            <Link
              to="/student/attendance"
              onClick={() => setSidebarOpen(false)}
              className={`group relative flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                isAttendanceActive
                  ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-lg shadow-purple-600/25 ring-1 ring-white/15"
                  : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <svg
                  className={`h-5 w-5 transition-colors ${
                    isAttendanceActive ? "text-white" : "text-slate-500 group-hover:text-fuchsia-400"
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>Attendance</span>
              </div>
              {isAttendanceActive && (
                <span className="h-2 w-2 rounded-full bg-white shadow-xs"></span>
              )}
            </Link>
          </nav>
        </div>

        {/* Bottom Student Profile Info Card */}
        <div className="border-t border-white/[0.07] bg-black/25 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/[0.04] p-3 ring-1 ring-inset ring-white/[0.07]">
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-xs font-extrabold text-white shadow-sm">
              {studentName.slice(0, 2).toUpperCase()}
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0B1120] bg-emerald-400"></span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-white">{studentName}</p>
              <p className="truncate text-[11px] text-slate-400">{studentEmail}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default StudentSidebar;