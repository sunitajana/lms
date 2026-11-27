import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const TeacherMarkAttendance = () => {
  const [liveTime, setLiveTime] = useState(new Date());
  const [status, setStatus] = useState("absent"); // Default 'absent' যতক্ষণ না MarkIn করছে
  const [markinTime, setMarkinTime] = useState(null);
  const [markinTimestamp, setMarkinTimestamp] = useState(null);
  const [markoutTime, setMarkoutTime] = useState(null);
  const [totalDuration, setTotalDuration] = useState(null);
  const [liveElapsed, setLiveElapsed] = useState("00:00:00");
  const [progressPercent, setProgressPercent] = useState(0);
  const [loadingAction, setLoadingAction] = useState(false);

  const BASE_URL = "https://lms-d6s3.onrender.com/api/teacher";

  const storedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      return {};
    }
  })();

  const teacherName = storedUser?.name || storedUser?.username || "Instructor";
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

  // রিয়েল-টাইম ঘড়ি + সার্কুলার রিং প্রগ্রেস আপডেট (8-hour target shift visual)
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setLiveTime(now);

      if (status === "present" && markinTimestamp && !markoutTime) {
        const diff = Math.max(0, now.getTime() - markinTimestamp);
        const hrs = String(Math.floor(diff / (1000 * 60 * 60))).padStart(2, "0");
        const mins = String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, "0");
        const secs = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");
        setLiveElapsed(`${hrs}:${mins}:${secs}`);

        // Visual ring progress (max 8 hours = 28800000 ms, min 12% so ring stays visible)
        const pct = Math.min(100, Math.max(12, Math.round((diff / 28800000) * 100)));
        setProgressPercent(pct);
      } else if (markoutTime) {
        setProgressPercent(100);
      } else {
        setProgressPercent(0);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [status, markinTimestamp, markoutTime]);

  // পেজ রিফ্রেশ করলেও আজকের ডেটা ধরে রাখা
  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.status) setStatus(parsed.status);
        if (parsed.markinTime) setMarkinTime(parsed.markinTime);
        if (parsed.markinTimestamp) setMarkinTimestamp(parsed.markinTimestamp);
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

      const nowTs = Date.now();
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
      setMarkinTimestamp(nowTs);
      setProgressPercent(15);

      const newState = {
        status: "present",
        markinTime: inTime,
        markinTimestamp: nowTs,
        markoutTime: att.markout || null,
        totalDuration: att.totalduration ?? null,
      };

      if (att.markout) {
        setMarkoutTime(att.markout);
        setProgressPercent(100);
        setTotalDuration(
          att.activeTime ||
            (att.totalduration !== undefined ? `${att.totalduration} hrs` : "Recorded")
        );
      }

      saveTodayState(newState);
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
        : att.totalduration !== undefined && att.totalduration !== null
        ? `${att.totalduration} hrs`
        : liveElapsed;

      setStatus("present");
      setMarkoutTime(outTime);
      setTotalDuration(durationText);
      setProgressPercent(100);

      saveTodayState({
        status: "present",
        markinTime,
        markinTimestamp,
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
    month: "short",
    year: "numeric",
  });

  const isPresent = status === "present";
  const isShiftCompleted = isPresent && Boolean(markoutTime);

  // SVG Ring Calculations
  const radius = 78;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  return (
    <div
      style={{
        background: "radial-gradient(circle at top right, #1E1B4B 0%, #090D16 48%, #050811 100%)",
      }}
      className="sunitajana_unique_attendance min-h-screen p-4 sm:p-6 lg:p-8 text-white"
    >
      <div className="mx-auto max-w-6xl space-y-6">
        {/* =========================================================
            1. TOP FLOATING GLASS HEADER BAR
           ========================================================= */}
        <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.04] px-6 py-4 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <div
              style={{
                background: "linear-gradient(135deg, #6366F1 0%, #06B6D4 100%)",
              }}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-base font-extrabold text-white shadow-lg shadow-indigo-500/25"
            >
              {teacherName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                  Welcome back, {teacherName}
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                  IST Live
                </span>
              </div>
              <p className="text-xs text-slate-400">{formattedDate}</p>
            </div>
          </div>

          {/* Right Live Clock & Status Pill */}
          <div className="flex items-center justify-between gap-4 sm:justify-end">
            <div className="text-left sm:text-right">
              <span className="block text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Current Time
              </span>
              <span className="font-mono text-lg sm:text-xl font-extrabold text-cyan-300">
                {formattedClock}
              </span>
            </div>

            <div className="h-8 w-[1px] bg-white/10"></div>

            <div
              style={
                isPresent
                  ? { background: "linear-gradient(135deg, #10B981 0%, #059669 100%)" }
                  : { background: "linear-gradient(135deg, #F43F5E 0%, #E11D48 100%)" }
              }
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg"
            >
              <span className="h-2 w-2 rounded-full bg-white animate-ping"></span>
              {isPresent ? "Present" : "Absent"}
            </div>
          </div>
        </div>

        {/* =========================================================
            2. ASYMMETRIC BENTO GRID (LEFT RING + RIGHT ACTION STUDIO)
           ========================================================= */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT BENTO CARD (5 cols): CIRCULAR SHIFT TIMER RING */}
          <div className="relative flex flex-col items-center justify-between overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-7 text-center shadow-2xl backdrop-blur-xl lg:col-span-5">
            {/* Subtle Glow */}
            <div className="pointer-events-none absolute -top-20 h-48 w-48 rounded-full bg-indigo-500/20 blur-3xl"></div>

            <div className="w-full flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-widest text-indigo-300">
                Shift Telemetry
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                  isShiftCompleted
                    ? "bg-indigo-500/20 text-indigo-200 border border-indigo-400/30"
                    : isPresent
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                    : "bg-rose-500/20 text-rose-300 border border-rose-400/30"
                }`}
              >
                {isShiftCompleted ? "Completed" : isPresent ? "In Progress" : "Not Started"}
              </span>
            </div>

            {/* Circular Radial Progress Ring */}
            <div className="relative my-6 flex items-center justify-center">
              <svg className="h-48 w-48 -rotate-90 transform" viewBox="0 0 180 180">
                <defs>
                  <linearGradient id="sunitajanaRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={isPresent ? "#10B981" : "#F43F5E"} />
                    <stop offset="50%" stopColor="#06B6D4" />
                    <stop offset="100%" stopColor="#8B5CF6" />
                  </linearGradient>
                </defs>
                {/* Background Track */}
                <circle
                  cx="90"
                  cy="90"
                  r={radius}
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="12"
                  fill="transparent"
                />
                {/* Animated Progress Arc */}
                <circle
                  cx="90"
                  cy="90"
                  r={radius}
                  stroke="url(#sunitajanaRingGrad)"
                  strokeWidth="12"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                  className="transition-all duration-700 ease-out"
                />
              </svg>

              {/* Center Readout Inside Ring */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  {totalDuration ? "Total Logged" : "Active Timer"}
                </span>
                <span className="mt-1 font-mono text-2xl font-extrabold tracking-tight text-white">
                  {totalDuration || (isPresent ? liveElapsed : "00:00:00")}
                </span>
                <span
                  className={`mt-1 text-[11px] font-bold ${
                    isPresent ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {isPresent ? "● Status: Present" : "● Status: Absent"}
                </span>
              </div>
            </div>

            {/* Bottom Mini Stats Inside Left Card */}
            <div className="grid w-full grid-cols-2 gap-3 border-t border-white/10 pt-4 text-left">
              <div className="rounded-xl bg-white/[0.04] p-3">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  Mark In
                </span>
                <span className="mt-0.5 block font-mono text-xs font-extrabold text-white">
                  {markinTime || "-- : -- : --"}
                </span>
              </div>
              <div className="rounded-xl bg-white/[0.04] p-3">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-rose-300">
                  Mark Out
                </span>
                <span className="mt-0.5 block font-mono text-xs font-extrabold text-white">
                  {markoutTime || "-- : -- : --"}
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT BENTO CARD (7 cols): ACTION CONSOLE & SHIFT TIMELINE */}
          <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-8 shadow-2xl backdrop-blur-xl lg:col-span-7">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-indigo-200">
                Attendance Control Deck
              </span>
              <h2 className="mt-3 text-xl sm:text-2xl font-extrabold text-white">
                Manage Your Daily Attendance
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-400">
                Your attendance remains <span className="font-bold text-rose-400">Absent</span> until you check in. Click <span className="font-bold text-emerald-400">Mark In</span> to begin your session.
              </p>

              {/* Action Buttons Grid */}
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* MARK IN BUTTON */}
                <button
                  type="button"
                  onClick={handleMarkIn}
                  disabled={loadingAction || isPresent}
                  style={
                    !isPresent
                      ? { background: "linear-gradient(135deg, #10B981 0%, #0D9488 100%)" }
                      : { background: "rgba(16, 185, 129, 0.12)" }
                  }
                  className={`group relative flex flex-col items-start justify-between rounded-2xl p-5 text-left transition-all duration-200 ${
                    isPresent
                      ? "cursor-default border border-emerald-400/40"
                      : "cursor-pointer shadow-lg shadow-emerald-600/25 hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98]"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                        isPresent ? "bg-emerald-500 text-white" : "bg-white/20 text-white"
                      }`}
                    >
                      {isPresent ? (
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                        </svg>
                      )}
                    </div>
                    <span className="rounded-full bg-black/25 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      Step 01
                    </span>
                  </div>

                  <div className="mt-5">
                    <span className="block text-base font-extrabold text-white">
                      {isPresent
                        ? "Marked In ✓"
                        : loadingAction
                        ? "Processing..."
                        : "Mark In"}
                    </span>
                    <span className="mt-0.5 block text-xs font-medium text-emerald-100/90">
                      {markinTime ? `Logged at ${markinTime}` : "Start shift & set Present"}
                    </span>
                  </div>
                </button>

                {/* MARK OUT BUTTON */}
                <button
                  type="button"
                  onClick={handleMarkOut}
                  disabled={loadingAction || !isPresent || Boolean(markoutTime)}
                  style={
                    markoutTime
                      ? { background: "rgba(99, 102, 241, 0.14)" }
                      : !isPresent
                      ? { background: "rgba(255, 255, 255, 0.03)" }
                      : { background: "linear-gradient(135deg, #F43F5E 0%, #EA580C 100%)" }
                  }
                  className={`group relative flex flex-col items-start justify-between rounded-2xl p-5 text-left transition-all duration-200 ${
                    markoutTime
                      ? "cursor-default border border-indigo-400/40"
                      : !isPresent
                      ? "cursor-not-allowed border border-dashed border-white/15 opacity-60"
                      : "cursor-pointer shadow-lg shadow-rose-600/25 hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98]"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                        markoutTime
                          ? "bg-indigo-500 text-white"
                          : !isPresent
                          ? "bg-white/10 text-slate-400"
                          : "bg-white/20 text-white"
                      }`}
                    >
                      {markoutTime ? (
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                      )}
                    </div>
                    <span className="rounded-full bg-black/25 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      Step 02
                    </span>
                  </div>

                  <div className="mt-5">
                    <span className="block text-base font-extrabold text-white">
                      {markoutTime
                        ? "Marked Out ✓"
                        : loadingAction
                        ? "Processing..."
                        : "Mark Out"}
                    </span>
                    <span className="mt-0.5 block text-xs font-medium text-slate-200/90">
                      {markoutTime
                        ? `Logged at ${markoutTime}`
                        : isPresent
                        ? "End shift & save hours"
                        : "Requires Mark In first"}
                    </span>
                  </div>
                </button>
              </div>
            </div>

            {/* Bottom Interactive Shift Activity Feed */}
            <div className="mt-7 rounded-2xl border border-white/10 bg-black/25 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Today&apos;s Activity Log
              </p>
              <div className="mt-3 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-300">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isPresent ? "bg-emerald-400" : "bg-slate-600"
                      }`}
                    ></span>
                    Morning Shift Check-In
                  </span>
                  <span className="font-mono font-bold text-emerald-300">
                    {markinTime || "Pending"}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-300">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        markoutTime ? "bg-rose-400" : isPresent ? "bg-cyan-400 animate-ping" : "bg-slate-600"
                      }`}
                    ></span>
                    Evening Shift Check-Out
                  </span>
                  <span className="font-mono font-bold text-rose-300">
                    {markoutTime || (isPresent ? "Active Session" : "Pending")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherMarkAttendance;