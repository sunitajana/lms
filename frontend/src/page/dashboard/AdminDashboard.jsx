import React from "react";

const AdminDashboard = () => {
  const stats = [
    { title: "Total Users", value: "1,245", change: "+12%", color: "bg-blue-500" },
    { title: "Total Revenue", value: "₹84,500", change: "+18%", color: "bg-emerald-500" },
    { title: "Pending Requests", value: "23", change: "-4%", color: "bg-amber-500" },
    { title: "Active Courses / Items", value: "48", change: "+5%", color: "bg-indigo-500" },
  ];

  const recentData = [
    { id: "#101", name: "Rahul Das", role: "Student", status: "Active", date: "01 Dec 2026" },
    { id: "#102", name: "Priya Sen", role: "Teacher", status: "Pending", date: "30 Nov 2026" },
    { id: "#103", name: "Amit Roy", role: "Customer", status: "Active", date: "29 Nov 2026" },
    { id: "#104", name: "Sneha Paul", role: "Student", status: "Blocked", date: "28 Nov 2026" },
  ];

  return (
    <div className="sunita_dashboard_home space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">{stat.title}</p>
              <span className={`h-3 w-3 rounded-full ${stat.color}`}></span>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <h3 className="text-2xl font-bold text-slate-800">{stat.value}</h3>
              <span className="text-xs font-semibold text-emerald-600">
                {stat.change}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h3 className="text-base font-semibold text-slate-800">
            Recent Entries
          </h3>
          <button className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700">
            + Add New
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Role / Type</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {recentData.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-medium text-slate-800">{row.id}</td>
                  <td className="px-6 py-4">{row.name}</td>
                  <td className="px-6 py-4">{row.role}</td>
                  <td className="px-6 py-4">{row.date}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        row.status === "Active"
                          ? "bg-emerald-100 text-emerald-700"
                          : row.status === "Pending"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button className="text-indigo-600 hover:underline">Edit</button>
                    <button className="text-red-600 hover:underline">Delete</button>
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

export default AdminDashboard;