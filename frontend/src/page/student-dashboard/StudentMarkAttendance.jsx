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
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const BASE_URL = "https://lms-d6s3.onrender.com/api/student";

  const getAuthConfig = () => {
    const token =
      localStorage.getItem("token") || localStorage.getItem("accessToken");
    return {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      withCredentials: true,
    };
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
      const res = await axios.get(`${BASE_URL}/getAttandanceHistroy`, getAuthConfig());
      setHistory(res.data?.Attendance || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load history");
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
          : res.data?.message || "Marked out!"
      );
      syncAll();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to Mark Out");
    } finally {
      setActionLoading(false);
    }
  };

  const isMarkedOut = Boolean(todayAttendance?.markout);

  const filteredHistory = history.filter((item) => {
    const matchesSearch = (item.date || "")
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const approval = (item.approvalStatus || "Pending").toLowerCase();
    return statusFilter === "all"
      ? matchesSearch
      : matchesSearch && approval === statusFilter;
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="overflow-hidden rounded-2xl border border-purple-100/90 bg-white shadow-md shadow-purple-950/5">
        <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-purple-50/70 via-white to-fuchsia-50/50 px-6 py-4">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Today's Attendance Action
            </h2>
            <p className="text-xs text-slate-500">
              Date: {todayAttendance?.date || new Date().toLocaleDateString("en-CA")} (IST)
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              markedIn
                ? "bg-emerald-100 text-emerald-700"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {markedIn ? (isMarkedOut ? "Completed" : "Active") : "Pending"}
          </span>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-6">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
              <p className="text-[11px] font-bold uppercase text-slate-400">Mark In</p>
              <p className="mt-1.5 text-lg font-extrabold text-emerald-700">
                {loadingToday ? "Loading..." : todayAttendance?.markin || "Not Marked"}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
              <p className="text-[11px] font-bold uppercase text-slate-400">Mark Out</p>
              <p className="mt-1.5 text-lg font-extrabold text-rose-600">
                {loadingToday ? "Loading..." : todayAttendance?.markout || "Not Marked"}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
              <p className="text-[11px] font-bold uppercase text-slate-400">
                Total Duration
              </p>
              <p className="mt-1.5 text-lg font-extrabold text-indigo-700">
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
              className={`rounded-xl px-6 py-2.5 text-xs font-bold text-white shadow-md transition ${
                markedIn || actionLoading || loadingToday
                  ? "bg-slate-300 shadow-none cursor-not-allowed"
                  : "bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-95"
              }`}
            >
              {actionLoading
                ? "Processing..."
                : markedIn
                ? "Already Marked In"
                : "Mark In Now"}
            </button>
            <button
              onClick={handleMarkOut}
              disabled={!markedIn || isMarkedOut || actionLoading || loadingToday}
              className={`rounded-xl px-6 py-2.5 text-xs font-bold text-white shadow-md transition ${
                !markedIn || isMarkedOut || actionLoading || loadingToday
                  ? "bg-slate-300 shadow-none cursor-not-allowed"
                  : "bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:opacity-95"
              }`}
            >
              {actionLoading
                ? "Processing..."
                : isMarkedOut
                ? "Already Marked Out"
                : "Mark Out Now"}
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-purple-100/90 bg-white shadow-md shadow-purple-950/5">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {["all", "pending", "approved", "rejected"].map((key) => (
              <button
                key={key}
                onClick={() => setStatusFilter(key)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold capitalize transition ${
                  statusFilter === key
                    ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-purple-50 hover:text-purple-700"
                }`}
              >
                {key}
              </button>
            ))}
          </div>
          <input
            type="text"
            placeholder="Search date (YYYY-MM-DD)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="rounded-xl border border-purple-100 bg-purple-50/40 px-4 py-2 text-xs font-medium text-slate-800 focus:border-purple-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-purple-100 bg-purple-50/70 text-[11px] font-bold uppercase tracking-wider text-purple-950">
                <th className="px-6 py-4">Date</th>
                <th className="px-4 py-4">Mark In</th>
                <th className="px-4 py-4">Mark Out</th>
                <th className="px-4 py-4">Duration</th>
                <th className="px-4 py-4">Approval</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loadingHistory ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                    Loading history...
                  </td>
                </tr>
              ) : filteredHistory.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-8 text-center text-purple-600 font-bold"
                  >
                    No attendance records found
                  </td>
                </tr>
              ) : (
                filteredHistory.map((item) => {
                  const approval = (item.approvalStatus || "Pending").toLowerCase();
                  return (
                    <tr key={item._id} className="hover:bg-purple-50/35">
                      <td className="px-6 py-4 font-mono font-bold text-slate-700">
                        {item.date}
                      </td>
                      <td className="px-4 py-4 font-bold text-emerald-700">
                        {item.markin || "-"}
                      </td>
                      <td className="px-4 py-4 font-bold text-rose-600">
                        {item.markout || "Active"}
                      </td>
                      <td className="px-4 py-4 font-bold text-indigo-700">
                        {item.totalduration ? `${item.totalduration} hrs` : "In Progress"}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-3 py-1 font-bold capitalize ${
                            approval === "approved"
                              ? "bg-emerald-500/15 text-emerald-700"
                              : approval === "rejected"
                              ? "bg-rose-500/15 text-rose-700"
                              : "bg-amber-500/15 text-amber-700"
                          }`}
                        >
                          {item.approvalStatus || "Pending"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StudentMarkAttendance;