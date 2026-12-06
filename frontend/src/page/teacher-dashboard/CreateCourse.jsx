import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

export default function CreateCourse() {
  const [formData, setFormData] = useState({
    title: "",
    category: "Web Development",
    level: "Beginner",
    price: "",
    description: "",
    thumbnail: "",
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "https://lms-d6s3.onrender.com/api/teacher/courses",
        formData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      toast.success("Course created successfully!");
      navigate("/teacher-dashboard/my-courses");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to create course. Check backend API."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <h2 className="text-xl font-bold text-slate-800">Create New Course</h2>
      <p className="mt-1 text-sm text-slate-500">
        Fill in the basic details. You can add video lectures in the next step.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Course Title
          </label>
          <input
            type="text"
            name="title"
            required
            placeholder="e.g., Full-Stack React & Node.js Bootcamp"
            value={formData.title}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:bg-white"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Category
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:bg-white"
            >
              <option>Web Development</option>
              <option>Programming</option>
              <option>UI/UX Design</option>
              <option>Data Science</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Level
            </label>
            <select
              name="level"
              value={formData.level}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:bg-white"
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">
              Price (₹ INR)
            </label>
            <input
              type="number"
              name="price"
              required
              min="0"
              placeholder="499"
              value={formData.price}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:bg-white"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Thumbnail Image URL (ImageKit)
          </label>
          <input
            type="url"
            name="thumbnail"
            placeholder="https://ik.imagekit.io/your_id/thumbnail.jpg"
            value={formData.thumbnail}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:bg-white"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            Course Description
          </label>
          <textarea
            name="description"
            rows="4"
            required
            placeholder="Write what students will learn in this course..."
            value={formData.description}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:bg-white"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3 text-sm font-bold text-white shadow-md transition hover:opacity-95 disabled:opacity-60"
        >
          {loading ? "Creating Course..." : "Save & Create Course"}
        </button>
      </form>
    </div>
  );
}