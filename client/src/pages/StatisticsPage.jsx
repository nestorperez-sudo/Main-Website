import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api.js";
import FieldError from "../components/FieldError.jsx";
import Layout from "../components/Layout.jsx";
import Status, { listStatus } from "../components/Status.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useApi } from "../hooks/useApi.js";
import { checkForm, useFormErrors } from "../hooks/useFormErrors.js";
import { DAY_LABELS, colorClass, currentWeekDates, formatHours, formatLongDate, todayISO } from "../utils.js";

// Static decoration, as in Practice 1: the activity heatmap (12 weeks x 7 days, 0 = no study).
const HEATMAP = [
  [3, 4, 3, 3, 2, 1, 2], [3, 4, 3, 3, 3, 0, 2], [4, 4, 1, 1, 2, 0, 1], [3, 4, 2, 3, 3, 0, 3],
  [4, 4, 2, 2, 3, 1, 2], [3, 3, 2, 2, 4, 0, 1], [3, 1, 3, 4, 1, 1, 1], [2, 4, 3, 1, 4, 2, 2],
  [4, 3, 3, 2, 4, 0, 1], [2, 2, 2, 4, 1, 0, 1], [4, 4, 1, 0, 3, 0, 0], [4, 4, 3, 3, 0, 0, 0],
];

function newSessionForm() {
  return { courseId: "", date: todayISO(), minutes: "60", notes: "", done: false };
}

/*
 * Statistics page.
 *   GET /api/courses, /tasks, /study-sessions   names and colours, "Tasks completed", the figures and charts
 *   POST / PUT / DELETE /api/study-sessions     add, edit, delete a session
 * The charts are recalculated from the sessions after every change.
 * Study streak, grade trend, insights and the activity heatmap are static for now.
 */
export default function StatisticsPage() {
  const { user } = useAuth();
  const canEdit = Boolean(user);
  const courses = useApi("/courses");
  const tasks = useApi("/tasks");
  const sessions = useApi("/study-sessions");

  const [form, setForm] = useState(newSessionForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");
  const errors = useFormErrors();

  const courseFor = (id) => (courses.data ?? []).find((course) => course.id === id);
  const loaded = courses.data && tasks.data && sessions.data;

  // Every figure comes from the sessions marked as done during the current week.
  const stats = useMemo(() => {
    const week = currentWeekDates();
    const list = sessions.data ?? [];
    const done = list.filter((session) => session.done && week.includes(session.date));
    const minutesOn = (date) => done.filter((session) => session.date === date).reduce((sum, session) => sum + session.minutes, 0);
    const total = done.reduce((sum, session) => sum + session.minutes, 0);

    const perCourse = new Map();
    done.forEach((session) => perCourse.set(session.courseId, (perCourse.get(session.courseId) ?? 0) + session.minutes));
    const byCourse = [...perCourse.entries()]
      .map(([courseId, minutes]) => ({ course: (courses.data ?? []).find((course) => course.id === courseId), minutes }))
      .filter((entry) => entry.course)
      .sort((first, second) => second.minutes - first.minutes);

    return { week, done, minutesOn, total, byCourse };
  }, [sessions.data, courses.data]);

  const goal = user?.weeklyGoal ?? 0;
  const completedTasks = (tasks.data ?? []).filter((task) => task.completed).length;
  const taskCount = (tasks.data ?? []).length;
  const today = todayISO();
  const scale = Math.max(240, ...stats.week.map(stats.minutesOn)); // a full bar is 4 hours, or the busiest day
  const goalPercent = goal ? Math.min(100, (stats.total / (goal * 60)) * 100) : 0;

  // The ring chart: each course gets a slice of a conic-gradient.
  let ringBackground = "var(--gray-soft)";
  if (stats.total > 0) {
    let start = 0;
    ringBackground = `conic-gradient(${stats.byCourse
      .map((entry) => {
        const end = start + (entry.minutes / stats.total) * 100;
        const slice = `var(--${entry.course.color}) ${start}% ${end}%`;
        start = end;
        return slice;
      })
      .join(", ")})`;
  }

  /* ---------- Session form ---------- */

  const choices = (courses.data ?? []).filter((course) => !course.archived || course.id === sessions.data?.find((item) => item.id === editingId)?.courseId);
  const courseId = form.courseId !== "" ? form.courseId : String(choices[0]?.id ?? "");
  const change = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  function resetForm() {
    setEditingId(null);
    setForm(newSessionForm());
    errors.clear();
  }

  function startEdit(session) {
    setEditingId(session.id);
    setForm({ courseId: String(session.courseId), date: session.date, minutes: String(session.minutes), notes: session.notes ?? "", done: session.done });
    errors.clear();
    document.getElementById("session-form")?.scrollIntoView({ block: "center" });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    errors.clear();
    const clientErrors = checkForm(event.currentTarget);
    if (Object.keys(clientErrors).length > 0) {
      errors.showFields(clientErrors);
      return;
    }

    const body = { courseId: Number(courseId), date: form.date, minutes: Number(form.minutes), done: form.done, notes: form.notes || null };
    setSaving(true);
    try {
      const saved = editingId === null
        ? await apiRequest("POST", "/study-sessions", body)
        : await apiRequest("PUT", `/study-sessions/${editingId}`, body);
      sessions.setData((current) =>
        current.some((item) => item.id === saved.id) ? current.map((item) => (item.id === saved.id ? saved : item)) : [...current, saved]
      );
      resetForm(); // the charts update too
    } catch (error) {
      errors.showApiError(error);
    } finally {
      setSaving(false);
    }
  }

  async function remove(session) {
    if (!confirm(`Delete this ${session.minutes}-minute session?`)) {
      return;
    }
    setActionError("");
    try {
      await apiRequest("DELETE", `/study-sessions/${session.id}`);
      sessions.setData((current) => current.filter((item) => item.id !== session.id));
      if (editingId === session.id) {
        resetForm();
      }
    } catch (error) {
      setActionError(`Couldn't delete the session. ${error.message}`);
    }
  }

  const pageStatus = listStatus({
    loading: courses.loading || tasks.loading || sessions.loading,
    error: courses.error ?? tasks.error ?? sessions.error,
    isEmpty: false,
    loadingText: "Loading your statistics…",
    errorText: "Couldn't load your statistics.",
  });
  const sessionsStatus = actionError
    ? { state: "error", message: actionError }
    : loaded && sessions.data.length === 0
      ? { state: "empty", message: "No study sessions yet. Log your first one below." }
      : { state: "", message: "" };
  const sortedSessions = [...(sessions.data ?? [])].sort((first, second) => second.date.localeCompare(first.date)); // newest first
  const average = stats.done.length ? Math.round(stats.total / stats.done.length) : 0;

  return (
    <Layout>
      <main className="statistics-main">
        <div className="statistics-heading">
          <div>
            <h1>Statistics</h1>
            <p>See where your time goes and how your grades are moving.</p>
          </div>
          <nav className="statistics-period" aria-label="Statistics period">
            <Link className="is-active" to="/statistics" aria-current="page">Week</Link>
            <Link to="/statistics?p=month">Month</Link>
            <Link to="/statistics?p=semester">Semester</Link>
          </nav>
        </div>
        <Status {...pageStatus} />

        <section className="statistics-kpis" aria-label="Weekly overview">
          <article className="card stat-kpi">
            <div className="stat-kpi-top">
              <span className="stat-kpi-icon" aria-hidden="true"><i className="fa-solid fa-clock"></i></span>
              <span className="stat-kpi-label">Studied this week</span>
            </div>
            <p className="stat-kpi-value">{Math.round(stats.total / 6) / 10} <span>hours</span></p>
            <p className="stat-kpi-change">{goal ? `Your goal is ${goal} hours` : "Log in to see your weekly goal"}</p>
          </article>
          <article className="card stat-kpi">
            <div className="stat-kpi-top">
              <span className="stat-kpi-icon" aria-hidden="true"><i className="fa-solid fa-list-check"></i></span>
              <span className="stat-kpi-label">Tasks completed</span>
            </div>
            <p className="stat-kpi-value">{completedTasks} <span>{`of ${taskCount}`}</span></p>
            <p className="stat-kpi-change">{taskCount ? `${Math.round((completedTasks / taskCount) * 100)}% of your tasks are done` : "No tasks yet"}</p>
          </article>
          <article className="card stat-kpi">
            <div className="stat-kpi-top">
              <span className="stat-kpi-icon" aria-hidden="true"><i className="fa-solid fa-fire"></i></span>
              <span className="stat-kpi-label">Study streak</span>
            </div>
            <p className="stat-kpi-value">5 <span>days</span></p>
            <p className="stat-kpi-change">Your best is 9 days</p>
          </article>
          <article className="card stat-kpi">
            <div className="stat-kpi-top">
              <span className="stat-kpi-icon" aria-hidden="true"><i className="fa-solid fa-bullseye"></i></span>
              <span className="stat-kpi-label">Average focus session</span>
            </div>
            <p className="stat-kpi-value">{average} <span>min</span></p>
            <p className="stat-kpi-change">{`${stats.done.length} sessions done this week`}</p>
          </article>
        </section>

        <section className="statistics-grid" aria-label="Study time">
          <article className="card statistics-card">
            <div className="card-header">
              <h2 className="card-title">Study time per day</h2>
              <span className="count">This week</span>
            </div>
            <div className="weekly-goal">
              <div className="weekly-goal-label">
                <span>Weekly goal</span>
                <strong>{Math.round(stats.total / 6) / 10} <span>{`/ ${goal} h`}</span></strong>
              </div>
              <div className="goal-progress" role="img" aria-label={`${Math.round(goalPercent)} percent of your weekly goal`}>
                <span style={{ width: `${goalPercent}%` }}></span>
              </div>
            </div>
            <div className="study-chart" role="img" aria-label={`Study hours by day: ${stats.week.map((date, index) => `${DAY_LABELS[index]} ${formatHours(stats.minutesOn(date))}`).join(", ")}`}>
              {stats.week.map((date, index) => {
                const dayMinutes = stats.minutesOn(date);
                return (
                  <div className={date === today ? "study-chart-column is-today" : "study-chart-column"} key={date}>
                    <span className="study-chart-value">{formatHours(dayMinutes)}</span>
                    <div className="study-chart-track">
                      {dayMinutes > 0 && (
                        <div className="study-chart-stack" style={{ height: `${(dayMinutes / scale) * 100}%` }}>
                          {/* One coloured piece per session; its size is its share of the day. */}
                          {stats.done.filter((session) => session.date === date).map((session) => (
                            <span key={session.id} className={courseFor(session.courseId) ? colorClass(courseFor(session.courseId).color) : ""} style={{ flexGrow: session.minutes }}></span>
                          ))}
                        </div>
                      )}
                    </div>
                    <span className="study-chart-day">{DAY_LABELS[index]}</span>
                  </div>
                );
              })}
            </div>
            <ul className="statistics-legend" aria-label="Courses">
              {stats.byCourse.map((entry) => (
                <li key={entry.course.id}>
                  <span className={`legend-dot ${colorClass(entry.course.color)}`}></span>
                  {entry.course.name}
                </li>
              ))}
            </ul>
          </article>
          <article className="card statistics-card">
            <div className="card-header">
              <h2 className="card-title">Time by course</h2>
              <span className="count">{`${formatHours(stats.total)} total`}</span>
            </div>
            <div className="course-time-content">
              <div className="course-time-chart" role="img" style={{ background: ringBackground }} aria-label={`Study time by course: ${stats.byCourse.map((entry) => `${entry.course.name} ${formatHours(entry.minutes)}`).join(", ") || "none"}`}>
                <div className="course-time-chart-center">
                  <strong>{formatHours(stats.total)}</strong>
                  <span>this week</span>
                </div>
              </div>
              <ul className="course-time-list">
                {stats.byCourse.map((entry) => (
                  <li key={entry.course.id}>
                    <span className={`legend-dot ${colorClass(entry.course.color)}`}></span>
                    <span>{entry.course.name}</span>
                    <strong>{formatHours(entry.minutes)}</strong>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </section>

        <section className="card statistics-card sessions-card" aria-labelledby="sessions-title">
          <div className="card-header">
            <h2 className="card-title" id="sessions-title">Study sessions</h2>
            <span className="count">{loaded ? `${sessions.data.length} ${sessions.data.length === 1 ? "session" : "sessions"}` : ""}</span>
          </div>
          <Status {...sessionsStatus} />
          <ul className="entry-list" aria-live="polite">
            {loaded && sortedSessions.map((session) => {
              const courseName = courseFor(session.courseId)?.name ?? "Unknown course";
              return (
                <li className="entry-item" key={session.id}>
                  <div>
                    <strong>{courseName}</strong>
                    <span>{[formatLongDate(session.date), session.done ? "Done" : "Planned", session.notes].filter(Boolean).join(" · ")}</span>
                  </div>
                  <span className="entry-value">{`${session.minutes} min`}</span>
                  <div className="course-card-actions">
                    <button type="button" className="text-button" aria-label={`Edit ${courseName} session on ${formatLongDate(session.date)}`} disabled={!canEdit} onClick={() => startEdit(session)}>Edit</button>
                    <button type="button" className="text-button danger" aria-label={`Delete ${courseName} session on ${formatLongDate(session.date)}`} disabled={!canEdit} onClick={() => remove(session)}>Delete</button>
                  </div>
                </li>
              );
            })}
          </ul>
          <form className="inline-form entity-form" id="session-form" noValidate onSubmit={handleSubmit}>
            <h4>{editingId === null ? "Log a study session" : "Edit study session"}</h4>
            {!canEdit && <p className="settings-hint">Log in to log, edit or delete study sessions.</p>}
            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="session-course">Course</label>
                <select id="session-course" name="courseId" required value={courseId} onChange={change("courseId")}>
                  {choices.length === 0 && <option value="">{courses.data ? "Add a course first" : "Loading courses…"}</option>}
                  {choices.map((course) => (
                    <option key={course.id} value={course.id}>{course.name}</option>
                  ))}
                </select>
                <FieldError errors={errors.fields} name="courseId" />
              </div>
              <div className="form-field">
                <label htmlFor="session-date">Date</label>
                <input id="session-date" name="date" type="date" required value={form.date} onChange={change("date")} />
                <FieldError errors={errors.fields} name="date" />
              </div>
              <div className="form-field">
                <label htmlFor="session-minutes">Minutes</label>
                <input id="session-minutes" name="minutes" type="number" required min={5} max={600} step={1} value={form.minutes} onChange={change("minutes")} />
                <FieldError errors={errors.fields} name="minutes" />
              </div>
              <div className="form-field">
                <label htmlFor="session-notes">Notes <span>(optional)</span></label>
                <input id="session-notes" name="notes" type="text" maxLength={200} placeholder="Chapter 4 exercises" value={form.notes} onChange={change("notes")} />
                <FieldError errors={errors.fields} name="notes" />
              </div>
              <div className="form-field form-check">
                <input id="session-done" name="done" type="checkbox" checked={form.done} onChange={(event) => setForm((current) => ({ ...current, done: event.target.checked }))} />
                <label htmlFor="session-done">Done (leave unticked for a planned session)</label>
                <FieldError errors={errors.fields} name="done" />
              </div>
            </div>
            <p className="form-error" role="alert">{errors.form}</p>
            <div className="popup-btns">
              {editingId !== null && <button type="button" className="reset-btn" onClick={resetForm}>Cancel edit</button>}
              <button type="submit" disabled={saving || !canEdit}>Save session</button>
            </div>
          </form>
        </section>

        <section className="statistics-grid" aria-label="Grades and recommendations">
          <article className="card statistics-card">
            <div className="card-header">
              <h2 className="card-title">Grade trend</h2>
              <span className="count">Last 6 weeks</span>
            </div>
            <svg className="grade-chart" viewBox="0 0 540 220" role="img" aria-label="Grade trends over six weeks (sample data).">
              {[174, 138, 102, 66, 30].map((y) => <line className="grade-grid-line" key={y} x1="42" x2="520" y1={y} y2={y}></line>)}
              {[[178, 60], [142, 70], [106, 80], [70, 90], [34, 100]].map(([y, label]) => <text className="grade-axis" key={label} x="34" y={y} textAnchor="end">{label}</text>)}
              {[50, 140, 230, 320, 410, 500].map((x, index) => <text className="grade-axis" key={x} x={x} y="202" textAnchor="middle">{`Wk ${index + 1}`}</text>)}
              <polyline className="grade-series course-calc" points="50,107 140,100 230,93 320,96 410,86 500,79"></polyline>
              <polyline className="grade-series course-data" points="50,72 140,65 230,68 320,58 410,54 500,51"></polyline>
              <polyline className="grade-series course-physics" points="50,135 140,128 230,138 320,121 410,114 500,118"></polyline>
              <polyline className="grade-series course-economics" points="50,93 140,96 230,86 320,82 410,90 500,79"></polyline>
            </svg>
            <ul className="statistics-legend grade-legend" aria-label="Courses">
              <li><span className="legend-dot course-calc"></span>Calculus II</li>
              <li><span className="legend-dot course-data"></span>Data Structures</li>
              <li><span className="legend-dot course-physics"></span>Physics II</li>
              <li><span className="legend-dot course-economics"></span>Microeconomics</li>
            </ul>
          </article>
          <article className="card statistics-card">
            <div className="card-header">
              <h2 className="card-title">Insights</h2>
            </div>
            <ul className="statistics-insights">
              <li>
                <i className="fa-regular fa-sun" aria-hidden="true"></i>
                <div><strong>You focus best from 9 to 11 am.</strong><p>Schedule your hardest subject in that window.</p></div>
              </li>
              <li>
                <i className="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
                <div><strong>Physics II is your lowest grade.</strong><p>Add an extra study block before your next assessment.</p></div>
              </li>
              <li>
                <i className="fa-solid fa-fire" aria-hidden="true"></i>
                <div><strong>Keep your 5-day streak going.</strong><p>Study for 30 minutes tomorrow to reach 6 days.</p></div>
              </li>
            </ul>
          </article>
        </section>

        <article className="card statistics-card activity-card">
          <div className="card-header">
            <h2 className="card-title">Study activity</h2>
            <span className="count">Last 12 weeks</span>
          </div>
          <div className="activity-heatmap" role="img" aria-label="Daily study activity over the last 12 weeks. Darker squares indicate more study time.">
            {HEATMAP.flatMap((row, rowIndex) => row.map((level, index) => <span key={`${rowIndex}-${index}`} className={level ? `level-${level}` : undefined}></span>))}
          </div>
          <div className="activity-legend" aria-hidden="true">
            <span>Less</span><i></i><i className="level-1"></i><i className="level-2"></i><i className="level-3"></i><i className="level-4"></i><span>More</span>
          </div>
        </article>
      </main>
    </Layout>
  );
}
