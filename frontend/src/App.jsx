import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import Home from "./page/Home.jsx";
import About from "./page/About.jsx";
import Login from "./page/Login.jsx";
import Signup from "./page/Signup.jsx";
import AllCourses from "./page/AllCourses.jsx";
import AdminLayout from "./page/dashboard/AdminLayout.jsx";
import AdminDashboard from "./page/dashboard/AdminDashboard.jsx";
import PendingTeacher from "./page/dashboard/pendingTeacher.jsx";
import AproveTeacher from "./page/dashboard/aproveTeacher.jsx";
import RejectTeacher from "./page/dashboard/rejectTeacher.jsx";
import Student from "./page/dashboard/Student.jsx";
import Courses from "./page/dashboard/Courses.jsx";

import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";

// RequireAuth Component (Admin login check korar jonno)
function RequireAuth({ allowedRole }) {
  const token = localStorage.getItem("token");
  const userString = localStorage.getItem("user");

  let user = null;
  try {
    user = userString ? JSON.parse(userString) : null;
  } catch (error) {
    user = null;
  }

  // Login na kora thakle ba role match na korle Login page-e pathabe
  if (!token || (allowedRole && user?.role !== allowedRole)) {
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

        {/* RequireAuth diye Protected Admin Dashboard Routes */}
        <Route element={<RequireAuth allowedRole="admin" />}>
          <Route path="/dashboard" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="pending-teachers" element={<PendingTeacher />} />
            <Route path="approved-teachers" element={<AproveTeacher />} />
            <Route path="rejected-teachers" element={<RejectTeacher />} />
            <Route path="students" element={<Student />} />
            <Route path="courses" element={<Courses />} />
          </Route>
        </Route>
      </Routes>
      <ToastContainer position="top-right" autoClose={3000} />
    </BrowserRouter>
  );
}

export default App;