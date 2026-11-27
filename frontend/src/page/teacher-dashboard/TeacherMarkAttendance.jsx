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
  const [liveElapsed, setLiveElapsed] = useState("00h : 00m : 00s");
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

  // রিয়েল-টাইম ঘড়ি + লাইভ শিফট টাইমার আপডেট
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setLiveTime(now);

      if (status === "present" && markinTimestamp && !markoutTime) {
        const diff = Math.max(0, now.getTime() - markinTimestamp);
        const hrs = String(Math.floor(diff / (1000 * 60 * 60))).padStart(2, "0");
        const mins = String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, "0");
        const secs = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");
        setLiveElapsed(`${hrs}h : ${mins}m : ${secs}s`);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [status, markinTimestamp, markoutTime]);

  // পেজ রিফ্রেশ করলেও আজকের স্ট্যাটাস ধরে রাখা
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

      const newState = {
        status: "present",
        markinTime: inTime,
        markinTimestamp: nowTs,
        markoutTime: att.markout || null,
        totalDuration: att.totalduration ?? null,
      };

      if (att.markout) {
        setMarkoutTime(att.markout);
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
    month: "long",
    year: "numeric",
  });

  const isPresent = status === "present";
  const isShiftCompleted = isPresent && Boolean(markoutTime);

  return (
    <div className="sunitajana_teacher_attendance_page min-h-screen bg-gradient-to-br from-indigo-50/80 via-slate-50 to-purple-50/70 p-4 sm:p-6 lg:p-8 text-slate-900">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* =========================================================
            1. PREMIUM HERO CLOCK & LIVE STATUS BANNER
           ========================================================= */}
        <div className="relative overflow-hidden rounded-3xl border border-indigo-900/40 bg-gradient-to-r from-[#0B1120] via-[#17153B] to-[#2E1065] p-6 sm:p-8 text-white shadow-xl shadow-indigo-950/15">
          {/* Decorative Ambient Glows */}
          <div className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full bg-indigo-500/25 blur-3xl"></div>
          <div className="pointer-events-none absolute -bottom-16 left-1/4 h-48 w-48 rounded-full bg-fuchsia-500/20 blur-3xl"></div>

          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            {/* Left: Greeting + High-Contrast Glowing Clock */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-300 ring-1 ring-inset ring-white/15 backdrop-blur-md">
                  <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping"></span>
                  Indian Standard Time (IST)
                </span>
                <span className="text-xs font-medium text-indigo-200/80">
                  Welcome, {teacherName}
                </span>
              </div>

              {/* Crystal Clear White-Cyan Gradient Time */}
              <div className="pt-1">
                <h1 className="bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text font-mono text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl drop-shadow-xs">
                  {formattedClock}
                </h1>
              </div>

              <p className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-300">
                <svg className="h-4 w-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {formattedDate}
              </p>
            </div>

            {/* Right: Today's Attendance Status Card */}
            <div className="flex flex-col items-start rounded-2xl border border-white/10 bg-white/[0.06] p-4 sm:p-5 backdrop-blur-md md:items-end">
              <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-300">
                Today&apos;s Attendance Status
              </span>

              <div
                className={`mt-2.5 inline-flex items-center gap-2.5 rounded-xl px-5 py-2 text-sm font-extrabold uppercase tracking-wider shadow-lg transition-all duration-300 ${
                  isPresent
                    ? "bg-emerald-500/25 text-emerald-300 ring-1 ring-emerald-400/50"
                    : "bg-rose-500/25 text-rose-300 ring-1 ring-rose-400/50"
                }`}
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    isPresent ? "bg-emerald-400 animate-pulse" : "bg-rose-400"
                  }`}
                ></span>
                {isPresent ? "Present" : "Absent"}
              </div>

              <p className="mt-2 text-[11px] font-medium text-slate-300">
                {isShiftCompleted
                  ? "Today's shift has been recorded"
                  : isPresent
                  ? "Your shift is currently active"
                  : "Mark In below to mark yourself Present"}
              </p>
            </div>
          </div>
        </div>

        {/* =========================================================
            2. SHIFT ACTION CONSOLE (HIGH CONTRAST & INTERACTIVE)
           ========================================================= */}
        <div className="rounded-3xl border border-indigo-100/90 bg-white p-6 sm:p-8 shadow-md shadow-indigo-950/5">
          {/* Header + Step Progress */}
          <div className="flex flex-col items-center text-center">
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-indigo-600">
              Daily Shift Console
            </span>
            <h2 className="mt-2 text-xl font-extrabold text-slate-900">
              Record Your Daily Shift
            </h2>
            <p className="mt-1 max-w-md text-xs text-slate-500">
              Mark In when you start teaching and Mark Out before logging off for the day.
            </p>

            {/* 3-Step Visual Progress Bar */}
            <div className="mt-6 flex w-full max-w-lg items-center justify-between text-xs font-bold">
              <div className="flex items-center gap-2">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold ${
                    isPresent
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "bg-indigo-600 text-white ring-4 ring-indigo-100"
                  }`}
                >
                  {isPresent ? "✓" : "1"}
                </span>
                <span className={isPresent ? "text-emerald-700" : "text-indigo-700"}>
                  Mark In
                </span>
              </div>

              <div
                className={`mx-3 h-1 flex-1 rounded-full transition-all duration-500 ${
                  isPresent ? "bg-emerald-500" : "bg-slate-200"
                }`}
              />

              <div className="flex items-center gap-2">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold ${
                    isShiftCompleted
                      ? "bg-emerald-600 text-white"
                      : isPresent
                      ? "bg-indigo-600 text-white ring-4 ring-indigo-100 animate-pulse"
                      : "bg-slate-200 text-slate-500"
                  }`}
                >
                  {isShiftCompleted ? "✓" : "2"}
                </span>
                <span className={isPresent ? "text-indigo-700" : "text-slate-400"}>
                  Active Shift
                </span>
              </div>

              <div
                className={`mx-3 h-1 flex-1 rounded-full transition-all duration-500 ${
                  isShiftCompleted ? "bg-emerald-500" : "bg-slate-200"
                }`}
              />

              <div className="flex items-center gap-2">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold ${
                    isShiftCompleted
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "bg-slate-200 text-slate-500"
                  }`}
                >
                  {isShiftCompleted ? "✓" : "3"}
                </span>
                <span className={isShiftCompleted ? "text-emerald-700" : "text-slate-400"}>
                  Mark Out
                </span>
              </div>
            </div>
          </div>

          {/* 2 Action Cards (Mark In & Mark Out) */}
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* CARD 1: MARK IN */}
            <button
              type="button"
              onClick={handleMarkIn}
              disabled={loadingAction || isPresent}
              className={`group relative flex flex-col items-center justify-center gap-2.5 rounded-2xl p-6 transition-all duration-200 ${
                isPresent
                  ? "cursor-default border-2 border-emerald-200/80 bg-gradient-to-br from-emerald-50/90 to-teal-50/70 text-emerald-900"
                  : "cursor-pointer bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-600 text-white shadow-lg shadow-emerald-500/25 hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.99]"
              }`}
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-xs ${
                  isPresent
                    ? "bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/30"
                    : "bg-white/20 text-white"
                }`}
              >
                {isPresent ? (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                  </svg>
                )}
              </div>

              <span
                className={`text-base font-extrabold tracking-wide ${
                  isPresent ? "text-emerald-800" : "text-white"
                }`}
              >
                {isPresent
                  ? "Already Marked In ✓"
                  : loadingAction
                  ? "Recording Mark In..."
                  : "Mark In Now"}
              </span>

              <span
                className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                  isPresent
                    ? "bg-emerald-600/10 text-emerald-700"
                    : "bg-black/15 text-emerald-50"
                }`}
              >
                {markinTime ? `Checked in at ${markinTime}` : "Click to start today's shift"}
              </span>
            </button>

            {/* CARD 2: MARK OUT */}
            <button
              type="button"
              onClick={handleMarkOut}
              disabled={loadingAction || !isPresent || Boolean(markoutTime)}
              className={`group relative flex flex-col items-center justify-center gap-2.5 rounded-2xl p-6 transition-all duration-200 ${
                markoutTime
                  ? "cursor-default border-2 border-indigo-200/80 bg-gradient-to-br from-indigo-50/90 to-violet-50/70 text-indigo-950"
                  : !isPresent
                  ? "cursor-not-allowed border border-slate-200 bg-slate-50/90 text-slate-400"
                  : "cursor-pointer bg-gradient-to-br from-rose-500 via-pink-600 to-orange-500 text-white shadow-lg shadow-rose-500/25 hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.99]"
              }`}
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-xs ${
                  markoutTime
                    ? "bg-indigo-500/15 text-indigo-700 ring-1 ring-indigo-500/30"
                    : !isPresent
                    ? "bg-slate-200/80 text-slate-400"
                    : "bg-white/20 text-white"
                }`}
              >
                {markoutTime ? (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                )}
              </div>

              <span
                className={`text-base font-extrabold tracking-wide ${
                  markoutTime
                    ? "text-indigo-900"
                    : !isPresent
                    ? "text-slate-500"
                    : "text-white"
                }`}
              >
                {markoutTime
                  ? "Already Marked Out ✓"
                  : loadingAction
                  ? "Recording Mark Out..."
                  : "Mark Out Now"}
              </span>

              <span
                className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                  markoutTime
                    ? "bg-indigo-600/10 text-indigo-700"
                    : !isPresent
                    ? "bg-slate-200/70 text-slate-500"
                    : "bg-black/15 text-rose-50"
                }`}
              >
                {markoutTime
                  ? `Checked out at ${markoutTime}`
                  : isPresent
                  ? "Click to end shift & calculate hours"
                  : "Mark In first to unlock"}
              </span>
            </button>
          </div>
        </div>

        {/* =========================================================
            3. TODAY'S SESSION SUMMARY CARDS
           ========================================================= */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {/* Mark In Summary */}
          <div className="relative overflow-hidden rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs transition hover:shadow-md">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Mark In Time
              </p>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14" />
                </svg>
              </span>
            </div>
            <p className="mt-3 font-mono text-xl font-extrabold text-emerald-600">
              {markinTime || "-- : -- : --"}
            </p>
            <p className="mt-1 text-[11px] font-medium text-slate-400">
              {markinTime ? "Morning check-in recorded" : "Waiting for check-in"}
            </p>
          </div>

          {/* Mark Out Summary */}
          <div className="relative overflow-hidden rounded-2xl border border-rose-100 bg-white p-5 shadow-xs transition hover:shadow-md">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Mark Out Time
              </p>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7" />
                </svg>
              </span>
            </div>
            <p className="mt-3 font-mono text-xl font-extrabold text-rose-600">
              {markoutTime || "-- : -- : --"}
            </p>
            <p className="mt-1 text-[11px] font-medium text-slate-400">
              {markoutTime ? "Shift checkout completed" : "Pending checkout"}
            </p>
          </div>

          {/* Active Duration Summary */}
          <div className="relative overflow-hidden rounded-2xl border border-indigo-100 bg-white p-5 shadow-xs transition hover:shadow-md">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Active Duration
              </p>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </span>
            </div>
            <p className="mt-3 font-mono text-xl font-extrabold text-indigo-600">
              {totalDuration || (isPresent ? liveElapsed : "0.00 hrs")}
            </p>
            <p className="mt-1 text-[11px] font-medium text-slate-400">
              {totalDuration
                ? "Total verified shift hours"
                : isPresent
                ? "Live timer running..."
                : "Starts once you Mark In"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}; 

export default TeacherMarkAttendance;