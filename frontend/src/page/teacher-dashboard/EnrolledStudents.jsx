import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

export default function EnrolledStudents() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(6);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const BASE_URL = "https://lms-d6s3.onrender.com/api";

  const getAuthConfig = () => {
    const token =
      localStorage.getItem("token") || localStorage.getItem("accessToken");
    return {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      withCredentials: true,
    };
  };

  const fetchEnrolledStudents = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `${BASE_URL}/teacher/students`,
        getAuthConfig()
      );
      const data = Array.isArray(res.data)
        ? res.data
        : res.data?.students || res.data?.enrollments || [];
      setEnrollments(data);
    } catch (error) {
      // Backend route not live yet fallback — keeps UI clean without crashing
      setEnrollments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnrolledStudents();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, courseFilter, perPage]);

  // Unique courses list for dropdown filter
  const uniqueCourses = [
    ...new Set(
      enrollments
        .map((item) => item.courseTitle || item.course?.title)
        .filter(Boolean)
    ),
  ];

  // CSV Export
  const handleExportCSV = () => {
    if (enrollments.length === 0) {
      toast.info("No enrolled students to export yet.");
      return;
    }
    const headers = ["Student ID,Student Name,Email,Course Title,Progress,Enrolled Date"];
    const rows = enrollments.map((item, i) => {
      const name = (
        item.studentName ||
        item.student?.name ||
        item.name ||
        "Student"
      ).replace(/,/g, "");
      const email = item.studentEmail || item.student?.email || item.email || "N/A";
      const course = (
        item.courseTitle ||
        item.course?.title ||
        "Course"
      ).replace(/,/g, "");
      const progress = `${item.progress ?? 0}%`;
      const date = item.enrolledAt || item.createdAt
        ? new Date(item.enrolledAt || item.createdAt).toLocaleDateString("en-GB")
        : "N/A";
      return `#STU-${101 + i},${name},${email},${course},${progress},${date}`;
    });

    const csvContent =
      "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", "enrolled_students_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Student report downloaded!");
  };

  const copyEmail = (email) => {
    if (!email) return;
    navigator.clipboard.writeText(email);
    toast.info("Student email copied!", { autoClose: 1400 });
  };

  // Search & Course Filter
  const filteredStudents = enrollments.filter((item) => {
    const name = (
      item.studentName ||
      item.student?.name ||
      item.name ||
      ""
    ).toLowerCase();
    const email = (
      item.studentEmail ||
      item.student?.email ||
      item.email ||
      ""
    ).toLowerCase();
    const course = item.courseTitle || item.course?.title || "";

    const matchesSearch =
      name.includes(searchQuery.toLowerCase()) ||
      email.includes(searchQuery.toLowerCase()) ||
      course.toLowerCase().includes(searchQuery.toLowerCase());

    if (courseFilter !== "all") {
      return matchesSearch && course === courseFilter;
    }
    return matchesSearch;
  });

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / perPage));
  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  // Metrics
  const activeLearnersCount = enrollments.filter(
    (e) => (e.status || "active").toLowerCase() === "active"
  ).length;
  const avgProgress =
    enrollments.length > 0
      ? Math.round(
          enrollments.reduce((sum, e) => sum + (Number(e.progress) || 0), 0) /
            enrollments.length
        )
      : 0;

  const getAvatarGradient = (index) => {
    const gradients = [
      "from-blue-600 to-cyan-500",
      "from-indigo-600 to-violet-600",
      "from-emerald-500 to-teal-600",
      "from-pink-500 to-rose-600",
      "from-amber-500 to-orange-600",
    ];
    return gradients[index % gradients.length];
  };

  // 3 Vibrant Gradient KPI Cards
  const kpiCards = [
    {
      title: "Total Enrolled Students",
      value: enrollments.length,
      subtitle: "Across All Your Courses",
      gradient: "from-blue-600 via-sky-500 to-cyan-500",
      shadow: "shadow-sky-500/25",
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
        </svg>
      ),
    },
    {
      title: "Active Learners",
      value: activeLearnersCount,
      subtitle: "Verified Course Access",
      gradient: "from-indigo-600 via-violet-600 to-purple-700",
      shadow: "shadow-indigo-500/25",
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      title: "Avg. Completion Rate",
      value: `${avgProgress}%`,
      subtitle: "Student Lesson Progress",
      gradient: "from-emerald-500 via-teal-600 to-cyan-700",
      shadow: "shadow-emerald-500/25",
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="sunitajana_enrolled_students min-h-screen bg-gradient-to-br from-indigo-50/70 via-slate-50 to-purple-50/60 p-4 sm:p-6 lg:p-8 text-slate-900">
      <style>{`
        .sunitajana_enrolled_students_heading {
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
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-3 py-0.5 text-[11px] font-bold tracking-wide text-white shadow-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping"></span>
                STUDENT ROSTER
              </span>
              <span className="text-xs font-medium text-slate-400">
                Course Enrollments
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
              className="sunitajana_enrolled_students_heading mt-2 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text font-extrabold tracking-tight text-transparent"
            >
              Enrolled Students Directory
            </div>
            <p className="mt-2.5 text-left text-xs sm:text-sm text-slate-500">
              View learners who purchased your courses, track completion progress, and inspect enrollment details.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-2 rounded-xl border border-sky-100 bg-sky-50/70 px-4 py-2.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-100"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export CSV
            </button>

            <button
              onClick={fetchEnrolledStudents}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-sky-500/25 transition hover:opacity-95 active:scale-[0.98] disabled:opacity-60"
            >
              <svg
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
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
              {loading ? "Syncing..." : "Refresh List"}
            </button>
          </div>
        </div>

        {/* 3 Vibrant Gradient KPI Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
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

        {/* =========================================================
            ENROLLED STUDENTS TABLE CARD (Admin Students Table Style)
           ========================================================= */}
        <div className="overflow-hidden rounded-2xl border border-sky-100/90 bg-white shadow-md shadow-sky-950/5">
          {/* Toolbar: Course Filter + Search */}
          <div className="flex flex-col gap-4 border-b border-slate-100 bg-gradient-to-r from-sky-50/70 via-white to-cyan-50/50 p-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-sm">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                </svg>
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-extrabold text-slate-900">
                    My Learners
                  </h2>
                  <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-bold text-sky-700">
                    {enrollments.length} Total
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Filter by course or search student name & email
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {/* Course Filter Dropdown */}
              <select
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                className="rounded-xl border border-sky-100 bg-sky-50/50 px-3.5 py-2 text-xs font-bold text-slate-700 transition focus:border-sky-500 focus:bg-white focus:outline-none"
              >
                <option value="all">All Courses ({uniqueCourses.length})</option>
                {uniqueCourses.map((title, i) => (
                  <option key={i} value={title}>
                    {title}
                  </option>
                ))}
              </select>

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
                  placeholder="Search student name or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-sky-100 bg-sky-50/40 py-2 pl-10 pr-8 text-xs font-medium text-slate-800 placeholder-slate-400 transition focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-sky-500/15"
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
          </div>

          {/* Students Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-sky-100 bg-gradient-to-r from-sky-50/90 via-blue-50/60 to-cyan-50/90 text-[11px] font-bold uppercase tracking-wider text-sky-950">
                  <th className="px-6 py-4">Student ID</th>
                  <th className="px-4 py-4">Student Info</th>
                  <th className="px-4 py-4">Enrolled Course</th>
                  <th className="px-4 py-4">Progress</th>
                  <th className="px-4 py-4">Enrolled Date</th>
                  <th className="px-6 py-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  [...Array(3)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-4 w-16 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-slate-200"></div>
                          <div className="space-y-1.5">
                            <div className="h-3.5 w-28 rounded bg-slate-200"></div>
                            <div className="h-3 w-36 rounded bg-slate-100"></div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4"><div className="h-5 w-32 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-3 w-24 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-4 w-20 rounded bg-slate-200"></div></td>
                      <td className="px-6 py-4 text-right"><div className="ml-auto h-7 w-16 rounded-lg bg-slate-200"></div></td>
                    </tr>
                  ))
                ) : paginatedStudents.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-14 text-center">
                      <div className="mx-auto max-w-sm space-y-2">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-2xl">
                          🎓
                        </div>
                        <p className="text-sm font-bold text-slate-700">
                          No students enrolled yet
                        </p>
                        <p className="text-xs text-slate-400">
                          When learners enroll in your courses, their profiles, progress, and purchase dates will appear here.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedStudents.map((item, idx) => {
                    const globalIndex = (currentPage - 1) * perPage + idx;
                    const name =
                      item.studentName ||
                      item.student?.name ||
                      item.name ||
                      "Student";
                    const email =
                      item.studentEmail ||
                      item.student?.email ||
                      item.email ||
                      "No Email";
                    const courseTitle =
                      item.courseTitle || item.course?.title || "Course";
                    const progress = Math.min(100, Math.max(0, Number(item.progress) || 0));
                    const enrolledDate = item.enrolledAt || item.createdAt;

                    const initials = name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2);

                    return (
                      <tr
                        key={item._id || globalIndex}
                        className="group transition-colors hover:bg-sky-50/40"
                      >
                        <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-bold text-sky-600">
                          #STU-{globalIndex + 101}
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3.5">
                            <div
                              onClick={() =>
                                setSelectedStudent({
                                  name,
                                  email,
                                  courseTitle,
                                  progress,
                                  enrolledDate,
                                  id: item._id || `#STU-${globalIndex + 101}`,
                                })
                              }
                              className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-gradient-to-br ${getAvatarGradient(
                                globalIndex
                              )} text-xs font-extrabold text-white shadow-sm ring-2 ring-white`}
                            >
                              {initials || "S"}
                            </div>

                            <div>
                              <button
                                onClick={() =>
                                  setSelectedStudent({
                                    name,
                                    email,
                                    courseTitle,
                                    progress,
                                    enrolledDate,
                                    id: item._id || `#STU-${globalIndex + 101}`,
                                  })
                                }
                                className="text-left font-bold text-slate-900 transition hover:text-sky-600"
                              >
                                {name}
                              </button>
                              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                <span>{email}</span>
                                {email !== "No Email" && (
                                  <button
                                    onClick={() => copyEmail(email)}
                                    title="Copy Email"
                                    className="opacity-0 transition group-hover:opacity-100 text-sky-400 hover:text-sky-600"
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

                        <td className="px-4 py-4">
                          <span className="inline-flex items-center rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                            {courseTitle}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <div className="w-28 space-y-1">
                            <div className="flex justify-between text-[11px] font-bold text-slate-600">
                              <span>{progress}%</span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                              <div
                                style={{ width: `${progress}%` }}
                                className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-500"
                              />
                            </div>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-xs font-medium text-slate-500">
                          {enrolledDate
                            ? new Date(enrolledDate).toLocaleDateString("en-GB", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })
                            : "N/A"}
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          <button
                            onClick={() =>
                              setSelectedStudent({
                                name,
                                email,
                                courseTitle,
                                progress,
                                enrolledDate,
                                id: item._id || `#STU-${globalIndex + 101}`,
                              })
                            }
                            className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-700 transition hover:bg-sky-600 hover:text-white"
                          >
                            Inspect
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
          {!loading && filteredStudents.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-4 border-t border-sky-50 bg-sky-50/30 px-6 py-4 text-slate-600 sm:flex-row">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span>
                  Showing{" "}
                  <span className="font-bold text-slate-900">
                    {(currentPage - 1) * perPage + 1}
                  </span>
                  –
                  <span className="font-bold text-slate-900">
                    {Math.min(currentPage * perPage, filteredStudents.length)}
                  </span>{" "}
                  of{" "}
                  <span className="font-bold text-slate-900">
                    {filteredStudents.length}
                  </span>{" "}
                  learners
                </span>
                <span>•</span>
                <div className="flex items-center gap-1.5">
                  <span>Rows:</span>
                  <select
                    value={perPage}
                    onChange={(e) => setPerPage(Number(e.target.value))}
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
              <div className="bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-600 p-6 text-white">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                    Enrolled Learner
                  </span>
                  <button
                    onClick={() => setSelectedStudent(null)}
                    className="rounded-lg bg-white/15 p-1.5 text-white transition hover:bg-white/25"
                  >
                    ✕
                  </button>
                </div>

                <div className="mt-5 flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-lg font-extrabold text-sky-700 shadow-md">
                    {selectedStudent.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold">{selectedStudent.name}</h3>
                    <p className="text-xs text-white/90">{selectedStudent.email}</p>
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs">
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                    <span className="text-slate-500">Enrolled Course</span>
                    <span className="font-bold text-indigo-600">
                      {selectedStudent.courseTitle}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                    <span className="text-slate-500">Course Completion</span>
                    <span className="font-extrabold text-emerald-700">
                      {selectedStudent.progress}% Completed
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                    <span className="text-slate-500">Enrolled Date</span>
                    <span className="font-bold text-slate-900">
                      {selectedStudent.enrolledDate
                        ? new Date(selectedStudent.enrolledDate).toLocaleDateString(
                            "en-GB",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            }
                          )
                        : "N/A"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Record ID</span>
                    <span className="font-mono text-[11px] font-semibold text-slate-700">
                      {selectedStudent.id}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-slate-100 bg-slate-50 px-6 py-4">
              <button
                onClick={() => setSelectedStudent(null)}
                className="rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}      