import React, { useState } from "react";

const AproveTeacher = () => {
  const [search, setSearch] = useState("");

  const approvedTeachers = [
    {
      id: "TCH-085",
      name: "Dr. Arindam Basu",
      email: "arindam.basu@example.com",
      subject: "Data Structures",
      qualification: "Ph.D",
      approvedDate: "20 Nov 2026",
    },
    {
      id: "TCH-092",
      name: "Moumita Ghosh",
      email: "moumita.g@example.com",
      subject: "Database Management",
      qualification: "M.Tech",
      approvedDate: "25 Nov 2026",
    },
  ];

  const filtered = approvedTeachers.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.subject.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="sunita_approved_teachers space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Approved Teachers</h2>
          <p className="text-sm text-slate-500">
            Active teachers currently verified on the platform
          </p>
        </div>

        <input
          type="text"
          placeholder="Search name or subject..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm focus:border-indigo-500 focus:outline-none sm:w-64"
        />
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
                <th className="px-6 py-3">Approved On</th>
                <th className="px-6 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtered.map((teacher) => (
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
                  <td className="px-6 py-4">{teacher.approvedDate}</td>
                  <td className="px-6 py-4 text-right">
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
                      Approved
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AproveTeacher;