import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

const StudentHeader = ({ setSidebarOpen }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const storedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      return {};
    }
  })();

  const studentName = storedUser?.name || storedUser?.username || "Student";

  const getCurrentPageTitle = () => {
    if (location.pathname === "/student/attendance") return "My Attendance";
    return "Dashboard Overview";
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <header className="sunita_topbar sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 sm:px-6 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setSidebarOpen(true)}
          className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-600 lg:hidden"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
            <span>Student</span>
            <span>/</span>
            <span className="font-semibold text-indigo-600">{getCurrentPageTitle()}</span>
          </div>
          <h2 className="text-base font-extrabold leading-tight tracking-tight text-slate-900 sm:text-lg">
            {getCurrentPageTitle()}
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 md:inline-flex">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500"></span>
          System Active
        </span>

        <div className="hidden h-6 w-[1px] bg-slate-200 md:block"></div>

        <div className="flex items-center gap-2.5">
          <div className="hidden text-right sm:block">
            <p className="text-xs font-bold text-slate-800">{studentName}</p>
            <p className="text-[11px] font-medium text-indigo-600">Student</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-sm font-extrabold text-white shadow-sm shadow-indigo-600/20 ring-2 ring-indigo-100">
            {studentName.slice(0, 1).toUpperCase()}
          </div>
        </div>

        <div className="h-6 w-[1px] bg-slate-200"></div>

        <button
          type="button"
          onClick={handleLogout}
          title="Logout"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/80 px-3.5 py-2 text-xs font-bold text-rose-600 shadow-2xs transition-all hover:bg-rose-600 hover:text-white hover:shadow-md hover:shadow-rose-600/20 active:scale-[0.98]"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            />
          </svg>
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
};

export default StudentHeader;