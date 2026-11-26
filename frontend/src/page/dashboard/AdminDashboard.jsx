import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const AdminDashboard = () => {
  // Teachers States
  const [teachers, setTeachers] = useState([]);
  const [loadingTeachers, setLoadingTeachers] = useState(true);
  const [teacherErrorMsg, setTeacherErrorMsg] = useState("");
  const [teacherSearch, setTeacherSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState([]);
  const [teacherPage, setTeacherPage] = useState(1);
  const [teacherPerPage, setTeacherPerPage] = useState(6);

  // Teacher Attendance States (MarkIn / MarkOut Approval)
  const [attendances, setAttendances] = useState([]);
  const [loadingAttendance, setLoadingAttendance] = useState(true);
  const [attendanceErrorMsg, setAttendanceErrorMsg] = useState("");
  const [attendanceSearch, setAttendanceSearch] = useState("");
  const [attendanceFilter, setAttendanceFilter] = useState("all");
  const [attendancePage, setAttendancePage] = useState(1);
  const [attendancePerPage, setAttendancePerPage] = useState(6);

  // Students States
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [studentErrorMsg, setStudentErrorMsg] = useState("");
  const [studentSearch, setStudentSearch] = useState("");
  const [studentPage, setStudentPage] = useState(1);
  const [studentPerPage, setStudentPerPage] = useState(6);

  // Common Profile Drawer State
  const [selectedUser, setSelectedUser] = useState(null);

  const BASE_URL = "https://lms-d6s3.onrender.com/api/admin";

  const getAuthConfig = () => {
    const token = localStorage.getItem("token") || localStorage.getItem("accessToken");
    return {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      withCredentials: true,
    }; 
  };

  // Helper to extract user signup profile image
  const getUserImage = (user) => {
    if (!user) return null;
    const img =
      user.profilePic ||
      user.profileImage ||
      user.avatar ||
      user.image ||
      user.photo ||
      user.photoUrl ||
      user.picture ||
      user.img;

    if (!img) return null;
    if (typeof img === "object" && img.url) return img.url;
    if (typeof img === "string" && img.trim() !== "") {
      return img.startsWith("/") ? `https://lms-d6s3.onrender.com${img}` : img;
    }
    return null;
  };

  // Helper to format ISO Timestamp or IST Time String
  const formatAttendanceTime = (timeVal) => {
    if (!timeVal) return "Not Marked";
    const parsed = new Date(timeVal);
    if (!isNaN(parsed.getTime()) && timeVal.includes("T")) {
      return parsed.toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      });
    }
    return timeVal;
  };

  // Common helper to extract array from API response
  const extractArrayFromResponse = (data) => {
    if (Array.isArray(data)) return data;
    if (data && typeof data === "object") {
      const arrayKey = Object.keys(data).find((key) => Array.isArray(data[key]));
      if (arrayKey) return data[arrayKey];
    }
    return [];
  };

  // 1. Fetch teachers data from database
  const fetchTeachers = async () => {
    try {
      setLoadingTeachers(true);
      setTeacherErrorMsg("");
      const response = await axios.get(`${BASE_URL}/getAllTeacher`, getAuthConfig());
      setTeachers(extractArrayFromResponse(response.data));
      setSelectedIds([]);
    } catch (error) {
      console.error("Teachers Fetch Error:", error);
      const backendError =
        error.response?.data?.message || error.response?.statusText || error.message;
      setTeacherErrorMsg(`Error (${error.response?.status || "Network"}): ${backendError}`);
      toast.error(`Failed to load teachers: ${backendError}`);
    } finally {
      setLoadingTeachers(false);
    }
  };

  // 2. Fetch teachers MarkIn/MarkOut attendance from database
  const fetchTeacherAttendances = async () => {
    try {
      setLoadingAttendance(true);
      setAttendanceErrorMsg("");
      const response = await axios.get(`${BASE_URL}/getAllTeacherAttendance`, getAuthConfig());
      setAttendances(extractArrayFromResponse(response.data));
    } catch (error) {
      console.error("Attendance Fetch Error:", error);
      const backendError =
        error.response?.data?.message || error.response?.statusText || error.message;
      setAttendanceErrorMsg(`Error (${error.response?.status || "Network"}): ${backendError}`);
    } finally {
      setLoadingAttendance(false);
    }
  };

  // 3. Fetch students data from database
  const fetchStudents = async () => {
    try {
      setLoadingStudents(true);
      setStudentErrorMsg("");
      const response = await axios.get(`${BASE_URL}/getAllStudent`, getAuthConfig());
      setStudents(extractArrayFromResponse(response.data));
    } catch (error) {
      console.error("Students Fetch Error:", error);
      const backendError =
        error.response?.data?.message || error.response?.statusText || error.message;
      setStudentErrorMsg(`Error (${error.response?.status || "Network"}): ${backendError}`);
      toast.error(`Failed to load students: ${backendError}`);
    } finally {
      setLoadingStudents(false);
    }
  };

  // Load and refresh all data together
  const syncAllData = () => {
    fetchTeachers();
    fetchTeacherAttendances();
    fetchStudents();
  };

  useEffect(() => {
    syncAllData();
  }, []);

  useEffect(() => {
    setTeacherPage(1);
    setSelectedIds([]);
  }, [teacherSearch, statusFilter, teacherPerPage]);

  useEffect(() => {
    setAttendancePage(1);
  }, [attendanceSearch, attendanceFilter, attendancePerPage]);

  useEffect(() => {
    setStudentPage(1);
  }, [studentSearch, studentPerPage]);

  // Approve teacher
  const handleApprove = async (teacherId) => {
    try {
      await axios.put(`${BASE_URL}/approve-teacher/${teacherId}`, {}, getAuthConfig());
      setTeachers((prev) =>
        prev.map((t) =>
          t._id === teacherId ? { ...t, status: "Approved", isApproved: true } : t
        )
      );
      if (selectedUser?._id === teacherId) {
        setSelectedUser((prev) => ({ ...prev, status: "Approved", isApproved: true }));
      }
      toast.success("Instructor approved successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to approve instructor");
    }
  };

  // Reject teacher
  const handleReject = async (teacherId) => {
    try {
      await axios.put(`${BASE_URL}/reject-teacher/${teacherId}`, {}, getAuthConfig());
      setTeachers((prev) =>
        prev.map((t) =>
          t._id === teacherId ? { ...t, status: "Rejected", isApproved: false } : t
        )
      );
      if (selectedUser?._id === teacherId) {
        setSelectedUser((prev) => ({ ...prev, status: "Rejected", isApproved: false }));
      }
      toast.warning("Instructor rejected.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to reject instructor");
    }
  };

  // Approve teacher attendance
  const handleApproveAttendance = async (attendanceId) => {
    try {
      await axios.put(`${BASE_URL}/approve-attendance/${attendanceId}`, {}, getAuthConfig());
      setAttendances((prev) =>
        prev.map((item) =>
          item._id === attendanceId ? { ...item, approvalStatus: "Approved" } : item
        )
      );
      toast.success("Teacher attendance approved!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to approve attendance");
    }
  };

  // Reject teacher attendance
  const handleRejectAttendance = async (attendanceId) => {
    try {
      await axios.put(`${BASE_URL}/reject-attendance/${attendanceId}`, {}, getAuthConfig());
      setAttendances((prev) =>
        prev.map((item) =>
          item._id === attendanceId ? { ...item, approvalStatus: "Rejected" } : item
        )
      );
      toast.warning("Teacher attendance rejected.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to reject attendance");
    }
  };

  // Bulk approve (Teachers)
  const handleBulkApprove = async () => {
    try {
      await Promise.all(
        selectedIds.map((id) =>
          axios.put(`${BASE_URL}/approve-teacher/${id}`, {}, getAuthConfig())
        )
      );
      setTeachers((prev) =>
        prev.map((t) =>
          selectedIds.includes(t._id)
            ? { ...t, status: "Approved", isApproved: true }
            : t
        )
      );
      toast.success(`${selectedIds.length} instructor(s) approved!`);
      setSelectedIds([]);
    } catch (error) {
      toast.error("Some approvals failed. Please try again.");
    }
  };

  // Delete confirmation for user (Teacher or Student)
  const confirmAndDelete = async (id, userType, toastId) => {
    toast.dismiss(toastId);
    try {
      await axios.delete(`${BASE_URL}/deleteUser/${id}`, getAuthConfig());
      if (userType === "student") {
        setStudents((prev) => prev.filter((s) => s._id !== id));
      } else {
        setTeachers((prev) => prev.filter((t) => t._id !== id));
        setSelectedIds((prev) => prev.filter((item) => item !== id));
      }
      if (selectedUser?._id === id) setSelectedUser(null);
      toast.success(`${userType === "student" ? "Student" : "Instructor"} removed!`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete user");
    }
  };

  const handleDelete = (id, userType = "teacher") => {
    toast.warn(
      ({ closeToast }) => (
        <div className="p-1">
          <p className="text-sm font-bold text-slate-900">
            Delete this {userType === "student" ? "student" : "instructor"}?
          </p>
          <p className="mt-1 text-xs text-slate-500">
            This will permanently delete their account from MongoDB.
          </p>
          <div className="mt-3 flex items-center justify-end gap-2">
            <button
              onClick={closeToast}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={() => confirmAndDelete(id, userType, closeToast)}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
            >
              Yes, Delete
            </button>
          </div>
        </div>
      ),
      {
        position: "top-center",
        autoClose: false,
        closeOnClick: false,
        draggable: false,
      }
    );
  };

  // CSV Export (Teachers + Students)
  const handleExportCSV = () => {
    if (teachers.length === 0 && students.length === 0) {
      toast.info("No records to export.");
      return;
    }
    const headers = ["Type,ID,Name,Email,Role,Status,Joined Date"];
    const teacherRows = teachers.map((t, i) => {
      const name = (t.name || t.fullName || t.username || "No Name").replace(/,/g, "");
      const status = t.status || (t.isApproved ? "Approved" : "Pending");
      const date = t.createdAt ? new Date(t.createdAt).toLocaleDateString("en-GB") : "N/A";
      return `Teacher,#${i + 101},${name},${t.email || "N/A"},${t.role || "Teacher"},${status},${date}`;
    });
    const studentRows = students.map((s, i) => {
      const name = (s.name || s.fullName || s.username || "No Name").replace(/,/g, "");
      const date = s.createdAt ? new Date(s.createdAt).toLocaleDateString("en-GB") : "N/A";
      return `Student,#S-${i + 101},${name},${s.email || "N/A"},${s.role || "Student"},Active,${date}`;
    });

    const csvContent =
      "data:text/csv;charset=utf-8," + [headers, ...teacherRows, ...studentRows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "learnnext_users_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("CSV report downloaded!");
  };

  const copyEmail = (email) => {
    if (!email) return;
    navigator.clipboard.writeText(email);
    toast.info("Email copied!", { autoClose: 1400 });
  };

  // Status calculation (Teachers)
  const getNormalizedStatus = (t) =>
    (t.status || (t.isApproved ? "Approved" : "Pending")).toLowerCase();

  const pendingCount = teachers.filter((t) => getNormalizedStatus(t) === "pending").length;
  const approvedCount = teachers.filter(
    (t) => getNormalizedStatus(t) === "approved" || getNormalizedStatus(t) === "active"
  ).length;
  const rejectedCount = teachers.filter((t) => getNormalizedStatus(t) === "rejected").length;
  const totalTeachers = teachers.length;

  const approvedPercent = totalTeachers > 0 ? Math.round((approvedCount / totalTeachers) * 100) : 0;
  const pendingPercent = totalTeachers > 0 ? Math.round((pendingCount / totalTeachers) * 100) : 0;
  const rejectedPercent = totalTeachers > 0 ? Math.round((rejectedCount / totalTeachers) * 100) : 0;

  // Search and filter (Teachers)
  const filteredTeachers = teachers.filter((teacher) => {
    const name = (teacher.name || teacher.fullName || teacher.username || "").toLowerCase();
    const email = (teacher.email || "").toLowerCase();
    const matchesSearch =
      name.includes(teacherSearch.toLowerCase()) ||
      email.includes(teacherSearch.toLowerCase());

    const statusLabel = getNormalizedStatus(teacher);
    if (statusFilter === "all") return matchesSearch;
    return matchesSearch && statusLabel === statusFilter;
  });

  const totalTeacherPages = Math.max(1, Math.ceil(filteredTeachers.length / teacherPerPage));
  const paginatedTeachers = filteredTeachers.slice(
    (teacherPage - 1) * teacherPerPage,
    teacherPage * teacherPerPage
  );

  // Attendance status and filter
  const getAttendanceStatus = (att) => (att.approvalStatus || "Pending").toLowerCase();
  const pendingAttCount = attendances.filter((a) => getAttendanceStatus(a) === "pending").length;
  const approvedAttCount = attendances.filter((a) => getAttendanceStatus(a) === "approved").length;
  const rejectedAttCount = attendances.filter((a) => getAttendanceStatus(a) === "rejected").length;

  const filteredAttendances = attendances.filter((att) => {
    const teacherObj = typeof att.teacher === "object" && att.teacher !== null ? att.teacher : {};
    const name = (teacherObj.name || teacherObj.fullName || teacherObj.username || "").toLowerCase();
    const email = (teacherObj.email || "").toLowerCase();
    const dateStr = (att.date || "").toLowerCase();

    const matchesSearch =
      name.includes(attendanceSearch.toLowerCase()) ||
      email.includes(attendanceSearch.toLowerCase()) ||
      dateStr.includes(attendanceSearch.toLowerCase());

    const currentApproval = getAttendanceStatus(att);
    if (attendanceFilter === "all") return matchesSearch;
    return matchesSearch && currentApproval === attendanceFilter;
  });

  const totalAttendancePages = Math.max(
    1,
    Math.ceil(filteredAttendances.length / attendancePerPage)
  );
  const paginatedAttendances = filteredAttendances.slice(
    (attendancePage - 1) * attendancePerPage,
    attendancePage * attendancePerPage
  );

  // Search (Students)
  const filteredStudents = students.filter((student) => {
    const name = (student.name || student.fullName || student.username || "").toLowerCase();
    const email = (student.email || "").toLowerCase();
    return (
      name.includes(studentSearch.toLowerCase()) ||
      email.includes(studentSearch.toLowerCase())
    );
  });

  const totalStudentPages = Math.max(1, Math.ceil(filteredStudents.length / studentPerPage));
  const paginatedStudents = filteredStudents.slice(
    (studentPage - 1) * studentPerPage,
    studentPage * studentPerPage
  );

  const toggleSelectAll = () => {
    if (selectedIds.length === paginatedTeachers.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedTeachers.map((t) => t._id));
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const getAvatarGradient = (index) => {
    const gradients = [
      "from-violet-600 to-indigo-600",
      "from-pink-500 to-rose-600",
      "from-amber-500 to-orange-600",
      "from-emerald-500 to-teal-600",
      "from-cyan-500 to-blue-600",
    ];
    return gradients[index % gradients.length];
  };

  const isAnyLoading = loadingTeachers || loadingStudents || loadingAttendance;

  const gradientCards = [
    {
      title: "Total Instructors",
      value: teachers.length,
      subtitle: `${approvedPercent}% Verified Rate`,
      gradient: "from-indigo-600 via-violet-600 to-purple-700",
      shadow: "shadow-indigo-500/25",
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      title: "Total Students",
      value: students.length,
      subtitle: "Registered Learners",
      gradient: "from-blue-600 via-sky-500 to-cyan-500",
      shadow: "shadow-sky-500/25",
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
        </svg>
      ),
    },
    {
      title: "Pending Approvals",
      value: pendingCount + pendingAttCount,
      subtitle: `${pendingCount} Teachers • ${pendingAttCount} Attendance`,
      gradient: "from-amber-500 via-orange-500 to-rose-500",
      shadow: "shadow-orange-500/25",
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      title: "Total Revenue",
      value: "₹84,500",
      subtitle: "+18.4% This Month",
      gradient: "from-emerald-500 via-teal-600 to-cyan-700",
      shadow: "shadow-emerald-500/25",
      icon: (
        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="sunita_dashboard_home min-h-screen bg-gradient-to-br from-indigo-50/70 via-slate-50 to-purple-50/60 p-4 sm:p-6 lg:p-8 text-slate-900">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Top Header */}
        <div className="flex flex-col gap-4 rounded-2xl border border-white/80 bg-white/90 p-6 shadow-sm shadow-indigo-950/5 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full text-left sm:w-auto">
            <div className="flex items-center justify-start gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-0.5 text-[11px] font-bold tracking-wide text-white shadow-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300 animate-ping"></span>
                LEARNNEXT PRO
              </span>
              <span className="text-xs font-medium text-slate-400">
                Admin Control Panel
              </span>
            </div>
            <h1
              style={{
                fontSize: "38px",
                lineHeight: "1.2",
                textAlign: "left",
                marginLeft: "0",
                paddingLeft: "0",
                display: "block",
              }}
              className="mt-2 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text text-left font-extrabold tracking-tight text-transparent"
            >
              Admin Hub & Analytics
            </h1>
            <p className="mt-1 text-left text-xs sm:text-sm text-slate-500">
              Manage instructors, verify teacher daily attendance, and monitor students.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-2.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export CSV
            </button>

            <button
              onClick={syncAllData}
              disabled={isAnyLoading}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-500/25 transition hover:opacity-95 active:scale-[0.98] disabled:opacity-60"
            >
              <svg
                className={`h-4 w-4 ${isAnyLoading ? "animate-spin" : ""}`}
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
              {isAnyLoading ? "Syncing..." : "Sync Live Data"}
            </button>
          </div>
        </div>

        {/* 4 Vibrant Gradient KPI Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {gradientCards.map((card, idx) => (
            <div
              key={idx}
              className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${card.gradient} p-5 text-white shadow-lg ${card.shadow} transition-all duration-300 hover:-translate-y-1`}
            >
              <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/15 blur-md transition-transform duration-500 group-hover:scale-125"></div>
              <div className="pointer-events-none absolute -bottom-8 -left-6 h-20 w-20 rounded-full bg-black/10 blur-md"></div>

              <div className="relative flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/80">
                    {card.title}
                  </p>
                  <h3 className="mt-2 text-3xl font-extrabold tracking-tight">
                    {card.value}
                  </h3>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm ring-1 ring-white/30">
                  {card.icon}
                </div>
              </div>

              <div className="relative mt-4 flex items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-black/20 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
                  {card.subtitle}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Visual Status Ratio Breakdown Bar */}
        <div className="rounded-2xl border border-white/80 bg-white/90 p-5 shadow-xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
              Instructor Onboarding Distribution
            </span>
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-emerald-600">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
                Approved ({approvedCount} • {approvedPercent}%)
              </span>
              <span className="flex items-center gap-1.5 text-amber-600">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500"></span>
                Pending ({pendingCount} • {pendingPercent}%)
              </span>
              <span className="flex items-center gap-1.5 text-rose-600">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500"></span>
                Rejected ({rejectedCount} • {rejectedPercent}%)
              </span>
            </div>
          </div>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200/70">
            <div
              style={{ width: `${approvedPercent}%` }}
              className="bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all duration-500"
            />
            <div
              style={{ width: `${pendingPercent}%` }}
              className="bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500"
            />
            <div
              style={{ width: `${rejectedPercent}%` }}
              className="bg-gradient-to-r from-rose-400 to-rose-600 transition-all duration-500"
            />
          </div>
        </div>

        {/* =========================================================
            NEW SECTION: TEACHER ATTENDANCE (MARKIN / MARKOUT APPROVAL)
           ========================================================= */}
        <div className="overflow-hidden rounded-2xl border border-purple-100/90 bg-white shadow-md shadow-purple-950/5">
          <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-purple-50/70 via-white to-fuchsia-50/50 px-6 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow-xs">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </span>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Teacher Attendance Logs (MarkIn & MarkOut)
                </h2>
                <p className="text-xs text-slate-500">
                  Verify teacher check-in/out timings and approve or reject attendance
                </p>
              </div>
            </div>
            <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-700">
              {attendances.length} Logs
            </span>
          </div>

          {/* Attendance Filter Tabs & Search */}
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: "all", label: "All Logs", count: attendances.length, activeGrad: "from-violet-600 to-fuchsia-600" },
                { key: "pending", label: "Pending", count: pendingAttCount, activeGrad: "from-amber-500 to-orange-500" },
                { key: "approved", label: "Approved", count: approvedAttCount, activeGrad: "from-emerald-500 to-teal-600" },
                { key: "rejected", label: "Rejected", count: rejectedAttCount, activeGrad: "from-rose-500 to-pink-600" },
              ].map((tab) => {
                const isActive = attendanceFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setAttendanceFilter(tab.key)}
                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                      isActive
                        ? `bg-gradient-to-r ${tab.activeGrad} text-white shadow-sm`
                        : "bg-slate-100 text-slate-600 hover:bg-purple-50 hover:text-purple-700"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] font-extrabold ${
                        isActive ? "bg-white/25 text-white" : "bg-white text-slate-700"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-72">
              <svg
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-purple-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search teacher or date (YYYY-MM-DD)..."
                value={attendanceSearch}
                onChange={(e) => setAttendanceSearch(e.target.value)}
                className="w-full rounded-xl border border-purple-100 bg-purple-50/40 py-2 pl-10 pr-8 text-xs font-medium text-slate-800 placeholder-slate-400 transition focus:border-purple-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-purple-500/15"
              />
              {attendanceSearch && (
                <button
                  onClick={() => setAttendanceSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-500"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Attendance Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-purple-100 bg-gradient-to-r from-purple-50/90 via-violet-50/60 to-fuchsia-50/90 text-[11px] font-bold uppercase tracking-wider text-purple-950">
                  <th className="px-6 py-4">Teacher</th>
                  <th className="px-4 py-4">Date</th>
                  <th className="px-4 py-4">Mark In</th>
                  <th className="px-4 py-4">Mark Out</th>
                  <th className="px-4 py-4">Total Duration</th>
                  <th className="px-4 py-4">Approval Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loadingAttendance ? (
                  [...Array(3)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-4 w-32 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-4 w-24 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-4 w-20 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-4 w-20 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-4 w-24 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-6 w-20 rounded-full bg-slate-200"></div></td>
                      <td className="px-6 py-4 text-right"><div className="ml-auto h-7 w-28 rounded-lg bg-slate-200"></div></td>
                    </tr>
                  ))
                ) : attendanceErrorMsg ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-8 text-center">
                      <div className="mx-auto max-w-md rounded-2xl border border-rose-200 bg-rose-50 p-4">
                        <p className="text-sm font-bold text-rose-800">{attendanceErrorMsg}</p>
                        <p className="mt-1 text-xs text-rose-600">
                          Ensure backend route <code>/api/admin/getAllTeacherAttendance</code> is active
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : paginatedAttendances.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-10 text-center">
                      <p className="text-sm font-bold text-purple-600">
                        No teacher attendance records found
                      </p>
                    </td>
                  </tr>
                ) : (
                  paginatedAttendances.map((att, idx) => {
                    const globalIndex = (attendancePage - 1) * attendancePerPage + idx;
                    const teacherObj =
                      typeof att.teacher === "object" && att.teacher !== null
                        ? att.teacher
                        : teachers.find((t) => t._id === att.teacher) || {};

                    const teacherName =
                      teacherObj.name ||
                      teacherObj.fullName ||
                      teacherObj.username ||
                      "Teacher";
                    const teacherEmail = teacherObj.email || `ID: ${String(att.teacher).slice(-6)}`;
                    const initials = teacherName.slice(0, 2).toUpperCase();
                    const teacherImg = getUserImage(teacherObj);

                    const approval = att.approvalStatus || "Pending";
                    const lowerApproval = approval.toLowerCase();

                    return (
                      <tr key={att._id || globalIndex} className="transition-colors hover:bg-purple-50/35">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br ${getAvatarGradient(
                                globalIndex
                              )} text-xs font-extrabold text-white shadow-xs`}
                            >
                              <span>{initials}</span>
                              {teacherImg && (
                                <img
                                  src={teacherImg}
                                  alt={teacherName}
                                  onError={(e) => {
                                    e.currentTarget.style.display = "none";
                                  }}
                                  className="absolute inset-0 h-full w-full object-cover"
                                />
                              )}
                            </div>
                            <div>
                              <p className="font-bold text-slate-900">{teacherName}</p>
                              <p className="text-xs text-slate-400">{teacherEmail}</p>
                            </div>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 font-mono text-xs font-bold text-slate-700">
                          {att.date || "N/A"}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                            {formatAttendanceTime(att.markin)}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          {att.markout ? (
                            <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700">
                              {formatAttendanceTime(att.markout)}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                              Active / Not Out
                            </span>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-xs font-extrabold text-indigo-700">
                          {att.totalduration || "In Progress"}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold capitalize ${
                              lowerApproval === "approved"
                                ? "bg-emerald-500/15 text-emerald-700 ring-1 ring-inset ring-emerald-500/30"
                                : lowerApproval === "pending"
                                ? "bg-amber-500/15 text-amber-700 ring-1 ring-inset ring-amber-500/30"
                                : "bg-rose-500/15 text-rose-700 ring-1 ring-inset ring-rose-500/30"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                lowerApproval === "approved"
                                  ? "bg-emerald-500"
                                  : lowerApproval === "pending"
                                  ? "bg-amber-500 animate-pulse"
                                  : "bg-rose-500"
                              }`}
                            ></span>
                            {approval}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {lowerApproval !== "approved" && (
                              <button
                                onClick={() => handleApproveAttendance(att._id)}
                                className="rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:opacity-95"
                              >
                                Approve
                              </button>
                            )}
                            {lowerApproval !== "rejected" && (
                              <button
                                onClick={() => handleRejectAttendance(att._id)}
                                className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-600 hover:text-white"
                              >
                                Reject
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Attendance Pagination Footer */}
          {!loadingAttendance && filteredAttendances.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-4 border-t border-purple-50 bg-purple-50/30 px-6 py-4 text-slate-600 sm:flex-row">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span>
                  Showing{" "}
                  <span className="font-bold text-slate-900">
                    {(attendancePage - 1) * attendancePerPage + 1}
                  </span>
                  –
                  <span className="font-bold text-slate-900">
                    {Math.min(attendancePage * attendancePerPage, filteredAttendances.length)}
                  </span>{" "}
                  of{" "}
                  <span className="font-bold text-slate-900">
                    {filteredAttendances.length}
                  </span>{" "}
                  logs
                </span>
                <span>•</span>
                <div className="flex items-center gap-1.5">
                  <span>Rows:</span>
                  <select
                    value={attendancePerPage}
                    onChange={(e) => setAttendancePerPage(Number(e.target.value))}
                    className="rounded-lg border border-purple-200 bg-white px-2 py-1 text-xs font-bold text-purple-700 focus:outline-none"
                  >
                    <option value={6}>6</option>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                  </select>
                </div>
              </div>

              {totalAttendancePages > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setAttendancePage((p) => Math.max(1, p - 1))}
                    disabled={attendancePage === 1}
                    className="rounded-lg border border-purple-200 bg-white px-3 py-1.5 text-xs font-bold text-purple-700 transition hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Prev
                  </button>
                  {[...Array(totalAttendancePages)].map((_, index) => {
                    const pageNum = index + 1;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setAttendancePage(pageNum)}
                        className={`h-7 min-w-[28px] rounded-lg px-2.5 text-xs font-bold transition ${
                          attendancePage === pageNum
                            ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-sm"
                            : "text-slate-600 hover:bg-purple-100/70 hover:text-purple-700"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() =>
                      setAttendancePage((p) => Math.min(totalAttendancePages, p + 1))
                    }
                    disabled={attendancePage === totalAttendancePages}
                    className="rounded-lg border border-purple-200 bg-white px-3 py-1.5 text-xs font-bold text-purple-700 transition hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* =========================================================
            SECTION 2: REGISTERED INSTRUCTORS (TEACHERS) TABLE
           ========================================================= */}
        <div className="overflow-hidden rounded-2xl border border-indigo-100/80 bg-white shadow-md shadow-indigo-950/5">
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/40 px-6 py-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </span>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Teachers Directory
                </h2>
                <p className="text-xs text-slate-500">
                  Approve, reject, or manage registered instructors
                </p>
              </div>
            </div>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 ring-1 ring-inset ring-indigo-600/15">
              {teachers.length} Total
            </span>
          </div>

          {selectedIds.length > 0 && (
            <div className="flex items-center justify-between bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-white">
              <span className="text-xs font-bold">
                ✓ {selectedIds.length} instructor(s) selected
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleBulkApprove}
                  className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-indigo-700 shadow-xs transition hover:bg-indigo-50"
                >
                  Approve All Selected
                </button>
                <button
                  onClick={() => setSelectedIds([])}
                  className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/25"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: "all", label: "All", count: teachers.length, activeGrad: "from-indigo-600 to-violet-600" },
                { key: "pending", label: "Pending", count: pendingCount, activeGrad: "from-amber-500 to-orange-500" },
                { key: "approved", label: "Approved", count: approvedCount, activeGrad: "from-emerald-500 to-teal-600" },
                { key: "rejected", label: "Rejected", count: rejectedCount, activeGrad: "from-rose-500 to-pink-600" },
              ].map((tab) => {
                const isActive = statusFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setStatusFilter(tab.key)}
                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                      isActive
                        ? `bg-gradient-to-r ${tab.activeGrad} text-white shadow-sm`
                        : "bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] font-extrabold ${
                        isActive ? "bg-white/25 text-white" : "bg-white text-slate-700"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-72">
              <svg
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search teacher name or email..."
                value={teacherSearch}
                onChange={(e) => setTeacherSearch(e.target.value)}
                className="w-full rounded-xl border border-indigo-100 bg-indigo-50/40 py-2 pl-10 pr-8 text-xs font-medium text-slate-800 placeholder-slate-400 transition focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-indigo-500/15"
              />
              {teacherSearch && (
                <button
                  onClick={() => setTeacherSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-500"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-indigo-100 bg-gradient-to-r from-indigo-50/90 via-violet-50/70 to-purple-50/90 text-[11px] font-bold uppercase tracking-wider text-indigo-900">
                  <th className="w-10 px-6 py-4">
                    <input
                      type="checkbox"
                      checked={
                        paginatedTeachers.length > 0 &&
                        selectedIds.length === paginatedTeachers.length
                      }
                      onChange={toggleSelectAll}
                      className="h-4 w-4 rounded border-indigo-300 text-indigo-600 focus:ring-indigo-500"
                    />
                  </th>
                  <th className="px-4 py-4">ID</th>
                  <th className="px-4 py-4">Instructor</th>
                  <th className="px-4 py-4">Role</th>
                  <th className="px-4 py-4">Joined Date</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loadingTeachers ? (
                  [...Array(4)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-4 w-4 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-4 w-10 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-slate-200"></div>
                          <div className="space-y-1.5">
                            <div className="h-3.5 w-28 rounded bg-slate-200"></div>
                            <div className="h-3 w-36 rounded bg-slate-100"></div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4"><div className="h-5 w-16 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-4 w-20 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-6 w-20 rounded-full bg-slate-200"></div></td>
                      <td className="px-6 py-4 text-right"><div className="ml-auto h-7 w-32 rounded-lg bg-slate-200"></div></td>
                    </tr>
                  ))
                ) : teacherErrorMsg ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-10 text-center">
                      <div className="mx-auto max-w-md rounded-2xl border border-rose-200 bg-rose-50 p-4">
                        <p className="text-sm font-bold text-rose-800">{teacherErrorMsg}</p>
                      </div>
                    </td>
                  </tr>
                ) : paginatedTeachers.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center">
                      <p className="text-sm font-bold text-indigo-600">
                        No instructors found
                      </p>
                    </td>
                  </tr>
                ) : (
                  paginatedTeachers.map((teacher, idx) => {
                    const globalIndex = (teacherPage - 1) * teacherPerPage + idx;
                    const isChecked = selectedIds.includes(teacher._id);
                    const displayName =
                      teacher.name || teacher.fullName || teacher.username || "No Name";
                    const initials = displayName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2);
                    const teacherImg = getUserImage(teacher);

                    const statusLabel =
                      teacher.status ||
                      (teacher.isApproved ? "Approved" : "Pending");
                    const lowerStatus = statusLabel.toLowerCase();

                    return (
                      <tr
                        key={teacher._id || globalIndex}
                        className={`group transition-colors ${
                          isChecked ? "bg-indigo-50/70" : "hover:bg-indigo-50/35"
                        }`}
                      >
                        <td className="px-6 py-4">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSelectOne(teacher._id)}
                            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                          />
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 font-mono text-xs font-bold text-indigo-500">
                          #{globalIndex + 101}
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3.5">
                            <div
                              onClick={() => setSelectedUser({ ...teacher, userType: "teacher" })}
                              className={`relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-gradient-to-br ${getAvatarGradient(
                                globalIndex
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
                                onClick={() => setSelectedUser({ ...teacher, userType: "teacher" })}
                                className="text-left font-bold text-slate-900 transition hover:text-indigo-600"
                              >
                                {displayName}
                              </button>
                              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                <span>{teacher.email || "No Email"}</span>
                                {teacher.email && (
                                  <button
                                    onClick={() => copyEmail(teacher.email)}
                                    title="Copy Email"
                                    className="opacity-0 transition group-hover:opacity-100 text-indigo-400 hover:text-indigo-600"
                                  >
                                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                    </svg>
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          <span className="inline-flex items-center rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold capitalize text-indigo-700">
                            {teacher.role || "Teacher"}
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

                        <td className="whitespace-nowrap px-4 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold capitalize shadow-2xs ${
                              lowerStatus === "approved" || lowerStatus === "active"
                                ? "bg-emerald-500/15 text-emerald-700 ring-1 ring-inset ring-emerald-500/30"
                                : lowerStatus === "pending"
                                ? "bg-amber-500/15 text-amber-700 ring-1 ring-inset ring-amber-500/30"
                                : "bg-rose-500/15 text-rose-700 ring-1 ring-inset ring-rose-500/30"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                lowerStatus === "approved" || lowerStatus === "active"
                                  ? "bg-emerald-500"
                                  : lowerStatus === "pending"
                                  ? "bg-amber-500 animate-pulse"
                                  : "bg-rose-500"
                              }`}
                            ></span>
                            {statusLabel}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setSelectedUser({ ...teacher, userType: "teacher" })}
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600"
                              title="Inspect Profile"
                            >
                              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </button>

                            {lowerStatus !== "approved" && (
                              <button
                                onClick={() => handleApprove(teacher._id)}
                                className="rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:opacity-95"
                              >
                                Approve
                              </button>
                            )}

                            {lowerStatus !== "rejected" && (
                              <button
                                onClick={() => handleReject(teacher._id)}
                                className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-700 transition hover:bg-amber-500 hover:text-white"
                              >
                                Reject
                              </button>
                            )}

                            <button
                              onClick={() => handleDelete(teacher._id, "teacher")}
                              className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 transition hover:bg-rose-600 hover:text-white"
                              title="Delete Teacher"
                            >
                              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Teachers Pagination Footer */}
          {!loadingTeachers && filteredTeachers.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-4 border-t border-indigo-50 bg-indigo-50/30 px-6 py-4 text-slate-600 sm:flex-row">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span>
                  Showing{" "}
                  <span className="font-bold text-indigo-950">
                    {(teacherPage - 1) * teacherPerPage + 1}
                  </span>
                  –
                  <span className="font-bold text-indigo-950">
                    {Math.min(teacherPage * teacherPerPage, filteredTeachers.length)}
                  </span>{" "}
                  of{" "}
                  <span className="font-bold text-indigo-950">
                    {filteredTeachers.length}
                  </span>
                </span>
                <span>•</span>
                <div className="flex items-center gap-1.5">
                  <span>Rows:</span>
                  <select
                    value={teacherPerPage}
                    onChange={(e) => setTeacherPerPage(Number(e.target.value))}
                    className="rounded-lg border border-indigo-200 bg-white px-2 py-1 text-xs font-bold text-indigo-700 focus:outline-none"
                  >
                    <option value={6}>6</option>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                  </select>
                </div>
              </div>

              {totalTeacherPages > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setTeacherPage((p) => Math.max(1, p - 1))}
                    disabled={teacherPage === 1}
                    className="rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Prev
                  </button>
                  {[...Array(totalTeacherPages)].map((_, index) => {
                    const pageNum = index + 1;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setTeacherPage(pageNum)}
                        className={`h-7 min-w-[28px] rounded-lg px-2.5 text-xs font-bold transition ${
                          teacherPage === pageNum
                            ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm"
                            : "text-slate-600 hover:bg-indigo-100/70 hover:text-indigo-700"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setTeacherPage((p) => Math.min(totalTeacherPages, p + 1))}
                    disabled={teacherPage === totalTeacherPages}
                    className="rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* =========================================================
            SECTION 3: REGISTERED STUDENTS TABLE
           ========================================================= */}
        <div className="overflow-hidden rounded-2xl border border-sky-100/90 bg-white shadow-md shadow-sky-950/5">
          <div className="flex flex-col gap-4 border-b border-slate-100 bg-gradient-to-r from-sky-50/70 via-white to-cyan-50/50 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-sm">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                </svg>
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-extrabold text-slate-900">
                    Students Directory
                  </h2>
                  <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-bold text-sky-700">
                    {students.length} Enrolled
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  All registered students fetched directly from MongoDB
                </p>
              </div>
            </div>

            <div className="relative w-full sm:w-72">
              <svg
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search student name or email..."
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                className="w-full rounded-xl border border-sky-100 bg-sky-50/40 py-2 pl-10 pr-8 text-xs font-medium text-slate-800 placeholder-slate-400 transition focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-3 focus:ring-sky-500/15"
              />
              {studentSearch && (
                <button
                  onClick={() => setStudentSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-500"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-sky-100 bg-gradient-to-r from-sky-50/90 via-blue-50/60 to-cyan-50/90 text-[11px] font-bold uppercase tracking-wider text-sky-950">
                  <th className="px-6 py-4">Student ID</th>
                  <th className="px-4 py-4">Student Name</th>
                  <th className="px-4 py-4">Role</th>
                  <th className="px-4 py-4">Enrolled Date</th>
                  <th className="px-4 py-4">Account Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loadingStudents ? (
                  [...Array(4)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-4 w-14 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-slate-200"></div>
                          <div className="space-y-1.5">
                            <div className="h-3.5 w-28 rounded bg-slate-200"></div>
                            <div className="h-3 w-36 rounded bg-slate-100"></div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4"><div className="h-5 w-16 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-4 w-20 rounded bg-slate-200"></div></td>
                      <td className="px-4 py-4"><div className="h-6 w-20 rounded-full bg-slate-200"></div></td>
                      <td className="px-6 py-4 text-right"><div className="ml-auto h-7 w-20 rounded-lg bg-slate-200"></div></td>
                    </tr>
                  ))
                ) : studentErrorMsg ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-10 text-center">
                      <div className="mx-auto max-w-md rounded-2xl border border-rose-200 bg-rose-50 p-4">
                        <p className="text-sm font-bold text-rose-800">{studentErrorMsg}</p>
                        <p className="mt-1 text-xs text-rose-600">
                          Check if your backend route is <code>/api/admin/getAllStudent</code>
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : paginatedStudents.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center">
                      <p className="text-sm font-bold text-sky-600">
                        No students found in database
                      </p>
                    </td>
                  </tr>
                ) : (
                  paginatedStudents.map((student, idx) => {
                    const globalIndex = (studentPage - 1) * studentPerPage + idx;
                    const displayName =
                      student.name || student.fullName || student.username || "No Name";
                    const initials = displayName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2);
                    const studentImg = getUserImage(student);

                    return (
                      <tr
                        key={student._id || globalIndex}
                        className="group transition-colors hover:bg-sky-50/40"
                      >
                        <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-bold text-sky-600">
                          #STU-{globalIndex + 101}
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3.5">
                            <div
                              onClick={() => setSelectedUser({ ...student, userType: "student" })}
                              className={`relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-gradient-to-br ${getAvatarGradient(
                                globalIndex + 2
                              )} text-xs font-extrabold text-white shadow-sm ring-2 ring-white`}
                            >
                              <span>{initials || "S"}</span>
                              {studentImg && (
                                <img
                                  src={studentImg}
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
                                onClick={() => setSelectedUser({ ...student, userType: "student" })}
                                className="text-left font-bold text-slate-900 transition hover:text-sky-600"
                              >
                                {displayName}
                              </button>
                              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                <span>{student.email || "No Email"}</span>
                                {student.email && (
                                  <button
                                    onClick={() => copyEmail(student.email)}
                                    title="Copy Email"
                                    className="opacity-0 transition group-hover:opacity-100 text-sky-400 hover:text-sky-600"
                                  >
                                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                    </svg>
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          <span className="inline-flex items-center rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-semibold capitalize text-sky-700">
                            {student.role || "Student"}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-xs font-medium text-slate-500">
                          {student.createdAt
                            ? new Date(student.createdAt).toLocaleDateString("en-GB", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })
                            : "N/A"}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-inset ring-emerald-500/30">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                            {student.status || "Active"}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setSelectedUser({ ...student, userType: "student" })}
                              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-600"
                              title="View Student Details"
                            >
                              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </button>

                            <button
                              onClick={() => handleDelete(student._id, "student")}
                              className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 transition hover:bg-rose-600 hover:text-white"
                              title="Delete Student"
                            >
                              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Students Pagination Footer */}
          {!loadingStudents && filteredStudents.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-4 border-t border-sky-50 bg-sky-50/30 px-6 py-4 text-slate-600 sm:flex-row">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span>
                  Showing{" "}
                  <span className="font-bold text-slate-900">
                    {(studentPage - 1) * studentPerPage + 1}
                  </span>
                  –
                  <span className="font-bold text-slate-900">
                    {Math.min(studentPage * studentPerPage, filteredStudents.length)}
                  </span>{" "}
                  of{" "}
                  <span className="font-bold text-slate-900">
                    {filteredStudents.length}
                  </span>{" "}
                  students
                </span>
                <span>•</span>
                <div className="flex items-center gap-1.5">
                  <span>Rows:</span>
                  <select
                    value={studentPerPage}
                    onChange={(e) => setStudentPerPage(Number(e.target.value))}
                    className="rounded-lg border border-sky-200 bg-white px-2 py-1 text-xs font-bold text-sky-700 focus:outline-none"
                  >
                    <option value={6}>6</option>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                  </select>
                </div>
              </div>

              {totalStudentPages > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setStudentPage((p) => Math.max(1, p - 1))}
                    disabled={studentPage === 1}
                    className="rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-xs font-bold text-sky-700 transition hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Prev
                  </button>
                  {[...Array(totalStudentPages)].map((_, index) => {
                    const pageNum = index + 1;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setStudentPage(pageNum)}
                        className={`h-7 min-w-[28px] rounded-lg px-2.5 text-xs font-bold transition ${
                          studentPage === pageNum
                            ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-sm"
                            : "text-slate-600 hover:bg-sky-100/70 hover:text-sky-700"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setStudentPage((p) => Math.min(totalStudentPages, p + 1))}
                    disabled={studentPage === totalStudentPages}
                    className="rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-xs font-bold text-sky-700 transition hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Slide-Over Profile Drawer */}
      {selectedUser && (
        <div
          onClick={() => setSelectedUser(null)}
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col justify-between bg-white text-slate-900 shadow-2xl"
          >
            <div>
              <div
                className={`bg-gradient-to-r ${
                  selectedUser.userType === "student"
                    ? "from-blue-600 via-sky-500 to-cyan-600"
                    : "from-indigo-600 via-violet-600 to-purple-700"
                } p-6 text-white`}
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                    {selectedUser.userType === "student" ? "Student Profile" : "Instructor Profile"}
                  </span>
                  <button
                    onClick={() => setSelectedUser(null)}
                    className="rounded-lg bg-white/15 p-1.5 text-white transition hover:bg-white/25"
                  >
                    ✕
                  </button>
                </div>

                <div className="mt-5 flex items-center gap-4">
                  <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-white text-lg font-extrabold text-indigo-700 shadow-md">
                    <span>
                      {(selectedUser.name || selectedUser.fullName || "U")
                        .slice(0, 2)
                        .toUpperCase()}
                    </span>
                    {getUserImage(selectedUser) && (
                      <img
                        src={getUserImage(selectedUser)}
                        alt={selectedUser.name || "User"}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold">
                      {selectedUser.name ||
                        selectedUser.fullName ||
                        selectedUser.username ||
                        "User"}
                    </h3>
                    <p className="text-xs text-white/90">{selectedUser.email}</p>
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs">
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                    <span className="text-slate-500">Role</span>
                    <span className="font-bold capitalize text-slate-900">
                      {selectedUser.role || (selectedUser.userType === "student" ? "Student" : "Teacher")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                    <span className="text-slate-500">Status</span>
                    <span className="font-bold capitalize text-indigo-600">
                      {selectedUser.userType === "student"
                        ? selectedUser.status || "Active"
                        : selectedUser.status || (selectedUser.isApproved ? "Approved" : "Pending")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-2.5">
                    <span className="text-slate-500">Joined Date</span>
                    <span className="font-bold text-slate-900">
                      {selectedUser.createdAt
                        ? new Date(selectedUser.createdAt).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : "N/A"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Database ID</span>
                    <span className="font-mono text-[11px] font-semibold text-slate-700">
                      {selectedUser._id || "N/A"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-6 py-4">
              <button
                onClick={() => handleDelete(selectedUser._id, selectedUser.userType)}
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-600 hover:text-white"
              >
                Delete
              </button>

              {selectedUser.userType === "teacher" && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleReject(selectedUser._id)}
                    className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-700 transition hover:bg-amber-500 hover:text-white"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => handleApprove(selectedUser._id)}
                    className="rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:opacity-95"
                  >
                    Approve
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;