import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

export default function Signup({
  role = "student",
  isModal = false,
  onBack,
  onClose,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const roleDetails = {
    student: {
      title: "Student Signup",
      subtitle: "Start your learning journey today!",
      icon: "🎓",
      badgeClass: "bg-violet-50 text-violet-700 border-violet-200",
      btnClass: "from-violet-600 to-indigo-600 shadow-violet-200",
    },
    teacher: {
      title: "Teacher Signup",
      subtitle: "Create your instructor account & start teaching!",
      icon: "👨‍🏫",
      badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
      btnClass: "from-blue-600 to-indigo-600 shadow-blue-200",
    },
  };

  const currentRole = roleDetails[role] || roleDetails.student;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const dataToSend = new FormData();
      dataToSend.append("name", formData.name);
      dataToSend.append("email", formData.email);
      dataToSend.append("password", formData.password);

      if (image) {
        dataToSend.append("image", image);
      }

      // Role অনুযায়ী সঠিক Endpoint সিলেক্ট করা হলো
      const endpoint =
        role === "teacher"
          ? "https://lms-d6s3.onrender.com/api/teachersignup"
          : "https://lms-d6s3.onrender.com/api/studentsignup";

      const response = await fetch(endpoint, {
        method: "POST",
        body: dataToSend,
      });

      const data = await response.json();

      if (response.ok) {
        if (role === "teacher") {
          toast.success(
            "Teacher account created! Please wait for Admin approval before logging in."
          );
        } else {
          toast.success("Account created successfully!");
        }

        setTimeout(() => {
          if (isModal) {
            onClose?.();
          }
          navigate("/");
        }, 1200);
      } else {
        toast.error(data.message || "Failed to create account");
      }
    } catch (err) {
      toast.error(
        "Server connection failed. Make sure your backend is running."
      );
    } finally {
      setLoading(false);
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
      {isModal && onBack && (
        <button
          type="button"
          onClick={onBack}
          className="mb-3 inline-flex items-center gap-1 text-xs font-semibold text-slate-500 transition hover:text-violet-600"
        >
          ← Back to roles
        </button>
      )}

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

      <div className="mb-5 text-center">
        <span
          className={`mb-2 inline-block rounded-full border px-3 py-1 text-xs font-bold ${currentRole.badgeClass}`}
        >
          {currentRole.title}
        </span>
        <h4 className="text-[26px] font-bold text-slate-900">Create Account</h4>
        <p className="mt-1 text-sm text-slate-500">{currentRole.subtitle}</p>
      </div>

      <form onSubmit={handleSignup} className="space-y-4">
        <div className="flex flex-col items-center justify-center">
          <label
            htmlFor={`image-upload-${role}`}
            className="group relative flex h-20 w-20 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-violet-300 bg-violet-50 transition hover:border-violet-600"
          >
            {preview ? (
              <img
                src={preview}
                alt="Profile Preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center text-violet-500 group-hover:text-violet-700">
                <span className="text-xl">📷</span>
                <span className="text-[10px] font-semibold">Photo</span>
              </div>
            )}
            <input
              id={`image-upload-${role}`}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
          </label>
          <span className="mt-1.5 text-xs text-slate-400">
            {image ? image.name : "Upload profile picture (optional)"}
          </span>
        </div>

        <div>
          <label
            htmlFor={`name-${role}`}
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            Full Name
          </label>
          <input
            id={`name-${role}`}
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter your full name"
            autoComplete="name"
            required
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
          />
        </div>

        <div>
          <label
            htmlFor={`email-${role}`}
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            Email Address
          </label>
          <input
            id={`email-${role}`}
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="you@example.com"
            autoComplete="email"
            required
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
          />
        </div>

        <div>
          <label
            htmlFor={`password-${role}`}
            className="mb-1.5 block text-sm font-semibold text-slate-700"
          >
            Password
          </label>
          <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 pr-3 transition focus-within:border-violet-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-violet-100">
            <input
              id={`password-${role}`}
              name="password"
              type={showPassword ? "text" : "password"}
              value={formData.password}
              onChange={handleChange}
              placeholder="Create a password"
              autoComplete="new-password"
              minLength={8}
              required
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
          <p className="mt-1.5 text-xs text-slate-400">
            Use at least 8 characters.
          </p>
        </div>

        <label className="flex cursor-pointer items-start gap-2 text-xs leading-5 text-slate-500">
          <input
            type="checkbox"
            required
            className="mt-1 h-4 w-4 shrink-0 accent-violet-600"
          />
          <span>
            I agree to the{" "}
            <a
              href="#terms"
              className="font-semibold text-violet-600 hover:underline"
            >
              Terms of Service
            </a>{" "}
            and{" "}
            <a
              href="#privacy"
              className="font-semibold text-violet-600 hover:underline"
            >
              Privacy Policy
            </a>
            .
          </span>
        </label>

        <button
          type="submit"
          disabled={loading}
          className={`group flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-60 ${currentRole.btnClass}`}
        >
          {loading
            ? "Creating Account..."
            : `Sign Up as ${role.charAt(0).toUpperCase() + role.slice(1)}`}
          <span className="transition-transform group-hover:translate-x-1">
            →
          </span>
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link
          to="/login"
          onClick={() => isModal && onClose?.()}
          className="font-bold text-violet-600 hover:underline"
        >
          Login
        </Link>
      </p>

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