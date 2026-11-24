import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

export default function MyCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const BASE_URL = "https://lms-d6s3.onrender.com/api";

  const getAuthConfig = () => {
    const token =
      localStorage.getItem("token") || localStorage.getItem("accessToken");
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

  // 1. Fetch all courses created by the teacher from the backend (/api/course/getallcourse)
  const fetchMyCourses = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `${BASE_URL}/course/getallcourse`,
        getAuthConfig()
      );
      const list = Array.isArray(res.data)
        ? res.data
        : res.data?.courses || [];
      setCourses(list);
    } catch (error) {
      console.error("Error fetching teacher courses:", error);
      toast.error(
        error.response?.data?.message || "Failed to load your courses."
      );
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyCourses();
  }, []);

  // 2. Toggle course status (/api/course/updateCourseStutas/:id)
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
      toast.success(
        nextStatus === "publish"
          ? "Course published successfully!"
          : "Course moved to Draft."
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update course status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // 3. Course delete confirmation (/api/course/delete-course/:id)
  const confirmDeleteCourse = async (courseId, toastId) => {
    toast.dismiss(toastId);
    try {
      await axios.delete(
        `${BASE_URL}/course/delete-course/${courseId}`,
        getAuthConfig()
      );
      setCourses((prev) => prev.filter((c) => c._id !== courseId));
      toast.success("Course deleted successfully!");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to delete course."
      );
    }
  };

  const handleDeleteCourse = (courseId) => {
    toast.warn(
      ({ closeToast }) => (
        <div className="p-1">
          <p className="text-sm font-bold text-slate-900">
            Delete this course permanently?
          </p>
          <p className="mt-1 text-xs text-slate-500">
            All lectures and curriculum inside this course will be removed.
          </p>
          <div className="mt-3 flex items-center justify-end gap-2">
            <button
              onClick={closeToast}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={() => confirmDeleteCourse(courseId, closeToast)}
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

  // Counts & Filtering
  const publishedCount = courses.filter((c) => checkIsPublished(c)).length;
  const draftCount = courses.filter((c) => !checkIsPublished(c)).length;

  const filteredCourses = courses.filter((course) => {
    const title = (course.title || "").toLowerCase();
    const category = (course.catagory || course.category || "").toLowerCase();
    const matchesSearch =
      title.includes(searchQuery.toLowerCase()) ||
      category.includes(searchQuery.toLowerCase());

    const isPub = checkIsPublished(course);
    if (statusFilter === "published") return matchesSearch && isPub;
    if (statusFilter === "draft") return matchesSearch && !isPub;
    return matchesSearch;
  });

  const getFallbackGradient = (index) => {
    const gradients = [
      "from-slate-800 via-slate-900 to-indigo-950",
      "from-indigo-900 via-blue-950 to-slate-900",
      "from-teal-900 via-emerald-950 to-slate-900",
      "from-zinc-800 via-neutral-900 to-stone-950",
      "from-sky-900 via-indigo-950 to-slate-900",
    ];
    return gradients[index % gradients.length];
  };

  return (
    <div className="sunitajana_teacher_courses min-h-screen bg-slate-50/90 p-4 sm:p-6 lg:p-8 text-slate-900">
      <style>{`
        .sunitajana_mycourses_heading {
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
      <div className="mx-auto max-w-7xl space-y-5">
        {/* Top Header Card — Compact & Clean */}
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 w-full text-left sm:flex-1">
            <div className="flex items-center justify-start gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-indigo-700 ring-1 ring-inset ring-indigo-600/15">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-600"></span>
                COURSE CATALOG
              </span>
              <span className="text-[11px] font-semibold text-slate-400">
                {courses.length} Total Courses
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
              className="sunitajana_mycourses_heading mt-2 font-extrabold tracking-tight text-slate-900"
            >
              My Published & Draft Courses
            </div>
            <p className="mt-2.5 text-left text-xs text-slate-500">
              Manage your course thumbnails, fees, status, and video lecture modules.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={fetchMyCourses}
              disabled={loading}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60"
            >
              <svg
                className={`h-3.5 w-3.5 text-slate-500 ${loading ? "animate-spin" : ""}`}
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
              Refresh
            </button>

            <Link
              to="/teacher-dashboard/create-course"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold !text-white shadow-xs transition hover:bg-indigo-700 active:scale-[0.98]"
            >
              <svg
                className="h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4v16m8-8H4"
                />
              </svg>
              <span className="!text-white">Create New Course</span>
            </Link>
          </div>
        </div>

        {/* Filter Tabs & Search Toolbar */}
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              {
                key: "all",
                label: "All Courses",
                count: courses.length,
                activeClass: "bg-slate-900 text-white",
              },
              {
                key: "published",
                label: "Published",
                count: publishedCount,
                activeClass: "bg-emerald-600 text-white",
              },
              {
                key: "draft",
                label: "Drafts",
                count: draftCount,
                activeClass: "bg-amber-500 text-white",
              },
            ].map((tab) => {
              const isActive = statusFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setStatusFilter(tab.key)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                    isActive
                      ? `${tab.activeClass} shadow-2xs`
                      : "bg-slate-100/80 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold leading-none ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-white text-slate-700"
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
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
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
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-8 text-xs font-medium text-slate-800 placeholder-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-indigo-500/15"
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

        {/* Courses Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(3)].map((_, idx) => (
              <div
                key={idx}
                className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white"
              >
                <div className="aspect-video w-full bg-slate-200"></div>
                <div className="space-y-3 p-5">
                  <div className="h-4 w-24 rounded-full bg-slate-200"></div>
                  <div className="h-5 w-3/4 rounded bg-slate-200"></div>
                  <div className="h-4 w-1/2 rounded bg-slate-100"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            </div>
            <h3 className="mt-4 text-base font-extrabold text-slate-900">
              {courses.length === 0
                ? "You haven't created any courses yet"
                : "No matching courses found"}
            </h3>
            <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
              {courses.length === 0
                ? "Build your first course with structured video lectures, thumbnail, and pricing."
                : "Try clearing your search filter to view all courses."}
            </p>
            {courses.length === 0 && (
              <Link
                to="/teacher-dashboard/create-course"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold !text-white shadow-xs transition hover:bg-indigo-700"
              >
                <span className="!text-white">+ Create Your First Course</span>
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course, idx) => {
              const isPublished = checkIsPublished(course);
              const lectureCount = course.lectures?.length || 0;
              const studentCount =
                course.enrolledStudents?.length || course.studentsCount || 0;
              const courseImage = course.image || course.thumbnail;
              const courseCategory =
                course.catagory || course.category || "Development";
              const courseFee = Number(course.fees ?? course.price ?? 0);

              return (
                <div
                  key={course._id || idx}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-slate-900/5"
                >
                  {/* Thumbnail Section (16:9 Aspect Ratio) */}
                  <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-slate-100">
                    {courseImage ? (
                      <img
                        src={courseImage}
                        alt={course.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div
                        className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${getFallbackGradient(
                          idx
                        )} p-6 text-center text-white`}
                      >
                        <span className="line-clamp-2 text-base font-extrabold tracking-tight opacity-95">
                          {course.title}
                        </span>
                      </div>
                    )}

                    {/* Subtle Gradient Overlay for Badge Readability */}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-slate-950/25"></div>

                    {/* Top Left Clickable Status Pill (Draft <-> Publish) */}
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(course)}
                      disabled={updatingId === course._id}
                      title="Click to toggle Publish / Draft"
                      className={`absolute left-3 top-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold shadow-xs backdrop-blur-md transition hover:scale-105 disabled:opacity-60 ${
                        isPublished
                          ? "bg-emerald-50/95 text-emerald-700 ring-1 ring-inset ring-emerald-600/20"
                          : "bg-amber-50/95 text-amber-700 ring-1 ring-inset ring-amber-600/25"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isPublished ? "bg-emerald-500" : "bg-amber-500"
                        }`}
                      ></span>
                      {updatingId === course._id
                        ? "Updating..."
                        : isPublished
                        ? "Published"
                        : "Draft"}
                    </button>

                    {/* Top Right Price Tag */}
                    <span className="absolute right-3 top-3 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-extrabold text-slate-900 shadow-xs backdrop-blur-md">
                      {courseFee > 0 ? `₹${courseFee}` : "FREE"}
                    </span>
                  </div>

                  {/* Course Body — flex-1 ensures equal card height */}
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                          {courseCategory}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-400">
                          {course.level || "All Levels"}
                        </span>
                      </div>

                      <h3 className="mt-2.5 line-clamp-1 text-base font-extrabold text-slate-900 transition group-hover:text-indigo-600">
                        {course.title}
                      </h3>

                      <p className="mt-1.5 line-clamp-2 min-h-[2.25rem] text-xs leading-relaxed text-slate-500">
                        {course.description ||
                          "No description provided for this course yet."}
                      </p>
                    </div>

                    {/* Quick Metrics Row */}
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <svg
                          className="h-3.5 w-3.5 text-indigo-500"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        {lectureCount} Lectures
                      </span>

                      <span className="inline-flex items-center gap-1.5">
                        <svg
                          className="h-3.5 w-3.5 text-teal-600"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                        </svg>
                        {studentCount} Students
                      </span>
                    </div>
                  </div>

                  {/* Card Footer Actions — Fixed White Text Visibility */}
                  <div className="flex items-center gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3">
                    <Link
                      to={`/teacher-dashboard/course/${course._id}/content`}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 py-2.5 text-center text-xs font-bold !text-white shadow-xs transition hover:bg-indigo-700"
                    >
                      <span className="!text-white">+ Manage Lectures</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleDeleteCourse(course._id)}
                      title="Delete Course"
                      className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}   
      </div>
    </div>
  );
}