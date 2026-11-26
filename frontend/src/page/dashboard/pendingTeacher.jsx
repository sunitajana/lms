import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const PendingTeacher = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [processingId, setProcessingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState(null);

  const BASE_URL = "https://lms-d6s3.onrender.com/api/admin";

  const getAuthConfig = () => {
    const token = localStorage.getItem("token") || localStorage.getItem("accessToken");
    return {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      withCredentials: true,
    };
  };

  // Smart helper to extract teacher signup profile image
  const getTeacherImage = (teacher) => {
    if (!teacher || typeof teacher !== "object") return null;

    // 1. Check standard direct image fields first
    const directImg =
      teacher.profilePic ||
      teacher.profileImage ||
      teacher.avatar ||
      teacher.image ||
      teacher.photo ||
      teacher.photoUrl ||
      teacher.picture ||
      teacher.img ||
      teacher.teacherImage ||
      teacher.userImage ||
      teacher.profile_pic;

    if (directImg) {
      if (typeof directImg === "object" && directImg.url) return directImg.url;
      if (typeof directImg === "string" && directImg.trim() !== "") {
        return directImg.startsWith("/") ? `https://lms-d6s3.onrender.com${directImg}` : directImg;
      }
    }

    // 2. Search other object keys for image/photo/avatar/pic or http/data:image values
    for (const key of Object.keys(teacher)) {
      const val = teacher[key];
      if (!val) continue;

      if (typeof val === "object" && typeof val.url === "string" && val.url.trim() !== "") {
        return val.url;
      }

      if (typeof val === "string") {
        const trimmed = val.trim();
        if (
          /(image|photo|avatar|pic|dp|profile)/i.test(key) ||
          trimmed.startsWith("http") ||
          trimmed.startsWith("data:image")
        ) {
          if (trimmed !== "") {
            return trimmed.startsWith("/") ? `https://lms-d6s3.onrender.com${trimmed}` : trimmed;
          }
        }
      }
    }

    return null;
  };

  // Fetch all pending teachers from database
  const fetchPendingTeachers = async () => {
    try {
      setLoading(true);
      setErrorMsg("");

      const response = await axios.get(`${BASE_URL}/getAllTeacher`, getAuthConfig());
      console.log("Pending Teachers Raw Response:", response.data);

      const allTeachers =
        response.data.teacher ||
        response.data.teachers ||
        (Array.isArray(response.data) ? response.data : []);

      const pendingList = allTeachers.filter((t) => {
        const currentStatus = t.status?.toLowerCase();
        return currentStatus === "pending" || (!currentStatus && !t.isApproved);
      });

      setTeachers(pendingList);
    } catch (error) {
      console.error("Error fetching pending teachers:", error);
      const errMessage =
        error.response?.data?.message || "Failed to load pending teachers from database.";
      setErrorMsg(errMessage);
      toast.error(errMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingTeachers();
  }, []);

  // Approve or Reject teacher application
  const handleAction = async (teacherId, action) => {
    const endpoint =
      action === "Approved"
        ? `${BASE_URL}/approve-teacher/${teacherId}`
        : `${BASE_URL}/reject-teacher/${teacherId}`;

    try {
      setProcessingId(teacherId);
      await axios.put(endpoint, {}, getAuthConfig());

      setTeachers((prev) => prev.filter((t) => t._id !== teacherId));
      if (selectedTeacher?._id === teacherId) {
        setSelectedTeacher(null);
      }

      if (action === "Approved") {
        toast.success("Instructor approved and activated!");
      } else {
        toast.warning("Instructor application rejected.");
      }
    } catch (error) {
      console.error(`Error marking teacher as ${action}:`, error);
      toast.error(error.response?.data?.message || `Failed to mark teacher as ${action}`);
    } finally {
      setProcessingId(null);
    }
  };

  // Search filter logic
  const filteredTeachers = teachers.filter((teacher) => {
    const name = (teacher.name || teacher.fullName || "").toLowerCase();
    const email = (teacher.email || "").toLowerCase();
    const subject = (teacher.subject || teacher.specialization || "").toLowerCase();
    const query = searchTerm.toLowerCase();
    return name.includes(query) || email.includes(query) || subject.includes(query);
  });

  const getAvatarGradient = (index) => {
    const gradients = [
      "from-amber-500 to-orange-600",
      "from-indigo-600 to-violet-600",
      "from-rose-500 to-pink-600",
      "from-sky-500 to-blue-600",
      "from-emerald-500 to-teal-600",
    ];
    return gradients[index % gradients.length];
  };

  return (
    <div className="sunita_pending_teachers min-h-screen bg-gradient-to-br from-amber-50/40 via-slate-50 to-indigo-50/50 p-4 sm:p-6 lg:p-8 text-slate-900">
      <style>{`
        .sunitajana_pending_heading {
          font-size: 38px !important;
          line-height: 1.2 !important;
          text-align: left !important;
          margin-left: 0 !important;
          padding-left: 0 !important;
          display: block !important;
          width: 100% !important;
        }
      `}</style>
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Top Header Card */}
        <div className="flex flex-col gap-4 rounded-2xl border border-amber-200/60 bg-white/90 p-5 shadow-sm shadow-amber-950/5 backdrop-blur-md md:flex-row md:items-center md:justify-between">
          <div className="w-full text-left md:flex-1">
            <div className="flex items-center justify-start gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-700 ring-1 ring-inset ring-amber-500/30">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-ping"></span>
                VERIFICATION QUEUE
              </span>
              <span className="text-xs font-medium text-slate-400">
                Instructor Onboarding
              </span>
            </div>
            <div
              role="heading"
              aria-level="1"
              className="sunitajana_pending_heading mt-1.5 font-bold tracking-tight text-slate-900"
            >
              Pending Teacher Applications
            </div>
            <p className="mt-0.5 text-left text-xs text-slate-500">
              Review qualifications, verify subjects, and approve or reject new instructor requests.
            </p>
          </div>

          <div className="flex shrink-0 flex-row items-center gap-2.5">
            <div className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-amber-200 bg-amber-50/90 px-3.5 py-2">
              <span className="text-xs font-semibold text-amber-800">Awaiting Review:</span>
              <span className="rounded-md bg-amber-500 px-2 py-0.5 text-xs font-extrabold text-white">
                {teachers.length}
              </span>
            </div>

            <button
              onClick={fetchPendingTeachers}
              disabled={loading}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm shadow-indigo-500/20 transition hover:opacity-95 active:scale-[0.98] disabled:opacity-60"
            >
              <svg
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              {loading ? "Refreshing..." : "Refresh Queue"}
            </button>
          </div>
        </div>

        {/* Main Table Container */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-md shadow-slate-950/5">
          {/* Search & Info Toolbar */}
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                Application Requests
              </h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                {filteredTeachers.length}
              </span>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <svg
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                placeholder="Search name, email, or subject..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-8 text-xs font-medium text-slate-800 placeholder-slate-400 transition focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-amber-500/15"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-500"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-amber-100 bg-gradient-to-r from-amber-50/80 via-orange-50/40 to-indigo-50/60 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                  <th className="px-6 py-4">Applicant ID</th>
                  <th className="px-4 py-4">Teacher Info</th>
                  <th className="px-4 py-4">Subject</th>
                  <th className="px-4 py-4">Qualification</th>
                  <th className="px-4 py-4">Applied Date</th>
                  <th className="px-6 py-4 text-right">Verification Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  [...Array(4)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4">
                        <div className="h-4 w-16 rounded bg-slate-200"></div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-slate-200"></div>
                          <div className="space-y-1.5">
                            <div className="h-3.5 w-28 rounded bg-slate-200"></div>
                            <div className="h-3 w-36 rounded bg-slate-100"></div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="h-5 w-24 rounded bg-slate-200"></div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="h-4 w-24 rounded bg-slate-200"></div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="h-4 w-20 rounded bg-slate-200"></div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="ml-auto h-8 w-36 rounded-lg bg-slate-200"></div>
                      </td>
                    </tr>
                  ))
                ) : errorMsg ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center">
                      <div className="mx-auto max-w-md rounded-2xl border border-rose-200 bg-rose-50 p-4">
                        <p className="text-sm font-bold text-rose-800">{errorMsg}</p>
                      </div>
                    </td>
                  </tr>
                ) : filteredTeachers.length > 0 ? (
                  filteredTeachers.map((teacher, idx) => {
                    const displayName = teacher.name || teacher.fullName || "No Name";
                    const initials = displayName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2);
                    const teacherImg = getTeacherImage(teacher);
                    const isProcessing = processingId === teacher._id;

                    return (
                      <tr
                        key={teacher._id || idx}
                        className="group transition-colors hover:bg-amber-50/35"
                      >
                        <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-bold text-amber-600">
                          TCH-{String(idx + 101).padStart(3, "0")}
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3.5">
                            <div
                              onClick={() => setSelectedTeacher(teacher)}
                              className={`relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-gradient-to-br ${getAvatarGradient(
                                idx
                              )} text-xs font-extrabold text-white shadow-sm ring-2 ring-white`}
                            >
                              <span>{initials || "T"}</span>
                              {teacherImg && (
                                <img
                                  src={teacherImg}
                                  alt={displayName}
                                  onError={(e) => {
                                    e.currentTarget.style.display = "none";
                                  }}
                                  className="absolute inset-0 h-full w-full object-cover"
                                />
                              )}
                            </div>
                            <div>
                              <button
                                onClick={() => setSelectedTeacher(teacher)}
                                className="text-left font-bold text-slate-900 transition hover:text-indigo-600"
                              >
                                {displayName}
                              </button>
                              <div className="text-xs text-slate-400">
                                {teacher.email || "No Email"}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          <span className="inline-flex items-center rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/15">
                            {teacher.subject || teacher.specialization || "Not Specified"}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                            <svg className="h-3.5 w-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
                            </svg>
                            {teacher.qualification || "Not Specified"}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-xs font-medium text-slate-500">
                          {teacher.createdAt
                            ? new Date(teacher.createdAt).toLocaleDateString("en-GB", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })
                            : "N/A"}
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              onClick={() => setSelectedTeacher(teacher)}
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600"
                              title="Inspect Credentials"
                            >
                              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </button>

                            <button
                              disabled={isProcessing}
                              onClick={() => handleAction(teacher._id, "Approved")}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:opacity-95 disabled:opacity-50"
                            >
                              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                              {isProcessing ? "Wait..." : "Approve"}
                            </button>

                            <button
                              disabled={isProcessing}
                              onClick={() => handleAction(teacher._id, "Rejected")}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-600 hover:text-white disabled:opacity-50"
                            >
                              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                              </svg>
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="6" className="px-6 py-16 text-center">
                      <div className="mx-auto flex max-w-xs flex-col items-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <p className="mt-3 text-sm font-bold text-slate-800">
                          All Caught Up!
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          No pending teacher requests found in the database.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Slide-Over Credential Inspection Drawer */}
      {selectedTeacher && (
        <div
          onClick={() => setSelectedTeacher(null)}
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col justify-between bg-white text-slate-900 shadow-2xl"
          >
            <div>
              {/* Drawer Header */}
              <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 p-6 text-white">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                    Pending Application
                  </span>
                  <button
                    onClick={() => setSelectedTeacher(null)}
                    className="rounded-lg bg-white/15 p-1.5 text-white transition hover:bg-white/25"
                  >
                    ✕
                  </button>
                </div>

                <div className="mt-5 flex items-center gap-4">
                  <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-white text-lg font-extrabold text-orange-600 shadow-md">
                    <span>
                      {(selectedTeacher.name || selectedTeacher.fullName || "T")
                        .slice(0, 2)
                        .toUpperCase()}
                    </span>
                    {getTeacherImage(selectedTeacher) && (
                      <img
                        src={getTeacherImage(selectedTeacher)}
                        alt={selectedTeacher.name || "Applicant"}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold">
                      {selectedTeacher.name || selectedTeacher.fullName || "Applicant"}
                    </h3>
                    <p className="text-xs text-amber-100">{selectedTeacher.email}</p>
                  </div>
                </div>
              </div>

              {/* Credential Details */}
              <div className="p-6 space-y-4">
                <div className="space-y-3 rounded-2xl border border-amber-100 bg-amber-50/40 p-4 text-xs">
                  <div className="flex items-center justify-between border-b border-amber-100/80 pb-2.5">
                    <span className="text-slate-500">Specialization / Subject</span>
                    <span className="font-bold text-indigo-700">
                      {selectedTeacher.subject || selectedTeacher.specialization || "Not Specified"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-amber-100/80 pb-2.5">
                    <span className="text-slate-500">Qualification</span>
                    <span className="font-bold text-slate-900">
                      {selectedTeacher.qualification || "Not Specified"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-amber-100/80 pb-2.5">
                    <span className="text-slate-500">Applied Date</span>
                    <span className="font-bold text-slate-900">
                      {selectedTeacher.createdAt
                        ? new Date(selectedTeacher.createdAt).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : "N/A"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Application ID</span>
                    <span className="font-mono text-[11px] font-semibold text-slate-700">
                      {selectedTeacher._id || "N/A"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Footer Buttons */}
            <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50 px-6 py-4">
              <button
                disabled={processingId === selectedTeacher._id}
                onClick={() => handleAction(selectedTeacher._id, "Rejected")}
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-600 hover:text-white disabled:opacity-50"
              >
                Reject Application
              </button>
              <button
                disabled={processingId === selectedTeacher._id}
                onClick={() => handleAction(selectedTeacher._id, "Approved")}
                className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-50"
              >
                {processingId === selectedTeacher._id ? "Processing..." : "Approve Instructor"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PendingTeacher;