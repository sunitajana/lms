import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

export default function ManageCourseContent() {
  const { courseId } = useParams();

  const [courseTitle, setCourseTitle] = useState("Course Curriculum");
  const [lectureTitle, setLectureTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [duration, setDuration] = useState("");
  const [isFreePreview, setIsFreePreview] = useState(false);

  const [lectures, setLectures] = useState([]);
  const [loadingCourse, setLoadingCourse] = useState(true);
  const [saving, setSaving] = useState(false);

  const BASE_URL = "https://lms-d6s3.onrender.com/api";

  const getAuthConfig = () => {
    const token =
      localStorage.getItem("token") || localStorage.getItem("accessToken");
    return {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      withCredentials: true,
    };
  };

  // Existing course & lectures fetch kora
  useEffect(() => {
    const fetchCourseDetails = async () => {
      try {
        setLoadingCourse(true);
        const res = await axios.get(
          `${BASE_URL}/teacher/courses/${courseId}`,
          getAuthConfig()
        );
        const courseData = res.data?.course || res.data;
        if (courseData?.title) setCourseTitle(courseData.title);
        if (Array.isArray(courseData?.lectures)) {
          setLectures(courseData.lectures);
        }
      } catch (error) {
        // Endpoint not live yet fallback
      } finally {
        setLoadingCourse(false);
      }
    };

    if (courseId) fetchCourseDetails();
  }, [courseId]);

  const handleAddLecture = async (e) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      title: lectureTitle.trim(),
      videoUrl: videoUrl.trim(),
      duration: duration.trim() || "10:00",
      isFreePreview,
    };

    try {
      const res = await axios.post(
        `${BASE_URL}/teacher/courses/${courseId}/lectures`,
        payload,
        getAuthConfig()
      );

      const updatedLectures = res.data?.lectures || [...lectures, payload];
      setLectures(updatedLectures);

      setLectureTitle("");
      setVideoUrl("");
      setDuration("");
      setIsFreePreview(false);
      toast.success("Lecture added to curriculum!");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Could not add lecture. Verify backend endpoint."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveLecture = async (lectureId, index) => {
    try {
      if (lectureId) {
        await axios.delete(
          `${BASE_URL}/teacher/courses/${courseId}/lectures/${lectureId}`,
          getAuthConfig()
        );
      }
      setLectures((prev) => prev.filter((_, i) => i !== index));
      toast.info("Lecture removed.");
    } catch (error) {
      toast.error("Failed to remove lecture.");
    }
  };

  return (
    <div className="sunitajana_manage_curriculum min-h-screen bg-gradient-to-br from-indigo-50/70 via-slate-50 to-purple-50/60 p-4 sm:p-6 lg:p-8 text-slate-900">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Top Header Card */}
        <div className="flex flex-col gap-4 rounded-2xl border border-white/80 bg-white/90 p-6 shadow-sm shadow-indigo-950/5 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-0.5 text-[11px] font-bold tracking-wide text-white shadow-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-ping"></span>
                CURRICULUM STUDIO
              </span>
              <span className="font-mono text-[11px] font-semibold text-slate-400">
                ID: {courseId}
              </span>
            </div>

            <h1 className="mt-2 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text text-2xl font-extrabold tracking-tight text-transparent sm:text-3xl">
              {courseTitle}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Upload video lessons (ImageKit / YouTube), set duration, and organize course modules.
            </p>
          </div>

          <Link
            to="/teacher-dashboard/my-courses"
            className="inline-flex items-center gap-2 self-start rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-2.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 sm:self-auto"
          >
            ← Back to My Courses
          </Link>
        </div>

        {/* Add New Lecture Card */}
        <div className="overflow-hidden rounded-2xl border border-indigo-100/80 bg-white shadow-md shadow-indigo-950/5">
          <div className="flex items-center gap-2.5 border-b border-slate-100 bg-gradient-to-r from-indigo-50/80 via-violet-50/60 to-purple-50/80 px-6 py-4">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-xs">
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
            </span>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Add New Video Lecture
              </h2>
              <p className="text-xs text-slate-500">
                Paste your ImageKit video URL or unlisted YouTube lesson link
              </p>
            </div>
          </div>

          <form onSubmit={handleAddLecture} className="space-y-5 p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Lecture Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., 01. Project Setup & Architecture"
                  value={lectureTitle}
                  onChange={(e) => setLectureTitle(e.target.value)}
                  className="w-full rounded-xl border border-indigo-100 bg-indigo-50/30 px-4 py-3 text-sm font-medium text-slate-800 placeholder-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-indigo-500/15"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Video URL (ImageKit / YouTube) *
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://ik.imagekit.io/your_id/lesson1.mp4"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="w-full rounded-xl border border-indigo-100 bg-indigo-50/30 px-4 py-3 text-sm font-medium text-slate-800 placeholder-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-indigo-500/15"
                />
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-4">
                <div className="w-40">
                  <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Duration (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., 14:25"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <label className="mt-4 flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50/60 px-3.5 py-2 text-xs font-bold text-emerald-700">
                  <input
                    type="checkbox"
                    checked={isFreePreview}
                    onChange={(e) => setIsFreePreview(e.target.checked)}
                    className="h-4 w-4 rounded accent-emerald-600"
                  />
                  Free Preview Lesson
                </label>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 px-6 py-3 text-xs font-bold text-white shadow-md shadow-indigo-500/25 transition hover:opacity-95 active:scale-[0.98] disabled:opacity-60"
              >
                <svg
                  className="h-4 w-4"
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
                {saving ? "Adding Lecture..." : "Add Lecture to Course"}
              </button>
            </div>
          </form>
        </div>

        {/* Course Curriculum / Lectures List Card */}
        <div className="overflow-hidden rounded-2xl border border-indigo-100/80 bg-white shadow-md shadow-indigo-950/5">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/40 px-6 py-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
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
                    d="M4 6h16M4 10h16M4 14h16M4 18h16"
                  />
                </svg>
              </span>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Course Curriculum
                </h3>
                <p className="text-xs text-slate-500">
                  Lessons appear in this exact order for enrolled students
                </p>
              </div>
            </div>

            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 ring-1 ring-inset ring-indigo-600/15">
              {lectures.length} {lectures.length === 1 ? "Lecture" : "Lectures"}
            </span>
          </div>

          <div className="p-6">
            {loadingCourse ? (
              <div className="space-y-3">
                {[...Array(2)].map((_, idx) => (
                  <div
                    key={idx}
                    className="h-16 animate-pulse rounded-xl bg-slate-100"
                  />
                ))}
              </div>
            ) : lectures.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/20 p-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-xl text-indigo-600">
                  🎬
                </div>
                <p className="mt-3 text-sm font-bold text-slate-700">
                  No lectures added yet
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Use the form above to upload your first video lesson to this course.
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {lectures.map((lec, i) => (
                  <li
                    key={lec._id || i}
                    className="group flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 transition hover:border-indigo-200 hover:bg-indigo-50/30 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 font-mono text-xs font-extrabold text-white shadow-xs">
                        {String(i + 1).padStart(2, "0")}
                      </span>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-bold text-slate-900">
                            {lec.title}
                          </p>
                          {lec.isFreePreview && (
                            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-inset ring-emerald-500/30">
                              Free Preview
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-400">
                          {lec.videoUrl}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 shrink-0">
                      {lec.duration && (
                        <span className="rounded-lg bg-white px-2.5 py-1 font-mono text-[11px] font-bold text-slate-600 ring-1 ring-slate-200">
                          ⏱ {lec.duration}
                        </span>
                      )}

                      <a
                        href={lec.videoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-600 hover:text-white"
                      >
                        Preview ↗
                      </a>

                      <button
                        type="button"
                        onClick={() => handleRemoveLecture(lec._id, i)}
                        title="Remove Lecture"
                        className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 transition hover:bg-rose-600 hover:text-white"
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
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}