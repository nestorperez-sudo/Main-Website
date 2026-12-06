import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api.js";
import Layout from "../components/Layout.jsx";
import Status, { listStatus } from "../components/Status.jsx";
import TaskPopup from "../components/TaskPopup.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useApi } from "../hooks/useApi.js";
import {
  DAY_LABELS, addDays, averageScore, capitalize, colorClass, currentWeekDates, describeTaskDue,
  formatHours, formatShortDate, parseLocalDate, toISODate, todayISO,
} from "../utils.js";

/*
 * Dashboard: a summary of the other pages.
 *   GET /api/courses, /tasks, /events, /study-sessions, /grades
 * Ticking a priority task and the Add task popup write through /api/tasks.
 */
export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const courses = useApi("/courses");
  const tasks = useApi("/tasks");
  const events = useApi("/events");
  const sessions = useApi("/study-sessions");
  const grades = useApi("/grades");
  const [popupOpen, setPopupOpen] = useState(false);
  const [actionError, setActionError] = useState("");

  const all = [courses, tasks, events, sessions, grades];
  const loaded = all.every((request) => request.data);
  const status = actionError
    ? { state: "error", message: actionError }
    : listStatus({
        loading: all.some((request) => request.loading) && !loaded,
        error: all.find((request) => request.error)?.error,
        isEmpty: false,
        loadingText: "Loading your dashboard…",
        errorText: "Couldn't load your dashboard.",
      });

  const today = todayISO();
  const tomorrow = addDays(today, 1);

  // Everything below is calculated from the loaded lists, and only when they change.
  const view = useMemo(() => {
    if (!loaded) {
      return null;
    }
    const courseFor = (id) => courses.data.find((course) => course.id === id);
    const eventsOn = (date) =>
      events.data.filter((event) => event.date === date).sort((first, second) => first.startTime.localeCompare(second.startTime));

    const exam = events.data
      .filter((event) => event.type === "exam" && event.date >= today)
      .sort((first, second) => `${first.date}${first.startTime}`.localeCompare(`${second.date}${second.startTime}`))[0];

    const priority = tasks.data
      .filter((task) => task.priority === "high" && !task.completed)
      .sort((first, second) => first.dueDate.localeCompare(second.dueDate));

    const week = currentWeekDates();
    const minutesPerDay = week.map((date) =>
      sessions.data.filter((session) => session.done && session.date === date).reduce((sum, session) => sum + session.minutes, 0)
    );

    const toPlan = tasks.data.filter((task) => !task.completed && task.dueDate >= today && task.dueDate <= addDays(today, 7)).length;

    return { courseFor, eventsOn, exam, priority, week, minutesPerDay, toPlan };
  }, [loaded, courses.data, tasks.data, events.data, sessions.data, today]);

  // Ticking a priority task: PUT replaces the whole task, so send every field with completed: true.
  async function complete(task) {
    setActionError("");
    try {
      const saved = await apiRequest("PUT", `/tasks/${task.id}`, { ...task, completed: true });
      tasks.setData((current) => current.map((item) => (item.id === saved.id ? saved : item)));
    } catch (error) {
      setActionError(`Couldn't update "${task.title}". ${error.message}`);
    }
  }

  const firstName = user ? user.name.split(" ")[0] : "there";
  const now = new Date();

  function slot(event, withCategory) {
    const course = view.courseFor(event.courseId);
    const colorClasses = !withCategory && course ? ` has-color ${colorClass(course.color)}` : "";
    return (
      <div className={(withCategory ? "card-slot-time schedule-item" : "card-slot-time") + colorClasses} key={event.id}>
        <p className={withCategory ? "schedule-time" : ""}>{event.startTime}</p>
        <div className="card-slot-description">
          <h3>{event.title}</h3>
          <p>{event.location ?? capitalize(event.type)}</p>
        </div>
        {withCategory && <span className="schedule-category">{capitalize(event.type)}</span>}
      </div>
    );
  }

  function dayCard(title, date) {
    const dayEvents = view?.eventsOn(date) ?? [];
    return (
      <article className="card">
        <div className="card-header">
          <span>{title}</span>
          <span className="count">{formatShortDate(date)}</span>
        </div>
        <div className="card-body-column">
          {view && dayEvents.length === 0 && <p className="dash-empty">Nothing planned.</p>}
          {dayEvents.map((event) => slot(event, false))}
        </div>
      </article>
    );
  }

  function examCard() {
    const exam = view?.exam;
    const daysLeft = exam ? Math.round((parseLocalDate(exam.date) - parseLocalDate(today)) / (24 * 60 * 60 * 1000)) : 0;
    // Study sessions of the exam's course planned up to the exam day.
    const examSessions = exam && view ? sessions.data.filter((session) => session.courseId === exam.courseId && session.date <= exam.date) : [];
    const done = examSessions.filter((session) => session.done).length;
    const showProgress = exam && exam.courseId !== null && examSessions.length > 0;

    return (
      <article className="card study-reminder">
        <div className="card-header">
          <span style={{ color: "var(--gold)" }}>Study reminder</span>
          <span className="count" style={{ color: "var(--line-strong)" }}>
            {exam ? (daysLeft === 0 ? "Exam today" : `Exam in ${daysLeft} ${daysLeft === 1 ? "day" : "days"}`) : ""}
          </span>
        </div>
        <div className="card-body-reminder">
          <div>
            <h3>{view ? (exam ? exam.title : "No exams coming up") : ""}</h3>
            <p>
              {exam &&
                `${parseLocalDate(exam.date).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })} at ${exam.startTime}`}
            </p>
          </div>
          {showProgress && (
            <div>
              <div className="progress-bar">
                <div style={{ backgroundColor: "var(--gold)", width: `${(done / examSessions.length) * 100}%`, height: "100%" }}></div>
              </div>
              <p style={{ marginTop: 5 }}>{`${done} out of ${examSessions.length} study sessions done`}</p>
            </div>
          )}
          <button type="button" style={{ backgroundColor: "var(--gold)", color: "var(--navy)" }} onClick={() => navigate("/statistics")}>
            Plan sessions
          </button>
        </div>
      </article>
    );
  }

  // The current month, Monday first; today is highlighted and days with an exam are marked.
  function calendar() {
    const first = new Date(now.getFullYear(), now.getMonth(), 1);
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const leading = (first.getDay() + 6) % 7;
    const lastMonthDays = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    const examDates = new Set((events.data ?? []).filter((event) => event.type === "exam").map((event) => event.date));
    const cells = [];
    for (let i = leading; i > 0; i--) {
      cells.push(<li className="pastDate" key={`before-${i}`}>{lastMonthDays - i + 1}</li>);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const date = toISODate(new Date(now.getFullYear(), now.getMonth(), day));
      const className = date === today ? "activeDate" : examDates.has(date) ? "importantDate" : undefined;
      cells.push(<li className={className} key={date}>{day}</li>);
    }
    return (
      <div className="calendar">
        <ul className="weekdays">
          {["M", "T", "W", "T", "F", "S", "S"].map((letter, index) => <li key={index}>{letter}</li>)}
        </ul>
        <ul className="number-days">{cells}</ul>
      </div>
    );
  }

  const goal = user?.weeklyGoal;
  const totalMinutes = view ? view.minutesPerDay.reduce((sum, minutes) => sum + minutes, 0) : 0;
  const busiest = view ? Math.max(...view.minutesPerDay, 1) : 1;
  const activeCourses = view ? courses.data.filter((course) => !course.archived) : [];

  return (
    <Layout onAddTask={() => setPopupOpen(true)}>
      <main>
        <div className="welcome-section">
          <h1>
            Hello, <span>{firstName}</span>
            <span className="dot" style={{ color: "var(--gold)" }}>.</span>
          </h1>
          <div className="date-block">
            <div style={{ height: "fit-content" }}>
              <span className="day-number">{now.getDate()}</span>
              <span className="month">{now.toLocaleDateString("en-GB", { month: "short" }).toUpperCase()}</span>
            </div>
            <span className="year">{now.getFullYear()}</span>
          </div>
        </div>
        <Status {...status} />
        <div className="coming-up">
          <h1>Coming up</h1>
          <button className="items-plan">{`${view?.toPlan ?? 0} items to plan`}</button>
        </div>
        <section className="coming-up-dashboard">
          {dayCard("Today", today)}
          {dayCard("Tomorrow", tomorrow)}
          {examCard()}
        </section>
        <section className="general-info">
          <article className="card schedule">
            <div className="card-header">
              <span className="card-title">Today's schedule</span>
              <Link to="/schedule" className="golden-description">Open week</Link>
            </div>
            <div className="card-body-column schedule-list">
              {view && view.eventsOn(today).length === 0 && <p className="dash-empty">No events today.</p>}
              {view?.eventsOn(today).map((event) => slot(event, true))}
            </div>
          </article>
          <article className="card priority">
            <div className="card-header">
              <span className="card-title">Priority tasks</span>
              <span className="golden-description">{view ? `${view.priority.length} ${view.priority.length === 1 ? "item" : "items"}` : ""}</span>
            </div>
            <ul className="priority-task-list" aria-live="polite">
              {view && view.priority.length === 0 && <p className="dash-empty">No high-priority tasks.</p>}
              {view?.priority.map((task) => {
                const course = view.courseFor(task.courseId);
                return (
                  <li className="priority-task" key={task.id}>
                    <input className="priority-checkbox" type="checkbox" id={`priority-task-${task.id}`} checked={false} disabled={!user} aria-label={`Mark ${task.title} complete`} onChange={() => complete(task)} />
                    <div className="priority-task-content">
                      <label className="priority-task-title" htmlFor={`priority-task-${task.id}`}>{task.title}</label>
                      <span className="priority-course">
                        <span className={course ? `priority-indicator has-color ${colorClass(course.color)}` : "priority-indicator"} aria-hidden="true"></span>
                        {course?.name ?? "Unknown course"}
                      </span>
                      <span className="priority-due">
                        <i className="fa-regular fa-clock" aria-hidden="true"></i>
                        {describeTaskDue(task).text}
                      </span>
                    </div>
                    <span className="priority-level priority-high">High</span>
                  </li>
                );
              })}
            </ul>
          </article>
          <article className="card calendar-card-title">
            <div className="card-header">
              <span className="card-title">{now.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</span>
              <Link to="/schedule" className="golden-description">Open calendar</Link>
            </div>
            <div className="card-body">{calendar()}</div>
          </article>
          <article className="card statistics">
            <div className="card-header">
              <span className="card-title">Weekly statistics</span>
              <Link to="/statistics" className="golden-description">Full statistics</Link>
            </div>
            <div className="card-body">
              <h1 style={{ marginBottom: 5 }}>
                <span>{formatHours(totalMinutes)}</span>{" "}
                <span style={{ fontSize: ".85rem", color: "var(--gray)", fontWeight: 500 }}>
                  {goal ? `studied of your ${goal}h goal` : "studied this week"}
                </span>
              </h1>
              <div className="progress-bar">
                <div style={{ backgroundColor: "var(--gold)", width: goal ? `${Math.min(100, (totalMinutes / (goal * 60)) * 100)}%` : "0%", height: "100%" }}></div>
              </div>
              <div className="chart">
                {view?.week.map((date, index) => (
                  <div
                    className={date === today ? "bar bar-active" : "bar"}
                    key={date}
                    style={{ "--value": Math.round((view.minutesPerDay[index] / busiest) * 100) }}
                    title={`${DAY_LABELS[index]}: ${formatHours(view.minutesPerDay[index])}`}
                  >
                    <span>{DAY_LABELS[index]}</span>
                  </div>
                ))}
              </div>
            </div>
          </article>
        </section>
        <div className="card-header courses-header">
          <span className="card-title">Your courses</span>
          <Link to="/courses" className="golden-description">Manage courses</Link>
        </div>
        <div className="courses">
          {view && activeCourses.length === 0 && <p className="dash-empty">No active courses yet. Add one on the Courses page.</p>}
          {activeCourses.map((course) => {
            const average = averageScore(grades.data.filter((grade) => grade.courseId === course.id));
            const next = tasks.data
              .filter((task) => task.courseId === course.id && !task.completed && task.dueDate >= today)
              .sort((first, second) => first.dueDate.localeCompare(second.dueDate))[0];
            return (
              <article className={`card course has-color ${colorClass(course.color)}`} key={course.id}>
                <span>{course.code}</span>
                <h1 className="card-title">{course.name}</h1>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${average ?? 0}%` }}></div>
                </div>
                <div className="course-grid">
                  <div>
                    <span>Current Grade</span>
                    <h3>{average === null ? "—" : `${average}%`}</h3>
                  </div>
                  <div>
                    <span>Next deadline</span>
                    <h3>{next ? formatShortDate(next.dueDate) : "None"}</h3>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </main>

      <TaskPopup
        open={popupOpen}
        task={null}
        courses={courses.data}
        onClose={() => setPopupOpen(false)}
        onSaved={(saved) => tasks.setData((current) => [...(current ?? []), saved])}
      />
    </Layout>
  );
}
