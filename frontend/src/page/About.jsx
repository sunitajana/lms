import React from "react";
import { Link } from "react-router-dom";

export default function About() {
  const features = [
    {
      icon: "🎯",
      title: "Learn Your Way",
      description:
        "Learn at your own pace with flexible learning resources designed around your goals.",
      color: "bg-violet-100",
    },
    {
      icon: "💻",
      title: "Practical Skills",
      description:
        "Explore programming, web development, and other useful technology skills.",
      color: "bg-blue-100",
    },
    {
      icon: "🚀",
      title: "Grow Your Career",
      description:
        "Build your knowledge, strengthen your confidence, and prepare for new opportunities.",
      color: "bg-pink-100",
    },
  ];

  return (
    <div className="min-h-screen overflow-hidden bg-white text-slate-800">

      {/* HERO SECTION */}
      <section className="relative bg-[#f8f7ff] px-5 py-16 sm:py-24">

        <div className="absolute -left-32 top-10 h-80 w-80 rounded-full bg-purple-300/20 blur-3xl" />
        <div className="absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-indigo-300/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">

          {/* LEFT CONTENT */}
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xl font-extrabold tracking-tight text-slate-900"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-2xl text-white shadow-lg shadow-violet-200">
                🎓
              </span>

              Learn<span className="-ml-2 text-violet-600">Next</span>
            </Link>

            <div className="mt-12 inline-flex items-center gap-2 rounded-full border border-violet-100 bg-white px-4 py-2 text-sm font-semibold text-violet-700 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-violet-500" />
              ABOUT OUR PLATFORM
            </div>

            <h1 className="mt-6 text-4xl font-black leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              Education That
              <br />
              Inspires
              <span className="block bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                Your Future.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              Welcome to LearnNext — your learning destination for discovering
              new skills, exploring technology, and building a brighter future.
              Learn something new and take one step closer to your dreams.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/courses"
                className="group inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-7 py-4 font-bold text-white shadow-lg shadow-violet-200 transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                Explore Courses
                <span className="transition-transform group-hover:translate-x-1">
                  →
                </span>
              </Link>

              <Link
                to="/"
                className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-7 py-4 font-bold text-slate-700 transition hover:border-violet-300 hover:text-violet-700"
              >
                Back to Home
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-slate-600">
              <span>✓ Flexible Learning</span>
              <span>✓ Skill Development</span>
              <span>✓ Learn Anytime</span>
            </div>
          </div>

          {/* RIGHT VISUAL */}
          <div className="relative mx-auto w-full max-w-lg">

            <div className="absolute inset-8 rounded-full bg-violet-300/40 blur-3xl" />

            <div className="relative rounded-[2rem] border border-white bg-white p-4 shadow-2xl shadow-indigo-200/60 sm:p-6">

              <div className="rounded-[1.5rem] bg-gradient-to-br from-indigo-950 via-indigo-800 to-violet-700 p-7 text-white sm:p-9">

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-indigo-200">
                      YOUR LEARNING JOURNEY
                    </p>

                    <h2 className="mt-3 text-3xl font-extrabold">
                      Dream.
                      <br />
                      Learn.
                      <br />
                      Achieve.
                    </h2>
                  </div>

                  <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-white/20 bg-white/10 text-5xl shadow-inner backdrop-blur">
                    🎓
                  </div>
                </div>

                <p className="mt-5 max-w-xs text-sm leading-7 text-indigo-100">
                  Every new skill is another step toward a better future.
                </p>

                <div className="mt-8 space-y-3">

                  <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-2xl">
                      💻
                    </div>

                    <div className="flex-1">
                      <h3 className="font-bold">Technology</h3>
                      <p className="mt-1 text-xs text-indigo-200">
                        Discover digital skills
                      </p>
                    </div>

                    <span className="text-xl">↗</span>
                  </div>

                  <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-2xl">
                      📚
                    </div>

                    <div className="flex-1">
                      <h3 className="font-bold">Knowledge</h3>
                      <p className="mt-1 text-xs text-indigo-200">
                        Keep learning every day
                      </p>
                    </div>

                    <span className="text-xl">↗</span>
                  </div>

                </div>
              </div>

              <div className="absolute -left-3 top-16 hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:block md:-left-7">
                <span className="text-2xl">✨</span>
                <p className="mt-1 text-sm font-bold text-slate-800">
                  Learn & Grow
                </p>
              </div>

              <div className="absolute -right-3 bottom-16 hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:block md:-right-6">
                <span className="text-2xl">🚀</span>
                <p className="mt-1 text-sm font-bold text-slate-800">
                  Build Your Future
                </p>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* STATS SECTION */}
      <section className="relative z-10 px-5">
        <div className="mx-auto grid max-w-6xl -translate-y-1 gap-4 rounded-3xl border border-slate-100 bg-white p-6 shadow-xl shadow-slate-200/50 sm:grid-cols-3 sm:p-9">

          {[
            {
              icon: "📖",
              number: "Learn",
              label: "At Your Own Pace",
            },
            {
              icon: "🎯",
              number: "Practice",
              label: "Build Useful Skills",
            },
            {
              icon: "🌟",
              number: "Grow",
              label: "Move Toward Your Goals",
            },
          ].map((item) => (
            <div
              key={item.number}
              className="group rounded-2xl p-5 text-center transition hover:bg-violet-50"
            >
              <span className="text-3xl">{item.icon}</span>

              <h3 className="mt-3 text-2xl font-extrabold text-slate-900">
                {item.number}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {item.label}
              </p>
            </div>
          ))}

        </div>
      </section>

      {/* ABOUT US */}
      <section className="px-5 py-20 sm:py-28">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:items-center">

          <div>
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-violet-600">
              Who We Are
            </span>

            <h2 className="mt-4 text-3xl font-extrabold leading-tight text-slate-950 sm:text-4xl">
              Making Learning
              <span className="block text-violet-600">
                Simple & Meaningful
              </span>
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              LearnNext is designed to make the learning experience simple,
              engaging, and accessible. We want learners to explore their
              interests, improve their knowledge, and develop skills that can
              help them move forward.
            </p>

            <p className="mt-4 leading-8 text-slate-600">
              Whether you are beginning your programming journey or exploring
              a new topic, we believe that consistent learning can help you
              make progress toward your goals.
            </p>

            <Link
              to="/courses"
              className="mt-7 inline-flex items-center gap-2 font-bold text-violet-600 transition hover:gap-4"
            >
              Start Exploring <span>→</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4">

            <div className="rounded-3xl bg-violet-50 p-6 sm:p-8">
              <span className="text-4xl">💡</span>
              <h3 className="mt-5 text-xl font-extrabold text-slate-900">
                Our Vision
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Encourage curiosity and make learning a lifelong habit.
              </p>
            </div>

            <div className="mt-8 rounded-3xl bg-indigo-50 p-6 sm:p-8">
              <span className="text-4xl">🎯</span>
              <h3 className="mt-5 text-xl font-extrabold text-slate-900">
                Our Mission
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Help learners discover useful knowledge and develop new skills.
              </p>
            </div>

            <div className="col-span-2 rounded-3xl bg-gradient-to-r from-violet-600 to-indigo-600 p-6 text-white sm:p-8">
              <span className="text-3xl">💜</span>
              <h3 className="mt-3 text-xl font-extrabold">
                Learning for Everyone
              </h3>
              <p className="mt-2 max-w-lg text-sm leading-7 text-indigo-100">
                Every learner has a different goal. Take your time, stay
                curious, and keep moving forward.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="bg-[#f8f7ff] px-5 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl">

          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-violet-600">
              Why Choose Us
            </span>

            <h2 className="mt-4 text-3xl font-extrabold text-slate-950 sm:text-4xl">
              A Better Way to Learn
            </h2>

            <p className="mt-4 leading-7 text-slate-500">
              Explore learning opportunities designed to support your personal
              and professional development.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">

            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="group rounded-3xl border border-white bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-violet-200 hover:shadow-2xl hover:shadow-violet-100 sm:p-9"
              >
                <div
                  className={`flex h-16 w-16 items-center justify-center rounded-2xl ${feature.color} text-3xl transition duration-300 group-hover:scale-110`}
                >
                  {feature.icon}
                </div>

                <span className="mt-7 block text-sm font-bold text-violet-600">
                  0{index + 1} / FEATURE
                </span>

                <h3 className="mt-3 text-xl font-extrabold text-slate-900">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-500">
                  {feature.description}
                </p>
              </div>
            ))}

          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="px-5 py-20">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-gradient-to-r from-indigo-950 via-indigo-800 to-violet-700 px-6 py-14 text-center text-white sm:px-12 sm:py-20">

          <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-violet-400/20 blur-3xl" />
          <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />

          <div className="relative">
            <span className="text-4xl">🚀</span>

            <h2 className="mt-5 text-3xl font-extrabold sm:text-5xl">
              Your Next Chapter Starts Here
            </h2>

            <p className="mx-auto mt-5 max-w-2xl leading-8 text-indigo-100">
              Explore new subjects, discover your potential, and take the next
              step in your learning journey with LearnNext.
            </p>

            <Link
              to="/courses"
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-4 font-bold text-indigo-700 shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-indigo-50"
            >
              Explore All Courses <span>→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-100 px-5 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">

          <Link to="/" className="text-xl font-extrabold text-slate-900">
            Learn<span className="text-violet-600">Next</span>
          </Link>

          <p className="text-sm text-slate-500">
            Learn • Grow • Build Your Future.
          </p>

          <p className="text-xs text-slate-400">
            © 2026 LearnNext. All rights reserved.
          </p>

        </div>
      </footer>

    </div>
  );
}