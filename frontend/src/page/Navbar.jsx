import React, { useState, useEffect } from "react";
import "../App.css";
import { Link } from "react-router-dom";
import Login from "./Login";
import Signup from "./Signup";

export default function Navbar() {
  const [activeModal, setActiveModal] = useState(null); // null | "login" | "signup"
  const [selectedRole, setSelectedRole] = useState(null); // null | "student" | "teacher" | "admin"

  const closeModal = () => {
    setActiveModal(null);
    setSelectedRole(null);
  };

  // Escape key চাপলে Modal বন্ধ হবে
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  // Logout Function
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    alert("Logout successful!");
    window.location.href = "/";
  };

  // Check user login status & get user data
  const token = localStorage.getItem("token");
  const userString = localStorage.getItem("user");
  let user = null;
  try {
    user = userString ? JSON.parse(userString) : null;
  } catch (error) {
    user = null;
  }

  // ✅ Role onujayi Dashboard route thik kora
  const dashboardRoute =
    user?.role === "admin"
      ? "/dashboard"
      : user?.role === "teacher"
      ? "/teacher-dashboard"
      : null;

  const loginCards = [
    {
      role: "student",
      title: "Student Login",
      subtitle: "Access your courses, notes & progress",
      icon: "🎓",
      accent: "#7c3aed",
      bg: "#f5f3ff",
    },
    {
      role: "teacher",
      title: "Teacher Login",
      subtitle: "Manage classes, lessons & students",
      icon: "👨‍🏫",
      accent: "#2563eb",
      bg: "#eff6ff",
    },
    {
      role: "admin",
      title: "Admin Login",
      subtitle: "Control users, courses & settings",
      icon: "🛡️",
      accent: "#059669",
      bg: "#ecfdf5",
    },
  ];

  const signupCards = [
    {
      role: "student",
      title: "Student Signup",
      subtitle: "Create an account to join courses & track progress",
      icon: "🎓",
      accent: "#7c3aed",
      bg: "#f5f3ff",
    },
    {
      role: "teacher",
      title: "Teacher Signup",
      subtitle: "Create an instructor account to publish & teach",
      icon: "👨‍🏫",
      accent: "#2563eb",
      bg: "#eff6ff",
    },
  ];

  const currentCards = activeModal === "signup" ? signupCards : loginCards;

  return (
    <div className="learnnext">
      {/* Scoped Modal Styles */}
      <style>{`
        .sunitajana_modal_overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.65);
          backdrop-filter: blur(6px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          padding: 20px;
          animation: sunitajanaFadeIn 0.2s ease-out;
        }
        .sunitajana_modal_box {
          background: #ffffff;
          width: 100%;
          border-radius: 20px;
          padding: 32px 28px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
          position: relative;
          max-height: 92vh;
          overflow-y: auto;
          animation: sunitajanaPopIn 0.22s ease-out;
        }
        .sunitajana_role_card {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 26px 18px;
          border-radius: 16px;
          border: 1.5px solid #e2e8f0;
          background: #ffffff;
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
          cursor: pointer;
        }
        .sunitajana_role_card:hover {
          transform: translateY(-5px);
          box-shadow: 0 14px 28px rgba(15, 23, 42, 0.1);
          border-color: #7c3aed;
        }
        .sunitajana_close_icon:hover {
          background: #e2e8f0 !important;
          color: #0f172a !important;
        }
        @keyframes sunitajanaFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes sunitajanaPopIn {
          from { opacity: 0; transform: scale(0.94); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>

      {/* NAVBAR */}
      <header className="navbar">
        <a href="#home" className="brand">
          <div className="brand-icon">🎓</div>

          <div>
            <h2>
              Learn<span>Next</span>
            </h2>
            <p>Learn • Grow • Build Your Future.</p>
          </div>
        </a>

        <nav className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/courses">Courses</Link>
          <Link to="/About">About</Link>
          <a href="#footer">Blog</a>
          <a href="#footer">Contact</a>
        </nav>

        <div className="nav-actions">
          <button
            className="search-icon"
            onClick={() =>
              document.getElementById("course-search")?.focus()
            }
            aria-label="Search courses"
          >
            ⌕
          </button>

          {token ? (
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              {/* User Image + Name Section */}
              {user && (
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  {user.image ? (
                    <img
                      src={user.image}
                      alt={user.name}
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "50%",
                        objectFit: "cover",
                        border: "2px solid #7c3aed",
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: "36px",
                        height: "36px",
                        borderRadius: "50%",
                        backgroundColor:
                          user.role === "teacher" ? "#2563eb" : "#7c3aed",
                        color: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "bold",
                        fontSize: "15px",
                      }}
                    >
                      {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                    </div>
                  )}

                  <span
                    style={{
                      fontWeight: "600",
                      fontSize: "14px",
                      color: "#1e293b",
                    }}
                  >
                    {user.name}
                  </span>
                </div>
              )}

              {/* ✅ NOTUN BUTTON: Admin ba Teacher hole Dashboard button dekhabe */}
              {dashboardRoute && (
                <Link
                  to={dashboardRoute}
                  className="signup-btn"
                  style={{ textDecoration: "none" }}
                >
                  Dashboard ↗
                </Link>
              )}

              {/* Logout Button */}
              <button className="login-btn" onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <>
              <button
                className="login-btn"
                onClick={() => {
                  setSelectedRole(null);
                  setActiveModal("login");
                }}
              >
                Login
              </button>

              <button
                className="signup-btn"
                onClick={() => {
                  setSelectedRole(null);
                  setActiveModal("signup");
                }}
              >
                Sign Up ↗
              </button>
            </>
          )}
        </div>
      </header>

      {/* LOGIN & SIGNUP MODAL */}
      {activeModal && (
        <div className="sunitajana_modal_overlay" onClick={closeModal}>
          <div
            className="sunitajana_modal_box"
            style={{
              maxWidth: selectedRole
                ? "430px"
                : activeModal === "signup"
                ? "580px"
                : "760px",
              padding: selectedRole ? "24px" : "32px 28px",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top-Right Close Button */}
            <button
              type="button"
              className="sunitajana_close_icon"
              onClick={closeModal}
              aria-label="Close modal"
              style={{
                position: "absolute",
                top: "14px",
                right: "14px",
                width: "34px",
                height: "34px",
                borderRadius: "50%",
                border: "none",
                background: "#f1f5f9",
                color: "#475569",
                fontSize: "18px",
                fontWeight: "bold",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 10,
                transition: "background 0.2s ease",
              }}
            >
              ✕
            </button>

            {!selectedRole ? (
              /* VIEW 1: Role Selection Cards */
              <>
                <div style={{ textAlign: "center", marginBottom: "24px" }}>
                  <h2
                    style={{
                      margin: 0,
                      fontSize: "24px",
                      fontWeight: "700",
                      color: "#0f172a",
                    }}
                  >
                    {activeModal === "signup"
                      ? "Choose Your Sign Up Portal"
                      : "Choose Your Login Portal"}
                  </h2>
                  <p
                    style={{
                      margin: "6px 0 0",
                      fontSize: "14px",
                      color: "#64748b",
                    }}
                  >
                    Select your role to continue to LearnNext
                  </p>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                    gap: "16px",
                  }}
                >
                  {currentCards.map((item) => (
                    <button
                      type="button"
                      key={item.role}
                      className="sunitajana_role_card"
                      onClick={() => setSelectedRole(item.role)}
                    >
                      <div
                        style={{
                          width: "58px",
                          height: "58px",
                          borderRadius: "14px",
                          background: item.bg,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "28px",
                          marginBottom: "14px",
                        }}
                      >
                        {item.icon}
                      </div>
                      <h3
                        style={{
                          margin: "0 0 6px",
                          fontSize: "17px",
                          fontWeight: "700",
                          color: "#1e293b",
                        }}
                      >
                        {item.title}
                      </h3>
                      <p
                        style={{
                          margin: "0 0 16px",
                          fontSize: "13px",
                          color: "#64748b",
                          lineHeight: "1.4",
                        }}
                      >
                        {item.subtitle}
                      </p>
                      <span
                        style={{
                          marginTop: "auto",
                          padding: "8px 16px",
                          borderRadius: "8px",
                          background: item.accent,
                          color: "#ffffff",
                          fontSize: "13px",
                          fontWeight: "600",
                        }}
                      >
                        {activeModal === "signup" ? "Sign Up →" : "Login →"}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Bottom Close Button */}
                <div style={{ textAlign: "center", marginTop: "24px" }}>
                  <button
                    type="button"
                    onClick={closeModal}
                    style={{
                      padding: "9px 24px",
                      borderRadius: "10px",
                      border: "1px solid #cbd5e1",
                      background: "#f8fafc",
                      color: "#334155",
                      fontSize: "14px",
                      fontWeight: "600",
                      cursor: "pointer",
                    }}
                  >
                    Close
                  </button>
                </div>
              </>
            ) : activeModal === "login" ? (
              /* VIEW 2A: Selected Role Login Form */
              <Login
                role={selectedRole}
                isModal={true}
                onBack={() => setSelectedRole(null)}
                onClose={closeModal}
              />
            ) : (
              /* VIEW 2B: Selected Role Signup Form */
              <Signup
                role={selectedRole}
                isModal={true}
                onBack={() => setSelectedRole(null)}
                onClose={closeModal}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}