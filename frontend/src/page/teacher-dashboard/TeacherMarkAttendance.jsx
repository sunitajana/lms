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

  // রিয়েল-টাইম ঘড়ি + লাইভ শিফট টাইমার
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
    <div
      style={{
        background: "linear-gradient(135deg, #090D16 0%, #111827 50%, #17153B 100%)",
      }}
      className="sunitajana_aurora_attendance min-h-screen p-4 sm:p-6 lg:p-8 text-white"
    >
      <div className="mx-auto max-w-5xl space-y-6">
        {/* =========================================================
            1. AURORA GLASS HERO BANNER (CLOCK & LIVE STATUS)
           ========================================================= */}
        <div
          style={{
            background:
              "linear-gradient(135deg, rgba(79, 70, 229, 0.22) 0%, rgba(124, 58, 237, 0.18) 50%, rgba(6, 182, 212, 0.16) 100%)",
          }}
          className="relative overflow-hidden rounded-3xl border border-white/15 p-6 sm:p-8 shadow-2xl backdrop-blur-xl"
        >
          {/* Neon Glow Orbs */}
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-fuchsia-500/25 blur-3xl"></div>
          <div className="pointer-events-none absolute -bottom-16 -left-12 h-56 w-56 rounded-full bg-cyan-400/20 blur-3xl"></div>

          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            {/* Left: Digital Clock & Greeting */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-200">
                  <span className="h-2 w-2 rounded-full bg-cyan-300 animate-ping"></span>
                  Indian Standard Time (IST)
                </span>
                <span className="rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold text-indigo-100">
                  👋 {teacherName}
                </span>
              </div>

              <h1 className="font-mono text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                {formattedClock}
              </h1>

              <p className="flex items-center gap-2 text-xs sm:text-sm font-medium text-indigo-200">
                <svg className="h-4 w-4 text-cyan-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {formattedDate}
              </p>
            </div>

            {/* Right: Glowing Attendance Status Pill */}
            <div className="flex flex-col items-start rounded-2xl border border-white/15 bg-black/30 p-5 backdrop-blur-md md:items-end">
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-300">
                Today&apos;s Attendance Status
              </span>

              <div
                style={
                  isPresent
                    ? { background: "linear-gradient(135deg, #10B981 0%, #059669 100%)" }
                    : { background: "linear-gradient(135deg, #F43F5E 0%, #E11D48 100%)" }
                }
                className="mt-2.5 inline-flex items-center gap-2.5 rounded-xl px-6 py-2.5 text-sm font-extrabold uppercase tracking-wider text-white shadow-lg"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-white animate-pulse"></span>
                {isPresent ? "Present" : "Absent"}
              </div>

              <p className="mt-2.5 text-xs font-medium text-indigo-200">
                {isShiftCompleted
                  ? "Shift completed & logged for today"
                  : isPresent
                  ? "Your shift is currently active"
                  : "Click Mark In below to mark yourself Present"}
              </p>
            </div>
          </div>
        </div>

        {/* =========================================================
            2. VIBRANT FULL-GRADIENT SUMMARY METRIC CARDS
           ========================================================= */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {/* Card 1: Check-In Time (Emerald-Teal Gradient) */}
          <div
            style={{
              background: "linear-gradient(135deg, #059669 0%, #0D9488 55%, #0891B2 100%)",
            }}
            className="relative overflow-hidden rounded-2xl p-5 text-white shadow-lg shadow-emerald-950/40 transition hover:-translate-y-1"
          >
            <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/15 blur-md"></div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-100">
                Check-In Time
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-white">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14" />
                </svg>
              </span>
            </div>
            <p className="mt-3 font-mono text-2xl font-extrabold text-white">
              {markinTime || "-- : -- : --"}
            </p>
            <span className="mt-2.5 inline-block rounded-full bg-black/20 px-3 py-0.5 text-[11px] font-semibold text-white">
              {markinTime ? "Verified IST Check-In" : "Awaiting Mark In"}
            </span>
          </div>

          {/* Card 2: Check-Out Time (Sunset Coral-Rose Gradient) */}
          <div
            style={{
              background: "linear-gradient(135deg, #E11D48 0%, #DB2777 55%, #EA580C 100%)",
            }}
            className="relative overflow-hidden rounded-2xl p-5 text-white shadow-lg shadow-rose-950/40 transition hover:-translate-y-1"
          >
            <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/15 blur-md"></div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-100">
                Check-Out Time
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-white">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7" />
                </svg>
              </span>
            </div>
            <p className="mt-3 font-mono text-2xl font-extrabold text-white">
              {markoutTime || "-- : -- : --"}
            </p>
            <span className="mt-2.5 inline-block rounded-full bg-black/20 px-3 py-0.5 text-[11px] font-semibold text-white">
              {markoutTime ? "Verified IST Check-Out" : "Awaiting Mark Out"}
            </span>
          </div>

          {/* Card 3: Active Shift Duration (Royal Indigo-Violet Gradient) */}
          <div
            style={{
              background: "linear-gradient(135deg, #4F46E5 0%, #7C3AED 55%, #9333EA 100%)",
            }}
            className="relative overflow-hidden rounded-2xl p-5 text-white shadow-lg shadow-indigo-950/40 transition hover:-translate-y-1"
          >
            <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/15 blur-md"></div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-100">
                Active Shift Duration
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-white">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </span>
            </div>
            <p className="mt-3 font-mono text-2xl font-extrabold text-white">
              {totalDuration || (isPresent ? liveElapsed : "0.00 hrs")}
            </p>
            <span className="mt-2.5 inline-block rounded-full bg-black/20 px-3 py-0.5 text-[11px] font-semibold text-white">
              {totalDuration
                ? "Total Working Hours"
                : isPresent
                ? "Live Timer Running..."
                : "Starts on Mark In"}
            </span>
          </div>
        </div>

        {/* =========================================================
            3. DARK GLASS SHIFT ACTION CONSOLE (MARK IN & MARK OUT)
           ========================================================= */}
        <div className="rounded-3xl border border-white/15 bg-white/[0.05] p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
          <div className="text-center">
            <span className="inline-block rounded-full border border-indigo-400/30 bg-indigo-500/20 px-4 py-1 text-[11px] font-bold uppercase tracking-wider text-indigo-200">
              Daily Shift Console
            </span>
            <h2 className="mt-2.5 text-xl sm:text-2xl font-extrabold text-white">
              Record Your Daily Shift
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-300">
              Mark In when you start teaching and Mark Out before logging off for the day.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* MARK IN BUTTON */}
            <button
              type="button"
              onClick={handleMarkIn}
              disabled={loadingAction || isPresent}
              style={
                !isPresent
                  ? { background: "linear-gradient(135deg, #10B981 0%, #059669 100%)" }
                  : { background: "rgba(16, 185, 129, 0.14)" }
              }
              className={`flex flex-col items-center justify-center gap-3 rounded-2xl p-6 transition-all duration-200 ${
                isPresent
                  ? "cursor-default border-2 border-emerald-400/50 text-emerald-200"
                  : "cursor-pointer text-white shadow-xl shadow-emerald-600/30 hover:-translate-y-1 hover:brightness-110 active:scale-[0.98]"
              }`}
            >
              <div
                className={`flex h-13 w-13 items-center justify-center rounded-2xl ${
                  isPresent
                    ? "bg-emerald-500 text-white shadow-md"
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

              <span className="text-base font-extrabold tracking-wide text-white">
                {isPresent
                  ? "Already Marked In ✓"
                  : loadingAction
                  ? "Processing..."
                  : "Mark In Now"}
              </span>

              <span
                className={`rounded-full px-4 py-1 text-xs font-bold ${
                  isPresent
                    ? "bg-emerald-500/25 text-emerald-200"
                    : "bg-black/25 text-white"
                }`}
              >
                {markinTime ? `Checked in at ${markinTime}` : "Start your attendance"}
              </span>
            </button>

            {/* MARK OUT BUTTON */}
            <button
              type="button"
              onClick={handleMarkOut}
              disabled={loadingAction || !isPresent || Boolean(markoutTime)}
              style={
                markoutTime
                  ? { background: "rgba(99, 102, 241, 0.16)" }
                  : !isPresent
                  ? { background: "rgba(255, 255, 255, 0.04)" }
                  : { background: "linear-gradient(135deg, #F43F5E 0%, #EA580C 100%)" }
              }
              className={`flex flex-col items-center justify-center gap-3 rounded-2xl p-6 transition-all duration-200 ${
                markoutTime
                  ? "cursor-default border-2 border-indigo-400/50 text-indigo-200"
                  : !isPresent
                  ? "cursor-not-allowed border border-dashed border-white/20 text-slate-400"
                  : "cursor-pointer text-white shadow-xl shadow-rose-600/30 hover:-translate-y-1 hover:brightness-110 active:scale-[0.98]"
              }`}
            >
              <div
                className={`flex h-13 w-13 items-center justify-center rounded-2xl ${
                  markoutTime
                    ? "bg-indigo-500 text-white shadow-md"
                    : !isPresent
                    ? "bg-white/10 text-slate-400"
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
                  !isPresent && !markoutTime ? "text-slate-300" : "text-white"
                }`}
              >
                {markoutTime
                  ? "Already Marked Out ✓"
                  : loadingAction
                  ? "Processing..."
                  : "Mark Out Now"}
              </span>

              <span
                className={`rounded-full px-4 py-1 text-xs font-bold ${
                  markoutTime
                    ? "bg-indigo-500/25 text-indigo-200"
                    : !isPresent
                    ? "bg-white/10 text-slate-400"
                    : "bg-black/25 text-white"
                }`}
              >
                {markoutTime
                  ? `Checked out at ${markoutTime}`
                  : isPresent
                  ? "End shift & calculate hours"
                  : "Mark In first to enable"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherMarkAttendance;