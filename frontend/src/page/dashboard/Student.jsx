import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const Student = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [processingId, setProcessingId] = useState(null);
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

  // Function to fetch all students from the database
  // Note: If your backend route uses a different name (e.g., /getAllStudents or /students), update the URL below
  const fetchStudents = async () => {
    try {
      setLoading(true);
      setErrorMsg("");

      const response = await axios.get(`${BASE_URL}/getAllStudent`, getAuthConfig());
      let extractedList = [];
      if (Array.isArray(response.data)) {
        extractedList = response.data;
      } else if (response.data && typeof response.data === "object") {
        const arrayKey = Object.keys(response.data).find((key) =>
          Array.isArray(response.data[key])
        );
        if (arrayKey) {
          extractedList = response.data[arrayKey];
        }
      }

      setStudents(extractedList);
    } catch (error) {
      console.error("Error fetching students:", error);
      const errMessage =
        error.response?.data?.message ||
        error.response?.statusText ||
        "Failed to load students from database.";
      setErrorMsg(`Error (${error.response?.status || "Network"}): ${errMessage}`);
      toast.error(errMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, itemsPerPage]);

  // Student delete confirmation handler
  const confirmAndDelete = async (id, toastId) => {
    toast.dismiss(toastId);
    try {
      setProcessingId(id);
      await axios.delete(`${BASE_URL}/deleteUser/${id}`, getAuthConfig());
      setStudents((prev) => prev.filter((s) => s._id !== id));
      if (selectedStudent?._id === id) setSelectedStudent(null);
      toast.success("Student account deleted successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete student");
    } finally {
      setProcessingId(null);
    }
  };

  const handleDelete = (id) => {
    toast.warn(
      ({ closeToast }) => (
        <div className="p-1">
          <p className="text-sm font-bold text-slate-900">Delete this student?</p>
          <p className="mt-1 text-xs text-slate-500">
            This will permanently remove the student record from MongoDB.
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
    if (filteredStudents.length === 0) {
      toast.info("No student records to export.");
      return;
    }
    const headers = ["Student ID,Name,Email,Phone,Role,Status,Enrolled Date"];
    const rows = filteredStudents.map((s, i) => {
      const name = (s.name || s.fullName || s.username || "No Name").replace(/,/g, "");
      const email = s.email || "N/A";
      const phone = s.phone || s.mobile || "N/A";
      const role = s.role || "Student";
      const status = s.status || "Active";
      const date = s.createdAt ? new Date(s.createdAt).toLocaleDateString("en-GB") : "N/A";
      return `STU-${String(i + 101).padStart(3, "0")},${name},${email},${phone},${role},${status},${date}`;
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "learnnext_students.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Students list exported!");
  };

  const copyEmail = (email) => {
    if (!email) return;
    navigator.clipboard.writeText(email);
    toast.info("Email copied!", { autoClose: 1400 });
  };

  // Search filter (by name, email, or phone number)
  const filteredStudents = students.filter((s) => {
    const query = search.toLowerCase();
    const nameMatch = (s.name || s.fullName || s.username || "").toLowerCase().includes(query);
    const emailMatch = (s.email || "").toLowerCase().includes(query);
    const phoneMatch = String(s.phone || s.mobile || "").toLowerCase().includes(query);
    return nameMatch || emailMatch || phoneMatch;
  });

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / itemsPerPage));
  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getAvatarGradient = (index) => {
    const gradients = [
      "from-blue-600 to-cyan-500",
      "from-indigo-600 to-violet-600",
      "from-sky-500 to-teal-500",
      "from-violet-600 to-fuchsia-600",
      "from-cyan-600 to-blue-700",
    ];
    return gradients[index % gradients.length];
  };

  return (
    <div className="sunita_students_page min-h-screen bg-gradient-to-br from-sky-50/50 via-slate-50 to-indigo-50/50 p-4 sm:p-6 lg:p-8 text-slate-900">
      <style>{`
        .sunitajana_students_heading {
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
        <div className="flex flex-col gap-4 rounded-2xl border border-sky-200/60 bg-white/90 p-5 shadow-sm shadow-sky-950/5 backdrop-blur-md md:flex-row md:items-center md:justify-between">
          <div className="w-full text-left md:flex-1">
            <div className="flex items-center justify-start gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-bold text-sky-700 ring-1 ring-inset ring-sky-500/30">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-500"></span>
                LEARNERS DIRECTORY
              </span>
              <span className="text-xs font-medium text-slate-400">
                Student Management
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
              className="sunitajana_students_heading mt-2 font-bold tracking-tight text-slate-900"
            >
              All Registered Students
            </div>
            <p className="mt-2.5 text-left text-xs text-slate-500">
              View, search, and manage all enrolled student records from the database.
            </p>
          </div>

          {/* Side-by-Side Counter & Action Buttons */}
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-sky-200 bg-sky-50/90 px-3.5 py-2">
              <span className="text-xs font-semibold text-sky-800">Total Students:</span>
              <span className="rounded-md bg-sky-600 px-2 py-0.5 text-xs font-extrabold text-white">
                {students.length}
              </span>
            </div>

            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-2xs transition hover:border-sky-200 hover:bg-sky-50/60 hover:text-sky-700"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export
            </button>

            <button
              onClick={fetchStudents}
              disabled={loading}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-3.5 py-2 text-xs font-bold text-white shadow-sm shadow-sky-600/20 transition hover:opacity-95 active:scale-[0.98] disabled:opacity-60"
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
                Student Records
              </h2>
              <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-bold text-sky-700 ring-1 ring-inset ring-sky-600/15">
                {filteredStudents.length}
              </span>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <svg
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-500"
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
                placeholder="Search name, email or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-8 text-xs font-medium text-slate-800 placeholder-slate-400 transition focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-sky-500/15"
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
                <tr className="border-b border-sky-100 bg-gradient-to-r from-sky-50/80 via-blue-50/50 to-indigo-50/50 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                  <th className="px-6 py-4">Student ID</th>
                  <th className="px-4 py-4">Student Info</th>
                  <th className="px-4 py-4">Phone / Contact</th>
                  <th className="px-4 py-4">Role</th>
                  <th className="px-4 py-4">Enrolled Date</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  [...Array(5)].map((_, i) => (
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
                        <div className="h-4 w-24 rounded bg-slate-200"></div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="h-5 w-16 rounded bg-slate-200"></div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="h-4 w-20 rounded bg-slate-200"></div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="h-6 w-20 rounded-full bg-slate-200"></div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="ml-auto h-7 w-20 rounded-lg bg-slate-200"></div>
                      </td>
                    </tr>
                  ))
                ) : errorMsg ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center">
                      <div className="mx-auto max-w-md rounded-2xl border border-rose-200 bg-rose-50 p-4">
                        <p className="text-sm font-bold text-rose-800">{errorMsg}</p>
                        <p className="mt-1 text-xs text-rose-600">
                          Verify if your backend endpoint is <code>/api/admin/getAllStudent</code>
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : paginatedStudents.length > 0 ? (
                  paginatedStudents.map((student, idx) => {
                    const globalIndex = (currentPage - 1) * itemsPerPage + idx;
                    const displayName =
                      student.name || student.fullName || student.username || "No Name";
                    const initials = displayName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2);
                    const isProcessing = processingId === student._id;

                    return (
                      <tr
                        key={student._id || globalIndex}
                        className="group transition-colors hover:bg-sky-50/40"
                      >
                        <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-bold text-sky-600">
                          STU-{String(globalIndex + 101).padStart(3, "0")}
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3.5">
                            <div
                              onClick={() => setSelectedStudent(student)}
                              className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br ${getAvatarGradient(
                                globalIndex
                              )} text-xs font-extrabold text-white shadow-sm ring-2 ring-white`}
                            >
                              {initials || "S"}
                            </div>
                            <div>
                              <button
                                onClick={() => setSelectedStudent(student)}
                                className="text-left font-bold text-slate-900 transition hover:text-sky-600"
                              >
                                {displayName}
                              </button>
                              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                <span>{student.email || "No Email"}</span>
                                {student.email && (
                                  <button
                                    onClick={() => copyEmail(student.email)}
                                    title="Copy Email"
                                    className="opacity-0 transition group-hover:opacity-100 text-sky-500 hover:text-sky-700"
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

                        <td className="whitespace-nowrap px-4 py-4 text-xs font-semibold text-slate-600">
                          {student.phone || student.mobile || "Not Provided"}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          <span className="inline-flex items-center rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-semibold capitalize text-sky-700 ring-1 ring-inset ring-sky-600/15">
                            {student.role || "Student"}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-xs font-medium text-slate-500">
                          {student.createdAt
                            ? new Date(student.createdAt).toLocaleDateString("en-GB", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })
                            : "N/A"}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-500/30">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                            {student.status || "Active"}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setSelectedStudent(student)}
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700"
                              title="View Student Profile"
                            >
                              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </button>

                            <button
                              disabled={isProcessing}
                              onClick={() => handleDelete(student._id)}
                              className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 transition hover:bg-rose-600 hover:text-white disabled:opacity-50"
                              title="Delete Student"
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
                        No students found in database
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Try clearing your search query or refresh the data.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          {!loading && filteredStudents.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-4 border-t border-sky-50 bg-sky-50/25 px-6 py-4 text-slate-600 sm:flex-row">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span>
                  Showing{" "}
                  <span className="font-bold text-slate-900">
                    {(currentPage - 1) * itemsPerPage + 1}
                  </span>
                  –
                  <span className="font-bold text-slate-900">
                    {Math.min(currentPage * itemsPerPage, filteredStudents.length)}
                  </span>{" "}
                  of <span className="font-bold text-slate-900">{filteredStudents.length}</span>{" "}
                  students
                </span>
                <span>•</span>
                <div className="flex items-center gap-1.5">
                  <span>Rows:</span>
                  <select
                    value={itemsPerPage}
                    onChange={(e) => setItemsPerPage(Number(e.target.value))}
                    className="rounded-lg border border-sky-200 bg-white px-2 py-1 text-xs font-bold text-sky-700 focus:outline-none"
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
                    className="rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-xs font-bold text-sky-700 transition hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40"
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
                            ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-sm"
                            : "text-slate-600 hover:bg-sky-100/70 hover:text-sky-700"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-xs font-bold text-sky-700 transition hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Slide-Over Student Profile Drawer */}
      {selectedStudent && (
        <div
          onClick={() => setSelectedStudent(null)}
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col justify-between bg-white text-slate-900 shadow-2xl"
          >
            <div>
              {/* Drawer Header */}
              <div className="bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-600 p-6 text-white">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                    Enrolled Student
                  </span>
                  <button
                    onClick={() => setSelectedStudent(null)}
                    className="rounded-lg bg-white/15 p-1.5 text-white transition hover:bg-white/25"
                  >
                    ✕
                  </button>
                </div>

                <div className="mt-5 flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-lg font-extrabold text-sky-600 shadow-md">
                    {(selectedStudent.name || selectedStudent.fullName || "S")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold">
                      {selectedStudent.name ||
                        selectedStudent.fullName ||
                        selectedStudent.username ||
                        "Student"}
                    </h3>
                    <p className="text-xs text-sky-100">{selectedStudent.email}</p>
                  </div>
                </div>
              </div>

              {/* Details */}
              <div className="p-6 space-y-4">
                <div className="space-y-3 rounded-2xl border border-sky-100 bg-sky-50/40 p-4 text-xs">
                  <div className="flex items-center justify-between border-b border-sky-100/80 pb-2.5">
                    <span className="text-slate-500">Phone / Contact</span>
                    <span className="font-bold text-slate-900">
                      {selectedStudent.phone || selectedStudent.mobile || "Not Provided"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-sky-100/80 pb-2.5">
                    <span className="text-slate-500">Account Role</span>
                    <span className="font-bold capitalize text-sky-700">
                      {selectedStudent.role || "Student"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-sky-100/80 pb-2.5">
                    <span className="text-slate-500">Account Status</span>
                    <span className="font-bold text-emerald-600">
                      {selectedStudent.status || "Active"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-sky-100/80 pb-2.5">
                    <span className="text-slate-500">Enrolled Date</span>
                    <span className="font-bold text-slate-900">
                      {selectedStudent.createdAt
                        ? new Date(selectedStudent.createdAt).toLocaleDateString("en-GB", {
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
                      {selectedStudent._id || "N/A"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-6 py-4">
              <button
                disabled={processingId === selectedStudent._id}
                onClick={() => handleDelete(selectedStudent._id)}
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-600 hover:text-white disabled:opacity-50"
              >
                Delete Student
              </button>
              <button
                onClick={() => setSelectedStudent(null)}
                className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-bold text-white transition hover:bg-sky-600"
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

export default Student;