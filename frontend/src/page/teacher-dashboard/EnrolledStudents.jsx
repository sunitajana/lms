import React from "react";

export default function EnrolledStudents() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <h2 className="text-xl font-bold text-slate-800">Enrolled Students</h2>
      <p className="mt-1 text-sm text-slate-500">
        View students who purchased your courses.
      </p>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase text-slate-400">
              <th className="py-3 px-4">Student Name</th>
              <th className="py-3 px-4">Email</th>
              <th className="py-3 px-4">Course</th>
              <th className="py-3 px-4">Enrolled Date</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan="4" className="py-10 text-center text-slate-400">
                No students enrolled yet.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}