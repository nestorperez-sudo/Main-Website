import { useMemo, useState } from "react";
import { apiRequest } from "../api.js";
import Layout from "../components/Layout.jsx";
import Status, { listStatus } from "../components/Status.jsx";
import TaskPopup from "../components/TaskPopup.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { OptionList, useOptions } from "../context/OptionsContext.jsx";
import { useApi } from "../hooks/useApi.js";
import { capitalize, colorClass, describeTaskDue, taskDueKey } from "../utils.js";

/*
 * Tasks page.
 *   GET /api/tasks, /api/courses   the lists and the course names
 *   POST / PUT / DELETE /api/tasks add, edit, tick as done, delete
 */
export default function TasksPage() {
  const { user } = useAuth();
  const { options } = useOptions();
  const tasks = useApi("/tasks");
  const courses = useApi("/courses");

  const [sortBy, setSortBy] = useState("due-asc");
  const [popup, setPopup] = useState({ open: false, task: null });
  const [actionError, setActionError] = useState("");
  const canEdit = Boolean(user);

  const courseFor = (id) => (courses.data ?? []).find((course) => course.id === id);

  // The two lists only change when the tasks, the courses or the sort option change.
  const { upcoming, completed } = useMemo(() => {
    const all = tasks.data ?? [];
    const names = new Map((courses.data ?? []).map((course) => [course.id, course.name]));
    const upcomingTasks = all.filter((task) => !task.completed).sort((first, second) => {
      if (sortBy === "subject-asc") {
        return (names.get(first.courseId) ?? "").localeCompare(names.get(second.courseId) ?? "", undefined, { sensitivity: "base" });
      }
      const order = taskDueKey(first).localeCompare(taskDueKey(second));
      return sortBy === "due-desc" ? -order : order;
    });
    const completedTasks = all.filter((task) => task.completed).sort((first, second) => taskDueKey(second).localeCompare(taskDueKey(first)));
    return { upcoming: upcomingTasks, completed: completedTasks };
  }, [tasks.data, courses.data, sortBy]);

  // Replaces a saved task in the list, or adds it when it is new.
  function handleSaved(saved) {
    tasks.setData((current) =>
      current.some((task) => task.id === saved.id)
        ? current.map((task) => (task.id === saved.id ? saved : task))
        : [...current, saved]
    );
  }

  async function complete(task) {
    setActionError("");
    try {
      // PUT replaces the whole task, so send every field with completed: true.
      handleSaved(await apiRequest("PUT", `/tasks/${task.id}`, { ...task, completed: true }));
    } catch (error) {
      setActionError(`Couldn't update "${task.title}". ${error.message}`);
    }
  }

  async function remove(task) {
    if (!confirm(`Delete "${task.title}"?`)) {
      return;
    }
    setActionError("");
    try {
      await apiRequest("DELETE", `/tasks/${task.id}`);
      tasks.setData((current) => current.filter((item) => item.id !== task.id));
    } catch (error) {
      setActionError(`Couldn't delete "${task.title}". ${error.message}`);
    }
  }

  const upcomingStatus = actionError
    ? { state: "error", message: actionError }
    : listStatus({
        loading: tasks.loading || courses.loading,
        error: tasks.error ?? courses.error,
        isEmpty: upcoming.length === 0,
        loadingText: "Loading tasks…",
        errorText: "Couldn't load your tasks.",
        emptyText: "Nothing coming up. Add a task with the Add task button.",
      });
  const loaded = tasks.data && courses.data;
  const completedStatus = loaded && completed.length === 0 ? { state: "empty", message: "No completed tasks yet." } : { state: "", message: "" };
  const plural = (count) => `${count} ${count === 1 ? "task" : "tasks"}`;

  // Plain functions that return JSX (not components), so React does not remount them on every render.
  function renderDetails(task) {
    return (
      <div className="task-details">
        <h3>{task.title}</h3>
        <p>
          {courseFor(task.courseId)?.name ?? "Unknown course"} <span aria-hidden="true">·</span> {capitalize(task.type)}
        </p>
      </div>
    );
  }

  function renderRowEnd(task, showDue) {
    const due = describeTaskDue(task);
    return (
      <div className="task-row-end">
        {showDue && (
          <time className={due.urgent ? "task-due task-due-today" : "task-due"} dateTime={task.dueTime ? `${task.dueDate}T${task.dueTime}` : task.dueDate}>
            {due.text}
          </time>
        )}
        <button type="button" className="task-icon-button" aria-label={`Edit ${task.title}`} disabled={!canEdit} onClick={() => setPopup({ open: true, task })}>
          <i className="fa-solid fa-pen" aria-hidden="true"></i>
        </button>
        <button type="button" className="task-remove-button" aria-label={`Delete ${task.title}`} disabled={!canEdit} onClick={() => remove(task)}>
          ×
        </button>
      </div>
    );
  }

  return (
    <Layout onAddTask={() => setPopup({ open: true, task: null })}>
      <main className="tasks-main">
        <div className="tasks-heading">
          <h1>Tasks</h1>
          <p>A simple list of what’s coming up.{!canEdit && " Log in to add, edit or delete tasks."}</p>
        </div>

        <section className="card tasks-list-card" aria-labelledby="upcoming-tasks-title">
          <div className="card-header">
            <h2 className="card-title" id="upcoming-tasks-title">
              Upcoming
            </h2>
            <div className="task-list-controls">
              <span className="count">{loaded ? plural(upcoming.length) : ""}</span>
              <label htmlFor="task-sort">Sort</label>
              <select id="task-sort" className="task-sort-select" value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                <OptionList items={options?.taskSorts} />
              </select>
            </div>
          </div>
          <Status {...upcomingStatus} />
          <ul className="task-list" aria-live="polite">
            {loaded &&
              upcoming.map((task) => (
                <li className="task-row" key={task.id}>
                  <input className="task-checkbox" type="checkbox" checked={false} disabled={!canEdit} aria-label={`Mark ${task.title} as complete`} onChange={() => complete(task)} />
                  <span className={`task-course-mark ${courseFor(task.courseId) ? colorClass(courseFor(task.courseId).color) : ""}`.trim()} aria-hidden="true"></span>
                  {renderDetails(task)}
                  {renderRowEnd(task, true)}
                </li>
              ))}
          </ul>
        </section>

        <section className="card tasks-list-card completed-tasks" aria-labelledby="completed-tasks-title">
          <div className="card-header">
            <h2 className="card-title" id="completed-tasks-title">
              Completed
            </h2>
            <span className="count">{loaded ? plural(completed.length) : ""}</span>
          </div>
          <Status {...completedStatus} />
          <ul className="task-list" aria-live="polite">
            {loaded &&
              completed.map((task) => (
                <li className="task-row" key={task.id}>
                  <span className="task-complete-icon" aria-hidden="true">
                    <i className="fa-solid fa-check"></i>
                  </span>
                  {renderDetails(task)}
                  {renderRowEnd(task, false)}
                </li>
              ))}
          </ul>
        </section>
      </main>

      <TaskPopup
        open={popup.open}
        task={popup.task}
        courses={courses.data}
        onClose={() => setPopup((current) => ({ ...current, open: false }))}
        onSaved={handleSaved}
      />
    </Layout>
  );
}
