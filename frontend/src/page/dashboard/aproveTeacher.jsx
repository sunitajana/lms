import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const AproveTeacher = () => {
  const [search, setSearch] = useState("");
  const [approvedTeachers, setApprovedTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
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

  const fetchApprovedTeachers = async () => {
    try {
      setLoading(true);
      setErrorMsg("");

      const response = await axios.get(`${BASE_URL}/getAllTeacher`, getAuthConfig());
      const allTeachers =
        response.data.teacher ||
        response.data.teachers ||
        (Array.isArray(response.data) ? response.data : []);

      // Filter only approved teachers
      const onlyApproved = allTeachers.filter(
        (t) => t.status?.toLowerCase() === "approved" || t.isApproved === true
      );

      setApprovedTeachers(onlyApproved);
    } catch (error) {
      console.error("Error fetching approved teachers:", error);
      const errMessage =
        error.response?.data?.message || "Failed to load approved teachers from database.";
      setErrorMsg(errMessage);
      toast.error(errMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovedTeachers();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, itemsPerPage]);

  // CSV export function
  const handleExportCSV = () => {
    if (filtered.length === 0) {
      toast.info("No approved teachers to export.");
      return;
    }
    const headers = ["ID,Name,Email,Subject,Qualification,Approved Date"];
    const rows = filtered.map((t, i) => {
      const name = (t.name || t.fullName || "N/A").replace(/,/g, "");
      const email = t.email || "N/A";
      const subject = (t.subject || t.specialization || "Not Specified").replace(/,/g, "");
      const qual = (t.qualification || "Not Specified").replace(/,/g, "");
      const date =
        t.updatedAt || t.createdAt
          ? new Date(t.updatedAt || t.createdAt).toLocaleDateString("en-GB")
          : "N/A";
      return `TCH-${String(i + 1).padStart(3, "0")},${name},${email},${subject},${qual},${date}`;
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "approved_teachers.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Approved teachers list exported!");
  };

  const copyEmail = (email) => {
    if (!email) return;
    navigator.clipboard.writeText(email);
    toast.info("Email copied!", { autoClose: 1400 });
  };

  // Search filter (by name, email, or subject)
  const filtered = approvedTeachers.filter((t) => {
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
      "from-emerald-500 to-teal-600",
      "from-indigo-600 to-violet-600",
      "from-sky-500 to-blue-600",
      "from-teal-500 to-cyan-600",
      "from-violet-600 to-purple-600",
    ];
    return gradients[index % gradients.length];
  };

  return (
    <div className="sunita_approved_teachers min-h-screen bg-gradient-to-br from-emerald-50/40 via-slate-50 to-indigo-50/50 p-4 sm:p-6 lg:p-8 text-slate-900">
      <style>{`
        .sunitajana_approved_heading {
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
        <div className="flex flex-col gap-4 rounded-2xl border border-emerald-200/60 bg-white/90 p-5 shadow-sm shadow-emerald-950/5 backdrop-blur-md md:flex-row md:items-center md:justify-between">
          <div className="w-full text-left md:flex-1">
            <div className="flex items-center justify-start gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-500/30">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                VERIFIED FACULTY
              </span>
              <span className="text-xs font-medium text-slate-400">
                Active Instructors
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
              className="sunitajana_approved_heading mt-2 font-bold tracking-tight text-slate-900"
            >
              Approved Teachers
            </div>
            <p className="mt-2.5 text-left text-xs text-slate-500">
              Verified educators actively teaching and managing courses on the platform.
            </p>
          </div>

          {/* Side-by-Side Counter & Action Buttons */}
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-emerald-200 bg-emerald-50/90 px-3.5 py-2">
              <span className="text-xs font-semibold text-emerald-800">Active Faculty:</span>
              <span className="rounded-md bg-emerald-600 px-2 py-0.5 text-xs font-extrabold text-white">
                {approvedTeachers.length}
              </span>
            </div>

            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-2xs transition hover:border-emerald-200 hover:bg-emerald-50/60 hover:text-emerald-700"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export
            </button>

            <button
              onClick={fetchApprovedTeachers}
              disabled={loading}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm shadow-emerald-600/20 transition hover:opacity-95 active:scale-[0.98] disabled:opacity-60"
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
                Verified Directory
              </h2>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-600/15">
                {filtered.length}
              </span>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <svg
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600"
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
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-8 text-xs font-medium text-slate-800 placeholder-slate-400 transition focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-emerald-500/15"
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
                <tr className="border-b border-emerald-100 bg-gradient-to-r from-emerald-50/80 via-teal-50/40 to-indigo-50/50 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                  <th className="px-6 py-4">ID</th>
                  <th className="px-4 py-4">Teacher Info</th>
                  <th className="px-4 py-4">Subject</th>
                  <th className="px-4 py-4">Qualification</th>
                  <th className="px-4 py-4">Approved On</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Details</th>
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
                        <div className="h-4 w-24 rounded bg-slate-200"></div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="h-4 w-20 rounded bg-slate-200"></div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="h-6 w-20 rounded-full bg-slate-200"></div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="ml-auto h-7 w-8 rounded-lg bg-slate-200"></div>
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
                ) : paginatedTeachers.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-16 text-center">
                      <p className="text-sm font-bold text-slate-800">
                        No approved teachers found
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Try clearing your search filter or approve pending requests first.
                      </p>
                    </td>
                  </tr>
                ) : (
                  paginatedTeachers.map((teacher, idx) => {
                    const globalIndex = (currentPage - 1) * itemsPerPage + idx;
                    const displayName = teacher.name || teacher.fullName || "N/A";
                    const initials = displayName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2);

                    return (
                      <tr
                        key={teacher._id || globalIndex}
                        className="group transition-colors hover:bg-emerald-50/35"
                      >
                        <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-bold text-emerald-700">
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
                                className="text-left font-bold text-slate-900 transition hover:text-emerald-600"
                              >
                                {displayName}
                              </button>
                              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                <span>{teacher.email || "No Email"}</span>
                                {teacher.email && (
                                  <button
                                    onClick={() => copyEmail(teacher.email)}
                                    title="Copy Email"
                                    className="opacity-0 transition group-hover:opacity-100 text-emerald-500 hover:text-emerald-700"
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

                        <td className="whitespace-nowrap px-4 py-4">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                            <svg className="h-3.5 w-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
                            </svg>
                            {teacher.qualification || "Not Specified"}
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
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-500/30">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                            Approved
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          <button
                            onClick={() => setSelectedTeacher(teacher)}
                            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                            title="View Instructor Profile"
                          >
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          {!loading && filtered.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-4 border-t border-emerald-50 bg-emerald-50/25 px-6 py-4 text-slate-600 sm:flex-row">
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
                    className="rounded-lg border border-emerald-200 bg-white px-2 py-1 text-xs font-bold text-emerald-700 focus:outline-none"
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
                    className="rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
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
                            ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm"
                            : "text-slate-600 hover:bg-emerald-100/70 hover:text-emerald-700"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Slide-Over Verified Profile Drawer */}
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
              <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 p-6 text-white">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                    Verified Instructor
                  </span>
                  <button
                    onClick={() => setSelectedTeacher(null)}
                    className="rounded-lg bg-white/15 p-1.5 text-white transition hover:bg-white/25"
                  >
                    ✕
                  </button>
                </div>

                <div className="mt-5 flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-lg font-extrabold text-emerald-700 shadow-md">
                    {(selectedTeacher.name || selectedTeacher.fullName || "T")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold">
                      {selectedTeacher.name || selectedTeacher.fullName || "Instructor"}
                    </h3>
                    <p className="text-xs text-emerald-100">{selectedTeacher.email}</p>
                  </div>
                </div>
              </div>

              {/* Details */}
              <div className="p-6 space-y-4">
                <div className="space-y-3 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4 text-xs">
                  <div className="flex items-center justify-between border-b border-emerald-100/80 pb-2.5">
                    <span className="text-slate-500">Subject / Specialization</span>
                    <span className="font-bold text-indigo-700">
                      {selectedTeacher.subject || selectedTeacher.specialization || "Not Specified"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-emerald-100/80 pb-2.5">
                    <span className="text-slate-500">Qualification</span>
                    <span className="font-bold text-slate-900">
                      {selectedTeacher.qualification || "Not Specified"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-emerald-100/80 pb-2.5">
                    <span className="text-slate-500">Status</span>
                    <span className="font-bold text-emerald-600">Approved & Active</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-emerald-100/80 pb-2.5">
                    <span className="text-slate-500">Approved Date</span>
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
            <div className="flex items-center justify-end border-t border-slate-100 bg-slate-50 px-6 py-4">
              <button
                onClick={() => setSelectedTeacher(null)}
                className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white transition hover:bg-emerald-600"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AproveTeacher;