import React, { useState, useEffect } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import {
  FaBars,
  FaTimes,
  FaUser,
  FaChalkboardTeacher,
  FaBook,
  FaChartBar,
  FaListAlt,
  FaSignOutAlt,
  FaHome,
} from "react-icons/fa";
  import "./Layout.css";

  const Layout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [role, setRole] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const storedRole = localStorage.getItem("userRole");
    setRole(storedRole || "Student");
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  // ✅ Role-based links with icons
  const sidebarLinks = {
    Admin: [
      { path: "/addLecture", label: "Add Lecture", icon: <FaChalkboardTeacher /> },
      { path: "/Resources", label: "Resources", icon: <FaBook /> },
      { path: "/Stats", label: "Stats", icon: <FaChartBar /> },
      { path: "/AtRiskList", label: "At Risk List", icon: <FaListAlt /> },
    ],
    Lecturer: [
      { path: "/AtRiskList", label: "At Risk List", icon: <FaListAlt /> },
      { path: "/Resources", label: "Resources", icon: <FaBook /> },
      { path: "/Stats", label: "Stats", icon: <FaChartBar /> },
    ],
    Student: [
      { path: "/dashboard", label: "Dashboard", icon: <FaHome /> },
      { path: "/efundi-begin", label: "eFundi Test", icon: <FaListAlt /> },
      { path: "/DigitalLiteracyBeginAssessment", label: "Digital Literacy Test", icon: <FaBook /> },
      { path: "/gradebook", label: "GradeBook", icon: <FaChartBar /> },
      { path: "/Resources", label: "Resources", icon: <FaBook /> },//res student access
    ],
  };

  const linksToRender = sidebarLinks[role] || [];

  return (
    <div className="layout">
      {/* Sidebar */}
      <aside className={`sidebar${isSidebarOpen ? "" : " hidden"}`}>
        <div className="sidebar-top">
          <img src="/Eduguage-logo.jpg" alt="EDUGAUGE" className="logo" />
          {isSidebarOpen && <h2>EduGauge</h2>}
        </div>

        <nav className="sidebar-nav">
          <ul>
            {linksToRender.map((link) => (
              <li key={link.path} className={location.pathname === link.path ? "active" : ""}>
                <Link to={link.path} title={link.label}>
                  <span className="icon">{link.icon}</span>
                  {isSidebarOpen && <span className="label">{link.label}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <button className="logout-btn" onClick={handleLogout} title="Logout">
          <FaSignOutAlt className="icon" />
          {isSidebarOpen && <span className="label">Logout</span>}
        </button>
      </aside>

      {/* Main content */}
      <div className="main">
        {/* Hamburger toggle */}
        <button
          className="sidebar-toggle"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        >
          {isSidebarOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
        </button>

        <main className="content">
          <div className="page-wrapper">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;