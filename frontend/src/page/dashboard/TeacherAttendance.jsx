import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const TeacherAttendance = () => {
  const [attendances, setAttendances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(8);
  const [selectedLog, setSelectedLog] = useState(null);
  const [liveClock, setLiveClock] = useState(new Date());

  const BASE_URL = "https://lms-d6s3.onrender.com/api/admin";

  useEffect(() => {
    const timer = setInterval(() => setLiveClock(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getAuthConfig = () => {
    const token = localStorage.getItem("token") || localStorage.getItem("accessToken");
    return {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      withCredentials: true,
    };
  };

  const getUserImage = (user) => {
    if (!user || typeof user !== "object") return null;
    const img =
      user.profilePic ||
      user.profileImage ||
      user.avatar ||
      user.image ||
      user.photo ||
      user.picture;
    if (!img) return null;
    if (typeof img === "object" && img.url) return img.url;
    if (typeof img === "string" && img.trim() !== "") {
      return img.startsWith("/") ? `https://lms-d6s3.onrender.com${img}` : img;
    }
    return null;
  };

  const formatTimeIST = (timeVal) => {
    if (!timeVal) return null;
    const parsed = new Date(timeVal);
    if (!isNaN(parsed.getTime()) && String(timeVal).includes("T")) {
      return parsed.toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      });
    }
    return timeVal;
  };

  // Hours (e.g., 0.03 or 1.5) সুন্দরভাবে দেখানোর হেল্পার
  const formatDurationDisplay = (val) => {
    if (val === null || val === undefined || val === "") return null;
    if (typeof val === "number") {
      const totalMins = Math.round(val * 60);
      return {
        primary: `${val} hrs`,
        secondary: totalMins > 0 ? `(~${totalMins} min)` : "(< 1 min)",
      };
    }
    return { primary: String(val), secondary: "" };
  };

  const fetchAttendances = async () => {
    try {
      setLoading(true);
      setErrorMsg("");
      const res = await axios.get(`${BASE_URL}/getAllTeacherAttendance`, getAuthConfig());
      const data = res.data;
      const list = Array.isArray(data)
        ? data
        : data?.attendances ||
          data?.data ||
          Object.values(data || {}).find((v) => Array.isArray(v)) ||
          [];
      setAttendances(list);
      setSelectedIds([]);
    } catch (error) {
      console.error("Fetch Attendance Error:", error);
      const msg = error.response?.data?.message || error.message;
      setErrorMsg(`Error (${error.response?.status || "Network"}): ${msg}`);
      toast.error(`Failed to load attendance: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendances();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [searchQuery, dateFilter, statusFilter, rowsPerPage]);

  const handleApprove = async (id) => {
    try {
      await axios.put(`${BASE_URL}/approve-attendance/${id}`, {}, getAuthConfig());
      setAttendances((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, approvalStatus: "Approved" } : item
        )
      );
      if (selectedLog?._id === id) {
        setSelectedLog((prev) => ({ ...prev, approvalStatus: "Approved" }));
      }
      toast.success("Attendance verified & approved!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to approve attendance");
    }
  };

  const handleReject = async (id) => {
    try {
      await axios.put(`${BASE_URL}/reject-attendance/${id}`, {}, getAuthConfig());
      setAttendances((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, approvalStatus: "Rejected" } : item
        )
      );
      if (selectedLog?._id === id) {
        setSelectedLog((prev) => ({ ...prev, approvalStatus: "Rejected" }));
      }
      toast.warning("Attendance marked as rejected.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to reject attendance");
    }
  };

  const handleBulkApprove = async () => {
    try {
      await Promise.all(
        selectedIds.map((id) =>
          axios.put(`${BASE_URL}/approve-attendance/${id}`, {}, getAuthConfig())
        )
      );
      setAttendances((prev) =>
        prev.map((item) =>
          selectedIds.includes(item._id)
            ? { ...item, approvalStatus: "Approved" }
            : item
        )
      );
      toast.success(`${selectedIds.length} attendance record(s) approved!`);
      setSelectedIds([]);
    } catch {
      toast.error("Some approvals failed.");
    }
  };

  const handleExportCSV = () => {
    if (filteredList.length === 0) {
      toast.info("No records to export.");
      return;
    }
    const headers = ["Teacher Name,Email,Date,Mark In,Mark Out,Total Duration,Approval Status"];
    const rows = filteredList.map((att) => {
      const t = typeof att.teacher === "object" && att.teacher !== null ? att.teacher : {};
      const name = (t.name || t.fullName || t.username || "Teacher").replace(/,/g, "");
      const email = t.email || "N/A";
      const markin = formatTimeIST(att.markin) || "N/A";
      const markout = formatTimeIST(att.markout) || "Not Out";
      const duration = att.totalduration !== undefined && att.totalduration !== null ? `${att.totalduration} hrs` : "In Progress";
      const status = att.approvalStatus || "Pending";
      return `${name},${email},${att.date || "N/A"},${markin},${markout},${duration},${status}`;
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", "teacher_attendance_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Attendance report exported!");
  };

  const getApproval = (item) => (item.approvalStatus || "Pending").toLowerCase();
  const totalCount = attendances.length;
  const pendingCount = attendances.filter((a) => getApproval(a) === "pending").length;
  const approvedCount = attendances.filter((a) => getApproval(a) === "approved").length;
  const rejectedCount = attendances.filter((a) => getApproval(a) === "rejected").length;

  const approvedRate = totalCount > 0 ? Math.round((approvedCount / totalCount) * 100) : 0;

  const filteredList = attendances.filter((att) => {
    const t = typeof att.teacher === "object" && att.teacher !== null ? att.teacher : {};
    const name = (t.name || t.fullName || t.username || "").toLowerCase();
    const email = (t.email || "").toLowerCase();
    const matchesSearch =
      name.includes(searchQuery.toLowerCase()) ||
      email.includes(searchQuery.toLowerCase());

    const matchesDate = dateFilter ? att.date === dateFilter : true;
    const matchesStatus =
      statusFilter === "all" ? true : getApproval(att) === statusFilter;

    return matchesSearch && matchesDate && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filteredList.length / rowsPerPage));
  const paginatedList = filteredList.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const toggleSelectAll = () => {
    if (selectedIds.length === paginatedList.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedList.map((a) => a._id));
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const getAvatarTheme = (idx) => {
    const themes = [
      "from-indigo-500 to-violet-600",
      "from-sky-500 to-cyan-600",
      "from-emerald-500 to-teal-600",
      "from-amber-500 to-orange-600",
      "from-fuchsia-500 to-pink-600",
    ];
    return themes[idx % themes.length];
  };

  return (
    <div className="sunitajana_attendance_studio min-h-screen bg-[#F4F6FB] p-4 sm:p-6 lg:p-8 text-slate-900">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* =========================================================
            1. EXECUTIVE DARK-GLASS HERO HEADER (Matches Sidebar)
           ========================================================= */}
        <div className="relative overflow-hidden rounded-3xl border border-slate-800/80 bg-gradient-to-r from-[#0B1120] via-[#131C33] to-[#1E1B4B] p-6 text-white shadow-xl shadow-slate-950/10">
          {/* Subtle Ambient Glows */}
          <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-indigo-500/20 blur-3xl"></div>
          <div className="pointer-events-none absolute -bottom-12 left-1/3 h-36 w-36 rounded-full bg-cyan-500/15 blur-2xl"></div>

          <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-indigo-300 ring-1 ring-inset ring-indigo-400/30">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  Live Shift Monitor
                </span>
                <span className="font-mono text-xs font-semibold text-slate-400">
                  IST •{" "}
                  {liveClock.toLocaleTimeString("en-IN", {
                    timeZone: "Asia/Kolkata",
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                    hour12: true,
                  })}
                </span>
              </div>

              <h1 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                Teacher Attendance Verification
              </h1>
              <p className="text-xs text-slate-400">
                Review daily instructor Mark-In &amp; Mark-Out timestamps, active shift hours, and approval status.
              </p>
            </div>

            {/* Side-by-Side Action Buttons */}
            <div className="flex shrink-0 flex-nowrap items-center gap-2.5">
              <button
                onClick={handleExportCSV}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/[0.07] px-4 py-2.5 text-xs font-bold text-slate-200 backdrop-blur-md transition hover:bg-white/[0.14] hover:text-white active:scale-[0.98]"
              >
                <svg className="h-4 w-4 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Export CSV
              </button>

              <button
                onClick={fetchAttendances}
                disabled={loading}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
              >
                <svg
                  className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                {loading ? "Syncing..." : "Sync Logs"}
              </button>
            </div>
          </div>
        </div>

        {/* =========================================================
            2. BENTO ANALYTICS CARDS (Clean White + Accent Borders)
           ========================================================= */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {/* Total Logs */}
          <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Total Records
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <h3 className="text-3xl font-extrabold text-slate-900">{totalCount}</h3>
              <span className="text-xs font-semibold text-indigo-600">shifts logged</span>
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"></div>
            </div>
          </div>

          {/* Pending Approval */}
          <div className="group relative overflow-hidden rounded-2xl border border-amber-200/70 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600/80">
                Pending Review
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <h3 className="text-3xl font-extrabold text-slate-900">{pendingCount}</h3>
              <span className="text-xs font-semibold text-amber-600">
                {pendingCount > 0 ? "awaiting action" : "all cleared"}
              </span>
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-amber-100/70">
              <div
                style={{ width: `${totalCount ? (pendingCount / totalCount) * 100 : 0}%` }}
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500"
              ></div>
            </div>
          </div>

          {/* Approved Logs */}
          <div className="group relative overflow-hidden rounded-2xl border border-emerald-200/70 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600/80">
                Approved Logs
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <h3 className="text-3xl font-extrabold text-slate-900">{approvedCount}</h3>
              <span className="text-xs font-semibold text-emerald-600">
                {approvedRate}% verified
              </span>
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-emerald-100/70">
              <div
                style={{ width: `${approvedRate}%` }}
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-500"
              ></div>
            </div>
          </div>

          {/* Rejected Logs */}
          <div className="group relative overflow-hidden rounded-2xl border border-rose-200/70 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-600/80">
                Rejected Logs
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <h3 className="text-3xl font-extrabold text-slate-900">{rejectedCount}</h3>
              <span className="text-xs font-semibold text-rose-600">declined entries</span>
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-rose-100/70">
              <div
                style={{ width: `${totalCount ? (rejectedCount / totalCount) * 100 : 0}%` }}
                className="h-full rounded-full bg-gradient-to-r from-rose-400 to-pink-500 transition-all duration-500"
              ></div>
            </div>
          </div>
        </div>

        {/* =========================================================
            3. MAIN ATTENDANCE DIRECTORY CARD (NO UGLY SCROLLBAR)
           ========================================================= */}
        <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm">
          {/* Bulk Selection Banner */}
          {selectedIds.length > 0 && (
            <div className="flex items-center justify-between bg-[#0F172A] px-6 py-3 text-white">
              <div className="flex items-center gap-2 text-xs font-bold">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500 text-[11px]">
                  {selectedIds.length}
                </span>
                <span>records selected for batch verification</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleBulkApprove}
                  className="rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-600"
                >
                  Approve All Selected
                </button>
                <button
                  onClick={() => setSelectedIds([])}
                  className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/20"
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          {/* Filter Bar */}
          <div className="flex flex-col gap-3.5 border-b border-slate-100 bg-slate-50/50 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
            {/* Segmented Pill Tabs */}
            <div className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl bg-slate-200/60 p-1">
              {[
                { key: "all", label: "All Logs", count: totalCount },
                { key: "pending", label: "Pending", count: pendingCount },
                { key: "approved", label: "Approved", count: approvedCount },
                { key: "rejected", label: "Rejected", count: rejectedCount },
              ].map((tab) => {
                const isActive = statusFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setStatusFilter(tab.key)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all ${
                      isActive
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] font-extrabold ${
                        isActive
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-300/70 text-slate-700"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Date & Search Controls */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1">
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs focus:border-indigo-500 focus:outline-none"
                />
                {dateFilter && (
                  <button
                    onClick={() => setDateFilter("")}
                    className="rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100"
                    title="Reset Date"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="relative w-full sm:w-64">
                <svg
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Search instructor or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-8 text-xs font-medium text-slate-800 placeholder-slate-400 shadow-2xs focus:border-indigo-500 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-500"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Responsive Table (Fits cleanly without horizontal scrollbar on desktop) */}
          <div className="w-full overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200/80 bg-[#0F172A] text-[11px] font-bold uppercase tracking-wider text-slate-300">
                  <th className="w-10 py-3.5 pl-5 pr-2">
                    <input
                      type="checkbox"
                      checked={
                        paginatedList.length > 0 &&
                        selectedIds.length === paginatedList.length
                      }
                      onChange={toggleSelectAll}
                      className="h-4 w-4 rounded border-slate-600 bg-slate-800 text-indigo-500 focus:ring-indigo-500"
                    />
                  </th>
                  <th className="px-3 py-3.5">Instructor</th>
                  <th className="px-3 py-3.5">Date &amp; Shift Timing</th>
                  <th className="px-3 py-3.5">Duration</th>
                  <th className="px-3 py-3.5">Verification</th>
                  <th className="py-3.5 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {loading ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="py-4 pl-5 pr-2"><div className="h-4 w-4 rounded bg-slate-200"></div></td>
                      <td className="px-3 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-xl bg-slate-200"></div>
                          <div className="space-y-1.5">
                            <div className="h-3.5 w-28 rounded bg-slate-200"></div>
                            <div className="h-3 w-36 rounded bg-slate-100"></div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-4"><div className="h-8 w-44 rounded-lg bg-slate-200"></div></td>
                      <td className="px-3 py-4"><div className="h-5 w-16 rounded bg-slate-200"></div></td>
                      <td className="px-3 py-4"><div className="h-6 w-20 rounded-full bg-slate-200"></div></td>
                      <td className="py-4 pl-3 pr-5 text-right"><div className="ml-auto h-7 w-28 rounded-lg bg-slate-200"></div></td>
                    </tr>
                  ))
                ) : errorMsg ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center">
                      <div className="mx-auto max-w-md rounded-2xl border border-rose-200 bg-rose-50 p-4">
                        <p className="text-sm font-bold text-rose-800">{errorMsg}</p>
                      </div>
                    </td>
                  </tr>
                ) : paginatedList.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-14 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <p className="mt-3 text-sm font-bold text-slate-800">
                        No attendance logs match your filter
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Try clearing the date filter or switching status tabs.
                      </p>
                    </td>
                  </tr>
                ) : (
                  paginatedList.map((att, idx) => {
                    const isChecked = selectedIds.includes(att._id);
                    const teacherObj =
                      typeof att.teacher === "object" && att.teacher !== null
                        ? att.teacher
                        : {};
                    const teacherName =
                      teacherObj.name ||
                      teacherObj.fullName ||
                      teacherObj.username ||
                      "Instructor";
                    const teacherEmail =
                      teacherObj.email || `ID: ${String(att.teacher || "").slice(-6)}`;
                    const initials = teacherName.slice(0, 2).toUpperCase();
                    const img = getUserImage(teacherObj);

                    const approval = att.approvalStatus || "Pending";
                    const lowerApproval = approval.toLowerCase();
                    const inTimeStr = formatTimeIST(att.markin);
                    const outTimeStr = formatTimeIST(att.markout);
                    const durationInfo = formatDurationDisplay(att.totalduration);

                    return (
                      <tr
                        key={att._id || idx}
                        className={`group transition-colors ${
                          isChecked ? "bg-indigo-50/70" : "hover:bg-slate-50/90"
                        }`}
                      >
                        {/* Checkbox */}
                        <td className="py-3.5 pl-5 pr-2">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSelectOne(att._id)}
                            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                          />
                        </td>

                        {/* Instructor Info */}
                        <td className="px-3 py-3.5">
                          <div
                            onClick={() => setSelectedLog(att)}
                            className="flex cursor-pointer items-center gap-3"
                          >
                            <div
                              className={`relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${getAvatarTheme(
                                idx
                              )} text-xs font-extrabold text-white shadow-xs`}
                            >
                              <span>{initials}</span>
                              {img && (
                                <img
                                  src={img}
                                  alt={teacherName}
                                  onError={(e) => {
                                    e.currentTarget.style.display = "none";
                                  }}
                                  className="absolute inset-0 h-full w-full object-cover"
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-bold text-slate-900 transition group-hover:text-indigo-600">
                                {teacherName}
                              </p>
                              <p className="truncate text-xs text-slate-400">
                                {teacherEmail}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Combined Compact Date + MarkIn -> MarkOut Timeline */}
                        <td className="px-3 py-3.5">
                          <div className="space-y-1">
                            <span className="inline-block font-mono text-[11px] font-bold text-slate-500">
                              {att.date || "N/A"}
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5 text-xs">
                              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 font-bold text-emerald-700 ring-1 ring-inset ring-emerald-500/20">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                                {inTimeStr || "N/A"}
                              </span>
                              <span className="text-slate-300">→</span>
                              {outTimeStr ? (
                                <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 font-bold text-rose-700 ring-1 ring-inset ring-rose-500/20">
                                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500"></span>
                                  {outTimeStr}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-inset ring-amber-500/25">
                                  <span className="h-1.5 w-1.5 animate-ping rounded-full bg-amber-500"></span>
                                  Active Now
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Duration */}
                        <td className="whitespace-nowrap px-3 py-3.5">
                          {durationInfo ? (
                            <div>
                              <span className="text-xs font-extrabold text-slate-900">
                                {durationInfo.primary}
                              </span>
                              {durationInfo.secondary && (
                                <span className="block text-[11px] font-medium text-slate-400">
                                  {durationInfo.secondary}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-600">
                              In Shift
                            </span>
                          )}
                        </td>

                        {/* Approval Pill */}
                        <td className="whitespace-nowrap px-3 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${
                              lowerApproval === "approved"
                                ? "bg-emerald-500/15 text-emerald-700 ring-1 ring-inset ring-emerald-500/30"
                                : lowerApproval === "pending"
                                ? "bg-amber-500/15 text-amber-700 ring-1 ring-inset ring-amber-500/30"
                                : "bg-rose-500/15 text-rose-700 ring-1 ring-inset ring-rose-500/30"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                lowerApproval === "approved"
                                  ? "bg-emerald-500"
                                  : lowerApproval === "pending"
                                  ? "bg-amber-500 animate-pulse"
                                  : "bg-rose-500"
                              }`}
                            ></span>
                            {approval}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="whitespace-nowrap py-3.5 pl-3 pr-5 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setSelectedLog(att)}
                              title="Inspect Shift Details"
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600"
                            >
                              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </button>

                            {lowerApproval !== "approved" && (
                              <button
                                onClick={() => handleApprove(att._id)}
                                className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:bg-emerald-700"
                              >
                                Approve
                              </button>
                            )}

                            {lowerApproval !== "rejected" && (
                              <button
                                onClick={() => handleReject(att._id)}
                                className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-600 hover:text-white"
                              >
                                Reject
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          {!loading && filteredList.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-100 bg-slate-50/60 px-6 py-3.5 text-slate-600 sm:flex-row">
              <div className="flex items-center gap-3 text-xs">
                <span>
                  Showing{" "}
                  <span className="font-bold text-slate-900">
                    {(currentPage - 1) * rowsPerPage + 1}
                  </span>
                  –
                  <span className="font-bold text-slate-900">
                    {Math.min(currentPage * rowsPerPage, filteredList.length)}
                  </span>{" "}
                  of{" "}
                  <span className="font-bold text-slate-900">{filteredList.length}</span>
                </span>
                <span>•</span>
                <div className="flex items-center gap-1.5">
                  <span>Rows:</span>
                  <select
                    value={rowsPerPage}
                    onChange={(e) => setRowsPerPage(Number(e.target.value))}
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold text-slate-700 focus:outline-none"
                  >
                    <option value={8}>8</option>
                    <option value={15}>15</option>
                    <option value={30}>30</option>
                  </select>
                </div>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                  >
                    Prev
                  </button>
                  {[...Array(totalPages)].map((_, idx) => {
                    const pageNum = idx + 1;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`h-7 min-w-[28px] rounded-lg px-2.5 text-xs font-bold transition ${
                          currentPage === pageNum
                            ? "bg-[#0F172A] text-white shadow-xs"
                            : "text-slate-600 hover:bg-slate-200/70"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* =========================================================
          4. SLIDE-OVER SHIFT TIMELINE INSPECTOR DRAWER
         ========================================================= */}
      {selectedLog && (
        <div
          onClick={() => setSelectedLog(null)}
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col justify-between bg-white text-slate-900 shadow-2xl"
          >
            <div>
              {/* Dark Header */}
              <div className="bg-gradient-to-r from-[#0B1120] via-[#131C33] to-[#1E1B4B] p-6 text-white">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-indigo-500/20 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-300 ring-1 ring-inset ring-indigo-400/30">
                    Shift Log Inspector
                  </span>
                  <button
                    onClick={() => setSelectedLog(null)}
                    className="rounded-lg bg-white/10 p-1.5 text-slate-300 transition hover:bg-white/20 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                {(() => {
                  const t =
                    typeof selectedLog.teacher === "object" && selectedLog.teacher !== null
                      ? selectedLog.teacher
                      : {};
                  const name = t.name || t.fullName || t.username || "Instructor";
                  const email = t.email || `ID: ${String(selectedLog.teacher || "").slice(-6)}`;
                  return (
                    <div className="mt-5 flex items-center gap-3.5">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-base font-extrabold text-white shadow-md">
                        {name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="text-base font-extrabold">{name}</h3>
                        <p className="text-xs text-slate-400">{email}</p>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Timeline Body */}
              <div className="space-y-5 p-6">
                <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-xs">
                  <span className="font-semibold text-slate-500">Attendance Date</span>
                  <span className="font-mono font-bold text-slate-900">
                    {selectedLog.date || "N/A"}
                  </span>
                </div>

                {/* Visual Timeline */}
                <div className="relative ml-3 space-y-6 border-l-2 border-indigo-100 pl-6 py-1">
                  {/* Step 1: Mark In */}
                  <div className="relative">
                    <span className="absolute -left-[31px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 ring-4 ring-emerald-50">
                      <span className="h-1.5 w-1.5 rounded-full bg-white"></span>
                    </span>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Check-In (Mark In)
                    </p>
                    <p className="mt-0.5 text-sm font-extrabold text-emerald-700">
                      {formatTimeIST(selectedLog.markin) || "Not Recorded"}
                    </p>
                  </div>

                  {/* Step 2: Duration */}
                  <div className="relative">
                    <span className="absolute -left-[31px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-500 ring-4 ring-indigo-50">
                      <span className="h-1.5 w-1.5 rounded-full bg-white"></span>
                    </span>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Active Shift Duration
                    </p>
                    <p className="mt-0.5 text-sm font-extrabold text-indigo-700">
                      {(() => {
                        const d = formatDurationDisplay(selectedLog.totalduration);
                        return d ? `${d.primary} ${d.secondary}` : "Shift Still Running";
                      })()}
                    </p>
                  </div>

                  {/* Step 3: Mark Out */}
                  <div className="relative">
                    <span
                      className={`absolute -left-[31px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full ring-4 ${
                        selectedLog.markout
                          ? "bg-rose-500 ring-rose-50"
                          : "bg-amber-400 ring-amber-50"
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-white"></span>
                    </span>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Check-Out (Mark Out)
                    </p>
                    <p
                      className={`mt-0.5 text-sm font-extrabold ${
                        selectedLog.markout ? "text-rose-700" : "text-amber-600"
                      }`}
                    >
                      {formatTimeIST(selectedLog.markout) || "Currently Active"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-xs">
                  <span className="font-semibold text-slate-500">Approval Status</span>
                  <span className="font-extrabold capitalize text-indigo-600">
                    {selectedLog.approvalStatus || "Pending"}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50 px-6 py-4">
              <button
                onClick={() => handleReject(selectedLog._id)}
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-600 hover:text-white"
              >
                Reject Log
              </button>
              <button
                onClick={() => handleApprove(selectedLog._id)}
                className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
              >
                Approve Log
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );   
};

export default TeacherAttendance;