import React from "react";

export default function TeacherEarnings() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-xl font-bold text-slate-800">Earnings & Payouts</h2>
        <p className="mt-1 text-sm text-slate-500">
          Track your course sales via Razorpay.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-emerald-50 p-5">
            <p className="text-xs font-bold uppercase text-emerald-700">
              Total Revenue
            </p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-900">₹0</p>
          </div>
          <div className="rounded-xl bg-blue-50 p-5">
            <p className="text-xs font-bold uppercase text-blue-700">
              Total Sales
            </p>
            <p className="mt-1 text-2xl font-extrabold text-blue-900">0</p>
          </div>
          <div className="rounded-xl bg-slate-100 p-5">
            <p className="text-xs font-bold uppercase text-slate-600">
              Pending Payout
            </p>
            <p className="mt-1 text-2xl font-extrabold text-slate-800">₹0</p>
          </div>
        </div>
      </div>
    </div>
  );
}