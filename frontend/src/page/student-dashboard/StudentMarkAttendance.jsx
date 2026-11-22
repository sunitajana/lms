import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const StudentMarkAttendance = () => {
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [markedIn, setMarkedIn] = useState(false);
  const [loadingToday, setLoadingToday] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [historyErrorMsg, setHistoryErrorMsg] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(6);

  const [selectedRecord, setSelectedRecord] = useState(null);

  const BASE_URL = "https://lms-d6s3.onrender.com/api/student";

  const getAuthConfig = () => {
    const token =
      localStorage.getItem("token") || localStorage.getItem("accessToken");
    return {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      withCredentials: true,
    };
  };

  const formatAttendanceTime = (timeVal) => {
    if (!timeVal) return "Not Marked";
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

  const fetchTodayAttendance = async () => {
    try {
      setLoadingToday(true);
      const res = await axios.get(`${BASE_URL}/today-attendance`, getAuthConfig());
      setMarkedIn(Boolean(res.data?.markedIn));
      setTodayAttendance(res.data?.attandance || null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load today's status");
    } finally {
      setLoadingToday(false);
    }
  };

  const fetchHistory = async () => {
    try {
      setLoadingHistory(true);
      setHistoryErrorMsg("");
      const res = await axios.get(`${BASE_URL}/getAttandanceHistroy`, getAuthConfig());
      setHistory(res.data?.Attendance || []);
    } catch (error) {
      const backendError =
        error.response?.data?.message || error.response?.statusText || error.message;
      setHistoryErrorMsg(`Error (${error.response?.status || "Network"}): ${backendError}`);
    } finally {
      setLoadingHistory(false);
    }
  };

  const syncAll = () => {
    fetchTodayAttendance();
    fetchHistory();
  };

  useEffect(() => {
    syncAll();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, perPage]);

  const handleMarkIn = async () => {
    try {
      setActionLoading(true);
      const res = await axios.post(`${BASE_URL}/markin`, {}, getAuthConfig());
      toast.success(res.data?.message || "Marked in successfully!");
      syncAll();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to Mark In");
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkOut = async () => {
    try {
      setActionLoading(true);
      const res = await axios.post(`${BASE_URL}/markout`, {}, getAuthConfig());
      const activeTime = res.data?.attandance?.activeTime;
      toast.success(
        activeTime
          ? `Marked out! Active time: ${activeTime}`
          : res.data?.message || "Marked out successfully!"
      );
      syncAll();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to Mark Out");
    } finally {
      setActionLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (history.length === 0) {
      toast.info("No records to export.");
      return;
    }
    const headers = ["Date,Mark In,Mark Out,Duration (Hours),Status,Approval Status"];
    const rows = history.map(
      (item) =>
        `${item.date || "N/A"},${item.markin || "N/A"},${item.markout || "N/A"},${
          item.totalduration ?? 0
        },${item.status || "absent"},${item.approvalStatus || "Pending"}`
    );
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", "student_attendance_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("CSV report downloaded!");
  };

  const getApprovalStatus = (att) => (att.approvalStatus || "Pending").toLowerCase();
  const pendingCount = history.filter((a) => getApprovalStatus(a) === "pending").length;
  const approvedCount = history.filter((a) => getApprovalStatus(a) === "approved").length;
  const rejectedCount = history.filter((a) => getApprovalStatus(a) === "rejected").length;

  const filteredHistory = history.filter((item) => {
    const matchesSearch = (item.date || "").toLowerCase().includes(searchQuery.toLowerCase());
    const approval = getApprovalStatus(item);
    return statusFilter === "all" ? matchesSearch : matchesSearch && approval === statusFilter;
  });

  const totalPages = Math.max(1, Math.ceil(filteredHistory.length / perPage));
  const paginatedHistory = filteredHistory.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const isMarkedOut = Boolean(todayAttendance?.markout);
  const isAnyLoading = loadingToday || loadingHistory;

  return (
    <div className="sunita_student_attendance mx-auto max-w-7xl space-y-6 text-slate-900">
      {/* Top Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-white/80 bg-white/90 p-6 shadow-sm shadow-indigo-950/5 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-3 py-0.5 text-[11px] font-bold tracking-wide text-white shadow-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-ping"></span>
              ATTENDANCE PORTAL
            </span>
          </div>
          <h1
            style={{ fontSize: "34px", lineHeight: "1.2", textAlign: "left" }}
            className="mt-2 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text font-extrabold tracking-tight text-transparent"
          >
            Mark In & Attendance Logs
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Record your daily check-in/out timings and track admin approval status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-2.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export CSV
          </button>

          <button
            onClick={syncAll}
            disabled={isAnyLoading}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-500/25 transition hover:opacity-95 disabled:opacity-60"
          >
            <svg
              className={`h-4 w-4 ${isAnyLoading ? "animate-spin" : ""}`}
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
            {isAnyLoading ? "Syncing..." : "Sync Live Data"}
          </button>
        </div>
      </div>

      {/* Today MarkIn / MarkOut Control Card */}
      <div className="overflow-hidden rounded-2xl border border-purple-100/90 bg-white shadow-md shadow-purple-950/5">
        <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-purple-50/70 via-white to-fuchsia-50/50 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow-xs">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </span>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Today's Attendance Action
              </h2>
              <p className="text-xs text-slate-500">
                Date: {todayAttendance?.date || new Date().toLocaleDateString("en-CA")} (IST)
              </p>
            </div>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              markedIn
                ? "bg-emerald-500/15 text-emerald-700 ring-1 ring-inset ring-emerald-500/30"
                : "bg-amber-500/15 text-amber-700 ring-1 ring-inset ring-amber-500/30"
            }`}
          >
            {markedIn ? (isMarkedOut ? "Completed" : "Active") : "Pending Check-In"}
          </span>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-6">
            <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
                Mark In Time
              </p>
              <p className="mt-1.5 text-xl font-extrabold text-emerald-700">
                {loadingToday ? "Loading..." : formatAttendanceTime(todayAttendance?.markin)}
              </p>
            </div>
            <div className="rounded-xl border border-rose-100 bg-rose-50/50 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-rose-500">
                Mark Out Time
              </p>
              <p className="mt-1.5 text-xl font-extrabold text-rose-600">
                {loadingToday ? "Loading..." : formatAttendanceTime(todayAttendance?.markout)}
              </p>
            </div>
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-500">
                Total Duration
              </p>
              <p className="mt-1.5 text-xl font-extrabold text-indigo-700">
                {loadingToday
                  ? "Loading..."
                  : todayAttendance?.totalduration
                  ? `${todayAttendance.totalduration} hrs`
                  : "In Progress"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleMarkIn}
              disabled={markedIn || actionLoading || loadingToday}
              className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 text-xs font-bold text-white shadow-md transition ${
                markedIn || actionLoading || loadingToday
                  ? "bg-slate-300 shadow-none cursor-not-allowed"
                  : "bg-gradient-to-r from-emerald-500 to-teal-600 shadow-emerald-500/25 hover:opacity-95"
              }`}
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
              </svg>
              {actionLoading ? "Processing..." : markedIn ? "Already Marked In" : "Mark In Now"}
            </button>
            <button
              onClick={handleMarkOut}
              disabled={!markedIn || isMarkedOut || actionLoading || loadingToday}
              className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 text-xs font-bold text-white shadow-md transition ${
                !markedIn || isMarkedOut || actionLoading || loadingToday
                  ? "bg-slate-300 shadow-none cursor-not-allowed"
                  : "bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 shadow-orange-500/25 hover:opacity-95"
              }`}
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              {actionLoading ? "Processing..." : isMarkedOut ? "Already Marked Out" : "Mark Out Now"}
            </button>
          </div>
        </div>
      </div>

      {/* Attendance History Table (Exact Admin Table Style) */}
      <div className="overflow-hidden rounded-2xl border border-purple-100/90 bg-white shadow-md shadow-purple-950/5">
        <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-purple-50/70 via-white to-fuchsia-50/50 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-xs">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </span>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Attendance History Logs
              </h2>
              <p className="text-xs text-slate-500">
                Your daily MarkIn, MarkOut timings and admin approval status
              </p>
            </div>
          </div>
          <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-700">
            {history.length} Logs
          </span>
        </div>

        {/* Filter Tabs & Search */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: "all", label: "All Logs", count: history.length, activeGrad: "from-violet-600 to-fuchsia-600" },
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
                      : "bg-slate-100 text-slate-600 hover:bg-purple-50 hover:text-purple-700"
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

          <div className="relative w-full sm:w-72">
            <svg
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-purple-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search date (YYYY-MM-DD)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-purple-100 bg-purple-50/40 py-2 pl-10 pr-8 text-xs font-medium text-slate-800 placeholder-slate-400 transition focus:border-purple-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-purple-500/15"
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

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-purple-100 bg-gradient-to-r from-purple-50/90 via-violet-50/60 to-fuchsia-50/90 text-[11px] font-bold uppercase tracking-wider text-purple-950">
                <th className="px-6 py-4">#</th>
                <th className="px-4 py-4">Date</th>
                <th className="px-4 py-4">Mark In</th>
                <th className="px-4 py-4">Mark Out</th>
                <th className="px-4 py-4">Total Duration</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-4 py-4">Approval Status</th>
                <th className="px-6 py-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loadingHistory ? (
                [...Array(3)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-4"><div className="h-4 w-8 rounded bg-slate-200"></div></td>
                    <td className="px-4 py-4"><div className="h-4 w-24 rounded bg-slate-200"></div></td>
                    <td className="px-4 py-4"><div className="h-4 w-20 rounded bg-slate-200"></div></td>
                    <td className="px-4 py-4"><div className="h-4 w-20 rounded bg-slate-200"></div></td>
                    <td className="px-4 py-4"><div className="h-4 w-20 rounded bg-slate-200"></div></td>
                    <td className="px-4 py-4"><div className="h-6 w-16 rounded-full bg-slate-200"></div></td>
                    <td className="px-4 py-4"><div className="h-6 w-20 rounded-full bg-slate-200"></div></td>
                    <td className="px-6 py-4 text-right"><div className="ml-auto h-7 w-12 rounded-lg bg-slate-200"></div></td>
                  </tr>
                ))
              ) : historyErrorMsg ? (
                <tr>
                  <td colSpan="8" className="px-6 py-8 text-center">
                    <div className="mx-auto max-w-md rounded-2xl border border-rose-200 bg-rose-50 p-4">
                      <p className="text-sm font-bold text-rose-800">{historyErrorMsg}</p>
                    </div>
                  </td>
                </tr>
              ) : paginatedHistory.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-10 text-center">
                    <p className="text-sm font-bold text-purple-600">
                      No attendance records found
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedHistory.map((att, idx) => {
                  const globalIndex = (currentPage - 1) * perPage + idx;
                  const approval = att.approvalStatus || "Pending";
                  const lowerApproval = approval.toLowerCase();
                  return (
                    <tr key={att._id || globalIndex} className="transition-colors hover:bg-purple-50/35">
                      <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-bold text-indigo-500">
                        #{globalIndex + 1}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 font-mono text-xs font-bold text-slate-700">
                        {att.date || "N/A"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">
                        <span className="inline-flex items-center rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                          {formatAttendanceTime(att.markin)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">
                        {att.markout ? (
                          <span className="inline-flex items-center rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700">
                            {formatAttendanceTime(att.markout)}
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                            Active / Not Out
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-xs font-extrabold text-indigo-700">
                        {att.totalduration ? `${att.totalduration} hrs` : "In Progress"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">
                        <span className="inline-flex items-center rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-semibold capitalize text-sky-700">
                          {att.status || "absent"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">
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
                      <td className="whitespace-nowrap px-6 py-4 text-right">
                        <button
                          onClick={() => setSelectedRecord(att)}
                          className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:border-purple-300 hover:bg-purple-50 hover:text-purple-600"
                          title="Inspect Record"
                        >
                          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {!loadingHistory && filteredHistory.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-4 border-t border-purple-50 bg-purple-50/30 px-6 py-4 text-slate-600 sm:flex-row">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span>
                Showing{" "}
                <span className="font-bold text-slate-900">
                  {(currentPage - 1) * perPage + 1}
                </span>
                –
                <span className="font-bold text-slate-900">
                  {Math.min(currentPage * perPage, filteredHistory.length)}
                </span>{" "}
                of <span className="font-bold text-slate-900">{filteredHistory.length}</span> logs
              </span>
              <span>•</span>
              <div className="flex items-center gap-1.5">
                <span>Rows:</span>
                <select
                  value={perPage}
                  onChange={(e) => setPerPage(Number(e.target.value))}
                  className="rounded-lg border border-purple-200 bg-white px-2 py-1 text-xs font-bold text-purple-700 focus:outline-none"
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
                  className="rounded-lg border border-purple-200 bg-white px-3 py-1.5 text-xs font-bold text-purple-700 transition hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-40"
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
                          ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-sm"
                          : "text-slate-600 hover:bg-purple-100/70 hover:text-purple-700"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="rounded-lg border border-purple-200 bg-white px-3 py-1.5 text-xs font-bold text-purple-700 transition hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Slide-Over Detail Drawer */}
      {selectedRecord && (
        <div
          onClick={() => setSelectedRecord(null)}
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col justify-between bg-white text-slate-900 shadow-2xl"
          >
            <div>
              <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700 p-6 text-white">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                    Attendance Detail
                  </span>
                  <button
                    onClick={() => setSelectedRecord(null)}
                    className="rounded-lg bg-white/15 p-1.5 text-white transition hover:bg-white/25"
                  >
                    ✕
                  </button>
                </div>
                <div className="mt-5">
                  <h3 className="text-xl font-extrabold">{selectedRecord.date}</h3>
                  <p className="mt-1 text-xs text-white/90 capitalize">
                    Status: {selectedRecord.status || "absent"}
                  </p>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs">
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                    <span className="text-slate-500">Mark In</span>
                    <span className="font-bold text-emerald-700">
                      {formatAttendanceTime(selectedRecord.markin)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                    <span className="text-slate-500">Mark Out</span>
                    <span className="font-bold text-rose-700">
                      {selectedRecord.markout
                        ? formatAttendanceTime(selectedRecord.markout)
                        : "Active / Not Out"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                    <span className="text-slate-500">Total Duration</span>
                    <span className="font-bold text-indigo-700">
                      {selectedRecord.totalduration
                        ? `${selectedRecord.totalduration} hrs`
                        : "In Progress"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                    <span className="text-slate-500">Approval Status</span>
                    <span className="font-bold capitalize text-indigo-600">
                      {selectedRecord.approvalStatus || "Pending"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Record ID</span>
                    <span className="font-mono text-[11px] font-semibold text-slate-700">
                      {selectedRecord._id || "N/A"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-slate-100 bg-slate-50 px-6 py-4">
              <button
                onClick={() => setSelectedRecord(null)}
                className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:opacity-95"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentMarkAttendance;