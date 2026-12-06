import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import appStylesheet from "../styles.css?url";
import { useAuth } from "../context/AuthContext.jsx";
import { useStylesheet } from "../hooks/useStylesheet.js";
import { initials } from "../utils.js";
import Notifications from "./Notifications.jsx";

const NAV = [
  { to: "/", label: "Today", icon: "fa-solid fa-clock", end: true },
  { to: "/schedule", label: "Schedule", icon: "fa-regular fa-calendar-days" },
  { to: "/tasks", label: "Tasks", icon: "fa-solid fa-list-check" },
  { to: "/courses", label: "Courses", icon: "fa-solid fa-book" },
  { to: "/statistics", label: "Statistics", icon: "fa-solid fa-chart-line" },
];

/*
 * The frame every page shares: sidebar, header and the area for the page
 * itself. `onAddTask` (optional) draws the header's "Add task" button.
 */
export default function Layout({ children, onAddTask }) {
  useStylesheet(appStylesheet);
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  // On small screens the sidebar is always expanded.
  useEffect(() => {
    const expandOnSmallScreens = () => window.innerWidth < 756 && setCollapsed(false);
    expandOnSmallScreens();
    window.addEventListener("resize", expandOnSmallScreens);
    return () => window.removeEventListener("resize", expandOnSmallScreens);
  }, []);

  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="page">
      <aside id="sidebar" className={collapsed ? "aside collapsed" : "aside"}>
        <nav aria-label="Main navigation">
          <div className="sidebar-logo">
            <Link to="/">
              <span>S</span> Study Flow
            </Link>
            <button
              type="button"
              className="sidebar-toggle"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!collapsed}
              onClick={() => setCollapsed((current) => !current)}
            >
              <i className="fa-solid fa-angles-right" aria-hidden="true"></i>
            </button>
          </div>
          <div className="workspace">Workspace</div>
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? "navigation active" : "navigation")}
            >
              <i className={item.icon} aria-hidden="true"></i>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <footer>
          {user ? (
            <Link to="/login" onClick={logout}>
              Want to log out?
            </Link>
          ) : (
            <Link to="/login">Log in or sign up</Link>
          )}
          <small>{user ? `Signed in as ${user.name}` : "Not signed in"}</small>
        </footer>
      </aside>
      <div className="content" id="top">
        <header>
          <p className="current-date">{today}</p>
          <div className="header-right-side">
            <form role="search" onSubmit={(event) => event.preventDefault()}>
              <div className="search-bar">
                <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
                <input
                  className="search-bar-input"
                  type="search"
                  placeholder="Search tasks, courses..."
                  aria-label="Search tasks and courses"
                />
              </div>
            </form>
            <Notifications />
            {onAddTask && (
              <button type="button" className="add-task-btn" onClick={onAddTask} disabled={!user} title={user ? "" : "Log in to add tasks"}>
                <i className="fa-solid fa-plus" aria-hidden="true"></i>
                <span className="add-task">Add task</span>
              </button>
            )}
            <Link className="profile-picture" to={user ? "/settings" : "/login"} aria-label={user ? "Profile settings" : "Log in"}>
              {user ? initials(user.name) : "?"}
            </Link>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
