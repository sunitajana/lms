import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [processingId, setProcessingId] = useState(null);

  // Edit Modal States
  const [editingCourse, setEditingCourse] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    category: "",
    fees: "",
    image: "",
  });

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(6);

  // Check the URLs below according to your backend course routes
  const BASE_URL = "https://lms-d6s3.onrender.com/api";
  const GET_COURSES_URL = `${BASE_URL}/admin/getAllCourses`; // or `${BASE_URL}/courses/all`
  const UPDATE_COURSE_URL = `${BASE_URL}/admin/updateCourse`; // or `${BASE_URL}/courses/update`
  const DELETE_COURSE_URL = `${BASE_URL}/admin/deleteCourse`; // or `${BASE_URL}/courses/delete`

  const getAuthConfig = () => {
    const token = localStorage.getItem("token") || localStorage.getItem("accessToken");
    return {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      withCredentials: true,
    };
  };

  // Fetch all courses from the database
  const fetchCourses = async () => {
    try {
      setLoading(true);
      setErrorMsg("");

      const response = await axios.get(GET_COURSES_URL, getAuthConfig());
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

      setCourses(extractedList);
    } catch (error) {
      console.error("Error fetching courses:", error);
      const errMessage =
        error.response?.data?.message ||
        error.response?.statusText ||
        "Failed to load courses from database.";
      setErrorMsg(`Error (${error.response?.status || "Network"}): ${errMessage}`);
      toast.error(errMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedCategory, itemsPerPage]);

  // Helper to get the name of the teacher who created the course
  const getInstructorName = (course) => {
    if (course.teacher && typeof course.teacher === "object") {
      return course.teacher.name || course.teacher.fullName || course.teacher.email || "Instructor";
    }
    if (course.instructor && typeof course.instructor === "object") {
      return course.instructor.name || course.instructor.fullName || "Instructor";
    }
    if (course.createdBy && typeof course.createdBy === "object") {
      return course.createdBy.name || course.createdBy.fullName || "Instructor";
    }
    return course.teacherName || course.instructorName || "Unknown Teacher";
  };

  const getInstructorEmail = (course) => {
    if (course.teacher && typeof course.teacher === "object") return course.teacher.email || "";
    if (course.instructor && typeof course.instructor === "object") return course.instructor.email || "";
    if (course.createdBy && typeof course.createdBy === "object") return course.createdBy.email || "";
    return "";
  };

  // Open Edit Modal
  const openEditModal = (course) => {
    setEditingCourse(course);
    setEditForm({
      title: course.title || course.courseTitle || "",
      description: course.description || "",
      category: course.category || "",
      fees: course.fees ?? course.price ?? 0,
      image: course.image || course.thumbnail || course.banner || "",
    });
  };

  // Submit Edit Form
  const handleUpdateCourse = async (e) => {
    e.preventDefault();
    if (!editingCourse) return;

    try {
      setProcessingId(editingCourse._id);
      const payload = {
        ...editForm,
        fees: Number(editForm.fees),
        price: Number(editForm.fees),
      };

      await axios.put(`${UPDATE_COURSE_URL}/${editingCourse._id}`, payload, getAuthConfig());

      setCourses((prev) =>
        prev.map((c) =>
          c._id === editingCourse._id
            ? {
                ...c,
                title: editForm.title,
                courseTitle: editForm.title,
                description: editForm.description,
                category: editForm.category,
                fees: Number(editForm.fees),
                price: Number(editForm.fees),
                image: editForm.image,
                thumbnail: editForm.image,
              }
            : c
        )
      );

      toast.success("Course updated successfully!");
      setEditingCourse(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update course");
    } finally {
      setProcessingId(null);
    }
  };

  // Course delete confirmation
  const confirmAndDelete = async (id, toastId) => {
    toast.dismiss(toastId);
    try {
      setProcessingId(id);
      await axios.delete(`${DELETE_COURSE_URL}/${id}`, getAuthConfig());
      setCourses((prev) => prev.filter((c) => c._id !== id));
      toast.success("Course deleted permanently!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete course");
    } finally {
      setProcessingId(null);
    }
  };

  const handleDelete = (id) => {
    toast.warn(
      ({ closeToast }) => (
        <div className="p-1">
          <p className="text-sm font-bold text-slate-900">Delete this course?</p>
          <p className="mt-1 text-xs text-slate-500">
            This will permanently remove the course from MongoDB.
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

  // Extract dynamic category list
  const categories = [
    "all",
    ...new Set(courses.map((c) => c.category).filter(Boolean)),
  ];

  // Search and category filter
  const filteredCourses = courses.filter((c) => {
    const query = search.toLowerCase();
    const titleMatch = (c.title || c.courseTitle || "").toLowerCase().includes(query);
    const catMatch = (c.category || "").toLowerCase().includes(query);
    const teacherMatch = getInstructorName(c).toLowerCase().includes(query);

    const matchesCategory =
      selectedCategory === "all" ||
      (c.category || "").toLowerCase() === selectedCategory.toLowerCase();

    return (titleMatch || catMatch || teacherMatch) && matchesCategory;
  });

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filteredCourses.length / itemsPerPage));
  const paginatedCourses = filteredCourses.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="sunita_courses_page min-h-screen bg-gradient-to-br from-purple-50/50 via-slate-50 to-indigo-50/50 p-4 sm:p-6 lg:p-8 text-slate-900">
      <style>{`
        .sunitajana_courses_heading {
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
        <div className="flex flex-col gap-4 rounded-2xl border border-purple-200/60 bg-white/90 p-5 shadow-sm shadow-purple-950/5 backdrop-blur-md md:flex-row md:items-center md:justify-between">
          <div className="w-full text-left md:flex-1">
            <div className="flex items-center justify-start gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/15 px-2.5 py-0.5 text-[10px] font-bold text-purple-700 ring-1 ring-inset ring-purple-500/30">
                <span className="h-1.5 w-1.5 rounded-full bg-purple-600"></span>
                CURRICULUM CATALOG
              </span>
              <span className="text-xs font-medium text-slate-400">
                Course Repository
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
              className="sunitajana_courses_heading mt-2 font-bold tracking-tight text-slate-900"
            >
              All Published Courses
            </div>
            <p className="mt-2.5 text-left text-xs text-slate-500">
              Monitor courses created by instructors, update details, fees, or remove listings.
            </p>
          </div>

          {/* Side-by-Side Counter & Refresh Button */}
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-purple-200 bg-purple-50/90 px-3.5 py-2">
              <span className="text-xs font-semibold text-purple-900">Total Courses:</span>
              <span className="rounded-md bg-purple-600 px-2 py-0.5 text-xs font-extrabold text-white">
                {courses.length}
              </span>
            </div>

            <button
              onClick={fetchCourses}
              disabled={loading}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm shadow-purple-600/20 transition hover:opacity-95 active:scale-[0.98] disabled:opacity-60"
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
          {/* Toolbar: Category Filter & Search */}
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold capitalize transition ${
                      isActive
                        ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-xs"
                        : "bg-slate-100 text-slate-600 hover:bg-purple-50 hover:text-purple-700"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <svg
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-purple-500"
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
                placeholder="Search title, category or teacher..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-8 text-xs font-medium text-slate-800 placeholder-slate-400 transition focus:border-purple-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-purple-500/15"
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

          {/* Courses Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-purple-100 bg-gradient-to-r from-purple-50/80 via-fuchsia-50/40 to-indigo-50/50 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                  <th className="px-6 py-4">Course & Image</th>
                  <th className="px-4 py-4">Description</th>
                  <th className="px-4 py-4">Category</th>
                  <th className="px-4 py-4">Instructor (Added By)</th>
                  <th className="px-4 py-4">Fees</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  [...Array(4)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-16 rounded-lg bg-slate-200"></div>
                          <div className="h-4 w-32 rounded bg-slate-200"></div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="h-4 w-44 rounded bg-slate-200"></div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="h-5 w-20 rounded bg-slate-200"></div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="h-4 w-28 rounded bg-slate-200"></div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="h-5 w-16 rounded bg-slate-200"></div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="ml-auto h-8 w-24 rounded-lg bg-slate-200"></div>
                      </td>
                    </tr>
                  ))
                ) : errorMsg ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center">
                      <div className="mx-auto max-w-md rounded-2xl border border-rose-200 bg-rose-50 p-4">
                        <p className="text-sm font-bold text-rose-800">{errorMsg}</p>
                        <p className="mt-1 text-xs text-rose-600">
                          Verify if your backend route is <code>/api/admin/getAllCourses</code>
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : paginatedCourses.length > 0 ? (
                  paginatedCourses.map((course, idx) => {
                    const globalIndex = (currentPage - 1) * itemsPerPage + idx;
                    const courseTitle = course.title || course.courseTitle || "Untitled Course";
                    const courseImage =
                      course.image ||
                      course.thumbnail ||
                      course.banner ||
                      "https://via.placeholder.com/150x100?text=Course";
                    const instructorName = getInstructorName(course);
                    const instructorEmail = getInstructorEmail(course);
                    const courseFees = course.fees ?? course.price ?? 0;
                    const isProcessing = processingId === course._id;

                    return (
                      <tr
                        key={course._id || globalIndex}
                        className="group transition-colors hover:bg-purple-50/35"
                      >
                        {/* Image + Title */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3.5">
                            <img
                              src={courseImage}
                              alt={courseTitle}
                              onError={(e) => {
                                e.target.src = "https://via.placeholder.com/150x100?text=No+Image";
                              }}
                              className="h-12 w-16 shrink-0 rounded-xl border border-slate-200 object-cover shadow-2xs"
                            />
                            <div className="max-w-[200px]">
                              <p className="truncate font-bold text-slate-900" title={courseTitle}>
                                {courseTitle}
                              </p>
                              <span className="font-mono text-[11px] font-semibold text-purple-600">
                                CRS-{String(globalIndex + 101).padStart(3, "0")}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Description */}
                        <td className="px-4 py-4">
                          <p
                            className="line-clamp-2 max-w-xs text-xs leading-relaxed text-slate-500"
                            title={course.description}
                          >
                            {course.description || "No description provided."}
                          </p>
                        </td>

                        {/* Category */}
                        <td className="whitespace-nowrap px-4 py-4">
                          <span className="inline-flex items-center rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold capitalize text-indigo-700 ring-1 ring-inset ring-indigo-600/15">
                            {course.category || "General"}
                          </span>
                        </td>

                        {/* Teacher Info */}
                        <td className="whitespace-nowrap px-4 py-4">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 text-[11px] font-bold text-white">
                              {instructorName.slice(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-800">{instructorName}</p>
                              {instructorEmail && (
                                <p className="text-[11px] text-slate-400">{instructorEmail}</p>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Fees */}
                        <td className="whitespace-nowrap px-4 py-4">
                          <span className="inline-flex items-center rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-extrabold text-emerald-700 ring-1 ring-inset ring-emerald-500/30">
                            {Number(courseFees) === 0
                              ? "Free"
                              : `₹${Number(courseFees).toLocaleString("en-IN")}`}
                          </span>
                        </td>

                        {/* Edit & Delete Actions */}
                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              disabled={isProcessing}
                              onClick={() => openEditModal(course)}
                              className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-600 hover:text-white disabled:opacity-50"
                              title="Edit Course"
                            >
                              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                              Edit
                            </button>

                            <button
                              disabled={isProcessing}
                              onClick={() => handleDelete(course._id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-600 hover:text-white disabled:opacity-50"
                              title="Delete Course"
                            >
                              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="6" className="px-6 py-16 text-center">
                      <p className="text-sm font-bold text-slate-800">
                        No courses found in database
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Try clearing your search filter or refresh the table.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          {!loading && filteredCourses.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-4 border-t border-purple-50 bg-purple-50/25 px-6 py-4 text-slate-600 sm:flex-row">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span>
                  Showing{" "}
                  <span className="font-bold text-slate-900">
                    {(currentPage - 1) * itemsPerPage + 1}
                  </span>
                  –
                  <span className="font-bold text-slate-900">
                    {Math.min(currentPage * itemsPerPage, filteredCourses.length)}
                  </span>{" "}
                  of <span className="font-bold text-slate-900">{filteredCourses.length}</span>{" "}
                  courses
                </span>
                <span>•</span>
                <div className="flex items-center gap-1.5">
                  <span>Rows:</span>
                  <select
                    value={itemsPerPage}
                    onChange={(e) => setItemsPerPage(Number(e.target.value))}
                    className="rounded-lg border border-purple-200 bg-white px-2 py-1 text-xs font-bold text-purple-700 focus:outline-none"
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
                    className="rounded-lg border border-purple-200 bg-white px-3 py-1.5 text-xs font-bold text-purple-700 transition hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-40"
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
                            ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-sm"
                            : "text-slate-600 hover:bg-purple-100/70 hover:text-purple-700"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="rounded-lg border border-purple-200 bg-white px-3 py-1.5 text-xs font-bold text-purple-700 transition hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Edit Course Modal */}
      {editingCourse && (
        <div
          onClick={() => setEditingCourse(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-900/10"
          >
            <div className="flex items-center justify-between bg-gradient-to-r from-purple-600 to-fuchsia-600 px-6 py-4 text-white">
              <h3 className="text-base font-extrabold">Edit Course Details</h3>
              <button
                onClick={() => setEditingCourse(null)}
                className="rounded-lg bg-white/15 p-1.5 text-white transition hover:bg-white/25"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateCourse} className="space-y-4 p-6">
              <div>
                <label className="block text-xs font-bold text-slate-700">Course Title</label>
                <input
                  type="text"
                  required
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-purple-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700">Category</label>
                  <input
                    type="text"
                    required
                    value={editForm.category}
                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-purple-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">Fees (₹)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editForm.fees}
                    onChange={(e) => setEditForm({ ...editForm, fees: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-purple-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">Thumbnail Image URL</label>
                <input
                  type="text"
                  value={editForm.image}
                  onChange={(e) => setEditForm({ ...editForm, image: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-purple-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">Description</label>
                <textarea
                  rows="3"
                  required
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-900 focus:border-purple-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingCourse(null)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={processingId === editingCourse._id}
                  className="rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-50"
                >
                  {processingId === editingCourse._id ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Courses;