import React, { useState, useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";

const TeacherLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [coursesMenuOpen, setCoursesMenuOpen] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  const storedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      return {};
    }
  })();

  const teacherName = storedUser?.name || storedUser?.username || "Instructor";
  const teacherEmail = storedUser?.email || "teacher@learnnext.com";

  const courseSubMenus = [
    {
      name: "My Courses",
      path: "/teacher-dashboard/my-courses",
      dotColor: "bg-indigo-400",
    },
    {
      name: "Create New Course",
      path: "/teacher-dashboard/create-course",
      dotColor: "bg-emerald-400",
    },
  ];

  useEffect(() => {
    if (courseSubMenus.some((item) => item.path === location.pathname)) {
      setCoursesMenuOpen(true);
    }
  }, [location.pathname]);

  const getCurrentPageTitle = () => {
    if (location.pathname === "/teacher-dashboard") return "Instructor Overview";
    if (location.pathname === "/teacher-dashboard/attendance") return "Daily Attendance";
    if (location.pathname === "/teacher-dashboard/students") return "Enrolled Students";
    if (location.pathname === "/teacher-dashboard/earnings") return "Earnings & Payouts";
    if (location.pathname === "/teacher-dashboard/profile") return "Instructor Profile";
    if (location.pathname.includes("/content")) return "Manage Course Content";
    const foundCourse = courseSubMenus.find((m) => m.path === location.pathname);
    if (foundCourse) return foundCourse.name;
    return "Instructor Studio";
  };

  const isOverviewActive = location.pathname === "/teacher-dashboard";
  const isAttendanceActive = location.pathname === "/teacher-dashboard/attendance";
  const isStudentsActive = location.pathname === "/teacher-dashboard/students";
  const isEarningsActive = location.pathname === "/teacher-dashboard/earnings";
  const isProfileActive = location.pathname === "/teacher-dashboard/profile";
  const isCourseSectionActive =
    courseSubMenus.some((item) => item.path === location.pathname) ||
    location.pathname.includes("/content");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="sunitajana_teacher_wrapper flex h-screen overflow-hidden bg-[#F1F5F9] font-sans text-slate-900">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-xs transition-opacity lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Dark Gradient Sidebar */}
      <aside
        className={`sunitajana_teacher_sidebar fixed inset-y-0 left-0 z-40 flex w-72 flex-col justify-between border-r border-slate-800/80 bg-gradient-to-b from-[#0B1120] via-[#0F172A] to-[#090D16] text-white shadow-2xl transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-1 flex-col overflow-y-auto">
          {/* Brand Logo */}
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/[0.07] px-6">
            <Link to="/teacher-dashboard" className="flex items-center gap-3">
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
                  Teacher Studio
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

          <div className="px-6 pt-6 pb-2.5">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
              Teaching Workspace
            </p>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 space-y-1.5 px-3.5">
            {/* 1. Dashboard Overview */}
            <Link
              to="/teacher-dashboard"
              onClick={() => setSidebarOpen(false)}
              className={`group relative flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                isOverviewActive
                  ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/25 ring-1 ring-white/15"
                  : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <svg
                  className={`h-5 w-5 transition-colors ${
                    isOverviewActive ? "text-white" : "text-slate-500 group-hover:text-indigo-400"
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
              {isOverviewActive && <span className="h-2 w-2 rounded-full bg-white shadow-xs"></span>}
            </Link>

            {/* 2. Attendance Menu (নতুন যুক্ত করা হলো) */}
            <Link
              to="/teacher-dashboard/attendance"
              onClick={() => setSidebarOpen(false)}
              className={`group relative flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                isAttendanceActive
                  ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-violet-600/25 ring-1 ring-white/15"
                  : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <svg
                  className={`h-5 w-5 transition-colors ${
                    isAttendanceActive ? "text-white" : "text-slate-500 group-hover:text-violet-400"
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
              {isAttendanceActive && <span className="h-2 w-2 rounded-full bg-white shadow-xs"></span>}
            </Link>

            {/* 3. Courses (Dropdown Menu) */}
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setCoursesMenuOpen((prev) => !prev)}
                className={`group flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                  isCourseSectionActive
                    ? "bg-white/[0.08] text-white ring-1 ring-inset ring-indigo-500/30"
                    : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <svg
                    className={`h-5 w-5 transition-colors ${
                      isCourseSectionActive
                        ? "text-indigo-400"
                        : "text-slate-500 group-hover:text-indigo-400"
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                    />
                  </svg>
                  <span>Courses</span>
                </div>

                <svg
                  className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                    coursesMenuOpen ? "rotate-180 text-indigo-400" : ""
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {coursesMenuOpen && (
                <div className="ml-5 space-y-1 border-l border-slate-800 pl-3 pt-1">
                  {courseSubMenus.map((sub) => {
                    const isSubActive = location.pathname === sub.path;
                    return (
                      <Link
                        key={sub.path}
                        to={sub.path}
                        onClick={() => setSidebarOpen(false)}
                        className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-xs font-semibold transition-all ${
                          isSubActive
                            ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm"
                            : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isSubActive ? "bg-white" : sub.dotColor
                          }`}
                        ></span>
                        <span>{sub.name}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 4. Enrolled Students */}
            <Link
              to="/teacher-dashboard/students"
              onClick={() => setSidebarOpen(false)}
              className={`group relative flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                isStudentsActive
                  ? "bg-gradient-to-r from-sky-600 to-cyan-600 text-white shadow-lg shadow-sky-600/25 ring-1 ring-white/15"
                  : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <svg
                  className={`h-5 w-5 transition-colors ${
                    isStudentsActive ? "text-white" : "text-slate-500 group-hover:text-sky-400"
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"
                  />
                </svg>
                <span>My Students</span>
              </div>
              {isStudentsActive && <span className="h-2 w-2 rounded-full bg-white shadow-xs"></span>}
            </Link>

            {/* 5. Earnings & Revenue */}
            <Link
              to="/teacher-dashboard/earnings"
              onClick={() => setSidebarOpen(false)}
              className={`group relative flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                isEarningsActive
                  ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-600/25 ring-1 ring-white/15"
                  : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <svg
                  className={`h-5 w-5 transition-colors ${
                    isEarningsActive ? "text-white" : "text-slate-500 group-hover:text-emerald-400"
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>Earnings</span>
              </div>
              {isEarningsActive && <span className="h-2 w-2 rounded-full bg-white shadow-xs"></span>}
            </Link>

            {/* 6. Profile Settings */}
            <Link
              to="/teacher-dashboard/profile"
              onClick={() => setSidebarOpen(false)}
              className={`group relative flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                isProfileActive
                  ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-lg shadow-purple-600/25 ring-1 ring-white/15"
                  : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <svg
                  className={`h-5 w-5 transition-colors ${
                    isProfileActive ? "text-white" : "text-slate-500 group-hover:text-fuchsia-400"
                  }`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                <span>Profile</span>
              </div>
              {isProfileActive && <span className="h-2 w-2 rounded-full bg-white shadow-xs"></span>}
            </Link>
          </nav>
        </div>

        {/* Bottom Teacher Profile Info Card */}
        <div className="border-t border-white/[0.07] bg-black/25 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/[0.04] p-3 ring-1 ring-inset ring-white/[0.07]">
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-xs font-extrabold text-white shadow-sm">
              {teacherName.slice(0, 2).toUpperCase()}
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0B1120] bg-emerald-400"></span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-white">{teacherName}</p>
              <p className="truncate text-[11px] text-slate-400">{teacherEmail}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Content Column */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="sunitajana_teacher_topbar sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 sm:px-6 backdrop-blur-md">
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
                <span>Instructor</span>
                <span>/</span>
                <span className="font-semibold text-indigo-600">{getCurrentPageTitle()}</span>
              </div>
              <h2 className="text-base font-extrabold leading-tight tracking-tight text-slate-900 sm:text-lg">
                {getCurrentPageTitle()}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold text-indigo-700 ring-1 ring-inset ring-indigo-600/20 transition hover:bg-indigo-100 md:inline-flex"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500"></span>
              Visit Site ↗
            </Link>

            <div className="hidden h-6 w-[1px] bg-slate-200 md:block"></div>

            <div className="flex items-center gap-2.5">
              <div className="hidden text-right sm:block">
                <p className="text-xs font-bold text-slate-800">{teacherName}</p>
                <p className="text-[11px] font-medium text-indigo-600">Verified Instructor</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-sm font-extrabold text-white shadow-sm shadow-indigo-600/20 ring-2 ring-indigo-100">
                {teacherName.slice(0, 1).toUpperCase()}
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

        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default TeacherLayout;