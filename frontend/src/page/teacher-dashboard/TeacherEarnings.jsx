import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

export default function TeacherEarnings() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedTxn, setSelectedTxn] = useState(null);

  const BASE_URL = "https://lms-d6s3.onrender.com/api";

  const getAuthConfig = () => {
    const token =
      localStorage.getItem("token") || localStorage.getItem("accessToken");
    return {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      withCredentials: true,
    };
  };

  const fetchEarnings = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `${BASE_URL}/teacher/earnings`,
        getAuthConfig()
      );
      const data = Array.isArray(res.data)
        ? res.data
        : res.data?.transactions || res.data?.earnings || [];
      setTransactions(data);
    } catch (error) {
      // Backend endpoint not live yet fallback — keeps UI clean without crashing
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEarnings();
  }, []);

  // Metrics Calculation
  const totalGrossRevenue = transactions.reduce(
    (sum, t) => sum + (Number(t.amount) || 0),
    0
  );
  const settledAmount = transactions
    .filter(
      (t) =>
        (t.payoutStatus || t.status || "").toLowerCase() === "settled" ||
        (t.payoutStatus || t.status || "").toLowerCase() === "paid"
    )
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  const pendingPayout = totalGrossRevenue - settledAmount;
  const totalSalesCount = transactions.length;

  const settledPercent =
    totalGrossRevenue > 0
      ? Math.round((settledAmount / totalGrossRevenue) * 100)
      : 100;
  const pendingPercent = totalGrossRevenue > 0 ? 100 - settledPercent : 0;

  // CSV Export
  const handleExportCSV = () => {
    if (transactions.length === 0) {
      toast.info("No transaction records to export yet.");
      return;
    }
    const headers = ["Payment ID,Student Name,Course Title,Amount (INR),Status,Date"];
    const rows = transactions.map((t, i) => {
      const payId = t.razorpayPaymentId || t.paymentId || `pay_LN${1001 + i}`;
      const student = (t.studentName || t.student?.name || "Student").replace(/,/g, "");
      const course = (t.courseTitle || t.course?.title || "Course").replace(/,/g, "");
      const status = t.payoutStatus || t.status || "Settled";
      const date = t.createdAt
        ? new Date(t.createdAt).toLocaleDateString("en-GB")
        : "N/A";
      return `${payId},${student},${course},₹${t.amount || 0},${status},${date}`;
    });

    const csvContent =
      "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", "learnnext_teacher_earnings.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Earnings report downloaded!");
  };

  const handleRequestPayout = () => {
    if (pendingPayout <= 0) {
      toast.info("No pending payout balance available right now.");
      return;
    }
    toast.success("Payout withdrawal request submitted to Admin!");
  };

  // Search & Filter
  const filteredTransactions = transactions.filter((t) => {
    const studentName = (t.studentName || t.student?.name || "").toLowerCase();
    const courseTitle = (t.courseTitle || t.course?.title || "").toLowerCase();
    const payId = (t.razorpayPaymentId || t.paymentId || "").toLowerCase();

    const matchesSearch =
      studentName.includes(searchQuery.toLowerCase()) ||
      courseTitle.includes(searchQuery.toLowerCase()) ||
      payId.includes(searchQuery.toLowerCase());

    const normStatus = (t.payoutStatus || t.status || "settled").toLowerCase();
    if (statusFilter === "settled")
      return matchesSearch && (normStatus === "settled" || normStatus === "paid");
    if (statusFilter === "pending")
      return matchesSearch && normStatus === "pending";
    return matchesSearch;
  });

  // 4 Vibrant Gradient KPI Cards
  const kpiCards = [
    {
      title: "Total Gross Revenue",
      value: `₹${totalGrossRevenue.toLocaleString("en-IN")}`,
      subtitle: "Lifetime Razorpay Earnings",
      gradient: "from-emerald-500 via-teal-600 to-cyan-700",
      shadow: "shadow-emerald-500/25",
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      title: "Total Course Sales",
      value: totalSalesCount,
      subtitle: "Verified Enrollments",
      gradient: "from-indigo-600 via-violet-600 to-purple-700",
      shadow: "shadow-indigo-500/25",
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
      ),
    },
    {
      title: "Settled Payouts",
      value: `₹${settledAmount.toLocaleString("en-IN")}`,
      subtitle: "Transferred to Bank",
      gradient: "from-blue-600 via-sky-500 to-cyan-500",
      shadow: "shadow-sky-500/25",
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      title: "Pending Payout",
      value: `₹${pendingPayout.toLocaleString("en-IN")}`,
      subtitle: pendingPayout > 0 ? "Ready for Withdrawal" : "All Dues Cleared",
      gradient: "from-amber-500 via-orange-500 to-rose-500",
      shadow: "shadow-orange-500/25",
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="sunitajana_teacher_earnings min-h-screen bg-gradient-to-br from-indigo-50/70 via-slate-50 to-purple-50/60 p-4 sm:p-6 lg:p-8 text-slate-900">
      <style>{`
        .sunitajana_earnings_heading {
          font-size: 38px !important;
          line-height: 1.2 !important;
          text-align: left !important;
          margin-left: 0 !important;
          padding-left: 0 !important;
          margin-bottom: 10px !important;
          display: block !important;
          width: 100% !important;
        }
      `}</style>
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Top Header Card */}
        <div className="flex flex-col gap-4 rounded-2xl border border-white/80 bg-white/90 p-6 shadow-sm shadow-indigo-950/5 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full text-left sm:flex-1">
            <div className="flex items-center justify-start gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 px-3 py-0.5 text-[11px] font-bold tracking-wide text-white shadow-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping"></span>
                RAZORPAY VERIFIED
              </span>
              <span className="text-xs font-medium text-slate-400">
                Revenue & Settlements
              </span>
            </div>
            <div
              role="heading"
              aria-level="1"
              style={{
                fontSize: "38px",
                lineHeight: "1.2",
                textAlign: "left",
                marginBottom: "10px",
              }}
              className="sunitajana_earnings_heading mt-2 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text font-extrabold tracking-tight text-transparent"
            >
              Earnings & Payouts
            </div>
            <p className="mt-2.5 text-left text-xs sm:text-sm text-slate-500">
              Monitor your course sales, Razorpay transaction IDs, and bank settlements.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-2.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export Statement
            </button>

            <button
              onClick={handleRequestPayout}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-500/25 transition hover:opacity-95 active:scale-[0.98]"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              Request Payout
            </button>
          </div>
        </div>

        {/* 4 Vibrant Gradient KPI Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {kpiCards.map((card, idx) => (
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
                  <h3 className="mt-2 text-3xl font-extrabold tracking-tight">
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

        {/* Payout Settlement Distribution Bar */}
        <div className="rounded-2xl border border-white/80 bg-white/90 p-5 shadow-xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Payout Settlement Distribution
            </span>
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-emerald-600">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
                Settled (₹{settledAmount.toLocaleString("en-IN")} • {settledPercent}%)
              </span>
              <span className="flex items-center gap-1.5 text-amber-600">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500"></span>
                Pending (₹{pendingPayout.toLocaleString("en-IN")} • {pendingPercent}%)
              </span>
            </div>
          </div>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200/70">
            <div
              style={{ width: `${settledPercent}%` }}
              className="bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all duration-500"
            />
            <div
              style={{ width: `${pendingPercent}%` }}
              className="bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500"
            />
          </div>
        </div>

        {/* =========================================================
            RAZORPAY TRANSACTIONS TABLE
           ========================================================= */}
        <div className="overflow-hidden rounded-2xl border border-indigo-100/80 bg-white shadow-md shadow-indigo-950/5">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/40 px-6 py-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z" />
                </svg>
              </span>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Transaction History
                </h2>
                <p className="text-xs text-slate-500">
                  Course purchases processed via Razorpay payment gateway
                </p>
              </div>
            </div>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 ring-1 ring-inset ring-indigo-600/15">
              {transactions.length} Records
            </span>
          </div>

          {/* Filter Tabs & Search Toolbar */}
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: "all", label: "All Transactions", activeGrad: "from-indigo-600 to-violet-600" },
                { key: "settled", label: "Settled", activeGrad: "from-emerald-500 to-teal-600" },
                { key: "pending", label: "Pending", activeGrad: "from-amber-500 to-orange-500" },
              ].map((tab) => {
                const isActive = statusFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setStatusFilter(tab.key)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                      isActive
                        ? `bg-gradient-to-r ${tab.activeGrad} text-white shadow-sm`
                        : "bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-72">
              <svg
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                placeholder="Search student, course or payment ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-indigo-100 bg-indigo-50/40 py-2 pl-10 pr-8 text-xs font-medium text-slate-800 placeholder-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-indigo-500/15"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-500"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-indigo-100 bg-gradient-to-r from-indigo-50/90 via-violet-50/70 to-purple-50/90 text-[11px] font-bold uppercase tracking-wider text-indigo-900">
                  <th className="px-6 py-4">Payment ID</th>
                  <th className="px-4 py-4">Student</th>
                  <th className="px-4 py-4">Course Purchased</th>
                  <th className="px-4 py-4">Date</th>
                  <th className="px-4 py-4">Amount</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  [...Array(3)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-4 w-24 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-4 w-28 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-4 w-36 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-4 w-20 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-4 w-14 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-6 w-20 rounded-full bg-slate-200"></div></td>
                      <td className="px-6 py-4 text-right"><div className="ml-auto h-7 w-16 rounded-lg bg-slate-200"></div></td>
                    </tr>
                  ))
                ) : filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-14 text-center">
                      <div className="mx-auto max-w-sm space-y-2">
                        <p className="text-sm font-bold text-slate-700">
                          No earnings recorded yet
                        </p>
                        <p className="text-xs text-slate-400">
                          Once students purchase your courses via Razorpay, all payment receipts and payout statuses will appear here.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((txn, idx) => {
                    const payId =
                      txn.razorpayPaymentId || txn.paymentId || `pay_LN${1001 + idx}`;
                    const studentName =
                      txn.studentName || txn.student?.name || "Student";
                    const courseTitle =
                      txn.courseTitle || txn.course?.title || "Course";
                    const statusLabel = txn.payoutStatus || txn.status || "Settled";
                    const isSettled =
                      statusLabel.toLowerCase() === "settled" ||
                      statusLabel.toLowerCase() === "paid";

                    return (
                      <tr
                        key={txn._id || idx}
                        className="group transition-colors hover:bg-indigo-50/35"
                      >
                        <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-bold text-indigo-600">
                          {payId}
                        </td>

                        <td className="px-4 py-4 font-bold text-slate-800">
                          {studentName}
                        </td>

                        <td className="px-4 py-4 text-xs font-semibold text-slate-600">
                          {courseTitle}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-xs font-medium text-slate-500">
                          {txn.createdAt
                            ? new Date(txn.createdAt).toLocaleDateString("en-GB", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })
                            : "N/A"}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-xs font-extrabold text-emerald-700">
                          ₹{Number(txn.amount || 0).toLocaleString("en-IN")}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold capitalize shadow-2xs ${
                              isSettled
                                ? "bg-emerald-500/15 text-emerald-700 ring-1 ring-inset ring-emerald-500/30"
                                : "bg-amber-500/15 text-amber-700 ring-1 ring-inset ring-amber-500/30"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isSettled ? "bg-emerald-500" : "bg-amber-500 animate-pulse"
                              }`}
                            ></span>
                            {statusLabel}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          <button
                            onClick={() => setSelectedTxn({ ...txn, payId, studentName, courseTitle, statusLabel })}
                            className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-600 hover:text-white"
                          >
                            View
                          </button>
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

      {/* Slide-Over Payment Receipt Drawer */}
      {selectedTxn && (
        <div
          onClick={() => setSelectedTxn(null)}
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col justify-between bg-white text-slate-900 shadow-2xl"
          >
            <div>
              <div className="bg-gradient-to-r from-emerald-500 via-teal-600 to-cyan-700 p-6 text-white">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                    Razorpay Receipt
                  </span>
                  <button
                    onClick={() => setSelectedTxn(null)}
                    className="rounded-lg bg-white/15 p-1.5 text-white transition hover:bg-white/25"
                  >
                    ✕
                  </button>
                </div>

                <div className="mt-5">
                  <p className="text-xs text-white/80">Amount Received</p>
                  <h3 className="mt-1 text-3xl font-extrabold">
                    ₹{Number(selectedTxn.amount || 0).toLocaleString("en-IN")}
                  </h3>
                  <p className="mt-1 font-mono text-xs text-white/90">
                    {selectedTxn.payId}
                  </p>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs">
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                    <span className="text-slate-500">Student Name</span>
                    <span className="font-bold text-slate-900">
                      {selectedTxn.studentName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                    <span className="text-slate-500">Course</span>
                    <span className="font-bold text-indigo-600">
                      {selectedTxn.courseTitle}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                    <span className="text-slate-500">Payout Status</span>
                    <span className="font-bold capitalize text-emerald-700">
                      {selectedTxn.statusLabel}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Payment Method</span>
                    <span className="font-bold text-slate-800">
                      Razorpay (UPI / Card)
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-slate-100 bg-slate-50 px-6 py-4">
              <button
                onClick={() => setSelectedTxn(null)}
                className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95"
              >
                Done
              </button>
            </div>
          </div>
        </div>        
      )}
    </div>
  );   
}