import { Navigate, Route, Routes } from "react-router-dom";
import CoursesPage from "./pages/CoursesPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import SchedulePage from "./pages/SchedulePage.jsx";
import SettingsPage from "./pages/SettingsPage.jsx";
import StatisticsPage from "./pages/StatisticsPage.jsx";
import TasksPage from "./pages/TasksPage.jsx";

// Reading is public, so every page can be opened without logging in; what needs a
// token (adding, editing, deleting) is disabled until the person logs in.
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/schedule" element={<SchedulePage />} />
      <Route path="/tasks" element={<TasksPage />} />
      <Route path="/courses" element={<CoursesPage />} />
      <Route path="/statistics" element={<StatisticsPage />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
