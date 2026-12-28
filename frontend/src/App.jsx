import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import Home from "./page/Home.jsx";
import About from "./page/About.jsx";
import Login from "./page/Login.jsx";
import Signup from "./page/Signup.jsx";
import AllCourses from "./page/AllCourses.jsx";

// Admin Imports
import AdminLayout from "./page/dashboard/AdminLayout.jsx";
import AdminDashboard from "./page/dashboard/AdminDashboard.jsx";
import PendingTeacher from "./page/dashboard/pendingTeacher.jsx";
import AproveTeacher from "./page/dashboard/aproveTeacher.jsx";
import RejectTeacher from "./page/dashboard/rejectTeacher.jsx";
import Student from "./page/dashboard/Student.jsx";
import Courses from "./page/dashboard/Courses.jsx";
import TeacherAttendance from "./page/dashboard/TeacherAttendance.jsx";

// Teacher Dashboard Imports
import TeacherLayout from "./page/teacher-dashboard/TeacherLayout.jsx";
import TeacherOverview from "./page/teacher-dashboard/TeacherOverview.jsx";
import TeacherMarkAttendance from "./page/teacher-dashboard/TeacherMarkAttendance.jsx";
import MyCourses from "./page/teacher-dashboard/MyCourses.jsx";
import CreateCourse from "./page/teacher-dashboard/CreateCourse.jsx";
import ManageCourseContent from "./page/teacher-dashboard/ManageCourseContent.jsx";
import EnrolledStudents from "./page/teacher-dashboard/EnrolledStudents.jsx";
import TeacherEarnings from "./page/teacher-dashboard/TeacherEarnings.jsx";
import TeacherProfile from "./page/teacher-dashboard/TeacherProfile.jsx";

// ✅ 1. Notun: Student Dashboard Imports
import StudentLayout from "./page/student-dashboard/StudentLayout.jsx";
import StudentDashboard from "./page/student-dashboard/StudentDashboard.jsx";
import StudentMarkAttendance from "./page/student-dashboard/StudentMarkAttendance.jsx";

import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";

function RequireAuth({ allowedRole }) {
  const token = localStorage.getItem("token");
  const userString = localStorage.getItem("user");

  let user = null;
  try {
    user = userString ? JSON.parse(userString) : null;
  } catch (error) {
    user = null;
  }

  if (!token || !user) {
    return <Navigate to="/Login" replace />;
  }

  const currentRole = user?.role?.toLowerCase();
  if (allowedRole && currentRole !== allowedRole.toLowerCase()) {
    return <Navigate to="/" replace />;
  }

  if (
    allowedRole === "teacher" &&
    user?.status &&
    user.status.toLowerCase() !== "approved"
  ) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/About" element={<About />} />
        <Route path="/courses" element={<AllCourses />} />
        <Route path="/Login" element={<Login />} />
        <Route path="/Signup" element={<Signup />} />

        {/* Protected Admin Dashboard Routes */}
        <Route element={<RequireAuth allowedRole="admin" />}>
          <Route path="/dashboard" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="pending-teachers" element={<PendingTeacher />} />
            <Route path="approved-teachers" element={<AproveTeacher />} />
            <Route path="rejected-teachers" element={<RejectTeacher />} />
            <Route path="students" element={<Student />} />
            <Route path="courses" element={<Courses />} />
            <Route path="teacher-attendance" element={<TeacherAttendance />} />
          </Route>
        </Route>

        {/* Protected Teacher Dashboard Routes */}
        <Route element={<RequireAuth allowedRole="teacher" />}>
          <Route path="/teacher-dashboard" element={<TeacherLayout />}>
            <Route index element={<TeacherOverview />} />
            <Route path="attendance" element={<TeacherMarkAttendance />} />
            <Route path="my-courses" element={<MyCourses />} />
            <Route path="create-course" element={<CreateCourse />} />
            <Route path="course/:courseId/content" element={<ManageCourseContent />} />
            <Route path="students" element={<EnrolledStudents />} />
            <Route path="earnings" element={<TeacherEarnings />} />
            <Route path="profile" element={<TeacherProfile />} />
          </Route>
        </Route>

        {/* ✅ 2. Notun: Protected Student Dashboard Routes */}
        <Route element={<RequireAuth allowedRole="student" />}>
          <Route path="/student" element={<StudentLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="attendance" element={<StudentMarkAttendance />} />
          </Route>
        </Route>
      </Routes>
      <ToastContainer position="top-right" autoClose={3000} />
    </BrowserRouter>
  );
}

export default App; 