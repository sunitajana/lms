import React, { useState } from "react";
import { toast } from "react-toastify";

export default function TeacherProfile() {
  const storedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      return {};
    }
  })();

  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    name: storedUser?.name || storedUser?.username || "Instructor",
    email: storedUser?.email || "teacher@learnnext.com",
    role: storedUser?.role || "Teacher",
    status: storedUser?.status || "Approved",
    userId: storedUser?._id || "N/A",
    designation: storedUser?.designation || "Senior Full-Stack Instructor",
    experience: storedUser?.experience || "3+ Years Teaching Experience",
    bio:
      storedUser?.bio ||
      "Passionate educator focused on building practical, industry-ready skills through hands-on projects and clear step-by-step mentorship.",
  });

  const initials = profileData.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleCopyId = () => {
    if (!profileData.userId || profileData.userId === "N/A") return;
    navigator.clipboard.writeText(profileData.userId);
    toast.info("Instructor ID copied to clipboard!", { autoClose: 1500 });
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const updatedUser = { ...storedUser, ...profileData };
    localStorage.setItem("user", JSON.stringify(updatedUser));
    setIsEditing(false);
    toast.success("Profile details updated!");
  };

  return (
    <div className="sunitajana_teacher_profile min-h-screen bg-gradient-to-br from-indigo-50/70 via-slate-50 to-purple-50/60 p-4 sm:p-6 lg:p-8 text-slate-900">
      <style>{`
        .sunitajana_profile_heading {
          font-size: 38px !important;
          line-height: 1.2 !important;
          text-align: left !important;
          margin-left: 0 !important;
          padding-left: 0 !important;
          margin-bottom: 10px !important;
          display: block !important;
        }
      `}</style>
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Top Cover + Profile Card */}
        <div className="overflow-hidden rounded-3xl border border-white/80 bg-white shadow-lg shadow-indigo-950/5">
          {/* Vibrant Gradient Cover Banner */}
          <div className="relative h-36 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 sm:h-40">
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/15 blur-xl"></div>
            <div className="pointer-events-none absolute bottom-0 left-1/3 h-28 w-28 rounded-full bg-cyan-400/20 blur-xl"></div>

            {/* Top Left Studio Pill */}
            <div className="absolute left-6 top-5 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1 text-[11px] font-bold tracking-wider text-white backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                INSTRUCTOR PROFILE
              </span>
            </div>

            {/* Top Right Edit Button */}
            <div className="absolute right-6 top-5">
              <button
                type="button"
                onClick={() => setIsEditing((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/20 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md ring-1 ring-white/30 transition hover:bg-white hover:text-indigo-700"
              >
                <svg
                  className="h-3.5 w-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                  />
                </svg>
                {isEditing ? "Cancel Edit" : "Edit Profile"}
              </button>
            </div>
          </div>

          {/* Profile Info Section (Clean White Background Below Banner) */}
          <div className="relative px-6 pb-8 sm:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              {/* Left: Overlapping Avatar + White-Background Name Block */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                {/* Avatar overlaps banner cleanly */}
                <div className="relative -mt-12 flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 text-3xl font-extrabold text-white shadow-xl shadow-indigo-600/25 ring-4 ring-white sm:-mt-14 sm:h-28 sm:w-28">
                  {initials || "T"}
                  <span
                    title="Verified Instructor"
                    className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-xs text-white ring-4 ring-white"
                  >
                    ✓
                  </span>
                </div>

                {/* Name & Details sit completely below banner on clean white background */}
                <div className="pt-1 text-left sm:pt-4">
                  <div className="flex flex-wrap items-center justify-start gap-2.5">
                    <div
                      role="heading"
                      aria-level="1"
                      style={{
                        fontSize: "38px",
                        lineHeight: "1.2",
                        textAlign: "left",
                        marginBottom: "10px",
                      }}
                      className="sunitajana_profile_heading font-extrabold capitalize tracking-tight text-slate-900"
                    >
                      {profileData.name}
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-0.5 text-xs font-bold capitalize text-emerald-700 ring-1 ring-inset ring-emerald-500/30">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                      {profileData.status}
                    </span>
                  </div>
                  <p className="mt-1 text-left text-sm font-semibold text-indigo-600">
                    {profileData.designation}
                  </p>
                  <p className="mt-0.5 text-left text-xs font-medium text-slate-500">
                    {profileData.email}
                  </p>
                </div>
              </div>

              {/* Right: Role Pill aligned properly below banner */}
              <div className="sm:pt-4">
                <span className="inline-flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-2 text-xs font-bold capitalize text-indigo-700">
                  👨‍🏫 Role: {profileData.role}
                </span>
              </div>
            </div>

            {/* Bio / Edit Form Toggle */}
            {isEditing ? (
              <form
                onSubmit={handleSaveProfile}
                className="mt-6 space-y-4 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-5"
              >
                <h3 className="text-sm font-extrabold text-indigo-900">
                  Update Instructor Information
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-600">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={profileData.name}
                      onChange={(e) =>
                        setProfileData({ ...profileData, name: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-600">
                      Headline / Specialization
                    </label>
                    <input
                      type="text"
                      value={profileData.designation}
                      onChange={(e) =>
                        setProfileData({
                          ...profileData,
                          designation: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    Experience Tag
                  </label>
                  <input
                    type="text"
                    value={profileData.experience}
                    onChange={(e) =>
                      setProfileData({
                        ...profileData,
                        experience: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    Instructor Bio
                  </label>
                  <textarea
                    rows="3"
                    value={profileData.bio}
                    onChange={(e) =>
                      setProfileData({ ...profileData, bio: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 text-left text-xs leading-relaxed text-slate-600">
                <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  About Instructor
                </p>
                {profileData.bio}
              </div>
            )}
          </div>
        </div>

        {/* Account & Verification Details Grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Account Credentials Card */}
          <div className="rounded-2xl border border-indigo-100/80 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"
                  />
                </svg>
              </span>
              <div className="text-left">
                <h3 className="text-sm font-extrabold text-slate-900">
                  Account Credentials
                </h3>
                <p className="text-[11px] text-slate-400">
                  Verified LearnNext system records
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3.5 text-xs">
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
                <span className="font-medium text-slate-500">Email Address</span>
                <span className="font-bold text-slate-800">
                  {profileData.email}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
                <span className="font-medium text-slate-500">Account Role</span>
                <span className="rounded-lg bg-indigo-50 px-2.5 py-0.5 font-bold capitalize text-indigo-700">
                  {profileData.role}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
                <span className="font-medium text-slate-500">Instructor ID</span>
                <button
                  type="button"
                  onClick={handleCopyId}
                  title="Click to copy ID"
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-slate-700 transition hover:text-indigo-600"
                >
                  <span>{profileData.userId}</span>
                  <svg
                    className="h-3.5 w-3.5 text-indigo-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* Teaching Status & Highlights Card */}
          <div className="rounded-2xl border border-indigo-100/80 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </span>
              <div className="text-left">
                <h3 className="text-sm font-extrabold text-slate-900">
                  Studio Permissions
                </h3>
                <p className="text-[11px] text-slate-400">
                  Active capabilities on LearnNext
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between rounded-xl bg-emerald-50/60 px-3.5 py-2.5">
                <span className="font-semibold text-slate-700">
                  Approval Status
                </span>
                <span className="font-extrabold capitalize text-emerald-700">
                  ✓ {profileData.status}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
                <span className="font-medium text-slate-500">Experience</span>
                <span className="font-bold text-slate-800">
                  {profileData.experience}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5">
                <span className="font-medium text-slate-500">
                  Course Publishing
                </span>
                <span className="font-bold text-indigo-600">Enabled</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}    