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
    <div className="sunitajana_clean_attendance min-h-screen bg-[#F8FAFC] p-4 sm:p-6 lg:p-8 text-slate-900">
      <style>{`
        .sunitajana_mark_attendance_heading {
          font-size: 38px !important;
          line-height: 1.2 !important;
          text-align: left !important;
          margin-left: 0 !important;
          padding-left: 0 !important;
          margin-bottom: 10px !important;
          display: block !important;
        }
      `}</style>
      <div className="mx-auto max-w-5xl space-y-6">
        {/* 1. TOP CLEAN EXECUTIVE PROFILE & CLOCK CARD */}
        <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-sm">
          <div
            style={{
              background: "linear-gradient(90deg, #4F46E5 0%, #7C3AED 50%, #0EA5E9 100%)",
            }}
            className="absolute inset-x-0 top-0 h-1.5"
          />

          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <div
                style={{
                  background: "linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)",
                }}
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold text-white shadow-md shadow-indigo-500/20"
              >
                {teacherName.slice(0, 2).toUpperCase()}
              </div>

              <div className="text-left">
                <div className="flex flex-wrap items-center justify-start gap-2.5">
                  <div
                    role="heading"
                    aria-level="1"
                    style={{
                      fontSize: "38px",
                      lineHeight: "1.2",
                      textAlign: "left",
                      marginBottom: "10px",
                    }}
                    className="sunitajana_mark_attendance_heading font-extrabold tracking-tight text-slate-900"
                  >
                    {teacherName}
                  </div>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-600 ring-1 ring-inset ring-indigo-500/20">
                    Instructor
                  </span>
                </div>
                <p className="mt-1 text-left text-xs text-slate-400">{teacherEmail}</p>
                <div className="mt-2.5 inline-flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  <svg className="h-3.5 w-3.5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {formattedDate}
                </div>
              </div>
            </div>

            <div className="flex flex-col items-start rounded-2xl border border-slate-200/80 bg-slate-50/80 px-5 py-4 md:items-end">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-indigo-500 animate-ping"></span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  IST Live Clock
                </span>
              </div>

              <p className="mt-1 font-mono text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                {formattedClock}
              </p>

              <div className="mt-2.5 flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Status:</span>
                {loadingPage ? (
                  <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-bold text-slate-600">
                    Checking...
                  </span>
                ) : (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-extrabold uppercase tracking-wide ${
                      isPresent
                        ? "bg-emerald-500/15 text-emerald-700 ring-1 ring-inset ring-emerald-500/30"
                        : "bg-rose-500/15 text-rose-700 ring-1 ring-inset ring-rose-500/30"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isPresent ? "bg-emerald-500 animate-pulse" : "bg-rose-500"
                      }`}
                    ></span>
                    {isPresent ? "Present" : "Absent"}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 2. CLEAN METRIC CARDS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition hover:border-emerald-300 hover:shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Check-In Time
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14" />
                </svg>
              </span>
            </div>
            <p className="mt-3 font-mono text-2xl font-extrabold text-slate-900">
              {markinTime || "-- : -- : --"}
            </p>
            <p className="mt-1 text-xs font-medium text-emerald-600">
              {markinTime ? "✓ Morning check-in recorded" : "Not marked in yet"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition hover:border-rose-300 hover:shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Check-Out Time
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7" />
                </svg>
              </span>
            </div>
            <p className="mt-3 font-mono text-2xl font-extrabold text-slate-900">
              {markoutTime || "-- : -- : --"}
            </p>
            <p className="mt-1 text-xs font-medium text-rose-600">
              {markoutTime ? "✓ Evening check-out recorded" : "Awaiting check-out"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs transition hover:border-indigo-300 hover:shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Active Shift Duration
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </span>
            </div>
            <p className="mt-3 font-mono text-2xl font-extrabold text-indigo-600">
              {totalDuration || (isPresent ? liveElapsed : "00h 00m 00s")}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-500">
              {totalDuration
                ? "Total hours logged today"
                : isPresent
                ? "Live timer counting..."
                : "Starts when you Mark In"}
            </p>
          </div>
        </div>

        {/* 3. MODERN SHIFT ACTION PANEL */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col justify-between gap-2 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Daily Shift Attendance
              </h2>
              <p className="text-xs text-slate-500">
                Mark In at the start of your class and Mark Out when you finish for the day.
              </p>
            </div>
            <span
              className={`self-start rounded-full px-3 py-1 text-xs font-bold sm:self-auto ${
                isShiftCompleted
                  ? "bg-indigo-50 text-indigo-700"
                  : isPresent
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {isShiftCompleted
                ? "Shift Completed"
                : isPresent
                ? "Session Active"
                : "Pending Check-In"}
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* MARK IN ACTION CARD */}
            <div
              className={`flex flex-col justify-between rounded-2xl border p-6 transition-all ${
                isPresent
                  ? "border-emerald-200 bg-emerald-50/40"
                  : "border-slate-200 bg-slate-50/50 hover:border-emerald-300 hover:bg-white hover:shadow-md"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                    </svg>
                  </span>
                  <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-slate-500 ring-1 ring-slate-200/80">
                    Morning Entry
                  </span>
                </div>

                <h3 className="mt-4 text-base font-extrabold text-slate-900">
                  Start Teaching Shift
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {markinTime
                    ? `You checked in today at ${markinTime}.`
                    : "Changes your attendance status from Absent to Present."}
                </p>
              </div>

              <button
                type="button"
                onClick={handleMarkIn}
                disabled={loadingPage || loadingAction || isPresent}
                className={`mt-6 w-full rounded-xl py-3 px-4 text-xs font-extrabold uppercase tracking-wider transition-all ${
                  isPresent
                    ? "cursor-default bg-emerald-600/15 text-emerald-800"
                    : "cursor-pointer bg-emerald-600 text-white shadow-md shadow-emerald-600/20 hover:bg-emerald-700 active:scale-[0.99]"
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
              className={`flex flex-col justify-between rounded-2xl border p-6 transition-all ${
                markoutTime
                  ? "border-indigo-200 bg-indigo-50/40"
                  : !isPresent
                  ? "border-slate-200 bg-slate-50/40 opacity-75"
                  : "border-slate-200 bg-slate-50/50 hover:border-rose-300 hover:bg-white hover:shadow-md"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-sm ${
                      markoutTime
                        ? "bg-indigo-600"
                        : !isPresent
                        ? "bg-slate-400"
                        : "bg-rose-600"
                    }`}
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                  </span>
                  <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-slate-500 ring-1 ring-slate-200/80">
                    Shift Checkout
                  </span>
                </div>

                <h3 className="mt-4 text-base font-extrabold text-slate-900">
                  End Teaching Shift
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {markoutTime
                    ? `You checked out today at ${markoutTime}.`
                    : isPresent
                    ? "Logs your exit time and saves total working hours."
                    : "Complete Mark In first to unlock Mark Out."}
                </p>
              </div>

              <button
                type="button"
                onClick={handleMarkOut}
                disabled={loadingPage || loadingAction || !isPresent || Boolean(markoutTime)}
                className={`mt-6 w-full rounded-xl py-3 px-4 text-xs font-extrabold uppercase tracking-wider transition-all ${
                  markoutTime
                    ? "cursor-default bg-indigo-600/15 text-indigo-800"
                    : !isPresent
                    ? "cursor-not-allowed bg-slate-200 text-slate-500"
                    : "cursor-pointer bg-rose-600 text-white shadow-md shadow-rose-600/20 hover:bg-rose-700 active:scale-[0.99]"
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