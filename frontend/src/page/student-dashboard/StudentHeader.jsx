import React from "react";
import { useLocation } from "react-router-dom";

const StudentHeader = ({ setSidebarOpen }) => {
  const location = useLocation();

  const getPageTitle = () => {
    if (location.pathname.includes("/attendance")) return "Attendance";
    return "Dashboard";
  };

  return (
    <header className="sunita_student_header h-16 bg-white/90 backdrop-blur-md border-b border-indigo-100/80 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-10 shadow-2xs">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setSidebarOpen(true)}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 transition"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div>
          <h1 className="text-base sm:text-lg font-extrabold text-slate-900 leading-tight">
            {getPageTitle()}
          </h1>
          <p className="hidden sm:block text-[11px] font-medium text-slate-400">
            LearnNext Student Control Panel
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold text-indigo-700 border border-indigo-100">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
          Student Portal
        </span>
        <div className="h-9 w-9 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center text-xs font-extrabold shadow-xs">
          ST
        </div>
      </div>
    </header>
  );
};

export default StudentHeader;