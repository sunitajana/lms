import React, { useState } from "react";
import "../App.css";
import Navbar from "./Navbar.jsx";

export default function Home() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [openFaq, setOpenFaq] = useState(0);
  const [activeTab, setActiveTab] = useState("video");
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const courses = [
    "HTML & CSS",
    "JavaScript",
    "React JS",
    "Node.js",
    "Python",
    "MySQL",
  ];

  const features = [
    {
      icon: "▶",
      title: "Video Lessons",
      description: "Learn with high-quality video content",
      color: "purple",
    },
    {
      icon: "▣",
      title: "Flexible Learning",
      description: "Study anytime, anywhere",
      color: "green",
    },
    {
      icon: "♙",
      title: "Certificates",
      description: "Get recognized for your skills",
      color: "violet",
    },
    {
      icon: "♟",
      title: "Expert Instructors",
      description: "Learn from industry professionals",
      color: "pink",
    },
    {
      icon: "☏",
      title: "24/7 Support",
      description: "We're here to help you anytime",
      color: "blue",
    },
  ];

  const handleSearch = (e) => {
    e.preventDefault();

    if (search.trim()) {
      const result = courses.filter((course) =>
        course.toLowerCase().includes(search.toLowerCase())
      );

      alert(
        result.length
          ? "Courses found: " + result.join(", ")
          : "No matching courses found!"
      );
    }
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setSubscribed(true);
      setNewsletterEmail("");
    }
  };

  const allFeatures = [
    ...features,
    {
      icon: "∞",
      title: "Lifetime Access",
      description: "Revisit lessons and curriculum updates anytime",
      color: "amber",
    },
  ];

  const renderFeatureSvg = (title) => {
    switch (title) {
      case "Video Lessons":
        return (
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case "Flexible Learning":
        return (
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case "Certificates":
        return (
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
          </svg>
        );
      case "Expert Instructors":
        return (
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        );
      case "Lifetime Access":
        return (
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        );
      default:
        return (
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        );
    }
  };

  const courseCatalog = [
    {
      id: 1,
      title: "HTML & CSS",
      subtitle: "Build modern, responsive websites with Flexbox, Grid & clean UI patterns.",
      category: "Frontend",
      level: "Beginner",
      duration: "12h 30m",
      lessons: "28 Lessons",
      rating: "4.9",
      reviews: "1.4k",
      price: "Free",
      oldPrice: "₹999",
      instructor: "Arjun Mehta",
      initials: "AM",
      tag: "Most Popular",
      image:
        "https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?auto=format&fit=crop&w=800&q=80",
      syllabus: [
        "Semantic HTML5 & Accessibility",
        "Modern CSS Flexbox & Grid Layouts",
        "Responsive Design & Media Queries",
        "Capstone: Portfolio Landing Page",
      ],
    },
    {
      id: 2,
      title: "JavaScript",
      subtitle: "Master ES6+, DOM manipulation, closures, and asynchronous APIs.",
      category: "Frontend",
      level: "Beginner - Int.",
      duration: "24h 15m",
      lessons: "52 Lessons",
      rating: "4.8",
      reviews: "2.1k",
      price: "₹499",
      oldPrice: "₹1,499",
      instructor: "Sneha Roy",
      initials: "SR",
      tag: "Bestseller",
      image:
        "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80",
      syllabus: [
        "Variables, Scope & Closures",
        "DOM Events & Dynamic UI Updates",
        "Promises, Async/Await & Fetch API",
        "Capstone: Interactive Weather & Task App",
      ],
    },
    {
      id: 3,
      title: "React JS",
      subtitle: "Create fast single-page applications with Hooks, Router & state management.",
      category: "Frontend",
      level: "Intermediate",
      duration: "30h 00m",
      lessons: "64 Lessons",
      rating: "4.9",
      reviews: "1.8k",
      price: "₹799",
      oldPrice: "₹2,199",
      instructor: "Kabir Verma",
      initials: "KV",
      tag: "Trending",
      image:
        "https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=800&q=80",
      syllabus: [
        "JSX, Components & Props Architecture",
        "useState, useEffect & Custom Hooks",
        "React Router & Protected Routes",
        "Capstone: Full LMS Frontend with Tailwind",
      ],
    },
    {
      id: 4,
      title: "Node.js",
      subtitle: "Design scalable REST APIs, Express middleware, and JWT authentication.",
      category: "Backend",
      level: "Intermediate",
      duration: "22h 40m",
      lessons: "45 Lessons",
      rating: "4.8",
      reviews: "980",
      price: "₹699",
      oldPrice: "₹1,899",
      instructor: "Devansh Nair",
      initials: "DN",
      tag: "Career Track",
      image:
        "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80",
      syllabus: [
        "Node.js Runtime & Express Routing",
        "RESTful API Design & Error Handling",
        "JWT Authentication & File Uploads",
        "Capstone: Production E-Commerce API",
      ],
    },
    {
      id: 5,
      title: "Python",
      subtitle: "Learn core Python, OOP, data structures, and real-world automation.",
      category: "Programming",
      level: "Beginner",
      duration: "26h 10m",
      lessons: "58 Lessons",
      rating: "4.9",
      reviews: "2.6k",
      price: "₹599",
      oldPrice: "₹1,599",
      instructor: "Neha Kulkarni",
      initials: "NK",
      tag: "Top Rated",
      image:
        "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80",
      syllabus: [
        "Python Syntax, Loops & Functions",
        "Lists, Dictionaries & Object-Oriented Code",
        "File Handling & Automation Scripts",
        "Capstone: Data CLI & Automation Tool",
      ],
    },
    {
      id: 6,
      title: "MySQL",
      subtitle: "Master relational database design, complex joins, and query tuning.",
      category: "Backend",
      level: "Beginner - Int.",
      duration: "16h 20m",
      lessons: "34 Lessons",
      rating: "4.7",
      reviews: "840",
      price: "₹449",
      oldPrice: "₹1,299",
      instructor: "Ritwik Bose",
      initials: "RB",
      tag: "Essential",
      image:
        "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=800&q=80",
      syllabus: [
        "Database Normalization & ER Modeling",
        "INNER, LEFT & Multi-Table Joins",
        "Aggregations, Subqueries & Indexing",
        "Capstone: Order & Inventory DB Schema",
      ],
    },
  ];

  const categories = ["All", "Frontend", "Backend", "Programming"];

  const filteredCourses = courseCatalog.filter((c) => {
    const matchesCat = activeCategory === "All" || c.category === activeCategory;
    const matchesSearch =
      !search.trim() ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.subtitle.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const testimonials = [
    {
      name: "Ananya Sen",
      role: "Frontend Developer",
      course: "React JS",
      quote:
        "The structured projects helped me move from basic layouts to shipping full React applications with confidence.",
      avatar:
        "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80",
    },
    {
      name: "Rohan Das",
      role: "BCA Final Year Student",
      course: "Node.js & MySQL",
      quote:
        "Clear explanations and real API examples made backend development and database design click immediately.",
      avatar:
        "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80",
    },
    {
      name: "Priya Sharma",
      role: "Junior Web Designer",
      course: "HTML & CSS",
      quote:
        "Flexible self-paced lessons let me study after college and launch my personal developer portfolio.",
      avatar:
        "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80",
    },
  ];

  const faqs = [
    {
      q: "Are these courses suitable for complete beginners?",
      a: "Yes. Every foundational track—HTML & CSS, JavaScript, and Python—starts from zero with step-by-step guidance.",
    },
    {
      q: "Will I receive a certificate after completing a course?",
      a: "Yes, you earn a verified Certificate of Completion as soon as you finish all lessons and the final project.",
    },
    {
      q: "How long do I have access to my enrolled courses?",
      a: "You get lifetime access to all enrolled courses, including every future curriculum update.",
    },
    {
      q: "Can I watch lessons on mobile and practice on my laptop?",
      a: "Absolutely. LearnNext works seamlessly across desktop, tablet, and mobile devices.",
    },
  ];

  return (
    <div className="learnnext">
      <Navbar />

      {/* HERO BANNER */}
      <section className="hero" id="home">
        <div className="hero-content">
          <div className="hero-badge">
            <span>🚀</span>
            Online Learning Platform
          </div>

          <h1>
            Learn New Skills,
            <br />
            Build a <span>Better Future</span>
          </h1>

          <p className="hero-description">
            Access high-quality online courses anytime, anywhere.
            Learn at your own pace and achieve your goals with our
            expert instructors and flexible learning platform.
          </p>

          <form className="hero-search" onSubmit={handleSearch}>
            <span className="search-symbol">⌕</span>

            <input
              id="course-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="What do you want to learn today?"
            />

            <button type="submit">
              Search <span>→</span>
            </button>
          </form>

          <div className="hero-benefits">
            <div><span>✓</span> Expert Instructors</div>
            <div><span>✓</span> Lifetime Access</div>
            <div><span>✓</span> Certificates of Completion</div>
          </div>

          <div className="hero-stats">
            <div className="stat-item">
              <div className="stat-icon">♟</div>
              <div>
                <h3>50K+</h3>
                <p>Happy Learners</p>
              </div>
            </div>

            <div className="stat-item">
              <div className="stat-icon">☆</div>
              <div>
                <h3>4.8</h3>
                <p>Average Rating</p>
              </div>
            </div>

            <div className="stat-item">
              <div className="stat-icon">▣</div>
              <div>
                <h3>100+</h3>
                <p>Expert Courses</p>
              </div>
            </div>
          </div>
        </div>

        {/* HERO IMAGE */}
        <div className="hero-visual">
          <div className="hero-glow"></div>

          <div className="floating-card skills-card">
            <div className="floating-icon">🎓</div>
            <div>
              <strong>New Skills</strong>
              <p>New Opportunities</p>
            </div>
            <span className="success-check">✓</span>
          </div>

          <div className="motivation">
            Learn Today,
            <br />
            Lead Tomorrow
            <span>〰</span>
          </div>

          <div className="student-image">
            <img
              src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1100&q=85"
              alt="Student learning online with a laptop"
            />
          </div>

          <div className="floating-card video-card">
            <div className="video-icon">▶</div>
            <div>
              <strong>Video Lessons</strong>
              <p>Learn Anytime</p>
            </div>
          </div>

          <div className="book-stack">
            <div className="book html-book">HTML & CSS</div>
            <div className="book js-book">JavaScript</div>
            <div className="book react-book">React JS</div>
            <div className="book node-book">Node.js</div>
            <div className="book python-book">Python</div>
          </div>

          <div className="study-note">
            <span>Small Steps</span>
            <strong>Big Dreams ♡</strong>
          </div>

          <div className="plant-decoration">🌿</div>
        </div>
      </section>

      {/* =========================================================
          BULLETPROOF SCOPED STYLES + TAILWIND (OVERRIDES App.css * RESET)
         ========================================================= */}
      <style>{`
        .sunitajana_home_sections,
        .sunitajana_home_sections * {
          box-sizing: border-box;
        }
        .sunitajana_container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 24px;
        }
        .sunitajana_sec_pad {
          padding: 80px 0;
        }
        .sunitajana_grid_3 {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 28px;
        }
        .sunitajana_grid_2 {
          display: grid;
          grid-template-columns: repeat(12, minmax(0, 1fr));
          gap: 40px;
          align-items: center;
        }
        .sunitajana_footer_grid {
          display: grid;
          grid-template-columns: 1.6fr 0.9fr 0.9fr 1.6fr;
          gap: 40px;
          padding-bottom: 44px;
          border-bottom: 1px solid #1e293b;
        }
        @media (max-width: 1024px) {
          .sunitajana_grid_3 {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .sunitajana_grid_2 {
            grid-template-columns: 1fr;
          }
          .sunitajana_footer_grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (max-width: 640px) {
          .sunitajana_sec_pad {
            padding: 56px 0;
          }
          .sunitajana_grid_3,
          .sunitajana_footer_grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="sunitajana_home_sections w-full bg-white text-slate-900 antialiased">
        {/* 2. POPULAR COURSES */}
        <div className="sunitajana_sec_pad bg-white" id="courses">
          <div className="sunitajana_container">
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 24, marginBottom: 44 }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#4f46e5", marginBottom: 8 }}>
                  Featured Curriculum
                </div>
                <div style={{ fontSize: 34, fontWeight: 800, color: "#0f172a", lineHeight: 1.2 }}>
                  Explore Popular Courses
                </div>
                <div style={{ fontSize: 15, color: "#64748b", marginTop: 8 }}>
                  Click any course to preview its full syllabus and start building real projects.
                </div>
              </div>

              <div style={{ display: "inline-flex", flexWrap: "wrap", gap: 6, padding: 6, borderRadius: 12, border: "1px solid #e2e8f0", backgroundColor: "#f8fafc" }}>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    style={{
                      padding: "8px 16px",
                      borderRadius: 8,
                      border: "none",
                      cursor: "pointer",
                      fontSize: 13,
                      fontWeight: 600,
                      backgroundColor: activeCategory === cat ? "#0f172a" : "transparent",
                      color: activeCategory === cat ? "#ffffff" : "#475569",
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {filteredCourses.length === 0 ? (
              <div style={{ padding: "56px 24px", textAlign: "center", borderRadius: 16, border: "1px dashed #cbd5e1", backgroundColor: "#f8fafc" }}>
                <div style={{ fontSize: 16, fontWeight: 600, color: "#334155" }}>
                  No courses matched “{search}”.
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setActiveCategory("All");
                  }}
                  style={{
                    marginTop: 16,
                    padding: "9px 18px",
                    borderRadius: 8,
                    border: "none",
                    backgroundColor: "#4f46e5",
                    color: "#ffffff",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Show All Courses
                </button>
              </div>
            ) : (
              <div className="sunitajana_grid_3">
                {filteredCourses.map((course) => (
                  <div
                    key={course.id}
                    className="group"
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      overflow: "hidden",
                      borderRadius: 18,
                      border: "1px solid #e2e8f0",
                      backgroundColor: "#ffffff",
                      boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)",
                    }}
                  >
                    <div style={{ position: "relative", height: 192, width: "100%", overflow: "hidden", backgroundColor: "#e2e8f0" }}>
                      <img
                        src={course.image}
                        alt={course.title}
                        style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }}
                      />
                      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(2,6,23,0.72), transparent)" }} />
                      <span style={{ position: "absolute", top: 14, left: 14, borderRadius: 9999, backgroundColor: "rgba(255,255,255,0.95)", padding: "4px 12px", fontSize: 11, fontWeight: 700, color: "#0f172a" }}>
                        {course.tag}
                      </span>
                      <span style={{ position: "absolute", bottom: 14, left: 14, borderRadius: 6, backgroundColor: "rgba(15,23,42,0.8)", padding: "4px 10px", fontSize: 11, fontWeight: 500, color: "#ffffff" }}>
                        {course.level}
                      </span>
                      <span style={{ position: "absolute", bottom: 14, right: 14, borderRadius: 6, backgroundColor: "rgba(255,255,255,0.92)", padding: "4px 10px", fontSize: 11, fontWeight: 700, color: "#0f172a" }}>
                        {course.duration}
                      </span>
                    </div>

                    <div style={{ display: "flex", flex: 1, flexDirection: "column", padding: 24 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12, marginBottom: 10 }}>
                        <span style={{ fontWeight: 700, color: "#4f46e5" }}>{course.category}</span>
                        <span style={{ fontWeight: 600, color: "#334155" }}>
                          ★ {course.rating} <span style={{ color: "#94a3b8", fontWeight: 400 }}>({course.reviews})</span>
                        </span>
                      </div>

                      <div style={{ fontSize: 19, fontWeight: 700, color: "#0f172a", marginBottom: 6 }}>
                        {course.title}
                      </div>
                      <div style={{ fontSize: 14, lineHeight: 1.55, color: "#64748b", marginBottom: 18 }}>
                        {course.subtitle}
                      </div>

                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12, color: "#64748b", marginBottom: 18 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 26, height: 26, borderRadius: "9999px", backgroundColor: "#e0e7ff", color: "#4338ca", fontSize: 10, fontWeight: 700 }}>
                            {course.initials}
                          </span>
                          <span style={{ fontWeight: 600, color: "#334155" }}>{course.instructor}</span>
                        </div>
                        <span>{course.lessons}</span>
                      </div>

                      <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #f1f5f9", paddingTop: 16 }}>
                        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                          <span style={{ fontSize: 18, fontWeight: 800, color: "#0f172a" }}>{course.price}</span>
                          <span style={{ fontSize: 12, color: "#94a3b8", textDecoration: "line-through" }}>{course.oldPrice}</span>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <button
                            type="button"
                            onClick={() => setSelectedCourse(course)}
                            style={{
                              padding: "8px 12px",
                              borderRadius: 8,
                              border: "1px solid #e2e8f0",
                              backgroundColor: "#ffffff",
                              color: "#334155",
                              fontSize: 12,
                              fontWeight: 600,
                              cursor: "pointer",
                            }}
                          >
                            Syllabus
                          </button>
                          <a
                            href="#cta"
                            style={{
                              display: "inline-block",
                              padding: "8px 14px",
                              borderRadius: 8,
                              backgroundColor: "#4f46e5",
                              color: "#ffffff",
                              fontSize: 12,
                              fontWeight: 600,
                              textDecoration: "none",
                            }}
                          >
                            Enroll
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 3. DARK INTERACTIVE LEARNING WORKSPACE */}
        <div className="sunitajana_sec_pad" id="how-it-works" style={{ backgroundColor: "#020617", color: "#ffffff" }}>
          <div className="sunitajana_container">
            <div style={{ textAlign: "center", maxWidth: 640, margin: "0 auto 40px" }}>
              <span style={{ display: "inline-block", padding: "5px 14px", borderRadius: 9999, border: "1px solid rgba(129,140,248,0.3)", backgroundColor: "rgba(99,102,241,0.15)", color: "#a5b4fc", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>
                Interactive Platform
              </span>
              <div style={{ fontSize: 34, fontWeight: 800, color: "#ffffff", lineHeight: 1.2 }}>
                Built to help you learn faster
              </div>
              <div style={{ fontSize: 15, color: "#94a3b8", marginTop: 10 }}>
                Switch between structured HD lessons, hands-on code exercises, and verified certificates.
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10, marginBottom: 32 }}>
              {[
                { id: "video", label: "01. Watch HD Lessons" },
                { id: "code", label: "02. Build Real Projects" },
                { id: "cert", label: "03. Earn Certificate" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    padding: "10px 20px",
                    borderRadius: 12,
                    border: activeTab === tab.id ? "none" : "1px solid #1e293b",
                    backgroundColor: activeTab === tab.id ? "#4f46e5" : "#0f172a",
                    color: activeTab === tab.id ? "#ffffff" : "#94a3b8",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div style={{ maxWidth: 960, margin: "0 auto", borderRadius: 24, border: "1px solid #1e293b", backgroundColor: "#0f172a", overflow: "hidden", boxShadow: "0 24px 48px rgba(0,0,0,0.45)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "14px 20px", borderBottom: "1px solid #1e293b", backgroundColor: "#0b1120" }}>
                <span style={{ width: 11, height: 11, borderRadius: "9999px", backgroundColor: "#f43f5e" }} />
                <span style={{ width: 11, height: 11, borderRadius: "9999px", backgroundColor: "#fbbf24" }} />
                <span style={{ width: 11, height: 11, borderRadius: "9999px", backgroundColor: "#10b981" }} />
                <span style={{ marginLeft: 10, fontSize: 12, color: "#94a3b8" }}>learnnext.academy / workspace</span>
              </div>

              <div className="sunitajana_grid_2" style={{ padding: 36 }}>
                {activeTab === "video" && (
                  <>
                    <div style={{ gridColumn: "span 6" }}>
                      <span style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "#818cf8" }}>
                        Step 01 • Guided Video Curriculum
                      </span>
                      <div style={{ fontSize: 24, fontWeight: 700, color: "#ffffff", marginTop: 8 }}>
                        Crystal-clear lessons, zero fluff.
                      </div>
                      <div style={{ fontSize: 14, lineHeight: 1.6, color: "#cbd5e1", marginTop: 12 }}>
                        Every concept is broken down into bite-sized 8–12 minute lessons with visual diagrams and downloadable notes.
                      </div>
                      <div style={{ marginTop: 18, fontSize: 13, color: "#cbd5e1", lineHeight: 1.9 }}>
                        <div>✓ 1080p HD streaming with playback speed control</div>
                        <div>✓ Chapter-wise timestamps and source code links</div>
                      </div>
                    </div>
                    <div style={{ gridColumn: "span 6" }}>
                      <img
                        src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80"
                        alt="Video learning preview"
                        style={{ display: "block", width: "100%", height: 240, objectFit: "cover", borderRadius: 16, border: "1px solid #334155" }}
                      />
                    </div>
                  </>
                )}

                {activeTab === "code" && (
                  <>
                    <div style={{ gridColumn: "span 6" }}>
                      <span style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "#34d399" }}>
                        Step 02 • Project-First Practice
                      </span>
                      <div style={{ fontSize: 24, fontWeight: 700, color: "#ffffff", marginTop: 8 }}>
                        Turn syntax into real applications.
                      </div>
                      <div style={{ fontSize: 14, lineHeight: 1.6, color: "#cbd5e1", marginTop: 12 }}>
                        Apply what you learn immediately by building responsive UIs, REST APIs, and full-stack apps for your portfolio.
                      </div>
                    </div>
                    <div style={{ gridColumn: "span 6" }}>
                      <div style={{ borderRadius: 16, border: "1px solid #334155", backgroundColor: "#020617", padding: 20, fontFamily: "monospace", fontSize: 13, lineHeight: 1.7, color: "#cbd5e1" }}>
                        <div style={{ color: "#64748b" }}>// App.jsx — LearnNext Project</div>
                        <div style={{ marginTop: 8 }}>
                          <span style={{ color: "#a78bfa" }}>import</span> {"{ useState }"} <span style={{ color: "#a78bfa" }}>from</span> <span style={{ color: "#34d399" }}>"react"</span>;
                        </div>
                        <div style={{ marginTop: 8 }}>
                          <span style={{ color: "#a78bfa" }}>export default function</span> <span style={{ color: "#fcd34d" }}>CourseCard</span>() {"{"}
                        </div>
                        <div style={{ paddingLeft: 16 }}>
                          <span style={{ color: "#a78bfa" }}>return</span> &lt;<span style={{ color: "#38bdf8" }}>div</span>&gt;Ready to ship!&lt;/<span style={{ color: "#38bdf8" }}>div</span>&gt;;
                        </div>
                        <div>{"}"}</div>
                      </div>
                    </div>
                  </>
                )}

                {activeTab === "cert" && (
                  <>
                    <div style={{ gridColumn: "span 6" }}>
                      <span style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "#fbbf24" }}>
                        Step 03 • Career Credentials
                      </span>
                      <div style={{ fontSize: 24, fontWeight: 700, color: "#ffffff", marginTop: 8 }}>
                        Verified certificates employers trust.
                      </div>
                      <div style={{ fontSize: 14, lineHeight: 1.6, color: "#cbd5e1", marginTop: 12 }}>
                        Complete your course assessments and capstone project to unlock an official certificate with a verification ID.
                      </div>
                    </div>
                    <div style={{ gridColumn: "span 6" }}>
                      <div style={{ borderRadius: 16, border: "1px solid #818cf8", backgroundColor: "#ffffff", padding: 24, color: "#0f172a" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #f1f5f9", paddingBottom: 12 }}>
                          <span style={{ fontSize: 12, fontWeight: 800, color: "#4f46e5" }}>LEARNNEXT ACADEMY</span>
                          <span style={{ borderRadius: 9999, backgroundColor: "#ecfdf5", padding: "3px 10px", fontSize: 11, fontWeight: 700, color: "#047857" }}>✓ Verified</span>
                        </div>
                        <div style={{ marginTop: 16, fontSize: 18, fontWeight: 800 }}>Certificate of Completion</div>
                        <div style={{ marginTop: 4, fontSize: 12, color: "#64748b" }}>Full-Stack Web Development Track • ID: LN-2026-84920</div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 4. WHY CHOOSE LEARNNEXT (BALANCED 3x2 GRID) */}
        <div className="sunitajana_sec_pad" id="features" style={{ backgroundColor: "#f8fafc" }}>
          <div className="sunitajana_container">
            <div style={{ textAlign: "center", maxWidth: 620, margin: "0 auto 48px" }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#4f46e5", marginBottom: 8 }}>
                Platform Benefits
              </div>
              <div style={{ fontSize: 34, fontWeight: 800, color: "#0f172a", lineHeight: 1.2 }}>
                Everything you need to succeed
              </div>
              <div style={{ fontSize: 15, color: "#64748b", marginTop: 10 }}>
                Built to take you from watching tutorials to shipping real software projects.
              </div>
            </div>

            <div className="sunitajana_grid_3">
              {allFeatures.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    borderRadius: 16,
                    border: "1px solid #e2e8f0",
                    backgroundColor: "#ffffff",
                    padding: 28,
                    boxShadow: "0 2px 10px rgba(15,23,42,0.03)",
                  }}
                >
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      backgroundColor: "#eef2ff",
                      color: "#4f46e5",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: 18,
                    }}
                  >
                    {renderFeatureSvg(item.title)}
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: "#0f172a" }}>{item.title}</div>
                  <div style={{ fontSize: 14, lineHeight: 1.6, color: "#64748b", marginTop: 8 }}>
                    {item.description}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 5. STUDENT TESTIMONIALS */}
        <div className="sunitajana_sec_pad bg-white" id="testimonials" style={{ borderTop: "1px solid #e2e8f0", borderBottom: "1px solid #e2e8f0" }}>
          <div className="sunitajana_container">
            <div style={{ textAlign: "center", maxWidth: 620, margin: "0 auto 48px" }}>
              <div style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#4f46e5", marginBottom: 8 }}>
                Student Stories
              </div>
              <div style={{ fontSize: 34, fontWeight: 800, color: "#0f172a", lineHeight: 1.2 }}>
                Loved by 50,000+ learners
              </div>
            </div>

            <div className="sunitajana_grid_3">
              {testimonials.map((t, index) => (
                <div
                  key={index}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    borderRadius: 16,
                    border: "1px solid #e2e8f0",
                    backgroundColor: "#f8fafc",
                    padding: 28,
                  }}
                >
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                      <span style={{ fontSize: 14, letterSpacing: 2, color: "#f59e0b" }}>★★★★★</span>
                      <span style={{ borderRadius: 6, backgroundColor: "#eef2ff", padding: "4px 10px", fontSize: 11, fontWeight: 600, color: "#4338ca" }}>
                        {t.course}
                      </span>
                    </div>
                    <div style={{ fontSize: 14, lineHeight: 1.65, color: "#334155", marginBottom: 24 }}>
                      “{t.quote}”
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 12, borderTop: "1px solid #e2e8f0", paddingTop: 16 }}>
                    <img
                      src={t.avatar}
                      alt={t.name}
                      style={{ display: "block", width: 40, height: 40, borderRadius: "9999px", objectFit: "cover" }}
                    />
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#0f172a" }}>{t.name}</div>
                      <div style={{ fontSize: 12, color: "#64748b" }}>{t.role}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 6. FAQ + CTA */}
        <div className="sunitajana_sec_pad" id="faq" style={{ backgroundColor: "#f8fafc" }}>
          <div className="sunitajana_container">
            <div className="sunitajana_grid_2" style={{ marginBottom: 64 }}>
              <div style={{ gridColumn: "span 5" }}>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#4f46e5", marginBottom: 8 }}>
                  FAQ
                </div>
                <div style={{ fontSize: 34, fontWeight: 800, color: "#0f172a", lineHeight: 1.2, marginBottom: 12 }}>
                  Common Questions
                </div>
                <div style={{ fontSize: 15, lineHeight: 1.6, color: "#64748b" }}>
                  Quick answers about our courses, certificates, and lifetime access.
                </div>
              </div>

              <div style={{ gridColumn: "span 7", borderRadius: 16, border: "1px solid #e2e8f0", backgroundColor: "#ffffff", padding: "0 24px" }}>
                {faqs.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={idx} style={{ padding: "20px 0", borderBottom: idx < faqs.length - 1 ? "1px solid #e2e8f0" : "none" }}>
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        aria-expanded={isOpen}
                        style={{
                          display: "flex",
                          width: "100%",
                          justifyContent: "space-between",
                          alignItems: "center",
                          border: "none",
                          background: "transparent",
                          textAlign: "left",
                          fontSize: 16,
                          fontWeight: 600,
                          color: "#0f172a",
                          cursor: "pointer",
                        }}
                      >
                        <span>{item.q}</span>
                        <span style={{ fontSize: 18, color: "#4f46e5", marginLeft: 12 }}>
                          {isOpen ? "−" : "+"}
                        </span>
                      </button>
                      {isOpen && (
                        <div style={{ marginTop: 10, fontSize: 14, lineHeight: 1.6, color: "#64748b" }}>
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 7. CALL TO ACTION BANNER */}
            <div
              id="cta"
              style={{
                borderRadius: 24,
                background: "linear-gradient(135deg, #4f46e5 0%, #6d28d9 100%)",
                padding: "44px 40px",
                color: "#ffffff",
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 24,
                boxShadow: "0 20px 40px rgba(79,70,229,0.22)",
              }}
            >
              <div>
                <div style={{ fontSize: 28, fontWeight: 800, color: "#ffffff", marginBottom: 8 }}>
                  Start building your developer skills today.
                </div>
                <div style={{ fontSize: 15, color: "#e0e7ff", maxWidth: 520, lineHeight: 1.6 }}>
                  Get instant access to HTML & CSS, JavaScript, React, Node.js, Python, and MySQL courses.
                </div>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                <a
                  href="#courses"
                  style={{
                    display: "inline-block",
                    padding: "13px 24px",
                    borderRadius: 12,
                    backgroundColor: "#ffffff",
                    color: "#4338ca",
                    fontSize: 14,
                    fontWeight: 700,
                    textDecoration: "none",
                  }}
                >
                  Browse Courses
                </a>
                <a
                  href="#home"
                  style={{
                    display: "inline-block",
                    padding: "13px 20px",
                    borderRadius: 12,
                    border: "1px solid rgba(255,255,255,0.35)",
                    backgroundColor: "rgba(255,255,255,0.12)",
                    color: "#ffffff",
                    fontSize: 14,
                    fontWeight: 600,
                    textDecoration: "none",
                  }}
                >
                  Back to Top ↑
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* 8. FLAGSHIP PROFESSIONAL FOOTER */}
        <div style={{ backgroundColor: "#020617", borderTop: "1px solid #1e293b", padding: "64px 0 32px", color: "#cbd5e1" }} role="contentinfo">
          <div className="sunitajana_container">
            <div className="sunitajana_footer_grid">
              {/* Brand */}
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ display: "inline-flex", width: 36, height: 36, alignItems: "center", justifyContent: "center", borderRadius: 10, background: "linear-gradient(135deg, #6366f1, #7c3aed)", color: "#ffffff", fontSize: 14, fontWeight: 900 }}>
                    LN
                  </span>
                  <span style={{ fontSize: 20, fontWeight: 800, color: "#ffffff" }}>LearnNext</span>
                </div>
                <div style={{ marginTop: 14, fontSize: 14, lineHeight: 1.65, color: "#94a3b8", maxWidth: 290 }}>
                  Empowering students and developers with structured video courses, hands-on projects, and verified certifications.
                </div>

                <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
                  {["YouTube", "GitHub", "LinkedIn"].map((label) => (
                    <a
                      key={label}
                      href="#home"
                      style={{
                        padding: "6px 12px",
                        borderRadius: 8,
                        border: "1px solid #1e293b",
                        backgroundColor: "#0f172a",
                        color: "#94a3b8",
                        fontSize: 12,
                        fontWeight: 600,
                        textDecoration: "none",
                      }}
                    >
                      {label}
                    </a>
                  ))}
                </div>
              </div>

              {/* Platform */}
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#ffffff", marginBottom: 16 }}>
                  Platform
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 14 }}>
                  <a href="#home" style={{ color: "#94a3b8", textDecoration: "none" }}>Home</a>
                  <a href="#courses" style={{ color: "#94a3b8", textDecoration: "none" }}>Courses</a>
                  <a href="#how-it-works" style={{ color: "#94a3b8", textDecoration: "none" }}>Workspace</a>
                  <a href="#features" style={{ color: "#94a3b8", textDecoration: "none" }}>Features</a>
                </div>
              </div>

              {/* Courses */}
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#ffffff", marginBottom: 16 }}>
                  Courses
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 14 }}>
                  <a href="#courses" style={{ color: "#94a3b8", textDecoration: "none" }}>HTML & CSS</a>
                  <a href="#courses" style={{ color: "#94a3b8", textDecoration: "none" }}>JavaScript & React</a>
                  <a href="#courses" style={{ color: "#94a3b8", textDecoration: "none" }}>Node.js & MySQL</a>
                  <a href="#courses" style={{ color: "#94a3b8", textDecoration: "none" }}>Python</a>
                </div>
              </div>

              {/* Newsletter */}
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#ffffff", marginBottom: 10 }}>
                  Weekly Dev Updates
                </div>
                <div style={{ fontSize: 13, lineHeight: 1.6, color: "#94a3b8", marginBottom: 14 }}>
                  Get new course launches and coding tips straight to your inbox.
                </div>

                {subscribed ? (
                  <div style={{ borderRadius: 10, border: "1px solid rgba(16,185,129,0.3)", backgroundColor: "rgba(16,185,129,0.1)", padding: "10px 14px", fontSize: 12, fontWeight: 600, color: "#6ee7b7" }}>
                    ✓ Thanks for subscribing!
                  </div>
                ) : (
                  <form onSubmit={handleSubscribe} style={{ display: "flex", gap: 8 }}>
                    <input
                      type="email"
                      required
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder="Enter your email"
                      style={{
                        flex: 1,
                        padding: "10px 14px",
                        borderRadius: 10,
                        border: "1px solid #1e293b",
                        backgroundColor: "#0f172a",
                        color: "#ffffff",
                        fontSize: 13,
                        outline: "none",
                      }}
                    />
                    <button
                      type="submit"
                      style={{
                        padding: "10px 16px",
                        borderRadius: 10,
                        border: "none",
                        backgroundColor: "#4f46e5",
                        color: "#ffffff",
                        fontSize: 13,
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Subscribe
                    </button>
                  </form>
                )}

                <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 14, fontSize: 12, color: "#64748b" }}>
                  <span style={{ width: 8, height: 8, borderRadius: "9999px", backgroundColor: "#10b981", display: "inline-block" }} />
                  <span>24/7 Support • Lifetime Course Access</span>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 16, paddingTop: 24, fontSize: 12, color: "#64748b" }}>
              <div>@Copyright 2023 LearnNext. All rights reserved.</div>
              <div style={{ display: "flex", gap: 20 }}>
                <a href="#faq" style={{ color: "#64748b", textDecoration: "none" }}>FAQs</a>
                <a href="#testimonials" style={{ color: "#64748b", textDecoration: "none" }}>Reviews</a>
                <a href="#home" style={{ color: "#64748b", textDecoration: "none" }}>Privacy & Terms</a>
              </div>
            </div>
          </div>
        </div>

        {/* INTERACTIVE COURSE SYLLABUS MODAL */}
        {selectedCourse && (
          <div
            onClick={() => setSelectedCourse(null)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 999,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "rgba(2,6,23,0.65)",
              padding: 16,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: "100%",
                maxWidth: 500,
                borderRadius: 20,
                backgroundColor: "#ffffff",
                padding: 28,
                boxShadow: "0 24px 60px rgba(0,0,0,0.25)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "1px solid #f1f5f9", paddingBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "#4f46e5" }}>
                    {selectedCourse.category} • {selectedCourse.level}
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: "#0f172a", marginTop: 4 }}>
                    {selectedCourse.title} Syllabus
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCourse(null)}
                  style={{ border: "none", background: "#f1f5f9", borderRadius: 8, width: 32, height: 32, cursor: "pointer", fontSize: 14, color: "#475569" }}
                >
                  ✕
                </button>
              </div>

              <div style={{ marginTop: 14, fontSize: 14, lineHeight: 1.6, color: "#64748b" }}>
                {selectedCourse.subtitle}
              </div>

              <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 10 }}>
                {selectedCourse.syllabus.map((topic, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, borderRadius: 12, backgroundColor: "#f8fafc", padding: "12px 14px", fontSize: 13, fontWeight: 600, color: "#1e293b" }}>
                    <span style={{ display: "inline-flex", width: 24, height: 24, alignItems: "center", justifyContent: "center", borderRadius: "9999px", backgroundColor: "#e0e7ff", color: "#4338ca", fontSize: 11, fontWeight: 700 }}>
                      {i + 1}
                    </span>
                    <span>{topic}</span>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 22, display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #f1f5f9", paddingTop: 18 }}>
                <div>
                  <span style={{ fontSize: 20, fontWeight: 800, color: "#0f172a" }}>{selectedCourse.price}</span>
                  <span style={{ marginLeft: 8, fontSize: 12, color: "#94a3b8", textDecoration: "line-through" }}>{selectedCourse.oldPrice}</span>
                </div>
                <a
                  href="#cta"
                  onClick={() => setSelectedCourse(null)}
                  style={{ padding: "10px 18px", borderRadius: 10, backgroundColor: "#4f46e5", color: "#ffffff", fontSize: 13, fontWeight: 600, textDecoration: "none" }}
                >
                  Enroll Now →
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}