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
      toast.success("Attendance approved!");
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
      toast.warning("Attendance rejected.");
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
      const duration = att.totalduration || "In Progress";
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
    toast.success("Attendance CSV downloaded!");
  };

  const getApproval = (item) => (item.approvalStatus || "Pending").toLowerCase();
  const totalCount = attendances.length;
  const pendingCount = attendances.filter((a) => getApproval(a) === "pending").length;
  const approvedCount = attendances.filter((a) => getApproval(a) === "approved").length;
  const rejectedCount = attendances.filter((a) => getApproval(a) === "rejected").length;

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

  const kpiCards = [
    {
      title: "Total Logs",
      value: totalCount,
      sub: "All MarkIn Records",
      gradient: "from-violet-600 via-indigo-600 to-purple-700",
      shadow: "shadow-indigo-500/20",
    },
    {
      title: "Pending Approval",
      value: pendingCount,
      sub: pendingCount > 0 ? "Needs Verification" : "All Verified",
      gradient: "from-amber-500 via-orange-500 to-rose-500",
      shadow: "shadow-orange-500/20",
    },
    {
      title: "Approved Logs",
      value: approvedCount,
      sub: "Verified Attendance",
      gradient: "from-emerald-500 via-teal-600 to-cyan-700",
      shadow: "shadow-emerald-500/20",
    },
    {
      title: "Rejected Logs",
      value: rejectedCount,
      sub: "Declined Entries",
      gradient: "from-rose-500 via-pink-600 to-red-600",
      shadow: "shadow-rose-500/20",
    },
  ];

  return (
    <div className="sunita_teacher_attendance min-h-screen bg-gradient-to-br from-indigo-50/60 via-slate-50 to-purple-50/50 p-4 sm:p-6 lg:p-8 text-slate-900">
      {/* Custom Stylish Table Scrollbar & Heading CSS */}
      <style>{`
        .sunitajana_attendance_heading {
          font-size: 38px !important;
          line-height: 1.2 !important;
          text-align: left !important;
          margin-left: 0 !important;
          padding-left: 0 !important;
          margin-bottom: 10px !important;
          display: block !important;
          width: 100% !important;
        }
        .sunita_custom_scrollbar::-webkit-scrollbar {
          height: 7px;
          width: 7px;
        }
        .sunita_custom_scrollbar::-webkit-scrollbar-track {
          background: #eef2ff;
          border-radius: 9999px;
        }
        .sunita_custom_scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(90deg, #6366f1, #8b5cf6);
          border-radius: 9999px;
        }
        .sunita_custom_scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(90deg, #4f46e5, #7c3aed);
        }
        .sunita_custom_scrollbar {
          scrollbar-width: thin;
          scrollbar-color: #6366f1 #eef2ff;
        }
      `}</style>

      <div className="mx-auto max-w-7xl space-y-6">
        {/* Compact Header with Side-by-Side Buttons */}
        <div className="flex flex-col gap-4 rounded-2xl border border-white/80 bg-white/90 p-5 shadow-sm backdrop-blur-md md:flex-row md:items-center md:justify-between">
          <div className="min-w-0 w-full text-left md:flex-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-violet-700">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-600 animate-ping"></span>
              ATTENDANCE MANAGEMENT
            </span>
            <div
              role="heading"
              aria-level="1"
              style={{
                fontSize: "38px",
                lineHeight: "1.2",
                textAlign: "left",
                marginBottom: "10px",
              }}
              className="sunitajana_attendance_heading mt-2 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text font-extrabold tracking-tight text-transparent"
            >
              Teacher Attendance Verification
            </div>
            <p className="mt-2.5 text-left text-xs text-slate-500">
              Monitor teacher daily Mark-In, Mark-Out, active duration, and approve or reject logs.
            </p>
          </div>

          {/* 2 Buttons Side by Side */}
          <div className="flex shrink-0 flex-nowrap items-center gap-2.5">
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-indigo-200 bg-indigo-50/80 px-3.5 py-2 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export CSV
            </button>

            <button
              onClick={fetchAttendances}
              disabled={loading}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-indigo-500/25 transition hover:opacity-95 disabled:opacity-60"
            >
              <svg
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              {loading ? "Refreshing..." : "Refresh Logs"}
            </button>
          </div>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {kpiCards.map((card, i) => (
            <div
              key={i}
              className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${card.gradient} p-5 text-white shadow-lg ${card.shadow}`}
            >
              <div className="pointer-events-none absolute -right-5 -top-5 h-20 w-20 rounded-full bg-white/15 blur-md"></div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white/80">
                {card.title}
              </p>
              <h3 className="mt-2 text-3xl font-extrabold">{card.value}</h3>
              <span className="mt-3 inline-block rounded-full bg-black/20 px-2.5 py-0.5 text-[11px] font-semibold">
                {card.sub}
              </span>
            </div>
          ))}
        </div>

        {/* Main Attendance Table Card */}
        <div className="overflow-hidden rounded-2xl border border-indigo-100/80 bg-white shadow-md shadow-indigo-950/5">
          {/* Bulk Action Bar */}
          {selectedIds.length > 0 && (
            <div className="flex items-center justify-between bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3 text-white">
              <span className="text-xs font-bold">
                ✓ {selectedIds.length} attendance log(s) selected
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleBulkApprove}
                  className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-indigo-700 shadow-xs hover:bg-indigo-50"
                >
                  Approve Selected
                </button>
                <button
                  onClick={() => setSelectedIds([])}
                  className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Filter Tabs, Date Picker & Search */}
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: "all", label: "All", count: totalCount, active: "from-indigo-600 to-violet-600" },
                { key: "pending", label: "Pending", count: pendingCount, active: "from-amber-500 to-orange-500" },
                { key: "approved", label: "Approved", count: approvedCount, active: "from-emerald-500 to-teal-600" },
                { key: "rejected", label: "Rejected", count: rejectedCount, active: "from-rose-500 to-pink-600" },
              ].map((tab) => {
                const isActive = statusFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setStatusFilter(tab.key)}
                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                      isActive
                        ? `bg-gradient-to-r ${tab.active} text-white shadow-sm`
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

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-1.5">
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="rounded-xl border border-indigo-100 bg-indigo-50/40 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
                {dateFilter && (
                  <button
                    onClick={() => setDateFilter("")}
                    className="rounded-lg bg-rose-50 px-2 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100"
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
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Search teacher name or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-indigo-100 bg-indigo-50/40 py-2 pl-10 pr-8 text-xs font-medium text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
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

          {/* Table with Custom Stylish Scrollbar */}
          <div className="sunita_custom_scrollbar overflow-x-auto pb-2">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-indigo-100 bg-gradient-to-r from-indigo-50/90 via-violet-50/70 to-purple-50/90 text-[11px] font-bold uppercase tracking-wider text-indigo-950">
                  <th className="w-10 px-5 py-3.5">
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
                  <th className="px-4 py-3.5">Teacher</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5">Mark In</th>
                  <th className="px-4 py-3.5">Mark Out</th>
                  <th className="px-4 py-3.5">Total Duration</th>
                  <th className="px-4 py-3.5">Approval Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-5 py-4"><div className="h-4 w-4 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-4 w-36 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-4 w-24 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-5 w-20 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-5 w-20 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-4 w-24 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-6 w-20 rounded-full bg-slate-200"></div></td>
                      <td className="px-5 py-4 text-right"><div className="ml-auto h-7 w-28 rounded-lg bg-slate-200"></div></td>
                    </tr>
                  ))
                ) : errorMsg ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-10 text-center">
                      <div className="mx-auto max-w-md rounded-2xl border border-rose-200 bg-rose-50 p-4">
                        <p className="text-sm font-bold text-rose-800">{errorMsg}</p>
                      </div>
                    </td>
                  </tr>
                ) : paginatedList.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-12 text-center">
                      <p className="text-sm font-bold text-indigo-600">
                        No teacher attendance records found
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
                      "Teacher";
                    const teacherEmail =
                      teacherObj.email || `ID: ${String(att.teacher || "").slice(-6)}`;
                    const initials = teacherName.slice(0, 2).toUpperCase();
                    const img = getUserImage(teacherObj);

                    const approval = att.approvalStatus || "Pending";
                    const lowerApproval = approval.toLowerCase();

                    return (
                      <tr
                        key={att._id || idx}
                        className={`transition-colors ${
                          isChecked ? "bg-indigo-50/70" : "hover:bg-indigo-50/35"
                        }`}
                      >
                        <td className="px-5 py-3.5">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSelectOne(att._id)}
                            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                          />
                        </td>

                        <td className="whitespace-nowrap px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-xs font-extrabold text-white shadow-xs">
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
                            <div>
                              <p className="font-bold text-slate-900">{teacherName}</p>
                              <p className="text-xs text-slate-400">{teacherEmail}</p>
                            </div>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-bold text-slate-700">
                          {att.date || "N/A"}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3.5">
                          <span className="inline-flex items-center rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                            {formatTimeIST(att.markin) || "Not Marked"}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-3.5">
                          {att.markout ? (
                            <span className="inline-flex items-center rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700">
                              {formatTimeIST(att.markout)}
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                              Active / Not Out
                            </span>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3.5 text-xs font-extrabold text-indigo-700">
                          {att.totalduration || "In Progress"}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold capitalize ${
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

                        <td className="whitespace-nowrap px-5 py-3.5 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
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
                                className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-600 hover:text-white"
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
            <div className="flex flex-col items-center justify-between gap-4 border-t border-indigo-50 bg-indigo-50/30 px-6 py-4 text-slate-600 sm:flex-row">
              <div className="flex flex-wrap items-center gap-3 text-xs">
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
                    className="rounded-lg border border-indigo-200 bg-white px-2 py-1 text-xs font-bold text-indigo-700 focus:outline-none"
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
                    className="rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-50 disabled:opacity-40"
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
                            ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm"
                            : "text-slate-600 hover:bg-indigo-100/70"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-50 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeacherAttendance;