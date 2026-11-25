import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

const TeacherOverview = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [courseSearch, setCourseSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [coursePage, setCoursePage] = useState(1);
  const [coursePerPage, setCoursePerPage] = useState(6);
  const [selectedCourse, setSelectedCourse] = useState(null);

  const storedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      return {};
    }
  })();

  const teacherName = storedUser?.name || storedUser?.username || "Instructor";
  const BASE_URL = "https://lms-d6s3.onrender.com/api";

  const getAuthConfig = () => {
    const token = localStorage.getItem("token") || localStorage.getItem("accessToken");
    return {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      withCredentials: true,
    };
  };

  // Helper to check the actual status field ("publish" / "published" / "draft") in the database
  const checkIsPublished = (course) => {
    const rawStatus = (course.status || "").toString().toLowerCase().trim();
    if (rawStatus === "publish" || rawStatus === "published") return true;
    if (rawStatus === "draft") return false;
    return course.isPublished === true;
  };

  const extractArray = (data) => {
    if (Array.isArray(data)) return data;
    if (data && typeof data === "object") {
      if (Array.isArray(data.courses)) return data.courses;
      const arrayKey = Object.keys(data).find((key) => Array.isArray(data[key]));
      if (arrayKey) return data[arrayKey];
    }
    return [];
  };

  // Fetch courses from backend endpoint (/api/course/getallcourse)
  const fetchTeacherCourses = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${BASE_URL}/course/getallcourse`, getAuthConfig());
      setCourses(extractArray(res.data));
    } catch (error) {
      console.error("Failed to fetch teacher courses:", error);
      toast.error(error?.response?.data?.message || "Failed to load your courses.");
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  // Toggle Publish <-> Draft directly from the dashboard (/api/course/updateCourseStutas/:id)
  const handleToggleStatus = async (course) => {
    const currentlyPublished = checkIsPublished(course);
    const nextStatus = currentlyPublished ? "draft" : "publish";

    try {
      setUpdatingId(course._id);
      await axios.put(
        `${BASE_URL}/course/updateCourseStutas/${course._id}`,
        { status: nextStatus },
        getAuthConfig()
      );

      setCourses((prev) =>
        prev.map((c) => (c._id === course._id ? { ...c, status: nextStatus } : c))
      );
      if (selectedCourse?._id === course._id) {
        setSelectedCourse((prev) => ({ ...prev, status: nextStatus }));
      }
      toast.success(
        nextStatus === "publish" ? "Course published!" : "Course moved to Draft."
      );
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update course status.");
    } finally {
      setUpdatingId(null);
    }
  };

  useEffect(() => {
    fetchTeacherCourses();
  }, []);

  useEffect(() => {
    setCoursePage(1);
  }, [courseSearch, statusFilter, coursePerPage]);

  // CSV Export
  const handleExportCSV = () => {
    if (courses.length === 0) {
      toast.info("No courses available to export yet.");
      return;
    }
    const headers = ["ID,Course Title,Category,Fees,Students,Status"];
    const rows = courses.map((c, i) => {
      const title = (c.title || "Untitled").replace(/,/g, "");
      const category = c.catagory || c.category || "General";
      const courseFee = c.fees ?? c.price ?? 0;
      const studentsCount = c.enrolledStudents?.length || c.studentsCount || 0;
      const status = checkIsPublished(c) ? "Published" : "Draft";
      return `#CRS-${i + 101},${title},${category},₹${courseFee},${studentsCount},${status}`;
    });
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", "my_courses_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Course report downloaded!");
  };

  // Metrics Calculation
  const publishedCount = courses.filter((c) => checkIsPublished(c)).length;
  const draftCount = courses.filter((c) => !checkIsPublished(c)).length;
  const totalCourses = courses.length;

  const totalStudents = courses.reduce(
    (sum, c) => sum + (c.enrolledStudents?.length || c.studentsCount || 0),
    0
  );
  const totalRevenue = courses.reduce(
    (sum, c) =>
      sum +
      (Number(c.fees ?? c.price) || 0) *
        (c.enrolledStudents?.length || c.studentsCount || 0),
    0
  );

  const publishedPercent =
    totalCourses > 0 ? Math.round((publishedCount / totalCourses) * 100) : 0;
  const draftPercent = totalCourses > 0 ? 100 - publishedPercent : 0;

  // Filter & Search
  const filteredCourses = courses.filter((c) => {
    const title = (c.title || "").toLowerCase();
    const category = (c.catagory || c.category || "").toLowerCase();
    const matchesSearch =
      title.includes(courseSearch.toLowerCase()) ||
      category.includes(courseSearch.toLowerCase());

    const isPub = checkIsPublished(c);
    if (statusFilter === "published") return matchesSearch && isPub;
    if (statusFilter === "draft") return matchesSearch && !isPub;
    return matchesSearch;
  });

  const totalPages = Math.max(1, Math.ceil(filteredCourses.length / coursePerPage));
  const paginatedCourses = filteredCourses.slice(
    (coursePage - 1) * coursePerPage,
    coursePage * coursePerPage
  );

  const getAvatarGradient = (index) => {
    const gradients = [
      "from-violet-600 to-indigo-600",
      "from-pink-500 to-rose-600",
      "from-amber-500 to-orange-600",
      "from-emerald-500 to-teal-600",
      "from-cyan-500 to-blue-600",
    ];
    return gradients[index % gradients.length];
  };

  const gradientCards = [
    {
      title: "My Total Courses",
      value: totalCourses,
      subtitle: `${publishedCount} Published • ${draftCount} Draft`,
      gradient: "from-indigo-600 via-violet-600 to-purple-700",
      shadow: "shadow-indigo-500/25",
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
    },
    {
      title: "Enrolled Students",
      value: totalStudents,
      subtitle: "Across All Courses",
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
      title: "Total Lectures",
      value: courses.reduce((acc, c) => acc + (c.lectures?.length || 0), 0),
      subtitle: "Video & Study Modules",
      gradient: "from-amber-500 via-orange-500 to-rose-500",
      shadow: "shadow-orange-500/25",
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      title: "Total Earnings",
      value: `₹${totalRevenue.toLocaleString("en-IN")}`,
      subtitle: "Razorpay Verified Sales",
      gradient: "from-emerald-500 via-teal-600 to-cyan-700",
      shadow: "shadow-emerald-500/25",
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="sunitajana_teacher_home min-h-screen bg-gradient-to-br from-indigo-50/70 via-slate-50 to-purple-50/60 p-4 sm:p-6 lg:p-8 text-slate-900">
      <style>{`
        .sunitajana_teacher_overview_heading {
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
        {/* Top Header Card — 38px Left-Aligned Heading & 3 Buttons Inline */}
        <div className="flex flex-col gap-4 rounded-2xl border border-white/80 bg-white/90 p-5 shadow-sm shadow-indigo-950/5 backdrop-blur-md lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 w-full text-left lg:flex-1">
            <div className="flex items-center justify-start gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-0.5 text-[11px] font-bold tracking-wide text-white shadow-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-ping"></span>
                LEARNNEXT STUDIO
              </span>
              <span className="text-xs font-medium text-slate-400">
                Instructor Control Panel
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
              className="sunitajana_teacher_overview_heading mt-2 truncate bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text font-extrabold tracking-tight text-transparent"
            >
              Welcome back, {teacherName}
            </div>
            <p className="mt-2.5 text-left text-xs text-slate-500">
              Create courses, upload video lectures, and track student enrollments & revenue.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap">
            <button
              onClick={fetchTeacherCourses}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <svg className="h-3.5 w-3.5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh
            </button>

            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-indigo-100 bg-indigo-50/70 px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export CSV
            </button>

            <Link
              to="/teacher-dashboard/create-course"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-indigo-500/25 transition hover:opacity-95 active:scale-[0.98]"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Create New Course
            </Link>
          </div>
        </div>

        {/* 4 Vibrant Gradient KPI Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {gradientCards.map((card, idx) => (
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

        {/* Visual Course Status Ratio Breakdown Bar */}
        <div className="rounded-2xl border border-white/80 bg-white/90 p-5 shadow-xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Course Catalog Distribution
            </span>
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-emerald-600">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
                Published ({publishedCount} • {publishedPercent}%)
              </span>
              <span className="flex items-center gap-1.5 text-amber-600">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500"></span>
                Draft ({draftCount} • {draftPercent}%)
              </span>
            </div>
          </div>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200/70">
            <div
              style={{ width: `${publishedPercent}%` }}
              className="bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all duration-500"
            />
            <div
              style={{ width: `${draftPercent}%` }}
              className="bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500"
            />
          </div>
        </div>

        {/* MY COURSES DIRECTORY TABLE */}
        <div className="overflow-hidden rounded-2xl border border-indigo-100/80 bg-white shadow-md shadow-indigo-950/5">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/40 px-6 py-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </span>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  My Courses Directory
                </h2>
                <p className="text-xs text-slate-500">
                  Click on status badge to toggle between Draft and Published
                </p>
              </div>
            </div>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 ring-1 ring-inset ring-indigo-600/15">
              {courses.length} Total
            </span>
          </div>

          {/* Filter Tabs & Search Toolbar */}
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: "all", label: "All Courses", count: courses.length, activeGrad: "from-indigo-600 to-violet-600" },
                { key: "published", label: "Published", count: publishedCount, activeGrad: "from-emerald-500 to-teal-600" },
                { key: "draft", label: "Drafts", count: draftCount, activeGrad: "from-amber-500 to-orange-500" },
              ].map((tab) => {
                const isActive = statusFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setStatusFilter(tab.key)}
                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                      isActive
                        ? `bg-gradient-to-r ${tab.activeGrad} text-white shadow-sm`
                        : "bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] font-extrabold ${
                        isActive ? "bg-white/25 text-white" : "bg-white text-slate-700"
                      }`}
                    >
                      {tab.count}
                    </span>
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
                placeholder="Search course title or category..."
                value={courseSearch}
                onChange={(e) => setCourseSearch(e.target.value)}
                className="w-full rounded-xl border border-indigo-100 bg-indigo-50/40 py-2 pl-10 pr-8 text-xs font-medium text-slate-800 placeholder-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-indigo-500/15"
              />
              {courseSearch && (
                <button
                  onClick={() => setCourseSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-500"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Courses Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-indigo-100 bg-gradient-to-r from-indigo-50/90 via-violet-50/70 to-purple-50/90 text-[11px] font-bold uppercase tracking-wider text-indigo-900">
                  <th className="px-6 py-4">Course ID</th>
                  <th className="px-4 py-4">Course Title</th>
                  <th className="px-4 py-4">Category</th>
                  <th className="px-4 py-4">Fees</th>
                  <th className="px-4 py-4">Students</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  [...Array(3)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-4 w-14 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-4 w-40 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-5 w-20 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-4 w-12 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-4 w-10 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-6 w-20 rounded-full bg-slate-200"></div></td>
                      <td className="px-6 py-4 text-right"><div className="ml-auto h-7 w-28 rounded-lg bg-slate-200"></div></td>
                    </tr>
                  ))
                ) : paginatedCourses.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-14 text-center">
                      <div className="mx-auto max-w-sm space-y-3">
                        <p className="text-sm font-bold text-slate-700">
                          No courses found
                        </p>
                        <p className="text-xs text-slate-400">
                          Start building your first course with video lectures and study material.
                        </p>
                        <Link
                          to="/teacher-dashboard/create-course"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95"
                        >
                          + Create Your First Course
                        </Link>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedCourses.map((course, idx) => {
                    const globalIndex = (coursePage - 1) * coursePerPage + idx;
                    const isPublished = checkIsPublished(course);
                    const enrolledCount =
                      course.enrolledStudents?.length || course.studentsCount || 0;
                    const displayCategory = course.catagory || course.category || "Development";
                    const displayFees = course.fees ?? course.price ?? 0;

                    return (
                      <tr
                        key={course._id || globalIndex}
                        className="group transition-colors hover:bg-indigo-50/35"
                      >
                        <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-bold text-indigo-500">
                          #CRS-{globalIndex + 101}
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3.5">
                            {course.image ? (
                              <img
                                src={course.image}
                                alt={course.title}
                                onClick={() => setSelectedCourse(course)}
                                className="h-10 w-10 shrink-0 cursor-pointer rounded-xl object-cover shadow-sm ring-2 ring-white"
                              />
                            ) : (
                              <div
                                onClick={() => setSelectedCourse(course)}
                                className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-gradient-to-br ${getAvatarGradient(
                                  globalIndex
                                )} text-xs font-extrabold text-white shadow-sm ring-2 ring-white`}
                              >
                                {(course.title || "C").slice(0, 2).toUpperCase()}
                              </div>
                            )}
                            <div>
                              <button
                                onClick={() => setSelectedCourse(course)}
                                className="text-left font-bold text-slate-900 transition hover:text-indigo-600"
                              >
                                {course.title}
                              </button>
                              <p className="text-xs text-slate-400">
                                {course.level || "All Levels"} • {course.lectures?.length || 0} Lectures
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          <span className="inline-flex items-center rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                            {displayCategory}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-xs font-extrabold text-slate-800">
                          ₹{displayFees}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-xs font-bold text-slate-600">
                          {enrolledCount}
                        </td>

                        {/* Clickable Status Badge */}
                        <td className="whitespace-nowrap px-4 py-4">
                          <button
                            onClick={() => handleToggleStatus(course)}
                            disabled={updatingId === course._id}
                            title="Click to switch between Draft and Published"
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shadow-2xs transition hover:scale-105 disabled:opacity-50 ${
                              isPublished
                                ? "bg-emerald-500/15 text-emerald-700 ring-1 ring-inset ring-emerald-500/30 hover:bg-emerald-500/25"
                                : "bg-amber-500/15 text-amber-700 ring-1 ring-inset ring-amber-500/30 hover:bg-amber-500/25"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isPublished ? "bg-emerald-500" : "bg-amber-500 animate-pulse"
                              }`}
                            ></span>
                            {updatingId === course._id
                              ? "Updating..."
                              : isPublished
                              ? "Published"
                              : "Draft"}
                          </button>
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setSelectedCourse(course)}
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600"
                              title="Inspect Course"
                            >
                              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </button>

                            <Link
                              to={`/teacher-dashboard/course/${course._id}/content`}
                              className="rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:opacity-95"
                            >
                              + Lectures
                            </Link>
                          </div>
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

      {/* Slide-Over Course Details Drawer */}
      {selectedCourse && (
        <div
          onClick={() => setSelectedCourse(null)}
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col justify-between bg-white text-slate-900 shadow-2xl"
          >
            <div>
              <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-700 p-6 text-white">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                    Course Overview
                  </span>
                  <button
                    onClick={() => setSelectedCourse(null)}
                    className="rounded-lg bg-white/15 p-1.5 text-white transition hover:bg-white/25"
                  >
                    ✕
                  </button>
                </div>

                <div className="mt-5">
                  <h3 className="text-lg font-extrabold">{selectedCourse.title}</h3>
                  <p className="mt-1 text-xs text-white/85">
                    {selectedCourse.catagory || selectedCourse.category} • {selectedCourse.level || "Beginner"}
                  </p>
                </div>
              </div>

              <div className="p-6 space-y-4">
                {selectedCourse.image && (
                  <img
                    src={selectedCourse.image}
                    alt={selectedCourse.title}
                    className="h-40 w-full rounded-2xl object-cover border border-slate-200"
                  />
                )}

                <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs">
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                    <span className="text-slate-500">Current Status</span>
                    <span
                      className={`font-bold ${
                        checkIsPublished(selectedCourse)
                          ? "text-emerald-600"
                          : "text-amber-600"
                      }`}
                    >
                      {checkIsPublished(selectedCourse) ? "Published" : "Draft"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                    <span className="text-slate-500">Course Fees</span>
                    <span className="font-extrabold text-slate-900">
                      ₹{selectedCourse.fees ?? selectedCourse.price ?? 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                    <span className="text-slate-500">Total Lectures</span>
                    <span className="font-bold text-indigo-600">
                      {selectedCourse.lectures?.length || 0} Videos
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Course ID</span>
                    <span className="font-mono text-[11px] font-semibold text-slate-700">
                      {selectedCourse._id}
                    </span>
                  </div>
                </div>

                {selectedCourse.description && (
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-4 text-xs text-slate-600 leading-relaxed">
                    <p className="mb-1 font-bold text-slate-800">Description</p>
                    {selectedCourse.description}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-6 py-4">
              <button
                onClick={() => handleToggleStatus(selectedCourse)}
                disabled={updatingId === selectedCourse._id}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold text-white shadow-xs transition ${
                  checkIsPublished(selectedCourse)
                    ? "bg-amber-500 hover:bg-amber-600"
                    : "bg-emerald-600 hover:bg-emerald-700"
                }`}
              >
                {checkIsPublished(selectedCourse) ? "Move to Draft" : "Publish Now"}
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedCourse(null)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  Close
                </button>
                <Link
                  to={`/teacher-dashboard/course/${selectedCourse._id}/content`}
                  onClick={() => setSelectedCourse(null)}
                  className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95"
                >
                  Manage Lectures →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );   
};

export default TeacherOverview;