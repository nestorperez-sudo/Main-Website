import { useEffect, useState } from "react";
import { apiRequest } from "../api.js";
import { OptionList, useOptions } from "../context/OptionsContext.jsx";
import { checkForm, useFormErrors } from "../hooks/useFormErrors.js";
import FieldError from "./FieldError.jsx";

// The Low and High buttons have their own colour.
const PRIORITY_COLORS = { low: "var(--green)", high: "var(--gold)" };

const EMPTY_FORM = {
  type: "assignment",
  priority: "medium",
  courseId: "",
  title: "",
  dueDate: "",
  dueTime: "",
  reminder: "3-days",
  description: "",
};

function formFromTask(task) {
  return {
    type: task.type,
    priority: task.priority,
    courseId: String(task.courseId),
    title: task.title,
    dueDate: task.dueDate,
    dueTime: task.dueTime ?? "",
    reminder: task.reminder,
    description: task.description ?? "",
  };
}

/*
 * The Add task / Edit task popup (Dashboard and Tasks page).
 *   task === null  -> add mode (POST /api/tasks)
 *   task !== null  -> edit mode (PUT /api/tasks/:id)
 * onSaved(savedTask) lets the page update its list.
 */
export default function TaskPopup({ open, task, courses, onClose, onSaved }) {
  const { options } = useOptions();
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const errors = useFormErrors();

  // Every time the popup opens: start from the task being edited, or from the defaults.
  useEffect(() => {
    if (open) {
      setForm(task ? formFromTask(task) : EMPTY_FORM);
      errors.clear();
    }
    // errors.clear is stable; the form must only reset when the popup opens or the task changes.
  }, [open, task, errors.clear]);

  // Escape closes the popup.
  useEffect(() => {
    if (!open) {
      return undefined;
    }
    const closeOnEscape = (event) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open, onClose]);

  // Active courses only, plus the task's own course when editing a task of an archived course.
  const choices = (courses ?? [])
    .filter((course) => !course.archived || course.id === task?.courseId)
    .sort((first, second) => first.name.localeCompare(second.name));
  // Until the person picks one, the select shows (and the form sends) the first course.
  const courseId = form.courseId !== "" ? form.courseId : String(choices[0]?.id ?? "");

  const change = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  function reset() {
    setForm(task ? formFromTask(task) : EMPTY_FORM);
    errors.clear();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    errors.clear();

    // Client-side check first, using the same limits as the API.
    const clientErrors = checkForm(event.currentTarget);
    if (Object.keys(clientErrors).length > 0) {
      errors.showFields(clientErrors);
      return;
    }

    const body = {
      title: form.title,
      courseId: Number(courseId),
      type: form.type,
      priority: form.priority,
      dueDate: form.dueDate,
      dueTime: form.dueTime || null,
      reminder: form.reminder,
      description: form.description || null,
      completed: task ? task.completed : false,
    };

    setSaving(true);
    try {
      const saved = task
        ? await apiRequest("PUT", `/tasks/${task.id}`, body)
        : await apiRequest("POST", "/tasks", body);
      onSaved(saved);
      onClose();
    } catch (error) {
      errors.showApiError(error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={open ? "add-popup open" : "add-popup"} id="popup" role="dialog" aria-modal="true" aria-labelledby="task-popup-title">
      <div className="top-popup">
        <h1 id="task-popup-title">{task ? "Edit task" : "Add a task"}</h1>
        <button type="button" className="task-popup-close" onClick={onClose} aria-label="Close add task">
          <i className="fa-solid fa-xmark x-popup" aria-hidden="true"></i>
        </button>
      </div>
      <p style={{ marginBottom: 8 }}>Add it to your plan so it shows up</p>
      <form className="form-popup entity-form" noValidate onSubmit={handleSubmit} onReset={(event) => { event.preventDefault(); reset(); }}>
        <label id="task-type-label">Type</label>
        <div className="types-task" role="group" aria-labelledby="task-type-label">
          {(options?.taskTypes ?? []).map((item) => (
            <button
              type="button"
              key={item.value}
              aria-pressed={form.type === item.value}
              onClick={() => setForm((current) => ({ ...current, type: item.value }))}
            >
              {item.label}
            </button>
          ))}
        </div>
        <FieldError errors={errors.fields} name="type" />

        <div className="additional-info-popup">
          <div className="popup-course">
            <label htmlFor="task-course">Course</label>
            <select name="courseId" id="task-course" required value={courseId} onChange={change("courseId")}>
              {choices.length === 0 && <option value="">{courses ? "Add a course first" : "Loading courses…"}</option>}
              {choices.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.name}
                </option>
              ))}
            </select>
            <FieldError errors={errors.fields} name="courseId" />
          </div>
          <div>
            <label htmlFor="task-title">Title</label>
            <input type="text" name="title" id="task-title" placeholder="e.g. Lab report" required maxLength={100} value={form.title} onChange={change("title")} />
            <FieldError errors={errors.fields} name="title" />
          </div>
          <div>
            <label htmlFor="task-date">Due date</label>
            <input type="date" name="dueDate" id="task-date" required value={form.dueDate} onChange={change("dueDate")} />
            <FieldError errors={errors.fields} name="dueDate" />
          </div>
          <div>
            <label htmlFor="task-time">
              Time <span>(optional)</span>
            </label>
            <input type="time" name="dueTime" id="task-time" value={form.dueTime} onChange={change("dueTime")} />
            <FieldError errors={errors.fields} name="dueTime" />
          </div>
        </div>

        <label id="task-priority-label" style={{ marginTop: 8 }}>
          Priority
        </label>
        <div className="types-task" role="group" aria-labelledby="task-priority-label">
          {(options?.priorities ?? []).map((item) => (
            <button
              type="button"
              key={item.value}
              aria-pressed={form.priority === item.value}
              style={PRIORITY_COLORS[item.value] ? { backgroundColor: PRIORITY_COLORS[item.value] } : undefined}
              onClick={() => setForm((current) => ({ ...current, priority: item.value }))}
            >
              {item.label}
            </button>
          ))}
        </div>
        <FieldError errors={errors.fields} name="priority" />

        <label htmlFor="task-reminder">Remind me</label>
        <select name="reminder" id="task-reminder" required value={form.reminder} onChange={change("reminder")}>
          <OptionList items={options?.reminders} />
        </select>
        <FieldError errors={errors.fields} name="reminder" />

        <label htmlFor="task-description" style={{ marginTop: 8 }}>
          Short description <span>(Optional)</span>
        </label>
        <input type="text" name="description" id="task-description" maxLength={500} value={form.description} onChange={change("description")} />
        <FieldError errors={errors.fields} name="description" />

        <p className="form-error" role="alert">
          {errors.form}
        </p>
        <div className="popup-btns" style={{ marginTop: 8 }}>
          <button type="reset" className="reset-btn">
            Reset
          </button>
          <button type="submit" disabled={saving}>
            {task ? "Save changes" : "Submit"}
          </button>
        </div>
      </form>
    </div>
  );
}
