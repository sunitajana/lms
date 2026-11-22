import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import StudentSidebar from "./StudentSidebar";
import StudentHeader from "./StudentHeader";

const StudentLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="sunita_admin_wrapper flex h-screen overflow-hidden bg-[#F1F5F9] font-sans text-slate-900">
      {/* Left Sidebar */}
      <StudentSidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      {/* Right Content Column */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Sticky Glass Topbar */}
        <StudentHeader setSidebarOpen={setSidebarOpen} />

        {/* Independent Scrollable Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default StudentLayout;