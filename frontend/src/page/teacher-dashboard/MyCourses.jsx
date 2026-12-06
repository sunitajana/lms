import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

export default function MyCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyCourses = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(
          "https://lms-d6s3.onrender.com/api/teacher/courses",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setCourses(res.data.courses || res.data || []);
      } catch (error) {
        console.error("Error fetching teacher courses:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMyCourses();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800">My Courses</h2>
          <p className="text-sm text-slate-500">
            Manage your published and draft courses
          </p>
        </div>
        <Link
          to="/teacher-dashboard/create-course"
          className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700"
        >
          + New Course
        </Link>
      </div>

      {loading ? (
        <p className="py-10 text-center text-sm text-slate-500">
          Loading your courses...
        </p>
      ) : courses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-700">
            You haven't created any courses yet.
          </p>
          <Link
            to="/teacher-dashboard/create-course"
            className="mt-4 inline-block rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white"
          >
            Create Your First Course
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <div
              key={course._id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              <div>
                <img
                  src={
                    course.thumbnail ||
                    "https://via.placeholder.com/400x200?text=Course+Thumbnail"
                  }
                  alt={course.title}
                  className="h-44 w-full object-cover"
                />
                <div className="p-5">
                  <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-600">
                    {course.category}
                  </span>
                  <h3 className="mt-2 line-clamp-1 text-lg font-bold text-slate-800">
                    {course.title}
                  </h3>
                  <p className="mt-1 text-sm font-extrabold text-slate-900">
                    ₹{course.price}
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-100 bg-slate-50 px-5 py-3">
                <Link
                  to={`/teacher-dashboard/course/${course._id}/content`}
                  className="block w-full rounded-lg bg-slate-800 py-2 text-center text-xs font-bold text-white transition hover:bg-blue-600"
                >
                  Manage Lectures & Content →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}