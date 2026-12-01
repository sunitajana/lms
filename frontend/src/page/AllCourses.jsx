import React, { useState } from "react";
import {
  Search,
  Star,
  Clock,
  Users,
  BookOpen,
  ArrowRight,
  SlidersHorizontal,
  GraduationCap,
  Code2,
  Database,
  Palette,
  BriefcaseBusiness,
  Smartphone,
} from "lucide-react";
import Navbar from "./Navbar.jsx";
const courses = [
  {
    id: 1,
    title: "Complete HTML, CSS & JavaScript",
    category: "Web Development",
    instructor: "Riya Sharma",
    price: 1499,
    oldPrice: 2999,
    rating: 4.8,
    students: "2.4k",
    duration: "6 weeks",
    level: "Beginner",
    image:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80",
    color: "from-blue-500 to-indigo-600",
  },
  {
    id: 2,
    title: "React JS Masterclass",
    category: "Frontend",
    instructor: "Aman Verma",
    price: 1999,
    oldPrice: 3999,
    rating: 4.9,
    students: "1.8k",
    duration: "8 weeks",
    level: "Intermediate",
    image:
      "https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=800&q=80",
    color: "from-cyan-500 to-blue-600",
  },
  {
    id: 3,
    title: "Node.js & Express from Scratch",
    category: "Backend",
    instructor: "Pooja Singh",
    price: 1799,
    oldPrice: 3499,
    rating: 4.7,
    students: "1.2k",
    duration: "6 weeks",
    level: "Intermediate",
    image:
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80",
    color: "from-green-500 to-emerald-700",
  },
  {
    id: 4,
    title: "Python Programming for Everyone",
    category: "Programming",
    instructor: "Arjun Das",
    price: 1499,
    oldPrice: 2999,
    rating: 4.8,
    students: "3.1k",
    duration: "5 weeks",
    level: "Beginner",
    image:
      "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=800&q=80",
    color: "from-yellow-500 to-orange-500",
  },
  {
    id: 5,
    title: "MySQL & Database Management",
    category: "Database",
    instructor: "Sneha Roy",
    price: 1299,
    oldPrice: 2499,
    rating: 4.6,
    students: "1.1k",
    duration: "4 weeks",
    level: "Beginner",
    image:
      "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=800&q=80",
    color: "from-blue-600 to-sky-500",
  },
  {
    id: 6,
    title: "Full Stack Web Development",
    category: "Web Development",
    instructor: "Rahul Das",
    price: 2499,
    oldPrice: 4999,
    rating: 4.9,
    students: "2.8k",
    duration: "12 weeks",
    level: "Advanced",
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80",
    color: "from-purple-500 to-pink-500",
  },
  {
    id: 7,
    title: "UI/UX Design with Figma",
    category: "Design",
    instructor: "Priya Sen",
    price: 1599,
    oldPrice: 2999,
    rating: 4.7,
    students: "950",
    duration: "5 weeks",
    level: "Beginner",
    image:
      "https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=800&q=80",
    color: "from-pink-500 to-purple-600",
  },
  {
    id: 8,
    title: "Java Programming Masterclass",
    category: "Programming",
    instructor: "Amit Kumar",
    price: 1699,
    oldPrice: 3299,
    rating: 4.8,
    students: "1.6k",
    duration: "7 weeks",
    level: "Intermediate",
    image:
      "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=800&q=80",
    color: "from-orange-500 to-red-500",
  },
];

const categories = [
  { name: "All Courses", icon: BookOpen },
  { name: "Web Development", icon: Code2 },
  { name: "Frontend", icon: Smartphone },
  { name: "Backend", icon: Database },
  { name: "Programming", icon: Code2 },
  { name: "Database", icon: Database },
  { name: "Design", icon: Palette },
];

export default function AllCourses() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Courses");
  const [sortBy, setSortBy] = useState("popular");
  const [level, setLevel] = useState("All Levels");

  const filteredCourses = courses
    .filter((course) => {
      const matchesSearch =
        course.title.toLowerCase().includes(search.toLowerCase()) ||
        course.instructor.toLowerCase().includes(search.toLowerCase()) ||
        course.category.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        activeCategory === "All Courses" ||
        course.category === activeCategory;

      const matchesLevel =
        level === "All Levels" || course.level === level;

      return matchesSearch && matchesCategory && matchesLevel;
    })
    .sort((a, b) => {
      if (sortBy === "price-low") return a.price - b.price;
      if (sortBy === "price-high") return b.price - a.price;
      if (sortBy === "rating") return b.rating - a.rating;
      return b.rating - a.rating;
    });

  return (
    <div className="min-h-screen bg-[#f8faff] text-slate-800">
      {/* Navbar */}
  <Navbar/>
      {/* Course Listing */}
      <main className="mx-auto max-w-7xl px-5 py-14">
        <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-indigo-600">
              Learn Something New
            </span>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <SlidersHorizontal size={18} className="text-indigo-600" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent text-sm font-medium outline-none"
              aria-label="Sort courses"
            >
              <option value="popular">Most Popular</option>
              <option value="rating">Top Rated</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Search */}
        <div className="mb-8 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-50">
          <Search className="ml-2 shrink-0 text-indigo-500" size={22} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses, instructors or skills..."
            className="w-full bg-transparent py-2 text-sm outline-none sm:text-base"
          />
          <span className="hidden whitespace-nowrap rounded-xl bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-600 sm:block">
            {filteredCourses.length} Courses
          </span>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_1fr]">
          {/* Sidebar Filters */}
          <aside className="h-fit rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
            <h3 className="mb-5 text-lg font-bold text-slate-900">
              Categories
            </h3>

            <div className="space-y-2">
              {categories.map((category) => {
                const Icon = category.icon;

                return (
                  <button
                    key={category.name}
                    onClick={() => setActiveCategory(category.name)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                      activeCategory === category.name
                        ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200"
                        : "text-slate-600 hover:bg-indigo-50 hover:text-indigo-600"
                    }`}
                  >
                    <Icon size={18} />
                    {category.name}
                    {activeCategory === category.name && (
                      <ArrowRight size={16} className="ml-auto" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="my-6 border-t border-slate-100" />

            <h3 className="mb-4 text-lg font-bold text-slate-900">
              Course Level
            </h3>

            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-indigo-500"
            >
              <option>All Levels</option>
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>

            <div className="mt-6 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-5 text-white">
              <GraduationCap size={30} />
              <h4 className="mt-3 text-lg font-bold">
                Learn Without Limits
              </h4>
              <p className="mt-2 text-sm leading-6 text-indigo-100">
                Build your skills one lesson at a time.
              </p>
            </div>
          </aside>

          {/* Course Cards */}
          <section>
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Showing{" "}
                <span className="font-bold text-slate-900">
                  {filteredCourses.length}
                </span>{" "}
                courses
              </p>
              <span className="hidden items-center gap-2 text-sm text-slate-500 sm:flex">
                <BriefcaseBusiness size={16} />
                Career-focused learning
              </span>
            </div>

            {filteredCourses.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {filteredCourses.map((course) => (
                  <article
                    key={course.id}
                    className="group overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-indigo-100"
                  >
                    <div className="relative overflow-hidden">
                      <img
                        src={course.image}
                        alt={course.title}
                        className="h-48 w-full object-cover transition duration-500 group-hover:scale-110"
                        loading="lazy"
                      />

                      <div
                        className={`absolute inset-0 bg-gradient-to-t ${course.color} opacity-20`}
                      />

                      <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-indigo-700 shadow-sm">
                        {course.category}
                      </span>

                      <span className="absolute right-4 top-4 rounded-full bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white">
                        {course.level}
                      </span>
                    </div>

                    <div className="p-5">
                      <div className="mb-3 flex items-center gap-2 text-sm text-amber-500">
                        <Star size={16} className="fill-amber-400" />
                        <span className="font-bold">{course.rating}</span>
                        <span className="text-slate-400">
                          ({course.students} students)
                        </span>
                      </div>

                      <h3 className="min-h-[52px] text-lg font-bold leading-6 text-slate-900 transition group-hover:text-indigo-600">
                        {course.title}
                      </h3>

                      <p className="mt-2 text-sm text-slate-500">
                        By{" "}
                        <span className="font-semibold text-slate-700">
                          {course.instructor}
                        </span>
                      </p>

                      <div className="mt-4 flex items-center justify-between border-b border-slate-100 pb-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1.5">
                          <Clock size={15} className="text-indigo-500" />
                          {course.duration}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Users size={15} className="text-indigo-500" />
                          {course.students} learners
                        </span>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-3">
                        <div>
                          <span className="text-xl font-black text-indigo-600">
                            ₹{course.price.toLocaleString("en-IN")}
                          </span>
                          <span className="ml-2 text-sm text-slate-400 line-through">
                            ₹{course.oldPrice.toLocaleString("en-IN")}
                          </span>
                        </div>

                        <button
                          onClick={() =>
                            alert(`You selected: ${course.title}`)
                          }
                          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
                        >
                          Enroll
                          <ArrowRight size={16} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
                <Search className="mx-auto text-slate-300" size={45} />
                <h3 className="mt-4 text-xl font-bold text-slate-800">
                  No courses found
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Try another keyword or choose a different category.
                </p>
                <button
                  onClick={() => {
                    setSearch("");
                    setActiveCategory("All Courses");
                    setLevel("All Levels");
                  }}
                  className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </section>
        </div>
      </main>


      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 text-center sm:flex-row sm:text-left">
          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()}{" "}
            <span className="font-bold text-indigo-600">LearnNext</span>. All
            rights reserved.
          </p>
          <p className="text-sm text-slate-500">
            Learn Today. Lead Tomorrow.
          </p>
        </div>
      </footer>
    </div>
  );
}