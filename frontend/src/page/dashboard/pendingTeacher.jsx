import React, { useState } from "react";

const PendingTeacher = () => {
  const [teachers, setTeachers] = useState([
    {
      id: "TCH-101",
      name: "Ananya Chatterjee",
      email: "ananya.c@example.com",
      subject: "Computer Science",
      qualification: "MCA",
      appliedDate: "01 Dec 2026",
    },
    {
      id: "TCH-102",
      name: "Subhajit Mondal",
      email: "subhajit.m@example.com",
      subject: "Mathematics",
      qualification: "M.Sc",
      appliedDate: "30 Nov 2026",
    },
    {
      id: "TCH-103",
      name: "Riya Sen",
      email: "riya.sen@example.com",
      subject: "Web Development",
      qualification: "B.Tech",
      appliedDate: "29 Nov 2026",
    },
  ]);

  const handleAction = (id, action) => {
    // Ekhane backend API call korbe (e.g., axios.patch / fetch)
    alert(`Teacher ${id} marked as ${action}`);
    setTeachers(teachers.filter((t) => t.id !== id));
  };

  return (
    <div className="sunita_pending_teachers space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Pending Teachers</h2>
          <p className="text-sm text-slate-500">
            Review and verify new teacher applications
          </p>
        </div>
        <span className="w-fit rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
          Total Pending: {teachers.length}
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">Teacher Info</th>
                <th className="px-6 py-3">Subject</th>
                <th className="px-6 py-3">Qualification</th>
                <th className="px-6 py-3">Applied Date</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {teachers.length > 0 ? (
                teachers.map((teacher) => (
                  <tr key={teacher.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-800">
                      {teacher.id}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-800">{teacher.name}</div>
                      <div className="text-xs text-slate-400">{teacher.email}</div>
                    </td>
                    <td className="px-6 py-4">{teacher.subject}</td>
                    <td className="px-6 py-4">{teacher.qualification}</td>
                    <td className="px-6 py-4">{teacher.appliedDate}</td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        onClick={() => handleAction(teacher.id, "Approved")}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleAction(teacher.id, "Rejected")}
                        className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-slate-400">
                    No pending teacher requests found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PendingTeacher;