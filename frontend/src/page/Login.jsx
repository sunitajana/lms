// Login.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

export default function Login({
  role = "student",
  isModal = false,
  onBack,
  onClose,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const roleDetails = {
    student: {
      title: "Student Login",
      subtitle: "Login to continue learning.",
      icon: "🎓",
      badgeClass: "bg-violet-50 text-violet-700 border-violet-200",
      btnClass: "from-violet-600 to-indigo-600 shadow-violet-200",
    },
    teacher: {
      title: "Teacher Login",
      subtitle: "Login to manage classes & lessons.",
      icon: "👨‍🏫",
      badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
      btnClass: "from-blue-600 to-indigo-600 shadow-blue-200",
    },
    admin: {
      title: "Admin Login",
      subtitle: "Login to manage LearnNext platform.",
      icon: "🛡️",
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      btnClass: "from-emerald-600 to-teal-600 shadow-emerald-200",
    },
  };

  const currentRole = roleDetails[role] || roleDetails.student;

  const handleLogin = async (e) => {
    e.preventDefault();

    setMessage("");
    setIsLoading(true);

    try {
      const response = await axios.post(
        "https://lms-d6s3.onrender.com/api/login",
        {
          email: email.trim(),
          password: password,
          role: role,
        }
      );

      if (response.status === 200) {
        const userData = response.data.user;
        const userRole = (userData?.role || role).toLowerCase();

        // Teacher jodi admin-er kach theke approved na hoy, tahole ekhanei atke debe
        if (
          userRole === "teacher" &&
          userData?.status &&
          userData.status.toLowerCase() !== "approved"
        ) {
          setMessage("Your teacher account is still pending admin approval.");
          setIsLoading(false);
          return;
        }

        setMessage("Login successful!");

        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(userData));

       let redirectPath = "/";
if (userRole === "admin") {
  redirectPath = "/dashboard";
} else if (userRole === "teacher") {
  redirectPath = "/teacher-dashboard";
} else if (userRole === "student") {
  redirectPath = "/student/dashboard";
}

        setTimeout(() => {
          if (isModal) {
            onClose?.();
            window.location.href = redirectPath;
          } else {
            navigate(redirectPath);
          }
        }, 800);
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        "Login not successful! Please try again.";

      setMessage(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const formContent = (
    <div
      className={
        isModal
          ? "w-full"
          : "w-full max-w-sm rounded-2xl border border-white bg-white p-7 shadow-xl shadow-indigo-100/70 sm:p-8"
      }
    >
      {/* Modal-এ থাকলে Back বাটন দেখাবে */}
      {isModal && onBack && (
        <button
          type="button"
          onClick={onBack}
          className="mb-3 inline-flex items-center gap-1 text-xs font-semibold text-slate-500 transition hover:text-violet-600"
        >
          ← Back to roles
        </button>
      )}

      {/* Logo */}
      <Link
        to="/"
        onClick={() => isModal && onClose?.()}
        className="mb-5 flex items-center justify-center gap-2"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-2xl text-white shadow-lg shadow-violet-200">
          {currentRole.icon}
        </span>

        <h2 className="text-2xl font-extrabold tracking-tight text-slate-800">
          Learn<span className="text-violet-600">Next</span>
        </h2>
      </Link>

      {/* Heading + Role Badge */}
      <div className="mb-5 text-center">
        <span
          className={`mb-2 inline-block rounded-full border px-3 py-1 text-xs font-bold ${currentRole.badgeClass}`}
        >
          {currentRole.title}
        </span>

        <h4 className="text-[26px] font-bold text-slate-900">
          Welcome Back!
        </h4>

        <p className="mt-1 text-sm text-slate-500">
          {currentRole.subtitle}
        </p>
      </div>

      {/* Login Form */}
      <form onSubmit={handleLogin} className="space-y-4">
        {/* Email */}
        <div>
          <label
            htmlFor={`email-${role}`}
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            Email Address
          </label>

          <input
            id={`email-${role}`}
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
          />
        </div>

        {/* Password */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor={`password-${role}`}
              className="text-sm font-semibold text-slate-700"
            >
              Password
            </label>

            <button
              type="button"
              onClick={() =>
                setMessage("Password reset feature is not connected yet.")
              }
              className="text-xs font-semibold text-violet-600 hover:text-violet-800"
            >
              Forgot password?
            </button>
          </div>

          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 pr-3 transition focus-within:border-violet-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-violet-100">
            <input
              id={`password-${role}`}
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full bg-transparent px-4 py-3 text-sm outline-none placeholder:text-slate-400"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-xs font-semibold text-violet-600"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        {/* Remember Me */}
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            className="h-4 w-4 rounded accent-violet-600"
          />
          Remember me
        </label>

        {/* Login Button */}
        <button
          type="submit"
          disabled={isLoading}
          className={`flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 ${currentRole.btnClass}`}
        >
          {isLoading
            ? "Logging in..."
            : `Login as ${role.charAt(0).toUpperCase() + role.slice(1)}`}
          {!isLoading && <span>→</span>}
        </button>

        {/* Success/Error Message */}
        {message && (
          <p
            role="status"
            className={`rounded-lg p-3 text-center text-sm font-semibold ${
              message === "Login successful!"
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-600"
            }`}
          >
            {message}
          </p>
        )}
      </form>

      {/* Register Link */}
      <p className="mt-5 text-center text-sm text-slate-500">
        Don't have an account?{" "}
        <Link
          to="/Signup"
          onClick={() => isModal && onClose?.()}
          className="font-bold text-violet-600 hover:underline"
        >
          Sign Up
        </Link>
      </p>

      {/* Modal-এ থাকলে Close বাটন, নাহলে Back to Home */}
      <div className="mt-4 border-t border-slate-100 pt-4 text-center">
        {isModal ? (
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-semibold text-slate-500 transition hover:text-slate-800"
          >
            Close Window
          </button>
        ) : (
          <Link
            to="/"
            className="text-xs font-medium text-slate-400 transition hover:text-violet-600"
          >
            ← Back to Home
          </Link>
        )}
      </div>
    </div>
  );

  if (isModal) {
    return formContent;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-100 px-4 py-8">
      {formContent}
    </div>
  );
}