import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const StudentDashboard = () => {
  const [today, setToday] = useState(null);
  const [markedIn, setMarkedIn] = useState(false);
  const [totalDays, setTotalDays] = useState(0);
  const [totalHours, setTotalHours] = useState("0.00");

  const BASE_URL = "https://lms-d6s3.onrender.com/api/student";

  const getAuthConfig = () => {
    const token =
      localStorage.getItem("token") || localStorage.getItem("accessToken");
    return {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      withCredentials: true,
    };
  };

  useEffect(() => {
    const loadOverview = async () => {
      try {
        const [todayRes, historyRes] = await Promise.all([
          axios.get(`${BASE_URL}/today-attendance`, getAuthConfig()),
          axios.get(`${BASE_URL}/getAttandanceHistroy`, getAuthConfig()),
        ]);
        setMarkedIn(Boolean(todayRes.data?.markedIn));
        setToday(todayRes.data?.attandance || null);

        const list = historyRes.data?.Attendance || [];
        setTotalDays(list.length);
        const hrs = list.reduce(
          (sum, item) => sum + (Number(item.totalduration) || 0),
          0
        );
        setTotalHours(hrs.toFixed(2));
      } catch (err) {
        console.error("Dashboard overview error:", err);
      }
    };
    loadOverview();
  }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="rounded-2xl border border-white/80 bg-white/90 p-6 shadow-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-0.5 text-[11px] font-bold text-white">
          LEARNNEXT PRO
        </span>
        <h1 className="mt-2 text-3xl font-extrabold bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
          Student Dashboard
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          Welcome back! Check your daily status and attendance summary.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div
          className={`rounded-2xl bg-gradient-to-br p-5 text-white shadow-lg ${
            markedIn
              ? "from-emerald-500 via-teal-600 to-cyan-700 shadow-emerald-500/25"
              : "from-amber-500 via-orange-500 to-rose-500 shadow-orange-500/25"
          }`}
        >
          <p className="text-xs font-semibold uppercase text-white/80">
            Today's Status
          </p>
          <h3 className="mt-2 text-2xl font-extrabold">
            {markedIn ? (today?.status || "Present").toUpperCase() : "ABSENT"}
          </h3>
          <p className="mt-3 text-[11px] font-semibold bg-black/20 inline-block px-2.5 py-0.5 rounded-full">
            {markedIn ? `Marked In: ${today?.markin || "-"}` : "Not Marked In Yet"}
          </p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-5 text-white shadow-lg shadow-indigo-500/25">
          <p className="text-xs font-semibold uppercase text-white/80">
            Total Days Logged
          </p>
          <h3 className="mt-2 text-2xl font-extrabold">{totalDays}</h3>
          <p className="mt-3 text-[11px] font-semibold bg-black/20 inline-block px-2.5 py-0.5 rounded-full">
            Attendance Records
          </p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-blue-600 via-sky-500 to-cyan-500 p-5 text-white shadow-lg shadow-sky-500/25">
          <p className="text-xs font-semibold uppercase text-white/80">
            Total Active Hours
          </p>
          <h3 className="mt-2 text-2xl font-extrabold">{totalHours} hrs</h3>
          <p className="mt-3 text-[11px] font-semibold bg-black/20 inline-block px-2.5 py-0.5 rounded-full">
            Cumulative Time
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-indigo-100/80 bg-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">
            Daily Attendance (MarkIn & MarkOut)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Go to the Attendance page to Mark In, Mark Out, and view your full history table.
          </p>
        </div>
        <Link
          to="/student/attendance"
          className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-500/25 hover:opacity-95 transition"
        >
          Go to Attendance
        </Link>
      </div>
    </div>
  );
};

export default StudentDashboard;