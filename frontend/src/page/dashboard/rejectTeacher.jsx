import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const RejectTeacher = () => {
  const [rejectedList, setRejectedList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [processingId, setProcessingId] = useState(null);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(6);

  const BASE_URL = "https://lms-d6s3.onrender.com/api/admin";

  const getAuthConfig = () => {
    const token = localStorage.getItem("token") || localStorage.getItem("accessToken");
    return {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      withCredentials: true,
    };
  };

  // Fetch all rejected teachers from database
  const fetchRejectedTeachers = async () => {
    try {
      setLoading(true);
      setErrorMsg("");

      const response = await axios.get(`${BASE_URL}/getAllTeacher`, getAuthConfig());
      const allTeachers =
        response.data.teacher ||
        response.data.teachers ||
        (Array.isArray(response.data) ? response.data : []);

      // Filter only teachers with rejected status
      const onlyRejected = allTeachers.filter(
        (t) => t.status && String(t.status).trim().toLowerCase() === "rejected"
      );

      setRejectedList(onlyRejected);
    } catch (error) {
      console.error("Error fetching rejected teachers:", error);
      const errMessage =
        error.response?.data?.message || "Failed to load rejected teachers from database.";
      setErrorMsg(errMessage);
      toast.error(errMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRejectedTeachers();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, itemsPerPage]);

  // Re-approve a rejected teacher (Reconsider)
  const handleReApprove = async (teacherId) => {
    try {
      setProcessingId(teacherId);
      await axios.put(`${BASE_URL}/approve-teacher/${teacherId}`, {}, getAuthConfig());

      setRejectedList((prev) => prev.filter((t) => t._id !== teacherId));
      if (selectedTeacher?._id === teacherId) {
        setSelectedTeacher(null);
      }
      toast.success("Instructor re-approved and moved to active list!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to re-approve instructor");
    } finally {
      setProcessingId(null);
    }
  };

  // Delete confirmation handler
  const confirmAndDelete = async (id, toastId) => {
    toast.dismiss(toastId);
    try {
      setProcessingId(id);
      await axios.delete(`${BASE_URL}/deleteUser/${id}`, getAuthConfig());
      setRejectedList((prev) => prev.filter((t) => t._id !== id));
      if (selectedTeacher?._id === id) setSelectedTeacher(null);
      toast.success("Rejected record deleted permanently.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete user");
    } finally {
      setProcessingId(null);
    }
  };

  const handleDelete = (id) => {
    toast.warn(
      ({ closeToast }) => (
        <div className="p-1">
          <p className="text-sm font-bold text-slate-900">Delete this record?</p>
          <p className="mt-1 text-xs text-slate-500">
            This will permanently remove the applicant from MongoDB.
          </p>
          <div className="mt-3 flex items-center justify-end gap-2">
            <button
              onClick={closeToast}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={() => confirmAndDelete(id, closeToast)}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
            >
              Yes, Delete
            </button>
          </div>
        </div>
      ),
      {
        position: "top-center",
        autoClose: false,
        closeOnClick: false,
        draggable: false,
      }
    );
  };

  // CSV export function
  const handleExportCSV = () => {
    if (filtered.length === 0) {
      toast.info("No rejected records to export.");
      return;
    }
    const headers = ["ID,Name,Email,Subject,Rejection Reason,Rejected Date"];
    const rows = filtered.map((t, i) => {
      const name = (t.name || t.fullName || "No Name").replace(/,/g, "");
      const email = t.email || "N/A";
      const subject = (t.subject || t.specialization || "Not Specified").replace(/,/g, "");
      const reason = (t.rejectionReason || t.reason || "Verification declined").replace(/,/g, "");
      const date =
        t.updatedAt || t.createdAt
          ? new Date(t.updatedAt || t.createdAt).toLocaleDateString("en-GB")
          : "N/A";
      return `TCH-${String(i + 1).padStart(3, "0")},${name},${email},${subject},${reason},${date}`;
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "rejected_teachers.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Rejected teachers list exported!");
  };

  const copyEmail = (email) => {
    if (!email) return;
    navigator.clipboard.writeText(email);
    toast.info("Email copied!", { autoClose: 1400 });
  };

  // Search filter
  const filtered = rejectedList.filter((t) => {
    const query = search.toLowerCase();
    const nameMatch = (t.name || t.fullName || "").toLowerCase().includes(query);
    const subjectMatch = (t.subject || t.specialization || "").toLowerCase().includes(query);
    const emailMatch = (t.email || "").toLowerCase().includes(query);
    return nameMatch || subjectMatch || emailMatch;
  });

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const paginatedTeachers = filtered.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getAvatarGradient = (index) => {
    const gradients = [
      "from-rose-500 to-pink-600",
      "from-red-500 to-orange-600",
      "from-indigo-600 to-violet-600",
      "from-amber-500 to-rose-600",
      "from-slate-600 to-slate-800",
    ];
    return gradients[index % gradients.length];
  };

  return (
    <div className="sunita_rejected_teachers min-h-screen bg-gradient-to-br from-rose-50/40 via-slate-50 to-indigo-50/50 p-4 sm:p-6 lg:p-8 text-slate-900">
      <style>{`
        .sunitajana_rejected_heading {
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
        {/* Compact Top Header Card */}
        <div className="flex flex-col gap-4 rounded-2xl border border-rose-200/60 bg-white/90 p-5 shadow-sm shadow-rose-950/5 backdrop-blur-md md:flex-row md:items-center md:justify-between">
          <div className="w-full text-left md:flex-1">
            <div className="flex items-center justify-start gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-inset ring-rose-500/30">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500"></span>
                DECLINED APPLICATIONS
              </span>
              <span className="text-xs font-medium text-slate-400">
                Verification Archive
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
              className="sunitajana_rejected_heading mt-2 font-bold tracking-tight text-slate-900"
            >
              Rejected Teachers
            </div>
            <p className="mt-2.5 text-left text-xs text-slate-500">
              Applications declined due to verification issues. You can reconsider or remove records.
            </p>
          </div>

          {/* Side-by-Side Counter & Action Buttons */}
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-rose-200 bg-rose-50/90 px-3.5 py-2">
              <span className="text-xs font-semibold text-rose-800">Rejected:</span>
              <span className="rounded-md bg-rose-600 px-2 py-0.5 text-xs font-extrabold text-white">
                {rejectedList.length}
              </span>
            </div>

            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-2xs transition hover:border-rose-200 hover:bg-rose-50/60 hover:text-rose-700"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export
            </button>

            <button
              onClick={fetchRejectedTeachers}
              disabled={loading}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm shadow-rose-600/20 transition hover:opacity-95 active:scale-[0.98] disabled:opacity-60"
            >
              <svg
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              {loading ? "Syncing..." : "Refresh"}
            </button>
          </div>
        </div>

        {/* Main Table Container */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-md shadow-slate-950/5">
          {/* Toolbar */}
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                Declined Records
              </h2>
              <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700 ring-1 ring-inset ring-rose-600/15">
                {filtered.length}
              </span>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <svg
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-rose-500"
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
                placeholder="Search name, email or subject..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-8 text-xs font-medium text-slate-800 placeholder-slate-400 transition focus:border-rose-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-rose-500/15"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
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
                <tr className="border-b border-rose-100 bg-gradient-to-r from-rose-50/80 via-pink-50/40 to-indigo-50/50 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                  <th className="px-6 py-4">ID</th>
                  <th className="px-4 py-4">Teacher Info</th>
                  <th className="px-4 py-4">Subject</th>
                  <th className="px-4 py-4">Rejection Reason</th>
                  <th className="px-4 py-4">Rejected Date</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  [...Array(4)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4">
                        <div className="h-4 w-16 rounded bg-slate-200"></div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-slate-200"></div>
                          <div className="space-y-1.5">
                            <div className="h-3.5 w-28 rounded bg-slate-200"></div>
                            <div className="h-3 w-36 rounded bg-slate-100"></div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="h-5 w-24 rounded bg-slate-200"></div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="h-4 w-28 rounded bg-slate-200"></div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="h-4 w-20 rounded bg-slate-200"></div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="h-6 w-20 rounded-full bg-slate-200"></div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="ml-auto h-7 w-28 rounded-lg bg-slate-200"></div>
                      </td>
                    </tr>
                  ))
                ) : errorMsg ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center">
                      <div className="mx-auto max-w-md rounded-2xl border border-rose-200 bg-rose-50 p-4">
                        <p className="text-sm font-bold text-rose-800">{errorMsg}</p>
                      </div>
                    </td>
                  </tr>
                ) : paginatedTeachers.length > 0 ? (
                  paginatedTeachers.map((teacher, idx) => {
                    const globalIndex = (currentPage - 1) * itemsPerPage + idx;
                    const displayName = teacher.name || teacher.fullName || "No Name";
                    const initials = displayName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2);
                    const isProcessing = processingId === teacher._id;

                    return (
                      <tr
                        key={teacher._id || globalIndex}
                        className="group transition-colors hover:bg-rose-50/35"
                      >
                        <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-bold text-rose-600">
                          TCH-{String(globalIndex + 1).padStart(3, "0")}
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3.5">
                            <div
                              onClick={() => setSelectedTeacher(teacher)}
                              className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br ${getAvatarGradient(
                                globalIndex
                              )} text-xs font-extrabold text-white shadow-sm ring-2 ring-white`}
                            >
                              {initials || "T"}
                            </div>
                            <div>
                              <button
                                onClick={() => setSelectedTeacher(teacher)}
                                className="text-left font-bold text-slate-900 transition hover:text-rose-600"
                              >
                                {displayName}
                              </button>
                              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                <span>{teacher.email || "No Email"}</span>
                                {teacher.email && (
                                  <button
                                    onClick={() => copyEmail(teacher.email)}
                                    title="Copy Email"
                                    className="opacity-0 transition group-hover:opacity-100 text-rose-500 hover:text-rose-700"
                                  >
                                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                    </svg>
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          <span className="inline-flex items-center rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/15">
                            {teacher.subject || teacher.specialization || "Not Specified"}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700">
                            <svg className="h-3.5 w-3.5 shrink-0 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            {teacher.rejectionReason || teacher.reason || "Verification declined"}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-xs font-medium text-slate-500">
                          {teacher.updatedAt || teacher.createdAt
                            ? new Date(teacher.updatedAt || teacher.createdAt).toLocaleDateString(
                                "en-GB",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                }
                              )
                            : "N/A"}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-3 py-1 text-xs font-bold text-rose-700 ring-1 ring-inset ring-rose-500/30">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500"></span>
                            Rejected
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setSelectedTeacher(teacher)}
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                              title="Inspect Details"
                            >
                              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </button>

                            <button
                              disabled={isProcessing}
                              onClick={() => handleReApprove(teacher._id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-600 hover:text-white disabled:opacity-50"
                              title="Reconsider & Approve"
                            >
                              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                              Re-Approve
                            </button>

                            <button
                              disabled={isProcessing}
                              onClick={() => handleDelete(teacher._id)}
                              className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 transition hover:bg-rose-600 hover:text-white disabled:opacity-50"
                              title="Delete Permanently"
                            >
                              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="7" className="px-6 py-16 text-center">
                      <p className="text-sm font-bold text-slate-800">
                        No rejected applications found
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        There are currently no declined instructor requests in the database.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          {!loading && filtered.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-4 border-t border-rose-50 bg-rose-50/25 px-6 py-4 text-slate-600 sm:flex-row">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span>
                  Showing{" "}
                  <span className="font-bold text-slate-900">
                    {(currentPage - 1) * itemsPerPage + 1}
                  </span>
                  –
                  <span className="font-bold text-slate-900">
                    {Math.min(currentPage * itemsPerPage, filtered.length)}
                  </span>{" "}
                  of <span className="font-bold text-slate-900">{filtered.length}</span>
                </span>
                <span>•</span>
                <div className="flex items-center gap-1.5">
                  <span>Rows:</span>
                  <select
                    value={itemsPerPage}
                    onChange={(e) => setItemsPerPage(Number(e.target.value))}
                    className="rounded-lg border border-rose-200 bg-white px-2 py-1 text-xs font-bold text-rose-700 focus:outline-none"
                  >
                    <option value={6}>6</option>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                  </select>
                </div>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Prev
                  </button>
                  {[...Array(totalPages)].map((_, index) => {
                    const pageNum = index + 1;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`h-7 min-w-[28px] rounded-lg px-2.5 text-xs font-bold transition ${
                          currentPage === pageNum
                            ? "bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-sm"
                            : "text-slate-600 hover:bg-rose-100/70 hover:text-rose-700"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Slide-Over Rejected Application Drawer */}
      {selectedTeacher && (
        <div
          onClick={() => setSelectedTeacher(null)}
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col justify-between bg-white text-slate-900 shadow-2xl"
          >
            <div>
              {/* Drawer Header */}
              <div className="bg-gradient-to-r from-rose-600 via-pink-600 to-red-600 p-6 text-white">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                    Rejected Application
                  </span>
                  <button
                    onClick={() => setSelectedTeacher(null)}
                    className="rounded-lg bg-white/15 p-1.5 text-white transition hover:bg-white/25"
                  >
                    ✕
                  </button>
                </div>

                <div className="mt-5 flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-lg font-extrabold text-rose-600 shadow-md">
                    {(selectedTeacher.name || selectedTeacher.fullName || "T")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold">
                      {selectedTeacher.name || selectedTeacher.fullName || "Applicant"}
                    </h3>
                    <p className="text-xs text-rose-100">{selectedTeacher.email}</p>
                  </div>
                </div>
              </div>

              {/* Details */}
              <div className="p-6 space-y-4">
                <div className="space-y-3 rounded-2xl border border-rose-100 bg-rose-50/40 p-4 text-xs">
                  <div className="flex items-center justify-between border-b border-rose-100/80 pb-2.5">
                    <span className="text-slate-500">Subject / Specialization</span>
                    <span className="font-bold text-indigo-700">
                      {selectedTeacher.subject || selectedTeacher.specialization || "Not Specified"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-rose-100/80 pb-2.5">
                    <span className="text-slate-500">Rejection Reason</span>
                    <span className="font-bold text-rose-600">
                      {selectedTeacher.rejectionReason ||
                        selectedTeacher.reason ||
                        "Verification declined"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-rose-100/80 pb-2.5">
                    <span className="text-slate-500">Rejected On</span>
                    <span className="font-bold text-slate-900">
                      {selectedTeacher.updatedAt || selectedTeacher.createdAt
                        ? new Date(
                            selectedTeacher.updatedAt || selectedTeacher.createdAt
                          ).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : "N/A"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Database ID</span>
                    <span className="font-mono text-[11px] font-semibold text-slate-700">
                      {selectedTeacher._id || "N/A"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-6 py-4">
              <button
                disabled={processingId === selectedTeacher._id}
                onClick={() => handleDelete(selectedTeacher._id)}
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-600 hover:text-white disabled:opacity-50"
              >
                Delete Record
              </button>
              <button
                disabled={processingId === selectedTeacher._id}
                onClick={() => handleReApprove(selectedTeacher._id)}
                className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-50"
              >
                Re-Approve Instructor
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RejectTeacher;