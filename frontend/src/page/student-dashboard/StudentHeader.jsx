import React from "react";
import { useLocation, Link } from "react-router-dom";

const StudentHeader = ({ setSidebarOpen }) => {
  const location = useLocation();

  // localStorage থেকে লগইন করা Student-এর নাম ও ছবি নেওয়া
  let user = null;
  try {
    const userString = localStorage.getItem("user");
    user = userString ? JSON.parse(userString) : null;
  } catch (error) {
    user = null;
  }

  const displayName = user?.name || user?.fullName || "Student";
  const displayEmail = user?.email || "Student Account";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const getPageMeta = () => {
    if (location.pathname.includes("/attendance")) {
      return {
        title: "Attendance Portal",
        subtitle: "Mark In, Mark Out & view your daily logs",
      };
    }
    return {
      title: "Student Hub",
      subtitle: "LearnNext Student Control Panel",
    };
  };

  const pageMeta = getPageMeta();

  return (
    <header className="sunita_student_header sticky top-0 z-20 flex h-20 items-center justify-between border-b border-indigo-100/80 bg-white/90 px-4 shadow-sm shadow-indigo-950/5 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Left Side: Mobile Toggle + Badge + Gradient Title */}
      <div className="flex items-center gap-3.5">
        <button
          onClick={() => setSidebarOpen(true)}
          className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-2 text-indigo-700 transition hover:bg-indigo-100 lg:hidden"
          aria-label="Open menu"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2.2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>

        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-white shadow-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-ping"></span>
              LEARNNEXT PRO
            </span>
            <span className="hidden sm:inline text-[11px] font-medium text-slate-400">
              {pageMeta.subtitle}
            </span>
          </div>
          <h1 className="mt-0.5 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text text-lg font-extrabold tracking-tight text-transparent sm:text-xl">
            {pageMeta.title}
          </h1>
        </div>
      </div>

      {/* Right Side: Quick Home Link + User Profile Chip */}
      <div className="flex items-center gap-3">
        <Link
          to="/"
          className="hidden items-center gap-1.5 rounded-xl border border-indigo-100 bg-indigo-50/70 px-3.5 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 sm:inline-flex"
        >
          <svg
            className="h-3.5 w-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2.2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
            />
          </svg>
          Home
        </Link>

        {/* Student Profile Pill */}
        <div className="flex items-center gap-2.5 rounded-2xl border border-indigo-100/90 bg-gradient-to-r from-indigo-50/60 via-white to-purple-50/60 p-1.5 pr-3.5 shadow-xs">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 text-xs font-extrabold text-white shadow-sm ring-2 ring-white">
            <span>{initials}</span>
            {user?.image && (
              <img
                src={user.image}
                alt={displayName}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-extrabold leading-tight text-slate-900">
              {displayName}
            </p>
            <p className="max-w-[140px] truncate text-[10px] font-medium text-slate-500">
              {displayEmail}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default StudentHeader;  