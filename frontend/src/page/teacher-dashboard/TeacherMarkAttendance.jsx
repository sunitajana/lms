import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const TeacherMarkAttendance = () => {
  const [liveTime, setLiveTime] = useState(new Date());
  const [status, setStatus] = useState("absent"); // Default 'absent' যতক্ষণ না MarkIn করছে
  const [markinTime, setMarkinTime] = useState(null);
  const [markoutTime, setMarkoutTime] = useState(null);
  const [totalDuration, setTotalDuration] = useState(null);
  const [loadingAction, setLoadingAction] = useState(false);

  // লোকাল টেস্ট করলে "http://localhost:5000/api/teacher" ব্যবহার করুন
  const BASE_URL = "https://lms-d6s3.onrender.com/api/teacher";

  const storedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      return {};
    }
  })();

  const teacherId = storedUser?._id || "guest";
  const todayKey = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const storageKey = `learnnext_att_${teacherId}_${todayKey}`;

  const getAuthConfig = () => {
    const token = localStorage.getItem("token") || localStorage.getItem("accessToken");
    return {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      withCredentials: true,
    };
  };

  // রিয়েল-টাইম ঘড়ি আপডেট
  useEffect(() => {
    const timer = setInterval(() => setLiveTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // পেজ রিফ্রেশ করলেও আজকের স্ট্যাটাস ধরে রাখা
  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.status) setStatus(parsed.status);
        if (parsed.markinTime) setMarkinTime(parsed.markinTime);
        if (parsed.markoutTime) setMarkoutTime(parsed.markoutTime);
        if (parsed.totalDuration !== undefined) setTotalDuration(parsed.totalDuration);
      } catch {
        // ignore parse error
      }
    }
  }, [storageKey]);

  const saveTodayState = (data) => {
    localStorage.setItem(storageKey, JSON.stringify(data));
  };

  // ১. Mark In হ্যান্ডলার
  const handleMarkIn = async () => {
    try {
      setLoadingAction(true);
      const res = await axios.post(`${BASE_URL}/markin`, {}, getAuthConfig());
      const att = res.data?.attandance || res.data?.existingAttandance || {};

      const inTime =
        att.markin ||
        liveTime.toLocaleTimeString("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        });

      setStatus("present");
      setMarkinTime(inTime);
      saveTodayState({
        status: "present",
        markinTime: inTime,
        markoutTime: att.markout || null,
        totalDuration: att.totalduration || null,
      });

      if (att.markout) {
        setMarkoutTime(att.markout);
        setTotalDuration(att.totalduration);
      }

      toast.success(res.data?.message || "Marked In successfully! Status: Present");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to Mark In");
    } finally {
      setLoadingAction(false);
    }
  };

  // ২. Mark Out হ্যান্ডলার
  const handleMarkOut = async () => {
    try {
      setLoadingAction(true);
      const res = await axios.post(`${BASE_URL}/markout`, {}, getAuthConfig());
      const att = res.data?.attandance || res.data?.existingAttandance || {};

      const outTime =
        att.markout ||
        liveTime.toLocaleTimeString("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        });

      const durationText = att.activeTime
        ? att.activeTime
        : att.totalduration !== undefined
        ? `${att.totalduration} hrs`
        : "Recorded";

      setStatus("present");
      setMarkoutTime(outTime);
      setTotalDuration(durationText);

      saveTodayState({
        status: "present",
        markinTime,
        markoutTime: outTime,
        totalDuration: durationText,
      });

      toast.success(res.data?.message || "Marked Out successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to Mark Out");
    } finally {
      setLoadingAction(false);
    }
  };

  const formattedClock = liveTime.toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  const formattedDate = liveTime.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const isPresent = status === "present";

  return (
    <div className="sunitajana_teacher_attendance_page min-h-screen bg-gradient-to-br from-indigo-50/70 via-slate-50 to-purple-50/60 p-4 sm:p-6 lg:p-8 text-slate-900">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Top Hero Banner Card */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#311042] p-6 sm:p-8 text-white shadow-xl shadow-indigo-950/15">
          {/* Decorative Glow Circles */}
          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-indigo-500/25 blur-2xl"></div>
          <div className="pointer-events-none absolute -bottom-16 -left-12 h-48 w-48 rounded-full bg-fuchsia-500/20 blur-2xl"></div>

          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold tracking-wider text-indigo-200 ring-1 ring-inset ring-white/15">
                <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping"></span>
                INDIAN STANDARD TIME (IST)
              </span>

              <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                {formattedClock}
              </h1>
              <p className="mt-1 text-xs sm:text-sm font-medium text-slate-300">
                {formattedDate}
              </p>
            </div>

            {/* Live Attendance Status Pill */}
            <div className="flex flex-col items-start md:items-end">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Today&apos;s Status
              </span>
              <div
                className={`mt-2 inline-flex items-center gap-2.5 rounded-2xl px-5 py-2.5 text-sm font-extrabold uppercase tracking-wide shadow-lg transition-all duration-300 ${
                  isPresent
                    ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50 shadow-emerald-500/10"
                    : "bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/50 shadow-rose-500/10"
                }`}
              >
                <span
                  className={`h-3 w-3 rounded-full ${
                    isPresent ? "bg-emerald-400 animate-pulse" : "bg-rose-400"
                  }`}
                ></span>
                {isPresent ? "Present" : "Absent"}
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400">
                {isPresent
                  ? "Your attendance is active today"
                  : "Click Mark In below to mark yourself Present"}
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons Card (Mark In & Mark Out) */}
        <div className="rounded-3xl border border-indigo-100/80 bg-white p-6 sm:p-8 shadow-md shadow-indigo-950/5">
          <div className="text-center max-w-md mx-auto">
            <h2 className="text-lg font-extrabold text-slate-900">
              Record Your Daily Shift
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Mark In when you start teaching and Mark Out before logging off for the day.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* MARK IN BUTTON */}
            <button
              type="button"
              onClick={handleMarkIn}
              disabled={loadingAction || isPresent}
              className={`group relative flex flex-col items-center justify-center gap-2 rounded-2xl p-6 text-white transition-all duration-200 ${
                isPresent
                  ? "cursor-not-allowed bg-slate-100 text-slate-400 border border-slate-200"
                  : "cursor-pointer bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-600 shadow-lg shadow-emerald-500/25 hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.99]"
              }`}
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                  isPresent ? "bg-slate-200 text-slate-400" : "bg-white/20 text-white"
                }`}
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
              </div>
              <span className="text-base font-extrabold tracking-wide">
                {isPresent ? "Already Marked In ✓" : loadingAction ? "Processing..." : "Mark In"}
              </span>
              <span className={`text-xs ${isPresent ? "text-slate-400" : "text-emerald-100"}`}>
                {markinTime ? `Checked in at ${markinTime}` : "Start your attendance"}
              </span>
            </button>

            {/* MARK OUT BUTTON */}
            <button
              type="button"
              onClick={handleMarkOut}
              disabled={loadingAction || !isPresent || Boolean(markoutTime)}
              className={`group relative flex flex-col items-center justify-center gap-2 rounded-2xl p-6 transition-all duration-200 ${
                !isPresent || markoutTime
                  ? "cursor-not-allowed bg-slate-100 text-slate-400 border border-slate-200"
                  : "cursor-pointer bg-gradient-to-br from-rose-500 via-pink-600 to-orange-500 text-white shadow-lg shadow-rose-500/25 hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.99]"
              }`}
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                  !isPresent || markoutTime ? "bg-slate-200 text-slate-400" : "bg-white/20 text-white"
                }`}
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </div>
              <span className="text-base font-extrabold tracking-wide">
                {markoutTime
                  ? "Already Marked Out ✓"
                  : loadingAction
                  ? "Processing..."
                  : "Mark Out"}
              </span>
              <span
                className={`text-xs ${
                  !isPresent || markoutTime ? "text-slate-400" : "text-rose-100"
                }`}
              >
                {markoutTime
                  ? `Checked out at ${markoutTime}`
                  : isPresent
                  ? "End your shift & calculate hours"
                  : "Mark In first to enable"}
              </span>
            </button>
          </div>
        </div>

        {/* Today's Session Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Mark In Time
            </p>
            <p className="mt-2 text-xl font-extrabold text-emerald-600">
              {markinTime || "-- : -- : --"}
            </p>
          </div>

          <div className="rounded-2xl border border-rose-100 bg-white p-5 shadow-xs">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Mark Out Time
            </p>
            <p className="mt-2 text-xl font-extrabold text-rose-600">
              {markoutTime || "-- : -- : --"}
            </p>
          </div>

          <div className="rounded-2xl border border-indigo-100 bg-white p-5 shadow-xs">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Active Duration
            </p>
            <p className="mt-2 text-xl font-extrabold text-indigo-600">
              {totalDuration || (isPresent ? "In Progress..." : "0 hrs")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherMarkAttendance;