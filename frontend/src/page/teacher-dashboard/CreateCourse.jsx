import React, { useState, useRef } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate, Link } from "react-router-dom";

export default function CreateCourse() {
  const [formData, setFormData] = useState({
    title: "",
    category: "Web Development",
    level: "Beginner",
    price: "",
    description: "",
    thumbnail: "",
    isPublished: true,
  });
  const [thumbnailName, setThumbnailName] = useState("");
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const BASE_URL = "https://lms-d6s3.onrender.com/api";

  const storedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      return {};
    }
  })();

  const instructorName = storedUser?.name || storedUser?.username || "Instructor";

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  // Auto-compress image to create a small Base64 string (so it does not exceed the Express 100KB limit)
  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose a valid image file.");
      return;
    }

    setThumbnailName(file.name);

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxWidth = 800; // Ideal width for thumbnail
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        // Compressing in JPEG format at 0.7 quality keeps the size within ~40-60KB
        const compressedBase64 = canvas.toDataURL("image/jpeg", 0.7);
        setFormData((prev) => ({
          ...prev,
          thumbnail: compressedBase64,
        }));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token =
        localStorage.getItem("token") || localStorage.getItem("accessToken");

      const payload = {
        title: formData.title,
        description: formData.description,
        catagory: formData.category,
        category: formData.category,
        level: formData.level,
        fees: Number(formData.price) || 0,
        price: Number(formData.price) || 0,
        image: formData.thumbnail,
        status: formData.isPublished ? "publish" : "draft",
      };

      const res = await axios.post(
        `${BASE_URL}/course/create-course`,
        payload,
        {
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          withCredentials: true,
        }
      );

      toast.success(res.data?.message || "Course created successfully!");

      const createdId =
        res.data?.newCourse?._id || res.data?.course?._id || res.data?._id;
      if (createdId) {
        navigate(`/teacher-dashboard/course/${createdId}/content`);
      } else {
        navigate("/teacher-dashboard/my-courses");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to create course. Check backend API."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sunitajana_create_course min-h-screen bg-gradient-to-br from-indigo-50/70 via-slate-50 to-purple-50/60 p-4 sm:p-6 lg:p-8 text-slate-900">
      <style>{`
        .sunitajana_create_course_heading {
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
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Top Header Card */}
        <div className="flex flex-col gap-4 rounded-2xl border border-white/80 bg-white/90 p-6 shadow-sm shadow-indigo-950/5 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full text-left sm:flex-1">
            <div className="flex items-center justify-start gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-0.5 text-[11px] font-bold tracking-wide text-white shadow-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-ping"></span>
                COURSE BUILDER
              </span>
              <span className="text-xs font-medium text-slate-400">
                Step 1 of 2 • Course Details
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
              className="sunitajana_create_course_heading mt-2 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text font-extrabold tracking-tight text-transparent"
            >
              Create New Course
            </div>
            <p className="mt-2.5 text-left text-xs sm:text-sm text-slate-500">
              Set up your course title, category, ImageKit thumbnail, and pricing. You will add video lectures next.
            </p>
          </div>

          <Link
            to="/teacher-dashboard/my-courses"
            className="inline-flex items-center gap-2 self-start rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-2.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 sm:self-auto"
          >
            ← Back to My Courses
          </Link>
        </div>

        {/* 2-Column Builder Layout: Left Form (2 cols) + Right Live Preview (1 col) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* LEFT: Course Creation Form */}
          <div className="overflow-hidden rounded-2xl border border-indigo-100/80 bg-white shadow-md shadow-indigo-950/5 lg:col-span-2">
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
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
              </span>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Course Information
                </h2>
                <p className="text-xs text-slate-500">
                  All fields marked with * are required to publish
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {/* Course Title */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Course Title *
                </label>
                <input
                  type="text"
                  name="title"
                  required
                  placeholder="e.g., Full-Stack React, Node.js & MongoDB Mastery"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-indigo-100 bg-indigo-50/30 px-4 py-3 text-sm font-medium text-slate-800 placeholder-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-indigo-500/15"
                />
              </div>

              {/* Category, Level, Price */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Category *
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-indigo-100 bg-indigo-50/30 px-3.5 py-3 text-sm font-semibold text-slate-800 transition focus:border-indigo-500 focus:bg-white focus:outline-none"
                  >
                    <option>Web Development</option>
                    <option>Programming</option>
                    <option>UI/UX Design</option>
                    <option>Data Science</option>
                    <option>Mobile App Dev</option>
                    <option>Database & Cloud</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Difficulty Level *
                  </label>
                  <select
                    name="level"
                    value={formData.level}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-indigo-100 bg-indigo-50/30 px-3.5 py-3 text-sm font-semibold text-slate-800 transition focus:border-indigo-500 focus:bg-white focus:outline-none"
                  >
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                    <option>All Levels</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Fees (₹ INR) *
                  </label>
                  <input
                    type="number"
                    name="price"
                    required
                    min="0"
                    placeholder="499"
                    value={formData.price}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-indigo-100 bg-indigo-50/30 px-4 py-3 text-sm font-bold text-slate-800 placeholder-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-indigo-500/15"
                  />
                </div>
              </div>

              {/* Thumbnail Image Picker */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Thumbnail Image
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="hidden"
                />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-indigo-300 bg-indigo-50/30 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-indigo-500 hover:bg-indigo-50/70"
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                    </span>
                    <span className="truncate text-xs sm:text-sm">
                      {thumbnailName || "Click here to choose course thumbnail image"}
                    </span>
                  </div>
                  <span className="ml-2 shrink-0 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs">
                    {thumbnailName ? "Change" : "Choose Image"}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
                  Recommended size: 1280×720px (16:9 ratio) • JPG, PNG, or WEBP.
                </p>
              </div>

              {/* Course Description */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Course Description *
                </label>
                <textarea
                  name="description"
                  rows="4"
                  required
                  placeholder="Describe what students will build, key concepts covered, and prerequisites..."
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-indigo-100 bg-indigo-50/30 px-4 py-3 text-sm font-medium text-slate-800 placeholder-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-indigo-500/15"
                />
              </div>

              {/* Publish Status Toggle */}
              <div className="flex items-center justify-between rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
                <div>
                  <p className="text-xs font-extrabold text-slate-800">
                    Publish Immediately
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Turn off to save as a private draft before adding video lectures
                  </p>
                </div>
                <label className="relative inline-flex cursor-pointer items-center">
                  <input
                    type="checkbox"
                    name="isPublished"
                    checked={formData.isPublished}
                    onChange={handleChange}
                    className="peer sr-only"
                  />
                  <div className="peer h-6 w-11 rounded-full bg-slate-300 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all peer-checked:bg-emerald-500 peer-checked:after:translate-x-full"></div>
                </label>
              </div>

              {/* Submit Button */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <Link
                  to="/teacher-dashboard/my-courses"
                  className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 px-6 py-3 text-xs font-bold text-white shadow-md shadow-indigo-500/25 transition hover:opacity-95 active:scale-[0.98] disabled:opacity-60"
                >
                  {loading ? "Saving Course..." : "Save & Continue to Lectures →"}
                </button>
              </div>
            </form>
          </div>

          {/* RIGHT: Live Student Card Preview */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-indigo-100/80 bg-white p-5 shadow-md shadow-indigo-950/5">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
                  Live Card Preview
                </span>
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
                  Student View
                </span>
              </div>

              {/* Preview Card */}
              <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                <div className="relative h-44 w-full overflow-hidden">
                  {formData.thumbnail ? (
                    <img
                      src={formData.thumbnail}
                      alt="Course Preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-4 text-center text-white">
                      <span className="text-2xl">🎓</span>
                      <p className="mt-1 text-xs font-bold opacity-90">
                        Thumbnail Preview
                      </p>
                    </div>
                  )}

                  <span
                    className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs ${
                      formData.isPublished ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                  >
                    {formData.isPublished ? "Published" : "Draft"}
                  </span>

                  <span className="absolute right-3 top-3 rounded-lg bg-slate-950/80 px-2.5 py-1 text-xs font-extrabold text-white">
                    {Number(formData.price) > 0 ? `₹${formData.price}` : "FREE"}
                  </span>
                </div>

                <div className="p-4">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-bold text-indigo-700">
                      {formData.category}
                    </span>
                    <span className="font-semibold text-slate-400">
                      {formData.level}
                    </span>
                  </div>

                  <h3 className="mt-2.5 line-clamp-2 text-sm font-extrabold text-slate-900">
                    {formData.title || "Your Course Title Will Appear Here"}
                  </h3>

                  <p className="mt-1.5 line-clamp-2 text-xs text-slate-500">
                    {formData.description ||
                      "Your course summary will be displayed here for students browsing LearnNext."}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] font-semibold text-slate-500">
                    <span>👨‍🏫 {instructorName}</span>
                    <span className="font-bold text-indigo-600">Enroll Now →</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Pro-Tip Card */}
            <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-600 to-violet-700 p-5 text-white shadow-md shadow-indigo-500/20">
              <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-200">
                Instructor Pro-Tip
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-white/90">
                After saving your course details, you will be able to upload video lessons, set durations, and mark free preview lectures.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}  