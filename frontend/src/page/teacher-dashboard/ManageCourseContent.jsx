import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

export default function ManageCourseContent() {
  const { courseId } = useParams();
  const [lectureTitle, setLectureTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [lectures, setLectures] = useState([]);
  const [saving, setSaving] = useState(false);

  const handleAddLecture = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `https://lms-d6s3.onrender.com/api/teacher/courses/${courseId}/lectures`,
        { title: lectureTitle, videoUrl },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setLectures([...lectures, { title: lectureTitle, videoUrl }]);
      setLectureTitle("");
      setVideoUrl("");
      toast.success("Lecture added!");
    } catch (error) {
      toast.error("Could not add lecture. Verify backend endpoint.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/teacher-dashboard/my-courses"
            className="text-xs font-semibold text-blue-600 hover:underline"
          >
            ← Back to My Courses
          </Link>
          <h2 className="mt-1 text-xl font-bold text-slate-800">
            Manage Course Curriculum
          </h2>
        </div>
      </div>

      {/* Add Lecture Form */}
      <form
        onSubmit={handleAddLecture}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
      >
        <h3 className="text-base font-bold text-slate-800">Add New Lecture</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input
            type="text"
            required
            placeholder="Lecture Title (e.g., 01. Introduction)"
            value={lectureTitle}
            onChange={(e) => setLectureTitle(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white"
          />
          <input
            type="url"
            required
            placeholder="Video URL (ImageKit / YouTube)"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {saving ? "Adding..." : "+ Add Lecture"}
        </button>
      </form>

      {/* Lecture List */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h3 className="mb-4 text-base font-bold text-slate-800">
          Added Lectures ({lectures.length})
        </h3>
        {lectures.length === 0 ? (
          <p className="text-sm text-slate-400">No lectures added in this session yet.</p>
        ) : (
          <ul className="space-y-2">
            {lectures.map((lec, i) => (
              <li
                key={i}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm"
              >
                <span className="font-semibold text-slate-800">
                  {i + 1}. {lec.title}
                </span>
                <span className="text-xs text-blue-600 truncate max-w-xs">
                  {lec.videoUrl}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}