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
  const [rowsPerPage, setRowsPerPage] = useState(6);
  const [selectedLog, setSelectedLog] = useState(null);

  const BASE_URL = "https://lms-d6s3.onrender.com/api/admin";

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
      user.photoUrl ||
      user.picture ||
      user.img;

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
      const msg =
        error.response?.data?.message || error.response?.statusText || error.message;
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
      toast.success("Teacher attendance approved!");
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
      toast.warning("Teacher attendance rejected.");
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
      toast.error("Some approvals failed. Please try again.");
    }
  };

  const handleExportCSV = () => {
    if (filteredList.length === 0) {
      toast.info("No records to export.");
      return;
    }
    const headers = [
      "ID,Teacher Name,Email,Date,Mark In,Mark Out,Total Duration,Approval Status",
    ];
    const rows = filteredList.map((att, i) => {
      const t =
        typeof att.teacher === "object" && att.teacher !== null ? att.teacher : {};
      const name = (t.name || t.fullName || t.username || "Teacher").replace(/,/g, "");
      const email = t.email || "N/A";
      const markin = formatTimeIST(att.markin) || "N/A";
      const markout = formatTimeIST(att.markout) || "Not Out";
      const duration =
        att.totalduration !== undefined && att.totalduration !== null
          ? `${att.totalduration} hrs`
          : "In Progress";
      const status = att.approvalStatus || "Pending";
      return `#ATT-${i + 101},${name},${email},${att.date || "N/A"},${markin},${markout},${duration},${status}`;
    });

    const csvContent =
      "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "learnnext_teacher_attendance.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("CSV report downloaded!");
  };

  const copyEmail = (email) => {
    if (!email) return;
    navigator.clipboard.writeText(email);
    toast.info("Email copied!", { autoClose: 1400 });
  };

  // স্ট্যাটাস ক্যালকুলেশন
  const getApproval = (item) => (item.approvalStatus || "Pending").toLowerCase();
  const totalCount = attendances.length;
  const pendingCount = attendances.filter((a) => getApproval(a) === "pending").length;
  const approvedCount = attendances.filter((a) => getApproval(a) === "approved").length;
  const rejectedCount = attendances.filter((a) => getApproval(a) === "rejected").length;

  const approvedPercent =
    totalCount > 0 ? Math.round((approvedCount / totalCount) * 100) : 0;
  const pendingPercent =
    totalCount > 0 ? Math.round((pendingCount / totalCount) * 100) : 0;
  const rejectedPercent =
    totalCount > 0 ? Math.round((rejectedCount / totalCount) * 100) : 0;

  // সার্চ ও ফিল্টার
  const filteredList = attendances.filter((att) => {
    const t =
      typeof att.teacher === "object" && att.teacher !== null ? att.teacher : {};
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

  // পেজিনেশন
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

  const getAvatarGradient = (index) => {
    const gradients = [
      "from-violet-600 to-indigo-600",
      "from-pink-500 to-rose-600",
      "from-amber-500 to-orange-600",
      "from-emerald-500 to-teal-600",
      "from-cyan-500 to-blue-600",
    ];
    return gradients[index % gradients.length];
  };

  // AdminDashboard-এর হুবহু ৪টি ভাইব্র্যান্ট গ্রেডিয়েন্ট KPI কার্ড
  const gradientCards = [
    {
      title: "Total Attendance",
      value: totalCount,
      subtitle: `${approvedPercent}% Verified Rate`,
      gradient: "from-indigo-600 via-violet-600 to-purple-700",
      shadow: "shadow-indigo-500/25",
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
    },
    {
      title: "Pending Review",
      value: pendingCount,
      subtitle: pendingCount > 0 ? "Action Required Now" : "All Requests Cleared",
      gradient: "from-amber-500 via-orange-500 to-rose-500",
      shadow: "shadow-orange-500/25",
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      title: "Approved Shifts",
      value: approvedCount,
      subtitle: "Verified Attendance",
      gradient: "from-emerald-500 via-teal-600 to-cyan-700",
      shadow: "shadow-emerald-500/25",
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      title: "Rejected Shifts",
      value: rejectedCount,
      subtitle: "Declined Entries",
      gradient: "from-rose-500 via-pink-600 to-red-600",
      shadow: "shadow-rose-500/25",
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="sunita_dashboard_home min-h-screen bg-gradient-to-br from-indigo-50/70 via-slate-50 to-purple-50/60 p-4 sm:p-6 lg:p-8 text-slate-900">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Top Glass Header (Exact AdminDashboard Match) */}
        <div className="flex flex-col gap-4 rounded-2xl border border-white/80 bg-white/90 p-5 sm:p-6 shadow-sm shadow-indigo-950/5 backdrop-blur-md md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-0.5 text-[11px] font-bold tracking-wide text-white shadow-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-ping"></span>
                ATTENDANCE STUDIO
              </span>
              <span className="text-xs font-medium text-slate-400">
                IST Shift Verification
              </span>
            </div>
            <h1 className="mt-1.5 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text text-xl font-extrabold tracking-tight text-transparent sm:text-2xl">
              Teacher Attendance Verification
            </h1>
            <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
              Monitor daily instructor Mark-In &amp; Mark-Out timings, active shift hours, and approve logs.
            </p>
          </div>

          <div className="flex shrink-0 flex-nowrap items-center gap-2.5">
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-2.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export CSV
            </button>

            <button
              onClick={fetchAttendances}
              disabled={loading}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-500/25 transition hover:opacity-95 active:scale-[0.98] disabled:opacity-60"
            >
              <svg
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              {loading ? "Syncing..." : "Sync Live Data"}
            </button>
          </div>
        </div>

        {/* 4 Vibrant Gradient KPI Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {gradientCards.map((card, idx) => (
            <div
              key={idx}
              className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${card.gradient} p-5 text-white shadow-lg ${card.shadow} transition-all duration-300 hover:-translate-y-1`}
            >
              <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/15 blur-md transition-transform duration-500 group-hover:scale-125"></div>
              <div className="pointer-events-none absolute -bottom-8 -left-6 h-20 w-20 rounded-full bg-black/10 blur-md"></div>

              <div className="relative flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/80">
                    {card.title}
                  </p>
                  <h3 className="mt-2 text-3xl font-extrabold tracking-tight">
                    {card.value}
                  </h3>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm ring-1 ring-white/30">
                  {card.icon}
                </div>
              </div>

              <div className="relative mt-4 flex items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-black/20 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
                  {card.subtitle}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Visual Attendance Verification Ratio Bar */}
        <div className="rounded-2xl border border-white/80 bg-white/90 p-5 shadow-xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Attendance Verification Distribution
            </span>
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-emerald-600">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
                Approved ({approvedCount} • {approvedPercent}%)
              </span>
              <span className="flex items-center gap-1.5 text-amber-600">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500"></span>
                Pending ({pendingCount} • {pendingPercent}%)
              </span>
              <span className="flex items-center gap-1.5 text-rose-600">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500"></span>
                Rejected ({rejectedCount} • {rejectedPercent}%)
              </span>
            </div>
          </div>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200/70">
            <div
              style={{ width: `${approvedPercent}%` }}
              className="bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all duration-500"
            />
            <div
              style={{ width: `${pendingPercent}%` }}
              className="bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500"
            />
            <div
              style={{ width: `${rejectedPercent}%` }}
              className="bg-gradient-to-r from-rose-400 to-rose-600 transition-all duration-500"
            />
          </div>
        </div>

        {/* =========================================================
            ATTENDANCE DIRECTORY TABLE CARD (AdminDashboard Style)
           ========================================================= */}
        <div className="overflow-hidden rounded-2xl border border-indigo-100/80 bg-white shadow-md shadow-indigo-950/5">
          {/* Card Top Title Bar */}
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/40 px-6 py-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-xs">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </span>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Attendance Logs Directory
                </h2>
                <p className="text-xs text-slate-500">
                  Approve or reject daily instructor check-in &amp; check-out records
                </p>
              </div>
            </div>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 ring-1 ring-inset ring-indigo-600/15">
              {attendances.length} Total
            </span>
          </div>

          {/* Bulk Action Bar */}
          {selectedIds.length > 0 && (
            <div className="flex items-center justify-between bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-white">
              <span className="text-xs font-bold">
                ✓ {selectedIds.length} attendance log(s) selected
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleBulkApprove}
                  className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-indigo-700 shadow-xs transition hover:bg-indigo-50"
                >
                  Approve All Selected
                </button>
                <button
                  onClick={() => setSelectedIds([])}
                  className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/25"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Filter Tabs, Date Picker & Search Toolbar */}
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: "all", label: "All", count: totalCount, activeGrad: "from-indigo-600 to-violet-600" },
                { key: "pending", label: "Pending", count: pendingCount, activeGrad: "from-amber-500 to-orange-500" },
                { key: "approved", label: "Approved", count: approvedCount, activeGrad: "from-emerald-500 to-teal-600" },
                { key: "rejected", label: "Rejected", count: rejectedCount, activeGrad: "from-rose-500 to-pink-600" },
              ].map((tab) => {
                const isActive = statusFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setStatusFilter(tab.key)}
                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                      isActive
                        ? `bg-gradient-to-r ${tab.activeGrad} text-white shadow-sm`
                        : "bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] font-extrabold ${
                        isActive ? "bg-white/25 text-white" : "bg-white text-slate-700"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1.5">
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="rounded-xl border border-indigo-100 bg-indigo-50/40 px-3 py-2 text-xs font-semibold text-slate-700 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-indigo-500/15"
                />
                {dateFilter && (
                  <button
                    onClick={() => setDateFilter("")}
                    className="rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100"
                    title="Clear Date"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="relative w-full sm:w-64">
                <svg
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <input
                  type="text"
                  placeholder="Search instructor or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-indigo-100 bg-indigo-50/40 py-2 pl-10 pr-8 text-xs font-medium text-slate-800 placeholder-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-indigo-500/15"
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

          {/* Table (Clean, Fits Screen Without Ugly Scrollbar) */}
          <div className="w-full overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-indigo-100 bg-gradient-to-r from-indigo-50/90 via-violet-50/70 to-purple-50/90 text-[11px] font-bold uppercase tracking-wider text-indigo-900">
                  <th className="w-10 py-4 pl-5 pr-2">
                    <input
                      type="checkbox"
                      checked={
                        paginatedList.length > 0 &&
                        selectedIds.length === paginatedList.length
                      }
                      onChange={toggleSelectAll}
                      className="h-4 w-4 rounded border-indigo-300 text-indigo-600 focus:ring-indigo-500"
                    />
                  </th>
                  <th className="px-3 py-4">ID</th>
                  <th className="px-3 py-4">Instructor</th>
                  <th className="px-3 py-4">Date &amp; Shift Timing</th>
                  <th className="px-3 py-4">Duration</th>
                  <th className="px-3 py-4">Status</th>
                  <th className="py-4 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  [...Array(4)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="py-4 pl-5 pr-2"><div className="h-4 w-4 rounded bg-slate-200"></div></td>
                      <td className="px-3 py-4"><div className="h-4 w-12 rounded bg-slate-200"></div></td>
                      <td className="px-3 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-slate-200"></div>
                          <div className="space-y-1.5">
                            <div className="h-3.5 w-28 rounded bg-slate-200"></div>
                            <div className="h-3 w-36 rounded bg-slate-100"></div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-4"><div className="h-8 w-40 rounded-lg bg-slate-200"></div></td>
                      <td className="px-3 py-4"><div className="h-5 w-16 rounded bg-slate-200"></div></td>
                      <td className="px-3 py-4"><div className="h-6 w-20 rounded-full bg-slate-200"></div></td>
                      <td className="py-4 pl-3 pr-5 text-right"><div className="ml-auto h-7 w-28 rounded-lg bg-slate-200"></div></td>
                    </tr>
                  ))
                ) : errorMsg ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-10 text-center">
                      <div className="mx-auto max-w-md rounded-2xl border border-rose-200 bg-rose-50 p-4">
                        <p className="text-sm font-bold text-rose-800">{errorMsg}</p>
                      </div>
                    </td>
                  </tr>
                ) : paginatedList.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center">
                      <p className="text-sm font-bold text-indigo-600">
                        No attendance records found
                      </p>
                    </td>
                  </tr>
                ) : (
                  paginatedList.map((att, idx) => {
                    const globalIndex = (currentPage - 1) * rowsPerPage + idx;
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
                    const initials = teacherName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2);
                    const img = getUserImage(teacherObj);

                    const approval = att.approvalStatus || "Pending";
                    const lowerApproval = approval.toLowerCase();
                    const inTimeStr = formatTimeIST(att.markin);
                    const outTimeStr = formatTimeIST(att.markout);
                    const durationInfo = formatDurationDisplay(att.totalduration);

                    return (
                      <tr
                        key={att._id || globalIndex}
                        className={`group transition-colors ${
                          isChecked ? "bg-indigo-50/70" : "hover:bg-indigo-50/35"
                        }`}
                      >
                        <td className="py-4 pl-5 pr-2">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSelectOne(att._id)}
                            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                          />
                        </td>

                        <td className="whitespace-nowrap px-3 py-4 font-mono text-xs font-bold text-indigo-500">
                          #{globalIndex + 101}
                        </td>

                        <td className="px-3 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              onClick={() => setSelectedLog(att)}
                              className={`relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-gradient-to-br ${getAvatarGradient(
                                globalIndex
                              )} text-xs font-extrabold text-white shadow-sm ring-2 ring-white`}
                            >
                              <span>{initials || "T"}</span>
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
                              <button
                                onClick={() => setSelectedLog(att)}
                                className="truncate text-left font-bold text-slate-900 transition hover:text-indigo-600"
                              >
                                {teacherName}
                              </button>
                              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                <span className="truncate">{teacherEmail}</span>
                                {teacherObj.email && (
                                  <button
                                    onClick={() => copyEmail(teacherObj.email)}
                                    title="Copy Email"
                                    className="opacity-0 transition group-hover:opacity-100 text-indigo-400 hover:text-indigo-600"
                                  >
                                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                    </svg>
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Date & MarkIn -> MarkOut */}
                        <td className="px-3 py-4">
                          <div className="space-y-1">
                            <span className="block font-mono text-[11px] font-bold text-indigo-950/70">
                              {att.date || "N/A"}
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5 text-xs">
                              <span className="inline-flex items-center rounded-lg bg-emerald-50 px-2 py-0.5 font-bold text-emerald-700">
                                {inTimeStr || "N/A"}
                              </span>
                              <span className="text-slate-300">→</span>
                              {outTimeStr ? (
                                <span className="inline-flex items-center rounded-lg bg-rose-50 px-2 py-0.5 font-bold text-rose-700">
                                  {outTimeStr}
                                </span>
                              ) : (
                                <span className="inline-flex items-center rounded-lg bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                                  Active Now
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Duration */}
                        <td className="whitespace-nowrap px-3 py-4">
                          {durationInfo ? (
                            <div>
                              <span className="text-xs font-extrabold text-indigo-700">
                                {durationInfo.primary}
                              </span>
                              {durationInfo.secondary && (
                                <span className="block text-[11px] font-medium text-slate-400">
                                  {durationInfo.secondary}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="inline-flex items-center rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                              In Progress
                            </span>
                          )}
                        </td>

                        {/* Approval Status Badge */}
                        <td className="whitespace-nowrap px-3 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold capitalize shadow-2xs ${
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
                        <td className="whitespace-nowrap py-4 pl-3 pr-5 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setSelectedLog(att)}
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600"
                              title="Inspect Shift Details"
                            >
                              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </button>

                            {lowerApproval !== "approved" && (
                              <button
                                onClick={() => handleApprove(att._id)}
                                className="rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:opacity-95"
                              >
                                Approve
                              </button>
                            )}

                            {lowerApproval !== "rejected" && (
                              <button
                                onClick={() => handleReject(att._id)}
                                className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-700 transition hover:bg-amber-500 hover:text-white"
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

          {/* Pagination Footer (Exact AdminDashboard Match) */}
          {!loading && filteredList.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-4 border-t border-indigo-50 bg-indigo-50/30 px-6 py-4 text-slate-600 sm:flex-row">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span>
                  Showing{" "}
                  <span className="font-bold text-indigo-950">
                    {(currentPage - 1) * rowsPerPage + 1}
                  </span>
                  –
                  <span className="font-bold text-indigo-950">
                    {Math.min(currentPage * rowsPerPage, filteredList.length)}
                  </span>{" "}
                  of{" "}
                  <span className="font-bold text-indigo-950">
                    {filteredList.length}
                  </span>
                </span>
                <span>•</span>
                <div className="flex items-center gap-1.5">
                  <span>Rows:</span>
                  <select
                    value={rowsPerPage}
                    onChange={(e) => setRowsPerPage(Number(e.target.value))}
                    className="rounded-lg border border-indigo-200 bg-white px-2 py-1 text-xs font-bold text-indigo-700 focus:outline-none"
                  >
                    <option value={6}>6</option>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                  </select>
                </div>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Prev
                  </button>
                  {[...Array(totalPages)].map((_, index) => {
                    const pageNum = index + 1;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`h-7 min-w-[28px] rounded-lg px-2.5 text-xs font-bold transition ${
                          currentPage === pageNum
                            ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm"
                            : "text-slate-600 hover:bg-indigo-100/70 hover:text-indigo-700"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Slide-Over Shift Inspector Drawer (Exact AdminDashboard Drawer Style) */}
      {selectedLog && (
        <div
          onClick={() => setSelectedLog(null)}
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col justify-between bg-white text-slate-900 shadow-2xl"
          >
            <div>
              {/* Gradient Drawer Banner */}
              <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700 p-6 text-white">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                    Attendance Log Details
                  </span>
                  <button
                    onClick={() => setSelectedLog(null)}
                    className="rounded-lg bg-white/15 p-1.5 text-white transition hover:bg-white/25"
                  >
                    ✕
                  </button>
                </div>

                {(() => {
                  const t =
                    typeof selectedLog.teacher === "object" &&
                    selectedLog.teacher !== null
                      ? selectedLog.teacher
                      : {};
                  const name = t.name || t.fullName || t.username || "Instructor";
                  const email =
                    t.email || `ID: ${String(selectedLog.teacher || "").slice(-6)}`;
                  const img = getUserImage(t);

                  return (
                    <div className="mt-5 flex items-center gap-4">
                      <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-white text-lg font-extrabold text-indigo-700 shadow-md">
                        <span>{name.slice(0, 2).toUpperCase()}</span>
                        {img && (
                          <img
                            src={img}
                            alt={name}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div>
                        <h3 className="text-lg font-extrabold">{name}</h3>
                        <p className="text-xs text-white/90">{email}</p>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Details Card */}
              <div className="p-6 space-y-4">
                <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs">
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                    <span className="text-slate-500">Attendance Date</span>
                    <span className="font-mono font-bold text-slate-900">
                      {selectedLog.date || "N/A"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                    <span className="text-slate-500">Mark In Time</span>
                    <span className="font-bold text-emerald-600">
                      {formatTimeIST(selectedLog.markin) || "Not Marked"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                    <span className="text-slate-500">Mark Out Time</span>
                    <span className="font-bold text-rose-600">
                      {formatTimeIST(selectedLog.markout) || "Active / Not Out"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                    <span className="text-slate-500">Total Duration</span>
                    <span className="font-extrabold text-indigo-600">
                      {(() => {
                        const d = formatDurationDisplay(selectedLog.totalduration);
                        return d ? `${d.primary} ${d.secondary}` : "In Progress";
                      })()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Verification Status</span>
                    <span className="font-bold capitalize text-indigo-600">
                      {selectedLog.approvalStatus || "Pending"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50 px-6 py-4">
              <button
                onClick={() => handleReject(selectedLog._id)}
                className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-700 transition hover:bg-amber-500 hover:text-white"
              >
                Reject
              </button>
              <button
                onClick={() => handleApprove(selectedLog._id)}
                className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:opacity-95"
              >
                Approve
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherAttendance;