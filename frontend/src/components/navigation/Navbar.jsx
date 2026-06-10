import React, { useContext } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (!user) return null;

  // Define navigation links based on role
  const getNavLinks = () => {
    switch (user.role) {
      case "Admin":
        return [
          { path: "/admin", label: "Dashboard" },
          { path: "/events", label: "Events" },
          { path: "/tasks", label: "Tasks" },
          { path: "/announcements", label: "Announcements" },
          { path: "/users", label: "Users" },
        ];

      case "Team Member":
        return [
          { path: "/team-member", label: "Dashboard" },
          { path: "/tasks", label: "My Tasks" },
          { path: "/announcements", label: "Announcements" },
        ];
      case "Participant":
        return [
          { path: "/participant", label: "Dashboard" },
          { path: "/events", label: "Events" },
          { path: "/announcements", label: "Announcements" },
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks();
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-logo">
          <span className="logo-text">Event Manager</span>
        </div>

        <div className="navbar-menu">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`navbar-item ${isActive(link.path) ? "active" : ""}`}
            >
              <span className="navbar-label">{link.label}</span>
            </Link>
          ))}
        </div>

        <div className="navbar-right">
          <div className="user-info">
            <span className="user-name">{user.name || user.email}</span>
          </div>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
