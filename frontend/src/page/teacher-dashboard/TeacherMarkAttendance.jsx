import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const TeacherMarkAttendance = () => {
  const [liveTime, setLiveTime] = useState(new Date());
  const [status, setStatus] = useState("absent"); // Default 'absent'
  const [markinTime, setMarkinTime] = useState(null);
  const [markinTimestamp, setMarkinTimestamp] = useState(null);
  const [markoutTime, setMarkoutTime] = useState(null);
  const [totalDuration, setTotalDuration] = useState(null);
  const [liveElapsed, setLiveElapsed] = useState("00h 00m 00s");
  const [loadingPage, setLoadingPage] = useState(true);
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
  const teacherEmail = storedUser?.email || "instructor@learnnext.com";
  const currentUserId = storedUser?._id || storedUser?.id || "";

  const getAuthConfig = () => {
    const token = localStorage.getItem("token") || localStorage.getItem("accessToken");
    return {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      withCredentials: true,
    };
  };

  // Helper to format milliseconds into "00h 00m 00s"
  const formatMillisecondsToHMS = (ms) => {
    const safeMs = Math.max(0, ms);
    const hrs = String(Math.floor(safeMs / (1000 * 60 * 60))).padStart(2, "0");
    const mins = String(Math.floor((safeMs / (1000 * 60)) % 60)).padStart(2, "0");
    const secs = String(Math.floor((safeMs / 1000) % 60)).padStart(2, "0");
    return `${hrs}h ${mins}m ${secs}s`;
  };

  // Helper to parse backend duration or timestamps into "00h 00m 00s"
  const resolveFormattedDuration = (att) => {
    if (!att) return null;

    // 1. If backend already sends formatted string with minutes/seconds (e.g., "01h 12m 30s" or "12m 30s")
    if (
      typeof att.activeTime === "string" &&
      (att.activeTime.includes("m") || att.activeTime.includes("s"))
    ) {
      return att.activeTime;
    }
    if (
      typeof att.totalduration === "string" &&
      (att.totalduration.includes("m") || att.totalduration.includes("s"))
    ) {
      return att.totalduration;
    }

    // 2. Calculate exact difference from createdAt (MarkIn) and updatedAt (MarkOut)
    if (att.markout && att.createdAt && att.updatedAt) {
      const startMs = new Date(att.createdAt).getTime();
      const endMs = new Date(att.updatedAt).getTime();
      if (!isNaN(startMs) && !isNaN(endMs) && endMs >= startMs) {
        return formatMillisecondsToHMS(endMs - startMs);
      }
    }

    // 3. Convert numeric decimal hours (e.g., 1.5 -> "01h 30m 00s" or 0 -> "00h 00m 00s")
    if (typeof att.totalduration === "number" && !isNaN(att.totalduration)) {
      return formatMillisecondsToHMS(att.totalduration * 3600 * 1000);
    }

    return null;
  };

  // Real-time clock + live shift timer (Hours, Minutes, Seconds)
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setLiveTime(now);

      if (status === "present" && markinTimestamp && !markoutTime) {
        setLiveElapsed(formatMillisecondsToHMS(now.getTime() - markinTimestamp));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [status, markinTimestamp, markoutTime]);

  // Fetch today's attendance status directly from the database
  const fetchTodayStatusFromDB = async () => {
    try {
      setLoadingPage(true);

      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith("learnnext_att_")) {
          localStorage.removeItem(key);
        }
      });

      const res = await axios.get(`${BASE_URL}/today-attendance`, getAuthConfig());
      const att = res.data?.attandance;

      if (!att) {
        setStatus("absent");
        setMarkinTime(null);
        setMarkinTimestamp(null);
        setMarkoutTime(null);
        setTotalDuration(null);
        setLiveElapsed("00h 00m 00s");
        return;
      }

      setStatus(att.status || "present");
      setMarkinTime(att.markin || null);

      const inTs = att.createdAt ? new Date(att.createdAt).getTime() : null;
      if (inTs && !isNaN(inTs)) {
        setMarkinTimestamp(inTs);
        if (!att.markout) {
          setLiveElapsed(formatMillisecondsToHMS(Date.now() - inTs));
        }
      }

      setMarkoutTime(att.markout || null);

      if (att.markout) {
        const formattedDur = resolveFormattedDuration(att);
        setTotalDuration(formattedDur || "00h 00m 00s");
      } else {
        setTotalDuration(null);
      }
    } catch (error) {
      console.error("Failed to fetch today attendance:", error);
      setStatus("absent");
      setMarkinTime(null);
      setMarkoutTime(null);
      setTotalDuration(null);
      setLiveElapsed("00h 00m 00s");
    } finally {
      setLoadingPage(false);
    }
  };

  useEffect(() => {
    fetchTodayStatusFromDB();
  }, [currentUserId]);

  // 1. Mark In Handler
  const handleMarkIn = async () => {
    try {
      setLoadingAction(true);
      const res = await axios.post(`${BASE_URL}/markin`, {}, getAuthConfig());
      const att = res.data?.attandance || res.data?.existingAttandance || {};

      const nowTs = att.createdAt ? new Date(att.createdAt).getTime() : Date.now();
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
      setLiveElapsed(formatMillisecondsToHMS(Date.now() - nowTs));

      if (att.markout) {
        setMarkoutTime(att.markout);
        setTotalDuration(resolveFormattedDuration(att) || "00h 00m 00s");
      }

      toast.success(res.data?.message || "Marked In successfully! Status: Present");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to Mark In");
    } finally {
      setLoadingAction(false);
    }
  };

  // 2. Mark Out Handler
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

      // Preserve exact live elapsed (with minutes & seconds) if backend returns rounded 0 hrs
      const backendFormatted = resolveFormattedDuration(att);
      const finalDuration =
        backendFormatted && backendFormatted !== "00h 00m 00s"
          ? backendFormatted
          : markinTimestamp
          ? formatMillisecondsToHMS(Date.now() - markinTimestamp)
          : liveElapsed;

      setStatus("present");
      setMarkoutTime(outTime);
      setTotalDuration(finalDuration);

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
  const displayedDuration = isShiftCompleted
    ? totalDuration || liveElapsed
    : isPresent
    ? liveElapsed
    : "00h 00m 00s";

  return (
    <div className="sunitajana_clean_attendance min-h-screen bg-[#F4F7FB] p-4 sm:p-6 lg:p-8 text-slate-900">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* 1. EXECUTIVE SLATE-INDIGO PROFILE & IST CLOCK BANNER */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-8 text-white shadow-xl shadow-slate-900/15 ring-1 ring-white/10">
          {/* Subtle Ambient Accent Orbs */}
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-indigo-500/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 left-1/4 h-48 w-48 rounded-full bg-cyan-500/15 blur-3xl" />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            {/* Left Instructor Details */}
            <div className="flex items-start gap-4 sm:gap-5">
              <div className="flex h-15 w-15 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-lg font-extrabold text-white shadow-lg shadow-indigo-500/30 ring-2 ring-white/20">
                {teacherName.slice(0, 2).toUpperCase()}
              </div>

              <div className="text-left">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest text-indigo-200 ring-1 ring-inset ring-indigo-400/30">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping" />
                  Faculty Attendance Portal
                </span>

                <h1
                  style={{
                    fontSize: "26px",
                    lineHeight: "1.25",
                    textAlign: "left",
                    margin: "8px 0 4px 0",
                    padding: "0",
                  }}
                  className="font-bold tracking-tight text-white"
                >
                  {teacherName}
                </h1>

                <p className="text-left text-xs font-medium text-slate-300">
                  {teacherEmail}
                </p>

                <div className="mt-3 inline-flex items-center gap-2 rounded-xl bg-white/10 px-3.5 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-xs ring-1 ring-white/10">
                  <svg className="h-3.5 w-3.5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {formattedDate}
                </div>
              </div>
            </div>

            {/* Right Glass Digital Clock & Status Box */}
            <div className="flex flex-col items-start rounded-2xl bg-white/10 px-6 py-4 backdrop-blur-md ring-1 ring-white/15 lg:items-end">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-300">
                  IST Live Clock
                </span>
              </div>

              <p className="mt-1 font-mono text-2xl sm:text-[28px] font-extrabold tracking-tight text-white">
                {formattedClock}
              </p>

              <div className="mt-2.5 flex items-center gap-2.5">
                <span className="text-xs font-medium text-slate-300">Today's Status:</span>
                {loadingPage ? (
                  <span className="rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-bold text-white">
                    Checking...
                  </span>
                ) : (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider shadow-sm ${
                      isPresent
                        ? "bg-emerald-400 text-slate-950"
                        : "bg-rose-500/90 text-white ring-1 ring-rose-300/40"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isPresent ? "bg-slate-950 animate-pulse" : "bg-white"
                      }`}
                    />
                    {isPresent ? "Present" : "Absent"}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 2. PROFESSIONAL METRIC CARDS WITH HOURS, MINUTES & SECONDS */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {/* Check-In Card */}
          <div className="group relative overflow-hidden rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-500/10">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 to-teal-500" />
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Check-In Time
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-500/20">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14" />
                </svg>
              </span>
            </div>
            <p className="mt-3 font-mono text-2xl font-extrabold tracking-tight text-slate-900">
              {markinTime || "-- : -- : --"}
            </p>
            <div className="mt-3">
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  markinTime
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {markinTime ? "✓ Morning check-in recorded" : "Not marked in yet"}
              </span>
            </div>
          </div>

          {/* Check-Out Card */}
          <div className="group relative overflow-hidden rounded-2xl border border-rose-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-rose-500/10">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-500 to-pink-500" />
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Check-Out Time
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-500/20">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7" />
                </svg>
              </span>
            </div>
            <p className="mt-3 font-mono text-2xl font-extrabold tracking-tight text-slate-900">
              {markoutTime || "-- : -- : --"}
            </p>
            <div className="mt-3">
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  markoutTime
                    ? "bg-rose-50 text-rose-700"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {markoutTime ? "✓ Evening check-out recorded" : "Awaiting check-out"}
              </span>
            </div>
          </div>

          {/* Active Shift Duration Card (Live HHh MMm SSs) */}
          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-600 p-6 text-white shadow-lg shadow-indigo-500/20 transition-all duration-300 hover:-translate-y-1">
            <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/15 blur-md transition-transform duration-500 group-hover:scale-125" />
            <div className="relative flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-100">
                Active Shift Duration
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-xs ring-1 ring-white/30">
                <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </span>
            </div>
            <p className="relative mt-3 font-mono text-2xl font-extrabold tracking-tight text-white">
              {displayedDuration}
            </p>
            <div className="relative mt-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-0.5 text-[11px] font-semibold text-white">
                {isShiftCompleted ? (
                  "✓ Total shift time logged"
                ) : isPresent ? (
                  <>
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-ping" />
                    Live timer running...
                  </>
                ) : (
                  "Starts when you Mark In"
                )}
              </span>
            </div>
          </div>
        </div>

        {/* 3. INTERACTIVE SHIFT PROGRESS & ACTION PANEL */}
        <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm">
          {/* Header & Status Badge */}
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
            <div className="text-left">
              <h2 className="text-lg font-bold text-slate-900">
                Daily Shift Attendance
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Mark In at the start of your class and Mark Out when you finish for the day.
              </p>
            </div>
            <span
              className={`self-start rounded-full px-3.5 py-1 text-xs font-bold tracking-wide sm:self-auto ${
                isShiftCompleted
                  ? "bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/20"
                  : isPresent
                  ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20"
                  : "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/20"
              }`}
            >
              {isShiftCompleted
                ? "✓ Shift Completed"
                : isPresent
                ? "● Session Active"
                : "⏳ Pending Check-In"}
            </span>
          </div>

          {/* 3-Step Visual Shift Timeline */}
          <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
            <div className="grid grid-cols-3 gap-2 text-center text-xs font-semibold">
              <div className="flex flex-col items-center gap-1.5">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                    isPresent
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "bg-slate-200 text-slate-500"
                  }`}
                >
                  1
                </span>
                <span className={isPresent ? "text-emerald-700" : "text-slate-500"}>
                  Mark In
                </span>
              </div>

              <div className="flex flex-col items-center gap-1.5">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                    isShiftCompleted
                      ? "bg-indigo-600 text-white"
                      : isPresent
                      ? "bg-indigo-600 text-white animate-pulse"
                      : "bg-slate-200 text-slate-500"
                  }`}
                >
                  2
                </span>
                <span className={isPresent ? "text-indigo-700" : "text-slate-500"}>
                  Teaching Active
                </span>
              </div>

              <div className="flex flex-col items-center gap-1.5">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                    isShiftCompleted
                      ? "bg-cyan-600 text-white shadow-xs"
                      : "bg-slate-200 text-slate-500"
                  }`}
                >
                  3
                </span>
                <span className={isShiftCompleted ? "text-cyan-700" : "text-slate-500"}>
                  Mark Out
                </span>
              </div>
            </div>

            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                style={{
                  width: isShiftCompleted ? "100%" : isPresent ? "55%" : "10%",
                }}
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-indigo-600 to-cyan-500 transition-all duration-500"
              />
            </div>
          </div>

          {/* Action Cards Grid */}
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* MARK IN ACTION CARD */}
            <div
              className={`group flex flex-col justify-between rounded-2xl border p-6 transition-all duration-300 ${
                isPresent
                  ? "border-emerald-200 bg-emerald-50/40"
                  : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-lg hover:shadow-emerald-500/10"
              }`}
            >
              <div className="text-left">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                    </svg>
                  </span>
                  <span className="rounded-full bg-emerald-50 px-3 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                    Morning Entry
                  </span>
                </div>

                <h3 className="mt-4 text-base font-bold text-slate-900">
                  Start Teaching Shift
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  {markinTime
                    ? `You checked in today at ${markinTime}. Your attendance is marked Present.`
                    : "Record your arrival time and change your daily attendance status from Absent to Present."}
                </p>
              </div>

              <button
                type="button"
                onClick={handleMarkIn}
                disabled={loadingPage || loadingAction || isPresent}
                className={`mt-6 w-full rounded-xl py-3 px-4 text-xs font-bold uppercase tracking-wider transition-all ${
                  isPresent
                    ? "cursor-default bg-emerald-600/15 text-emerald-800 ring-1 ring-inset ring-emerald-600/25"
                    : "cursor-pointer bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-600/20 hover:opacity-95 active:scale-[0.99]"
                }`}
              >
                {isPresent
                  ? "Already Marked In ✓"
                  : loadingAction
                  ? "Recording..."
                  : "Mark In Now"}
              </button>
            </div>

            {/* MARK OUT ACTION CARD */}
            <div
              className={`group flex flex-col justify-between rounded-2xl border p-6 transition-all duration-300 ${
                markoutTime
                  ? "border-indigo-200 bg-indigo-50/40"
                  : !isPresent
                  ? "border-slate-200 bg-slate-50/60 opacity-80"
                  : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-rose-400 hover:shadow-lg hover:shadow-rose-500/10"
              }`}
            >
              <div className="text-left">
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-md ${
                      markoutTime
                        ? "bg-gradient-to-br from-indigo-600 to-blue-600 shadow-indigo-500/20"
                        : !isPresent
                        ? "bg-slate-400 shadow-none"
                        : "bg-gradient-to-br from-rose-500 to-pink-600 shadow-rose-500/20"
                    }`}
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                  </span>
                  <span className="rounded-full bg-rose-50 px-3 py-0.5 text-[11px] font-bold text-rose-700 ring-1 ring-inset ring-rose-600/20">
                    Shift Checkout
                  </span>
                </div>

                <h3 className="mt-4 text-base font-bold text-slate-900">
                  End Teaching Shift
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  {markoutTime
                    ? `You checked out today at ${markoutTime}. Total shift hours have been saved.`
                    : isPresent
                    ? "Log your exit time to complete today's shift and calculate total active teaching hours."
                    : "Complete your morning Mark In first to unlock the Shift Checkout button."}
                </p>
              </div>

              <button
                type="button"
                onClick={handleMarkOut}
                disabled={loadingPage || loadingAction || !isPresent || Boolean(markoutTime)}
                className={`mt-6 w-full rounded-xl py-3 px-4 text-xs font-bold uppercase tracking-wider transition-all ${
                  markoutTime
                    ? "cursor-default bg-indigo-600/15 text-indigo-800 ring-1 ring-inset ring-indigo-600/25"
                    : !isPresent
                    ? "cursor-not-allowed bg-slate-200 text-slate-500"
                    : "cursor-pointer bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-md shadow-rose-600/20 hover:opacity-95 active:scale-[0.99]"
                }`}
              >
                {markoutTime
                  ? "Already Marked Out ✓"
                  : loadingAction
                  ? "Recording..."
                  : "Mark Out Now"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherMarkAttendance; 