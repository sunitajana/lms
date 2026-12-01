// AdminDashboard.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [courseFilter, setCourseFilter] = useState("All");
  const navigate = useNavigate();

  // Settings States
  const [settings, setSettings] = useState({
    platformName: "LearnNext",
    tagline: "Learn • Grow • Build Your Future.",
    supportEmail: "support@learnnext.in",
    contactPhone: "+91 98765 43210",
    currency: "INR (₹)",
    commissionRate: "15",
    teacherSignupOpen: true,
    autoApproveCourses: false,
    emailNotifications: true,
    maintenanceMode: false,
  });
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Admin auth check
  const userString = localStorage.getItem("user");
  const user = userString ? JSON.parse(userString) : null;

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token || user?.role !== "admin") {
      navigate("/");
      
    }
  }, [navigate, user]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
    window.location.reload();
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 3000);
  };

  // Stats Data
  const stats = [
    {
      label: "Total Students",
      value: "12,480",
      sub: "+320 this week",
      badge: "+14.5%",
      icon: "🎓",
      gradient: "from-violet-600 to-indigo-600",
      lightBg: "bg-violet-50 text-violet-600",
    },
    {
      label: "Active Teachers",
      value: "184",
      sub: "12 new applications",
      badge: "+6.2%",
      icon: "👨‍🏫",
      gradient: "from-blue-600 to-cyan-500",
      lightBg: "bg-blue-50 text-blue-600",
    },
    {
      label: "Live Courses",
      value: "342",
      sub: "2 pending approval",
      badge: "+21.0%",
      icon: "📚",
      gradient: "from-amber-500 to-orange-500",
      lightBg: "bg-amber-50 text-amber-600",
    },
    {
      label: "Total Revenue",
      value: "₹8,45,200",
      sub: "₹1.2L this month",
      badge: "+18.4%",
      icon: "💎",
      gradient: "from-emerald-500 to-teal-600",
      lightBg: "bg-emerald-50 text-emerald-600",
    },
  ];

  // Monthly Revenue Chart Data
  const revenueData = [
    { month: "Jun", amount: "₹95k", height: "45%" },
    { month: "Jul", amount: "₹1.1L", height: "58%" },
    { month: "Aug", amount: "₹1.05L", height: "52%" },
    { month: "Sep", amount: "₹1.4L", height: "72%" },
    { month: "Oct", amount: "₹1.65L", height: "85%" },
    { month: "Nov", amount: "₹1.95L", height: "96%" },
  ];

  const [courses, setCourses] = useState([
    {
      id: 1,
      title: "Full Stack MERN Bootcamp 2026",
      category: "Web Dev",
      teacher: "Arnab Sen",
      students: 1240,
      price: "₹2,499",
      status: "Approved",
    },
    {
      id: 2,
      title: "Data Structures & Algorithms in Java",
      category: "Programming",
      teacher: "Priya Das",
      students: 0,
      price: "₹1,799",
      status: "Pending",
    },
    {
      id: 3,
      title: "Modern UI/UX Design with Figma",
      category: "Design",
      teacher: "Rahul Roy",
      students: 0,
      price: "₹1,499",
      status: "Pending",
    },
    {
      id: 4,
      title: "Python & AI Machine Learning",
      category: "Data Science",
      teacher: "Sneha Paul",
      students: 890,
      price: "₹2,199",
      status: "Approved",
    },
  ]);

  const [usersList, setUsersList] = useState([
    { id: 101, name: "Rohan Sharma", email: "rohan@example.com", role: "Student", joined: "12 Nov 2026", status: "Active" },
    { id: 102, name: "Arnab Sen", email: "arnab@example.com", role: "Teacher", joined: "05 Oct 2026", status: "Active" },
    { id: 103, name: "Ananya Roy", email: "ananya@example.com", role: "Student", joined: "20 Nov 2026", status: "Active" },
    { id: 104, name: "Vikram Bose", email: "vikram@example.com", role: "Teacher", joined: "15 Sep 2026", status: "Suspended" },
  ]);

  const handleApproveCourse = (id) => {
    setCourses(courses.map((c) => (c.id === id ? { ...c, status: "Approved" } : c)));
  };

  const handleRejectCourse = (id) => {
    setCourses(courses.filter((c) => c.id !== id));
  };

  const toggleUserStatus = (id) => {
    setUsersList(
      usersList.map((u) =>
        u.id === id ? { ...u, status: u.status === "Active" ? "Suspended" : "Active" } : u
      )
    );
  };

  const filteredCourses = courses.filter((c) => {
    const matchesFilter = courseFilter === "All" || c.status === courseFilter;
    const matchesSearch =
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.teacher.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const menuItems = [
    { id: "overview", label: "Dashboard", icon: "⚡", badge: null },
    { id: "courses", label: "Courses", icon: "📚", badge: courses.filter((c) => c.status === "Pending").length || null },
    { id: "users", label: "Users & Roles", icon: "👥", badge: null },
    { id: "settings", label: "Settings", icon: "⚙️", badge: null },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-[#f4f7fe] font-sans text-slate-800">
      {/* Custom Thin Scrollbar Styles */}
      <style>{`
        .sunitajana_sidebar_scroll::-webkit-scrollbar {
          width: 5px;
        }
        .sunitajana_sidebar_scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .sunitajana_sidebar_scroll::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.15);
          border-radius: 10px;
        }
        .sunitajana_sidebar_scroll::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3);
        }

        .sunitajana_body_scroll::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .sunitajana_body_scroll::-webkit-scrollbar-track {
          background: #f1f5f9;
        }
        .sunitajana_body_scroll::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 10px;
        }
        .sunitajana_body_scroll::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* LEFT SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-screen w-64 shrink-0 flex-col bg-gradient-to-b from-[#0f172a] via-[#131c31] to-[#0b1120] text-white shadow-xl transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header (Learn = Pure White) */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-violet-600 via-indigo-500 to-emerald-400 text-base shadow-md">
              🛡️
            </div>
            <div className="flex items-center gap-2">
              <span className="text-base font-extrabold tracking-tight !text-white">
                Learn
                <span className="bg-gradient-to-r from-violet-400 to-emerald-400 bg-clip-text text-transparent">
                  Next
                </span>
              </span>
              <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                Admin
              </span>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-white/10 lg:hidden"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Menu Section */}
        <div className="sunitajana_sidebar_scroll flex-1 overflow-y-auto px-3 py-4">
          <p className="mb-2.5 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Main Menu
          </p>
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-indigo-600/30"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-base">{item.icon}</span>
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-extrabold text-slate-900">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* System Status Card */}
          <div className="mt-6 rounded-xl border border-white/10 bg-gradient-to-br from-violet-600/20 to-emerald-500/10 p-3.5">
            <div className="flex items-center gap-2 text-[11px] font-bold text-emerald-400">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400"></span>
              System Online
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
              All APIs & portals running smoothly.
            </p>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="shrink-0 border-t border-white/10 p-3 space-y-2">
          <button
            onClick={() => navigate("/")}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
          >
            🌐 View Live Site
          </button>
          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-rose-500/15 py-2 text-xs font-bold text-rose-400 transition hover:bg-rose-600 hover:text-white"
          >
            🚪 Sign Out
          </button>
        </div>
      </aside>

      {/* RIGHT WORKSPACE */}
      <div className="flex flex-1 flex-col min-w-0 h-screen overflow-hidden">
        {/* SLIM STICKY HEADER (Smaller Left Text) */}
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 bg-white p-1.5 text-xs text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              ☰
            </button>
            <div>
              <p className="text-sm font-bold tracking-tight text-slate-800 leading-tight">
                {activeTab === "overview" && `Welcome, ${user?.name?.split(" ")[0] || "Admin"} 👋`}
                {activeTab === "courses" && "Course Management"}
                {activeTab === "users" && "Users & Permissions"}
                {activeTab === "settings" && "Platform Settings"}
              </p>
              <p className="text-[11px] text-slate-400 hidden sm:block leading-tight">
                {activeTab === "overview" && "Dashboard Overview & Analytics"}
                {activeTab === "courses" && "Approve, edit & manage all courses"}
                {activeTab === "users" && "Manage students & instructors"}
                {activeTab === "settings" && "Configure system & preferences"}
              </p>
            </div>
          </div>

          {/* Search & Compact Profile */}
          <div className="flex items-center gap-3">
            <div className="relative hidden md:block">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">🔍</span>
              <input
                type="text"
                placeholder="Search courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-56 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs font-medium text-slate-700 outline-none transition focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-100"
              />
            </div>

            <div className="flex items-center gap-2 rounded-full border border-slate-200/80 bg-slate-50 py-1 pl-1 pr-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 text-xs font-extrabold text-white">
                {user?.name ? user.name.charAt(0).toUpperCase() : "A"}
              </div>
              <span className="hidden text-xs font-bold text-slate-800 sm:block">
                {user?.name || "Admin"}
              </span>
            </div>
          </div>
        </header>

        {/* SCROLLABLE MAIN BODY */}
        <main className="sunitajana_body_scroll flex-1 overflow-y-auto p-5 space-y-5">
          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <>
              {/* Top 4 KPI Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat, idx) => (
                  <div
                    key={idx}
                    className="group relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-4 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${stat.gradient}`} />

                    <div className="flex items-center justify-between">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl ${stat.lightBg}`}>
                        {stat.icon}
                      </div>
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-600">
                        {stat.badge} ↑
                      </span>
                    </div>

                    <div className="mt-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        {stat.label}
                      </p>
                      <h3 className="mt-0.5 text-xl font-extrabold text-slate-900">
                        {stat.value}
                      </h3>
                      <p className="mt-0.5 text-[11px] font-medium text-slate-500">{stat.sub}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Analytics & Pending Approvals Grid */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                {/* Revenue Bar Chart */}
                <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-xs lg:col-span-2">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-extrabold text-slate-900">
                        Revenue & Enrollment Growth
                      </h2>
                      <p className="text-xs text-slate-500">Last 6 months platform earnings</p>
                    </div>
                    <span className="rounded-lg bg-violet-50 px-2.5 py-1 text-[11px] font-bold text-violet-700">
                      2026 Report
                    </span>
                  </div>

                  <div className="flex h-44 items-end justify-between gap-3 pt-4 px-2">
                    {revenueData.map((item, i) => (
                      <div key={i} className="group flex flex-1 flex-col items-center gap-1.5">
                        <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-white opacity-0 transition-opacity group-hover:opacity-100">
                          {item.amount}
                        </span>
                        <div className="relative flex h-32 w-full max-w-[40px] items-end rounded-lg bg-slate-100 p-1">
                          <div
                            style={{ height: item.height }}
                            className="w-full rounded-md bg-gradient-to-t from-violet-600 to-indigo-400 transition-all duration-500 group-hover:from-emerald-500 group-hover:to-teal-400"
                          />
                        </div>
                        <span className="text-[11px] font-bold text-slate-500">{item.month}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pending Approvals Box */}
                <div className="flex flex-col justify-between rounded-2xl border border-slate-200/70 bg-white p-5 shadow-xs">
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <h2 className="text-sm font-extrabold text-slate-900">
                        Pending Approvals
                      </h2>
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-extrabold text-amber-700">
                        {courses.filter((c) => c.status === "Pending").length} New
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {courses.filter((c) => c.status === "Pending").length === 0 ? (
                        <div className="rounded-xl bg-slate-50 p-5 text-center">
                          <p className="text-xl">🎉</p>
                          <p className="mt-1 text-xs font-bold text-slate-600">All caught up!</p>
                        </div>
                      ) : (
                        courses
                          .filter((c) => c.status === "Pending")
                          .map((course) => (
                            <div
                              key={course.id}
                              className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition hover:border-violet-200"
                            >
                              <h4 className="text-xs font-bold text-slate-800 line-clamp-1">
                                {course.title}
                              </h4>
                              <p className="mt-0.5 text-[11px] text-slate-500">
                                by {course.teacher} • <span className="font-bold text-slate-700">{course.price}</span>
                              </p>
                              <div className="mt-2.5 flex gap-2">
                                <button
                                  onClick={() => handleApproveCourse(course.id)}
                                  className="flex-1 rounded-lg bg-emerald-600 py-1 text-[11px] font-bold text-white transition hover:bg-emerald-700"
                                >
                                  ✓ Approve
                                </button>
                                <button
                                  onClick={() => handleRejectCourse(course.id)}
                                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-rose-600 transition hover:bg-rose-50"
                                >
                                  ✕
                                </button>
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => setActiveTab("courses")}
                    className="mt-3 w-full rounded-lg bg-slate-100 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-200"
                  >
                    Manage All Courses →
                  </button>
                </div>
              </div>

              {/* Recent Courses Table */}
              <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-xs">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-extrabold text-slate-900">Recent Courses</h2>
                    <p className="text-xs text-slate-500">Overview of latest courses on LearnNext</p>
                  </div>
                  <div className="flex gap-1.5">
                    {["All", "Approved", "Pending"].map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setCourseFilter(tab)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                          courseFilter === tab
                            ? "bg-violet-600 text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        <th className="py-2.5 px-3">Course</th>
                        <th className="py-2.5 px-3">Instructor</th>
                        <th className="py-2.5 px-3">Enrolled</th>
                        <th className="py-2.5 px-3">Price</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredCourses.map((course) => (
                        <tr key={course.id} className="transition hover:bg-slate-50/80">
                          <td className="py-3 px-3">
                            <p className="font-bold text-slate-800">{course.title}</p>
                            <span className="text-[11px] font-medium text-violet-600">{course.category}</span>
                          </td>
                          <td className="py-3 px-3 font-medium text-slate-600">{course.teacher}</td>
                          <td className="py-3 px-3 font-semibold text-slate-700">{course.students}</td>
                          <td className="py-3 px-3 font-bold text-slate-800">{course.price}</td>
                          <td className="py-3 px-3">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                course.status === "Approved"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  course.status === "Approved" ? "bg-emerald-500" : "bg-amber-500"
                                }`}
                              />
                              {course.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right">
                            {course.status === "Pending" ? (
                              <button
                                onClick={() => handleApproveCourse(course.id)}
                                className="rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-3 py-1 text-[11px] font-bold text-white transition hover:opacity-90"
                              >
                                Approve
                              </button>
                            ) : (
                              <button
                                onClick={() => handleRejectCourse(course.id)}
                                className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-rose-50 hover:text-rose-600"
                              >
                                Remove
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* COURSES TAB */}
          {activeTab === "courses" && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredCourses.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-lg bg-violet-50 px-2 py-0.5 text-[11px] font-bold text-violet-700">
                        {c.category}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          c.status === "Approved"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {c.status}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-sm font-extrabold text-slate-900">{c.title}</h3>
                    <p className="mt-1 text-xs text-slate-500">Instructor: {c.teacher}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-sm font-extrabold text-slate-900">{c.price}</span>
                    {c.status === "Pending" ? (
                      <button
                        onClick={() => handleApproveCourse(c.id)}
                        className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        Approve Course
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-emerald-600">✓ Live</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* USERS TAB */}
          {activeTab === "users" && (
            <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-xs">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-slate-900">Platform Users ({usersList.length})</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      <th className="py-2.5 px-3">User</th>
                      <th className="py-2.5 px-3">Role</th>
                      <th className="py-2.5 px-3">Joined Date</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {usersList.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                              {u.name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-bold text-slate-800">{u.name}</p>
                              <p className="text-[11px] text-slate-500">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                              u.role === "Teacher"
                                ? "bg-blue-50 text-blue-700"
                                : "bg-violet-50 text-violet-700"
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-500">{u.joined}</td>
                        <td className="py-3 px-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              u.status === "Active"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-rose-50 text-rose-600"
                            }`}
                          >
                            {u.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            onClick={() => toggleUserStatus(u.id)}
                            className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-700 transition hover:bg-slate-100"
                          >
                            {u.status === "Active" ? "Suspend" : "Activate"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* REDESIGNED MODERN SETTINGS TAB */}
          {activeTab === "settings" && (
            <form onSubmit={handleSaveSettings} className="max-w-5xl space-y-5">
              {/* Top Banner / Save Notification */}
              {settingsSaved && (
                <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-700 shadow-xs">
                  <span>✅ Platform settings have been updated successfully!</span>
                  <button type="button" onClick={() => setSettingsSaved(false)}>✕</button>
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                {/* Left Column: General & Revenue Settings (2 Columns) */}
                <div className="space-y-5 lg:col-span-2">
                  {/* Card 1: Brand & Contact Info */}
                  <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-xs">
                    <div className="mb-4 flex items-center gap-3 border-b border-slate-100 pb-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-lg text-violet-600">
                        🌐
                      </span>
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900">General Information</h3>
                        <p className="text-[11px] text-slate-500">Manage LearnNext identity & support details</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">Platform Name</label>
                        <input
                          type="text"
                          value={settings.platformName}
                          onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs font-medium text-slate-800 outline-none transition focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-100"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">Tagline</label>
                        <input
                          type="text"
                          value={settings.tagline}
                          onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs font-medium text-slate-800 outline-none transition focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-100"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">Support Email</label>
                        <input
                          type="email"
                          value={settings.supportEmail}
                          onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs font-medium text-slate-800 outline-none transition focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-100"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">Helpline Number</label>
                        <input
                          type="text"
                          value={settings.contactPhone}
                          onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs font-medium text-slate-800 outline-none transition focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-100"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Monetization & Commission */}
                  <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-xs">
                    <div className="mb-4 flex items-center gap-3 border-b border-slate-100 pb-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-lg text-emerald-600">
                        💳
                      </span>
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900">Payments & Commission</h3>
                        <p className="text-[11px] text-slate-500">Configure currency & instructor revenue share</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">Default Currency</label>
                        <select
                          value={settings.currency}
                          onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs font-semibold text-slate-800 outline-none transition focus:border-violet-500 focus:bg-white"
                        >
                          <option value="INR (₹)">INR (₹) - Indian Rupee</option>
                          <option value="USD ($)">USD ($) - US Dollar</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-bold text-slate-700">Platform Commission (%)</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={settings.commissionRate}
                          onChange={(e) => setSettings({ ...settings, commissionRate: e.target.value })}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-xs font-semibold text-slate-800 outline-none transition focus:border-violet-500 focus:bg-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Interactive Toggle Switches (1 Column) */}
                <div className="space-y-5">
                  <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-xs">
                    <div className="mb-4 flex items-center gap-3 border-b border-slate-100 pb-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-lg text-amber-600">
                        🎛️
                      </span>
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900">Portal Controls</h3>
                        <p className="text-[11px] text-slate-500">Quick access switches</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {[
                        {
                          key: "teacherSignupOpen",
                          title: "Teacher Registration",
                          desc: "Allow new instructors to sign up",
                        },
                        {
                          key: "autoApproveCourses",
                          title: "Auto-Approve Courses",
                          desc: "Publish courses without manual review",
                        },
                        {
                          key: "emailNotifications",
                          title: "Admin Email Alerts",
                          desc: "Get notified on new enrollments",
                        },
                        {
                          key: "maintenanceMode",
                          title: "Maintenance Mode",
                          desc: "Temporarily pause public site access",
                        },
                      ].map((item) => {
                        const enabled = settings[item.key];
                        return (
                          <div key={item.key} className="flex items-center justify-between gap-3">
                            <div>
                              <p className="text-xs font-bold text-slate-800">{item.title}</p>
                              <p className="text-[11px] text-slate-400">{item.desc}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setSettings({ ...settings, [item.key]: !enabled })}
                              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                                enabled ? "bg-violet-600" : "bg-slate-200"
                              }`}
                            >
                              <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition duration-200 ${
                                  enabled ? "translate-x-4" : "translate-x-0"
                                }`}
                              />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Save Action Card */}
                  <div className="rounded-2xl border border-violet-100 bg-gradient-to-br from-violet-50 to-indigo-50 p-4">
                    <p className="text-xs font-bold text-slate-800">Ready to apply changes?</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Updated settings will reflect across the student & teacher portals immediately.
                    </p>
                    <button
                      type="submit"
                      className="mt-3 w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-200 transition hover:opacity-95"
                    >
                      Save All Settings
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}