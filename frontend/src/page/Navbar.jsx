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

  // জনপ্রিয় সার্চ সাজেশন
  const quickTags = ["Web Development", "React", "Python", "UI/UX", "Data Science"];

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

  // Search Icon ক্লিক করলে সবসময় Interactive Search Box ওপেন/ক্লোজ হবে
  const handleSearchToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setSearchOpen((prev) => {
      const next = !prev;
      if (next) {
        setTimeout(() => {
          searchInputRef.current?.focus();
        }, 50);
      }
      return next;
    });
  };

  // Search Submit করলে Courses পেজে নিয়ে যাবে
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      searchInputRef.current?.focus();
      return;
    }
    setSearchOpen(false);
    navigate(`/courses?search=${encodeURIComponent(trimmed)}`);
  };

  const handleQuickTagClick = (tag) => {
    setSearchQuery(tag);
    setSearchOpen(false);
    navigate(`/courses?search=${encodeURIComponent(tag)}`);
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

  // Role অনুযায়ী Dashboard route ঠিক করা
  const role = user?.role?.toLowerCase();
  const dashboardRoute =
    role === "admin"
      ? "/dashboard"    
      : role === "teacher"
      ? "/teacher-dashboard"
      : role === "student"
      ? "/student/dashboard"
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
      <style>{`
        /* 100% Guaranteed Fixed/Sticky Navbar */
        .sunitajana_fixed_navbar {
          position: fixed !important;
          top: 0 !important;
          left: 0 !important;
          right: 0 !important;
          width: 100% !important;
          z-index: 9000 !important;
          background: rgba(255, 255, 255, 0.95) !important;
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid #e2e8f0;
          box-shadow: 0 4px 20px rgba(15, 23, 42, 0.06);
          box-sizing: border-box;
        }

        /* Navbar এর নিচের কন্টেন্ট যাতে ঢাকা না পড়ে তার জন্য স্পেসার */
        .sunitajana_navbar_spacer {
          height: 78px;
          width: 100%;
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
          border: 1.5px solid #cbd5e1;
          background: #f8fafc;
          color: #1e293b;
          font-size: 19px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .sunitajana_search_btn:hover,
        .sunitajana_search_btn.active {
          background: #7c3aed !important;
          color: #ffffff !important;
          border-color: #7c3aed !important;
          transform: scale(1.06);
          box-shadow: 0 6px 16px rgba(124, 58, 237, 0.3);
        }

        /* Dropdown Search Box */
        .sunitajana_search_popover {
          position: absolute;
          top: calc(100% + 14px);
          right: -20px;
          width: 340px;
          background: #ffffff;
          border: 1.5px solid #e2e8f0;
          border-radius: 16px;
          padding: 12px;
          box-shadow: 0 20px 40px rgba(15, 23, 42, 0.18);
          z-index: 9500;
          animation: sunitajanaSearchSlide 0.2s ease-out;
        }
        .sunitajana_search_form {
          display: flex;
          align-items: center;
          gap: 6px;
          background: #f8fafc;
          border: 1.5px solid #cbd5e1;
          border-radius: 12px;
          padding: 4px 6px 4px 10px;
          transition: border-color 0.2s ease;
        }
        .sunitajana_search_form:focus-within {
          border-color: #7c3aed;
          background: #ffffff;
        }
        .sunitajana_search_input {
          flex: 1;
          border: none;
          outline: none;
          padding: 7px 4px;
          font-size: 14px;
          color: #0f172a;
          background: transparent;
          width: 100%;
        }
        .sunitajana_search_submit {
          padding: 8px 14px;
          border-radius: 9px;
          border: none;
          background: #7c3aed;
          color: #ffffff;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.2s ease;
        }
        .sunitajana_search_submit:hover {
          background: #6d28d9;
        }
        .sunitajana_quick_tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 10px;
          padding-top: 8px;
          border-top: 1px solid #f1f5f9;
        }
        .sunitajana_tag_chip {
          font-size: 11.5px;
          padding: 4px 10px;
          border-radius: 20px;
          border: 1px solid #e2e8f0;
          background: #f8fafc;
          color: #475569;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .sunitajana_tag_chip:hover {
          background: #f5f3ff;
          color: #7c3aed;
          border-color: #c4b5fd;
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

      {/* NAVBAR */}
      <header className="navbar sunitajana_fixed_navbar">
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
          {/* Interactive Search Button & Dropdown */}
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
              <div className="sunitajana_search_popover">
                <form
                  onSubmit={handleSearchSubmit}
                  className="sunitajana_search_form"
                >
                  <span style={{ fontSize: "15px" }}>🔍</span>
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
                      }}
                    >
                      ✕
                    </button>
                  )}
                  <button type="submit" className="sunitajana_search_submit">
                    Search
                  </button>
                </form>

                {/* Quick Search Tags */}
                <div className="sunitajana_quick_tags">
                  {quickTags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className="sunitajana_tag_chip"
                      onClick={() => handleQuickTagClick(tag)}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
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

      {/* নিচের পেজের কন্টেন্ট যাতে Navbar এর নিচে না চাপা পড়ে */}
      <div className="sunitajana_navbar_spacer" />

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