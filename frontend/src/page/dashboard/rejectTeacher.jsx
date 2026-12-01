 import React, { useState } from "react";

const RejectTeacher = () => {
  const [rejectedList, setRejectedList] = useState([
    {
      id: "TCH-077",
      name: "Suman Das",
      email: "suman.das@example.com",
      subject: "Networking",
      reason: "Incomplete degree certificate",
      rejectedDate: "22 Nov 2026",
    },
    {
      id: "TCH-081",
      name: "Payel Kar",
      email: "payel.k@example.com",
      subject: "English",
      reason: "Invalid ID proof uploaded",
      rejectedDate: "26 Nov 2026",
    },
  ]);

  const handleReconsider = (id) => {
    alert(`Teacher ${id} moved back to Pending list`);
    setRejectedList(rejectedList.filter((t) => t.id !== id));
  };

  return (
    <div className="sunita_rejected_teachers space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800">Rejected Teachers</h2>
        <p className="text-sm text-slate-500">
          Applications declined due to verification issues
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">Teacher Info</th>
                <th className="px-6 py-3">Subject</th>
                <th className="px-6 py-3">Rejection Reason</th>
                <th className="px-6 py-3">Rejected Date</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {rejectedList.length > 0 ? (
                rejectedList.map((teacher) => (
                  <tr key={teacher.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-800">
                      {teacher.id}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-800">{teacher.name}</div>
                      <div className="text-xs text-slate-400">{teacher.email}</div>
                    </td>
                    <td className="px-6 py-4">{teacher.subject}</td>
                    <td className="px-6 py-4 text-red-600">{teacher.reason}</td>
                    <td className="px-6 py-4">{teacher.rejectedDate}</td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleReconsider(teacher.id)}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        Move to Pending
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-slate-400">
                    No rejected applications.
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

export default RejectTeacher;