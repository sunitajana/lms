import React, { useState, useEffect, useRef } from "react";
import "../App.css";
import { Link, useNavigate } from "react-router-dom";
import Login from "./Login";
import Signup from "./Signup";

export default function Navbar() {
  const [activeModal, setActiveModal] = useState(null); // null | "login" | "signup"
  const [selectedRole, setSelectedRole] = useState(null); // null | "student" | "teacher" | "admin"

  // Search States
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef(null);
  const searchContainerRef = useRef(null);
  const navigate = useNavigate();

  const closeModal = () => {
    setActiveModal(null);
    setSelectedRole(null);
  };

  // Escape key চাপলে Modal এবং Search Bar বন্ধ হবে
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        closeModal();
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  // Search Bar এর বাইরে ক্লিক করলে বন্ধ হবে
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target)
      ) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Search Icon এ ক্লিক করলে ইনপুট ওপেন ও অটো-ফোকাস হবে
  const handleSearchToggle = () => {
    const existingPageSearch = document.getElementById("course-search");
    if (existingPageSearch) {
      existingPageSearch.scrollIntoView({ behavior: "smooth", block: "center" });
      existingPageSearch.focus();
      return;
    }

    setSearchOpen((prev) => {
      const nextState = !prev;
      if (nextState) {
        setTimeout(() => searchInputRef.current?.focus(), 60);
      }
      return nextState;
    });
  };

  // Search Submit করলে Courses পেজে নিয়ে যাবে
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    navigate(`/courses?search=${encodeURIComponent(trimmed)}`);
  };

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

  // Role অনুযায়ী Dashboard route ঠিক করা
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
    <>
      {/* Scoped Sticky Navbar, Search & Modal Styles */}
      <style>{`
        .sunitajana_sticky_navbar {
          position: sticky !important;
          top: 0;
          z-index: 1000;
          background: rgba(255, 255, 255, 0.92) !important;
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(226, 232, 240, 0.8);
          box-shadow: 0 4px 20px -2px rgba(15, 23, 42, 0.06);
          transition: all 0.25s ease;
        }

        /* Interactive Search Wrapper */
        .sunitajana_search_wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }
        .sunitajana_search_btn {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 1.5px solid #e2e8f0;
          background: #f8fafc;
          color: #334155;
          font-size: 19px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .sunitajana_search_btn:hover,
        .sunitajana_search_btn.active {
          background: #7c3aed;
          color: #ffffff;
          border-color: #7c3aed;
          transform: scale(1.05);
          box-shadow: 0 6px 16px rgba(124, 58, 237, 0.28);
        }
        .sunitajana_search_popover {
          position: absolute;
          top: calc(100% + 12px);
          right: 0;
          width: 320px;
          background: #ffffff;
          border: 1.5px solid #e2e8f0;
          border-radius: 14px;
          padding: 8px;
          box-shadow: 0 18px 36px -8px rgba(15, 23, 42, 0.18);
          display: flex;
          align-items: center;
          gap: 6px;
          z-index: 1100;
          animation: sunitajanaSearchSlide 0.2s ease-out;
        }
        .sunitajana_search_input {
          flex: 1;
          border: none;
          outline: none;
          padding: 8px 10px;
          font-size: 14px;
          color: #0f172a;
          background: transparent;
        }
        .sunitajana_search_input::placeholder {
          color: #94a3b8;
        }
        .sunitajana_search_submit {
          padding: 8px 14px;
          border-radius: 10px;
          border: none;
          background: linear-gradient(135deg, #7c3aed, #6d28d9);
          color: #ffffff;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: opacity 0.2s ease, transform 0.15s ease;
        }
        .sunitajana_search_submit:hover {
          opacity: 0.92;
          transform: translateY(-1px);
        }

        /* Modal Styles */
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
        @keyframes sunitajanaSearchSlide {
          from { opacity: 0; transform: translateY(-8px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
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

      {/* STICKY NAVBAR */}
      <header className="navbar sunitajana_sticky_navbar">
        <Link to="/" className="brand" style={{ textDecoration: "none" }}>
          <div className="brand-icon">🎓</div>

          <div>
            <h2>
              Learn<span>Next</span>
            </h2>
            <p>Learn • Grow • Build Your Future.</p>
          </div>
        </Link>

        <nav className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/courses">Courses</Link>
          <Link to="/About">About</Link>
          <a href="#footer">Blog</a>
          <a href="#footer">Contact</a>
        </nav>

        <div className="nav-actions">
          {/* Interactive Search Button & Dropdown Box */}
          <div className="sunitajana_search_wrapper" ref={searchContainerRef}>
            <button
              type="button"
              className={`search-icon sunitajana_search_btn ${
                searchOpen ? "active" : ""
              }`}
              onClick={handleSearchToggle}
              aria-label="Search courses"
              title="Search courses"
            >
              {searchOpen ? "✕" : "⌕"}
            </button>

            {searchOpen && (
              <form
                onSubmit={handleSearchSubmit}
                className="sunitajana_search_popover"
              >
                <span style={{ paddingLeft: "6px", fontSize: "15px" }}>🔍</span>
                <input
                  ref={searchInputRef}
                  type="text"
                  className="sunitajana_search_input"
                  placeholder="Search courses, topics..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    style={{
                      border: "none",
                      background: "transparent",
                      color: "#94a3b8",
                      cursor: "pointer",
                      fontSize: "14px",
                      padding: "0 4px",
                    }}
                    aria-label="Clear search"
                  >
                    ✕
                  </button>
                )}
                <button type="submit" className="sunitajana_search_submit">
                  Search
                </button>
              </form>
            )}
          </div>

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

              {/* Admin বা Teacher হলে Dashboard button দেখাবে */}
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
    </>
  );
}