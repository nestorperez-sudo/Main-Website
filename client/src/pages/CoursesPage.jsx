import { useState } from "react";
import { apiRequest } from "../api.js";
import Dialog from "../components/Dialog.jsx";
import FieldError from "../components/FieldError.jsx";
import Layout from "../components/Layout.jsx";
import Status, { listStatus } from "../components/Status.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { OptionList, useOptions } from "../context/OptionsContext.jsx";
import { useApi } from "../hooks/useApi.js";
import { checkForm, useFormErrors } from "../hooks/useFormErrors.js";
import { averageScore, capitalize, colorClass, formatLongDate, formatShortDate, todayISO } from "../utils.js";

function describeNextDeadline(courseTasks) {
  const next = courseTasks
    .filter((task) => !task.completed && task.dueDate >= todayISO())
    .sort((first, second) => first.dueDate.localeCompare(second.dueDate))[0];
  return next ? `${next.title}, ${formatShortDate(next.dueDate)}` : "None";
}

// The "Current grade / Open tasks / Next deadline / Credits" list of a course.
function CourseDetailsList({ course, tasks, grades }) {
  const courseTasks = tasks.filter((task) => task.courseId === course.id);
  const average = averageScore(grades.filter((grade) => grade.courseId === course.id));
  const rows = [
    ["Current grade", average === null ? "—" : `${average}%`],
    ["Open tasks", String(courseTasks.filter((task) => !task.completed).length)],
    ["Next deadline", describeNextDeadline(courseTasks)],
    ["Credits", String(course.credits)],
  ];
  return (
    <dl className="course-details">
      {rows.map(([term, value]) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- Add / edit a course ---------- */

const EMPTY_COURSE = { code: "", name: "", instructor: "", meetingTimes: "", credits: "6", semester: "", color: "", archived: false };

function CourseForm({ course, onClose, onSaved }) {
  const { options } = useOptions();
  const [form, setForm] = useState(
    course
      ? { ...course, meetingTimes: course.meetingTimes ?? "", credits: String(course.credits) }
      : EMPTY_COURSE
  );
  const [saving, setSaving] = useState(false);
  const errors = useFormErrors();

  // Until the person picks one, the select shows (and the form sends) the first option of the list.
  const semester = form.semester || options?.semesters[0]?.value || "";
  const color = form.color || options?.colors[0]?.value || "";
  const change = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    errors.clear();
    const clientErrors = checkForm(event.currentTarget);
    if (Object.keys(clientErrors).length > 0) {
      errors.showFields(clientErrors);
      return;
    }

    const body = {
      code: form.code,
      name: form.name,
      instructor: form.instructor,
      meetingTimes: form.meetingTimes || null,
      credits: Number(form.credits),
      semester,
      color,
      archived: form.archived,
    };
    setSaving(true);
    try {
      if (course) {
        await apiRequest("PUT", `/courses/${course.id}`, body);
      } else {
        await apiRequest("POST", "/courses", body);
      }
      onSaved();
      onClose();
    } catch (error) {
      errors.showApiError(error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="course-detail-content entity-form" noValidate onSubmit={handleSubmit}>
      <div className="course-detail-header">
        <h2 id="course-form-title">{course ? `Edit ${course.name}` : "Add a course"}</h2>
        <button className="course-detail-close" type="button" onClick={onClose} aria-label="Close course form">×</button>
      </div>
      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="course-code">Code</label>
          <input id="course-code" name="code" type="text" required minLength={3} maxLength={10} pattern="[A-Za-z0-9\-]+" placeholder="MAT-201" value={form.code} onChange={change("code")} />
          <FieldError errors={errors.fields} name="code" />
        </div>
        <div className="form-field">
          <label htmlFor="course-name">Name</label>
          <input id="course-name" name="name" type="text" required maxLength={60} placeholder="Calculus II" value={form.name} onChange={change("name")} />
          <FieldError errors={errors.fields} name="name" />
        </div>
        <div className="form-field">
          <label htmlFor="course-instructor">Instructor</label>
          <input id="course-instructor" name="instructor" type="text" required maxLength={60} placeholder="Prof. Elena Marín" value={form.instructor} onChange={change("instructor")} />
          <FieldError errors={errors.fields} name="instructor" />
        </div>
        <div className="form-field">
          <label htmlFor="course-meeting-times">Class times <span>(optional)</span></label>
          <input id="course-meeting-times" name="meetingTimes" type="text" maxLength={80} placeholder="Mon and Wed, 9:00 to 11:00" value={form.meetingTimes} onChange={change("meetingTimes")} />
          <FieldError errors={errors.fields} name="meetingTimes" />
        </div>
        <div className="form-field">
          <label htmlFor="course-credits">Credits</label>
          <input id="course-credits" name="credits" type="number" required min={1} max={12} step={1} value={form.credits} onChange={change("credits")} />
          <FieldError errors={errors.fields} name="credits" />
        </div>
        <div className="form-field">
          <label htmlFor="course-semester">Semester</label>
          <select id="course-semester" name="semester" required value={semester} onChange={change("semester")}>
            <OptionList items={options?.semesters} />
          </select>
          <FieldError errors={errors.fields} name="semester" />
        </div>
        <div className="form-field">
          <label htmlFor="course-color">Colour</label>
          <select id="course-color" name="color" required value={color} onChange={change("color")}>
            <OptionList items={options?.colors} />
          </select>
          <FieldError errors={errors.fields} name="color" />
        </div>
        <div className="form-field form-check">
          <input id="course-archived" name="archived" type="checkbox" checked={form.archived} onChange={(event) => setForm((current) => ({ ...current, archived: event.target.checked }))} />
          <label htmlFor="course-archived">Archived</label>
          <FieldError errors={errors.fields} name="archived" />
        </div>
      </div>
      <p className="form-error" role="alert">{errors.form}</p>
      <div className="popup-btns">
        <button type="button" className="reset-btn" onClick={onClose}>Cancel</button>
        <button type="submit" disabled={saving}>Save course</button>
      </div>
    </form>
  );
}

/* ---------- Detail dialog: summary, grades and deadlines ---------- */

const EMPTY_GRADE = { title: "", type: "", score: "", weight: "", date: "" };

function CourseDetail({ course, tasks, grades, canEdit, onClose, onGradesChanged }) {
  const { options } = useOptions();
  const [editing, setEditing] = useState(null); // the grade being edited, or null
  const [form, setForm] = useState(EMPTY_GRADE);
  const [saving, setSaving] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const errors = useFormErrors();

  const courseGrades = grades.filter((grade) => grade.courseId === course.id).sort((first, second) => first.date.localeCompare(second.date));
  const upcoming = tasks.filter((task) => task.courseId === course.id && !task.completed).sort((first, second) => first.dueDate.localeCompare(second.dueDate));
  const type = form.type || options?.gradeTypes[0]?.value || "";
  const change = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  function stopEditing() {
    setEditing(null);
    setForm(EMPTY_GRADE);
    errors.clear();
  }

  function startEditing(grade) {
    setEditing(grade);
    setForm({ title: grade.title, type: grade.type, score: String(grade.score), weight: String(grade.weight), date: grade.date });
    errors.clear();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    errors.clear();
    const clientErrors = checkForm(event.currentTarget);
    if (Object.keys(clientErrors).length > 0) {
      errors.showFields(clientErrors);
      return;
    }

    const body = { courseId: course.id, title: form.title, type, score: Number(form.score), weight: Number(form.weight), date: form.date };
    setSaving(true);
    try {
      if (editing) {
        await apiRequest("PUT", `/grades/${editing.id}`, body);
      } else {
        await apiRequest("POST", "/grades", body);
      }
      stopEditing();
      onGradesChanged();
    } catch (error) {
      errors.showApiError(error);
    } finally {
      setSaving(false);
    }
  }

  async function deleteGrade(grade) {
    if (!confirm(`Delete the grade "${grade.title}"?`)) {
      return;
    }
    setDeleteError("");
    try {
      await apiRequest("DELETE", `/grades/${grade.id}`);
      if (editing?.id === grade.id) {
        stopEditing();
      }
      onGradesChanged();
    } catch (error) {
      setDeleteError(`Couldn't delete the grade. ${error.message}`);
    }
  }

  return (
    <div className="course-detail-content">
      <div className="course-detail-header">
        <div>
          <span className="course-code">{course.code}</span>
          <h2 id="course-detail-title">{course.name}</h2>
        </div>
        <button className="course-detail-close" type="button" onClick={onClose} aria-label="Close course details">×</button>
      </div>
      <p className="course-detail-instructor">{course.instructor}</p>
      <p className="course-detail-meeting">{course.meetingTimes ?? "No class times set."}</p>
      <div>
        <CourseDetailsList course={course} tasks={tasks} grades={grades} />
      </div>

      <h3>Grades</h3>
      <Status
        {...(deleteError
          ? { state: "error", message: deleteError }
          : courseGrades.length === 0
            ? { state: "empty", message: "No grades yet. Add the first one below." }
            : { state: "", message: "" })}
      />
      <ul className="entry-list" aria-live="polite">
        {courseGrades.map((grade) => (
          <li className="entry-item" key={grade.id}>
            <div>
              <strong>{grade.title}</strong>
              <span>{`${capitalize(grade.type)} · ${formatLongDate(grade.date)} · weight ${grade.weight}%`}</span>
            </div>
            <span className="entry-value">{grade.score}%</span>
            <div className="course-card-actions">
              <button type="button" className="text-button" aria-label={`Edit grade ${grade.title}`} disabled={!canEdit} onClick={() => startEditing(grade)}>Edit</button>
              <button type="button" className="text-button danger" aria-label={`Delete grade ${grade.title}`} disabled={!canEdit} onClick={() => deleteGrade(grade)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>

      <form className="inline-form entity-form" noValidate onSubmit={handleSubmit}>
        <h4>{editing ? `Edit ${editing.title}` : "Add a grade"}</h4>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="grade-title">Title</label>
            <input id="grade-title" name="title" type="text" required maxLength={80} placeholder="Midterm" value={form.title} onChange={change("title")} />
            <FieldError errors={errors.fields} name="title" />
          </div>
          <div className="form-field">
            <label htmlFor="grade-type">Type</label>
            <select id="grade-type" name="type" required value={type} onChange={change("type")}>
              <OptionList items={options?.gradeTypes} />
            </select>
            <FieldError errors={errors.fields} name="type" />
          </div>
          <div className="form-field">
            <label htmlFor="grade-score">Score (%)</label>
            <input id="grade-score" name="score" type="number" required min={0} max={100} step="any" value={form.score} onChange={change("score")} />
            <FieldError errors={errors.fields} name="score" />
          </div>
          <div className="form-field">
            <label htmlFor="grade-weight">Weight (%)</label>
            <input id="grade-weight" name="weight" type="number" required min={0} max={100} step="any" value={form.weight} onChange={change("weight")} />
            <FieldError errors={errors.fields} name="weight" />
          </div>
          <div className="form-field">
            <label htmlFor="grade-date">Date</label>
            <input id="grade-date" name="date" type="date" required value={form.date} onChange={change("date")} />
            <FieldError errors={errors.fields} name="date" />
          </div>
        </div>
        <FieldError errors={errors.fields} name="courseId" />
        <p className="form-error" role="alert">{errors.form}</p>
        <div className="popup-btns">
          {editing && <button type="button" className="reset-btn" onClick={stopEditing}>Cancel edit</button>}
          <button type="submit" disabled={saving || !canEdit}>Save grade</button>
        </div>
      </form>

      <h3>Assignments and deadlines</h3>
      <ol className="course-assignment-list">
        {upcoming.map((task) => (
          <li key={task.id}>
            <span>{task.title}</span>
            <time dateTime={task.dueDate}>{formatLongDate(task.dueDate)}</time>
          </li>
        ))}
        {upcoming.length === 0 && <li>No open tasks.</li>}
      </ol>
    </div>
  );
}

/* ---------- The page ---------- */

/*
 * Courses page.
 *   GET /api/courses?search=&semester=&archived=   list (filtered on the server)
 *   GET /api/courses/stats                          summary under the heading
 *   POST / PUT / DELETE /api/courses                add, edit, delete a course
 *   GET /api/tasks, /api/grades                     card details and the detail dialog
 *   POST / PUT / DELETE /api/grades                 grades inside the detail dialog
 */
export default function CoursesPage() {
  const { user } = useAuth();
  const { options } = useOptions();
  const canEdit = Boolean(user);

  const [searchText, setSearchText] = useState(""); // what is typed in the box
  const [search, setSearch] = useState("");         // what was sent (on Search / Enter)
  const [semester, setSemester] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [formDialog, setFormDialog] = useState({ open: false, course: null });
  const [detailId, setDetailId] = useState(null);
  const [actionError, setActionError] = useState("");

  // The filters are part of the path: when one changes, useApi asks the server again.
  const query = new URLSearchParams();
  if (search) query.set("search", search);
  if (semester) query.set("semester", semester);
  query.set("archived", String(showArchived));

  const courses = useApi(`/courses?${query}`);
  const stats = useApi("/courses/stats");
  const tasks = useApi("/tasks");
  const grades = useApi("/grades");

  const refreshCourses = () => {
    courses.reload();
    stats.reload();
  };

  async function deleteCourse(course) {
    if (!confirm(`Delete ${course.name}? Its tasks, events, study sessions and grades will be deleted too.`)) {
      return;
    }
    setActionError("");
    try {
      await apiRequest("DELETE", `/courses/${course.id}`);
      // The server also deleted the course's tasks and grades, so reload them.
      tasks.reload();
      grades.reload();
      refreshCourses();
    } catch (error) {
      setActionError(`Couldn't delete ${course.name}. ${error.message}`);
    }
  }

  const list = courses.data ?? [];
  const ready = tasks.data && grades.data;
  const filtered = Boolean(search || semester);
  const status = actionError
    ? { state: "error", message: actionError }
    : listStatus({
        loading: courses.loading || tasks.loading || grades.loading,
        error: courses.error ?? tasks.error ?? grades.error,
        isEmpty: Boolean(courses.data) && list.length === 0,
        loadingText: "Loading courses…",
        errorText: "Couldn't load courses.",
        emptyText: filtered ? "No courses match your search." : showArchived ? "No archived courses yet." : "No active courses yet. Add your first one.",
      });

  const summary = stats.error
    ? "Couldn't load the course summary."
    : stats.data
      ? `${stats.data.active} active, ${stats.data.archived} archived · ${stats.data.totalCredits} credits · ${stats.data.averageGrade === null ? "no grades yet" : `average grade ${stats.data.averageGrade}%`}`
      : "Loading summary…";

  const detailCourse = list.find((course) => course.id === detailId) ?? null;
  const openForm = (course) => setFormDialog({ open: true, course });

  return (
    <Layout>
      <main className="courses-main">
        <div className="courses-heading">
          <div>
            <h1>Courses</h1>
            <p>{summary}</p>
          </div>
          <div className="courses-actions">
            <div className="semester-tabs" role="group" aria-label="Show courses">
              <button type="button" aria-pressed={!showArchived} onClick={() => setShowArchived(false)}>Active</button>
              <button type="button" aria-pressed={showArchived} onClick={() => setShowArchived(true)}>Archived</button>
            </div>
            <button type="button" className="courses-add-button" disabled={!canEdit} title={canEdit ? "" : "Log in to add courses"} onClick={() => openForm(null)}>
              <i className="fa-solid fa-plus" aria-hidden="true"></i>Add course
            </button>
          </div>
        </div>
        <form
          className="courses-filters"
          role="search"
          onSubmit={(event) => {
            event.preventDefault(); // stay on the page instead of reloading it
            setSearch(searchText.trim());
          }}
        >
          <div className="filter-field filter-search">
            <label htmlFor="course-search">Search</label>
            <input type="search" id="course-search" name="search" placeholder="Course name or code" maxLength={60} autoComplete="off" value={searchText} onChange={(event) => setSearchText(event.target.value)} />
          </div>
          <div className="filter-field">
            <label htmlFor="course-semester-filter">Semester</label>
            <select id="course-semester-filter" name="semester" value={semester} onChange={(event) => setSemester(event.target.value)}>
              <option value="">All semesters</option>
              <OptionList items={options?.semesters} />
            </select>
          </div>
          <button type="submit" className="filter-button">Search</button>
        </form>
        <Status {...status} />
        <section className="course-grid" aria-label="Courses" aria-live="polite">
          {ready &&
            list.map((course) => {
              const average = averageScore(grades.data.filter((grade) => grade.courseId === course.id));
              return (
                <article className={`card course-card ${colorClass(course.color)}`} key={course.id}>
                  <div className="course-card-top">
                    <span className="course-code">{course.code}</span>
                    <span className="course-color-mark" aria-hidden="true"><i className="fa-solid fa-book"></i></span>
                  </div>
                  <h2>{course.name}</h2>
                  <p className="course-instructor">{course.instructor}</p>
                  {course.meetingTimes && (
                    <p className="course-meeting">
                      <i className="fa-regular fa-clock" aria-hidden="true"></i>
                      {course.meetingTimes}
                    </p>
                  )}
                  <CourseDetailsList course={course} tasks={tasks.data} grades={grades.data} />
                  <div className="course-progress" role="img" aria-label={average === null ? "No grades yet" : `Current grade ${average} percent`}>
                    <span style={{ width: `${average ?? 0}%` }}></span>
                  </div>
                  <div className="course-card-footer">
                    <span>{options?.semesters.find((item) => item.value === course.semester)?.label}{course.archived ? " · Archived" : ""}</span>
                    <div className="course-card-actions">
                      <button type="button" className="text-button" aria-label={`Open ${course.name} details`} onClick={() => setDetailId(course.id)}>Details</button>
                      <button type="button" className="text-button" aria-label={`Edit ${course.name}`} disabled={!canEdit} onClick={() => openForm(course)}>Edit</button>
                      <button type="button" className="text-button danger" aria-label={`Delete ${course.name}`} disabled={!canEdit} onClick={() => deleteCourse(course)}>Delete</button>
                    </div>
                  </div>
                </article>
              );
            })}
          <button type="button" className="card add-course-card" disabled={!canEdit} onClick={() => openForm(null)}>
            <span className="add-course-icon"><i className="fa-solid fa-plus" aria-hidden="true"></i></span>
            <span className="add-course-title">Add a course</span>
            <span className="add-course-text">{canEdit ? "Name it, pick a colour, and add its class times." : "Log in to add courses."}</span>
          </button>
        </section>

        <Dialog open={formDialog.open} onClose={() => setFormDialog((current) => ({ ...current, open: false }))} labelledBy="course-form-title">
          <CourseForm course={formDialog.course} onClose={() => setFormDialog((current) => ({ ...current, open: false }))} onSaved={refreshCourses} />
        </Dialog>

        <Dialog open={detailCourse !== null} onClose={() => setDetailId(null)} labelledBy="course-detail-title">
          {detailCourse && (
            <CourseDetail
              course={detailCourse}
              tasks={tasks.data ?? []}
              grades={grades.data ?? []}
              canEdit={canEdit}
              onClose={() => setDetailId(null)}
              onGradesChanged={() => {
                grades.reload();
                stats.reload();
              }}
            />
          )}
        </Dialog>
      </main>
    </Layout>
  );
}
