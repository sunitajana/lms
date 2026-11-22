import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

const StudentDashboard = () => {
  const [today, setToday] = useState(null);
  const [markedIn, setMarkedIn] = useState(false);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const BASE_URL = "https://lms-d6s3.onrender.com/api/student";

  const getAuthConfig = () => {
    const token =
      localStorage.getItem("token") || localStorage.getItem("accessToken");
    return {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      withCredentials: true,
    };
  };

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const [todayRes, historyRes] = await Promise.all([
        axios.get(`${BASE_URL}/today-attendance`, getAuthConfig()),
        axios.get(`${BASE_URL}/getAttandanceHistroy`, getAuthConfig()),
      ]);
      setMarkedIn(Boolean(todayRes.data?.markedIn));
      setToday(todayRes.data?.attandance || null);
      setHistory(historyRes.data?.Attendance || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load dashboard data"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const getApproval = (item) => (item.approvalStatus || "Pending").toLowerCase();
  const totalRecords = history.length;
  const approvedCount = history.filter((a) => getApproval(a) === "approved").length;
  const pendingCount = history.filter((a) => getApproval(a) === "pending").length;
  const rejectedCount = history.filter((a) => getApproval(a) === "rejected").length;

  const approvedPercent =
    totalRecords > 0 ? Math.round((approvedCount / totalRecords) * 100) : 0;
  const pendingPercent =
    totalRecords > 0 ? Math.round((pendingCount / totalRecords) * 100) : 0;
  const rejectedPercent =
    totalRecords > 0 ? Math.round((rejectedCount / totalRecords) * 100) : 0;

  const totalHours = history
    .reduce((sum, item) => sum + (Number(item.totalduration) || 0), 0)
    .toFixed(2);

  const isMarkedOut = Boolean(today?.markout);

  const gradientCards = [
    {
      title: "Today's Status",
      value: markedIn ? (today?.status || "Present").toUpperCase() : "ABSENT",
      subtitle: markedIn
        ? isMarkedOut
          ? "Shift Completed"
          : `In: ${today?.markin || "-"}`
        : "Not Marked In Yet",
      gradient: markedIn
        ? "from-emerald-500 via-teal-600 to-cyan-700"
        : "from-amber-500 via-orange-500 to-rose-500",
      shadow: markedIn ? "shadow-emerald-500/25" : "shadow-orange-500/25",
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      title: "Total Days Logged",
      value: totalRecords,
      subtitle: `${approvedPercent}% Verified Rate`,
      gradient: "from-indigo-600 via-violet-600 to-purple-700",
      shadow: "shadow-indigo-500/25",
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      title: "Total Active Hours",
      value: `${totalHours} hrs`,
      subtitle: "Cumulative Study Time",
      gradient: "from-blue-600 via-sky-500 to-cyan-500",
      shadow: "shadow-sky-500/25",
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      title: "Pending Approvals",
      value: pendingCount,
      subtitle: `${approvedCount} Approved • ${rejectedCount} Rejected`,
      gradient: "from-amber-500 via-orange-500 to-rose-500",
      shadow: "shadow-orange-500/25",
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="sunita_student_dashboard mx-auto max-w-7xl space-y-6 text-slate-900">
      {/* Top Header (Exact Admin Style) */}
      <div className="flex flex-col gap-4 rounded-2xl border border-white/80 bg-white/90 p-6 shadow-sm shadow-indigo-950/5 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full text-left sm:w-auto">
          <div className="flex items-center justify-start gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-0.5 text-[11px] font-bold tracking-wide text-white shadow-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-ping"></span>
              LEARNNEXT PRO
            </span>
            <span className="text-xs font-medium text-slate-400">
              Student Control Panel
            </span>
          </div>
          <h1
            style={{ fontSize: "38px", lineHeight: "1.2", textAlign: "left" }}
            className="mt-2 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text font-extrabold tracking-tight text-transparent"
          >
            Student Hub & Analytics
          </h1>
          <p className="mt-1 text-left text-xs sm:text-sm text-slate-500">
            Track your daily attendance, active study hours, and admin approval status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/student/attendance"
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-2.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Mark Attendance
          </Link>

          <button
            onClick={fetchOverview}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-500/25 transition hover:opacity-95 active:scale-[0.98] disabled:opacity-60"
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
                <h3 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight">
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

      {/* Visual Attendance Distribution Bar */}
      <div className="rounded-2xl border border-white/80 bg-white/90 p-5 shadow-xs">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Attendance Approval Distribution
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

      {/* Quick Action Banner */}
      <div className="overflow-hidden rounded-2xl border border-indigo-100/80 bg-white p-6 shadow-md shadow-indigo-950/5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow-md shadow-violet-500/20">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </span>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Daily Check-In & Check-Out
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
                Open the Attendance panel to Mark In, Mark Out, export CSV, and inspect your full logs.
              </p>
            </div>
          </div>
          <Link
            to="/student/attendance"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-500/25 transition hover:opacity-95"
          >
            Open Attendance
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;