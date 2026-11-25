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

  // Real-time clock + live shift timer
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setLiveTime(now);

      if (status === "present" && markinTimestamp && !markoutTime) {
        const diff = Math.max(0, now.getTime() - markinTimestamp);
        const hrs = String(Math.floor(diff / (1000 * 60 * 60))).padStart(2, "0");
        const mins = String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, "0");
        const secs = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");
        setLiveElapsed(`${hrs}h ${mins}m ${secs}s`);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [status, markinTimestamp, markoutTime]);

  // Fetch today's attendance status directly from the database
  const fetchTodayStatusFromDB = async () => {
    try {
      setLoadingPage(true);

      // Clear any stale localStorage attendance cache
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith("learnnext_att_")) {
          localStorage.removeItem(key);
        }
      });

      const res = await axios.get(`${BASE_URL}/today-attendance`, getAuthConfig());
      const att = res.data?.attandance;

      if (!att) {
        // Teacher has not marked in today -> reset all fields and show Absent
        setStatus("absent");
        setMarkinTime(null);
        setMarkinTimestamp(null);
        setMarkoutTime(null);
        setTotalDuration(null);
        return;
      }

      // Set today's attendance record if present in the database
      setStatus(att.status || "present");
      setMarkinTime(att.markin || null);
      if (att.createdAt) {
        setMarkinTimestamp(new Date(att.createdAt).getTime());
      }
      setMarkoutTime(att.markout || null);
      if (att.totalduration !== null && att.totalduration !== undefined) {
        setTotalDuration(
          typeof att.totalduration === "number"
            ? `${att.totalduration} hrs`
            : att.totalduration
        );
      } else {
        setTotalDuration(null);
      }
    } catch (error) {
      console.error("Failed to fetch today attendance:", error);
      // Fallback to default Absent state on error
      setStatus("absent");
      setMarkinTime(null);
      setMarkoutTime(null);
      setTotalDuration(null);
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

      if (att.markout) {
        setMarkoutTime(att.markout);
        setTotalDuration(
          att.activeTime ||
            (att.totalduration !== undefined ? `${att.totalduration} hrs` : "Recorded")
        );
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

      const durationText = att.activeTime
        ? att.activeTime
        : att.totalduration !== undefined && att.totalduration !== null
        ? `${att.totalduration} hrs`
        : liveElapsed;

      setStatus("present");
      setMarkoutTime(outTime);
      setTotalDuration(durationText);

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
    <div className="sunitajana_clean_attendance min-h-screen bg-gradient-to-br from-indigo-50/80 via-slate-50 to-purple-50/70 p-4 sm:p-6 lg:p-8 text-slate-900">
      <style>{`
        .sunitajana_mark_attendance_heading {
          font-size: 38px !important;
          line-height: 1.2 !important;
          text-align: left !important;
          margin-left: 0 !important;
          padding-left: 0 !important;
          margin-bottom: 8px !important;
          display: block !important;
        }
      `}</style>

      <div className="mx-auto max-w-6xl space-y-6">
        {/* 1. HERO GLASSMORPHISM PROFILE & LIVE IST CLOCK BANNER */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700 p-6 sm:p-8 text-white shadow-xl shadow-indigo-500/20">
          {/* Decorative Ambient Glows */}
          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 left-1/3 h-44 w-44 rounded-full bg-fuchsia-400/20 blur-2xl" />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            {/* Left Instructor Info */}
            <div className="flex items-start gap-4 sm:gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-xl font-extrabold text-white shadow-lg ring-2 ring-white/30 backdrop-blur-md">
                {teacherName.slice(0, 2).toUpperCase()}
              </div>

              <div className="text-left">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-xs">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-ping" />
                    Faculty Attendance Portal
                  </span>
                </div>

                <div
                  role="heading"
                  aria-level="1"
                  style={{
                    fontSize: "38px",
                    lineHeight: "1.2",
                    textAlign: "left",
                    marginBottom: "8px",
                  }}
                  className="sunitajana_mark_attendance_heading mt-2 font-extrabold tracking-tight text-white drop-shadow-xs"
                >
                  {teacherName}
                </div>

                <p className="text-left text-xs sm:text-sm font-medium text-indigo-100">
                  {teacherEmail}
                </p>

                <div className="mt-3 inline-flex items-center gap-2 rounded-xl bg-black/20 px-3.5 py-1.5 text-xs font-semibold text-white/95 backdrop-blur-xs ring-1 ring-white/15">
                  <svg className="h-4 w-4 text-amber-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {formattedDate}
                </div>
              </div>
            </div>

            {/* Right Glass Clock & Status Widget */}
            <div className="flex flex-col items-start rounded-2xl bg-white/15 p-5 backdrop-blur-md ring-1 ring-white/25 lg:items-end">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-300 animate-ping" />
                <span className="text-[11px] font-bold uppercase tracking-widest text-indigo-100">
                  IST Live Clock
                </span>
              </div>

              <p className="mt-1.5 font-mono text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                {formattedClock}
              </p>

              <div className="mt-3 flex items-center gap-2.5">
                <span className="text-xs font-semibold text-indigo-100">Today's Status:</span>
                {loadingPage ? (
                  <span className="rounded-full bg-white/20 px-3.5 py-1 text-xs font-bold text-white">
                    Checking...
                  </span>
                ) : (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider shadow-sm ${
                      isPresent
                        ? "bg-emerald-400 text-emerald-950"
                        : "bg-rose-500 text-white ring-1 ring-white/30"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isPresent ? "bg-emerald-950 animate-pulse" : "bg-white"
                      }`}
                    />
                    {isPresent ? "Present" : "Absent"}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 2. VIBRANT GRADIENT METRIC CARDS */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {/* Check-In Card */}
          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-700 p-6 text-white shadow-lg shadow-emerald-500/20 transition-all duration-300 hover:-translate-y-1">
            <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/15 blur-md transition-transform duration-500 group-hover:scale-125" />
            <div className="relative flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-100">
                Check-In Time
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-xs ring-1 ring-white/30">
                <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14" />
                </svg>
              </span>
            </div>
            <p className="relative mt-3 font-mono text-2xl sm:text-3xl font-extrabold tracking-tight">
              {markinTime || "-- : -- : --"}
            </p>
            <div className="relative mt-3">
              <span className="inline-flex items-center rounded-full bg-black/20 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                {markinTime ? "✓ Morning check-in recorded" : "Not marked in yet"}
              </span>
            </div>
          </div>

          {/* Check-Out Card */}
          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-rose-500 via-pink-600 to-red-600 p-6 text-white shadow-lg shadow-rose-500/20 transition-all duration-300 hover:-translate-y-1">
            <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/15 blur-md transition-transform duration-500 group-hover:scale-125" />
            <div className="relative flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-100">
                Check-Out Time
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-xs ring-1 ring-white/30">
                <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7" />
                </svg>
              </span>
            </div>
            <p className="relative mt-3 font-mono text-2xl sm:text-3xl font-extrabold tracking-tight">
              {markoutTime || "-- : -- : --"}
            </p>
            <div className="relative mt-3">
              <span className="inline-flex items-center rounded-full bg-black/20 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                {markoutTime ? "✓ Evening check-out recorded" : "Awaiting check-out"}
              </span>
            </div>
          </div>

          {/* Active Shift Duration Card */}
          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-6 text-white shadow-lg shadow-indigo-500/20 transition-all duration-300 hover:-translate-y-1">
            <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/15 blur-md transition-transform duration-500 group-hover:scale-125" />
            <div className="relative flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-100">
                Active Shift Duration
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-xs ring-1 ring-white/30">
                <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </span>
            </div>
            <p className="relative mt-3 font-mono text-2xl sm:text-3xl font-extrabold tracking-tight">
              {totalDuration || (isPresent ? liveElapsed : "00h 00m 00s")}
            </p>
            <div className="relative mt-3">
              <span className="inline-flex items-center rounded-full bg-black/20 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                {totalDuration
                  ? "Total hours logged today"
                  : isPresent
                  ? "Live timer counting..."
                  : "Starts when you Mark In"}
              </span>
            </div>
          </div>
        </div>

        {/* 3. INTERACTIVE SHIFT PROGRESS & ACTION PANEL */}
        <div className="overflow-hidden rounded-3xl border border-indigo-100/80 bg-white p-6 sm:p-8 shadow-md shadow-indigo-950/5">
          {/* Header & Status Badge */}
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                Daily Shift Attendance
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Mark In at the start of your class and Mark Out when you finish for the day.
              </p>
            </div>
            <span
              className={`self-start rounded-full px-3.5 py-1.5 text-xs font-extrabold tracking-wide sm:self-auto ${
                isShiftCompleted
                  ? "bg-indigo-100 text-indigo-700 ring-1 ring-inset ring-indigo-600/20"
                  : isPresent
                  ? "bg-emerald-100 text-emerald-700 ring-1 ring-inset ring-emerald-600/20"
                  : "bg-amber-100 text-amber-800 ring-1 ring-inset ring-amber-600/20"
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
          <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
            <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold">
              <div className="flex flex-col items-center gap-1.5">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold ${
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
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold ${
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
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold ${
                    isShiftCompleted
                      ? "bg-purple-600 text-white shadow-xs"
                      : "bg-slate-200 text-slate-500"
                  }`}
                >
                  3
                </span>
                <span className={isShiftCompleted ? "text-purple-700" : "text-slate-500"}>
                  Mark Out
                </span>
              </div>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                style={{
                  width: isShiftCompleted ? "100%" : isPresent ? "55%" : "10%",
                }}
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-indigo-500 to-purple-600 transition-all duration-500"
              />
            </div>
          </div>

          {/* Action Cards Grid */}
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* MARK IN ACTION CARD */}
            <div
              className={`group flex flex-col justify-between rounded-2xl border p-6 transition-all duration-300 ${
                isPresent
                  ? "border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-teal-50/40"
                  : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-lg hover:shadow-emerald-500/10"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/25">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                    </svg>
                  </span>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                    Morning Entry
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-extrabold text-slate-900">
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
                className={`mt-6 w-full rounded-xl py-3.5 px-4 text-xs font-extrabold uppercase tracking-wider transition-all ${
                  isPresent
                    ? "cursor-default bg-emerald-600/15 text-emerald-800 ring-1 ring-inset ring-emerald-600/25"
                    : "cursor-pointer bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-600/25 hover:opacity-95 active:scale-[0.99]"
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
                  ? "border-indigo-200 bg-gradient-to-br from-indigo-50/80 to-purple-50/40"
                  : !isPresent
                  ? "border-slate-200 bg-slate-50/60 opacity-80"
                  : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-rose-400 hover:shadow-lg hover:shadow-rose-500/10"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-md ${
                      markoutTime
                        ? "bg-gradient-to-br from-indigo-600 to-violet-600 shadow-indigo-500/25"
                        : !isPresent
                        ? "bg-slate-400 shadow-none"
                        : "bg-gradient-to-br from-rose-500 to-pink-600 shadow-rose-500/25"
                    }`}
                  >
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                  </span>
                  <span className="rounded-full bg-rose-50 px-3 py-1 text-[11px] font-bold text-rose-700 ring-1 ring-inset ring-rose-600/20">
                    Shift Checkout
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-extrabold text-slate-900">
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
                className={`mt-6 w-full rounded-xl py-3.5 px-4 text-xs font-extrabold uppercase tracking-wider transition-all ${
                  markoutTime
                    ? "cursor-default bg-indigo-600/15 text-indigo-800 ring-1 ring-inset ring-indigo-600/25"
                    : !isPresent
                    ? "cursor-not-allowed bg-slate-200 text-slate-500"
                    : "cursor-pointer bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-md shadow-rose-600/25 hover:opacity-95 active:scale-[0.99]"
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