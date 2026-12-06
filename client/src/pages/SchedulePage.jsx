import { useMemo, useState } from "react";
import { apiRequest } from "../api.js";
import Dialog from "../components/Dialog.jsx";
import FieldError from "../components/FieldError.jsx";
import Layout from "../components/Layout.jsx";
import Status, { listStatus } from "../components/Status.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { OptionList, useOptions } from "../context/OptionsContext.jsx";
import { useApi } from "../hooks/useApi.js";
import { checkForm, useFormErrors } from "../hooks/useFormErrors.js";
import { addDays, capitalize, colorClass, formatLongDate, formatShortDate, parseLocalDate, toISODate, todayISO } from "../utils.js";

/* ---------- Add / edit an event ---------- */

function EventForm({ event, defaultDate, courses, onClose, onSaved }) {
  const { options } = useOptions();
  const [form, setForm] = useState(
    event
      ? { title: event.title, type: event.type, date: event.date, startTime: event.startTime, endTime: event.endTime ?? "", location: event.location ?? "", courseId: event.courseId === null ? "" : String(event.courseId) }
      : { title: "", type: "", date: defaultDate, startTime: "", endTime: "", location: "", courseId: "" }
  );
  const [saving, setSaving] = useState(false);
  const errors = useFormErrors();

  const type = form.type || options?.eventTypes[0]?.value || "";
  const change = (field) => (changeEvent) => setForm((current) => ({ ...current, [field]: changeEvent.target.value }));
  const choices = courses.filter((course) => !course.archived || course.id === event?.courseId);

  async function handleSubmit(submitEvent) {
    submitEvent.preventDefault();
    errors.clear();
    const clientErrors = checkForm(submitEvent.currentTarget);
    if (Object.keys(clientErrors).length > 0) {
      errors.showFields(clientErrors);
      return;
    }

    const body = {
      title: form.title,
      type,
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime || null,
      location: form.location || null,
      courseId: form.courseId ? Number(form.courseId) : null,
    };
    setSaving(true);
    try {
      const saved = event ? await apiRequest("PUT", `/events/${event.id}`, body) : await apiRequest("POST", "/events", body);
      onSaved(saved);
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
        <h2 id="event-form-title">{event ? `Edit ${event.title}` : "Add an event"}</h2>
        <button className="course-detail-close" type="button" onClick={onClose} aria-label="Close event form">×</button>
      </div>
      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="event-title">Title</label>
          <input id="event-title" name="title" type="text" required maxLength={80} placeholder="Calculus II lecture" value={form.title} onChange={change("title")} />
          <FieldError errors={errors.fields} name="title" />
        </div>
        <div className="form-field">
          <label htmlFor="event-type">Type</label>
          <select id="event-type" name="type" required value={type} onChange={change("type")}>
            <OptionList items={options?.eventTypes} />
          </select>
          <FieldError errors={errors.fields} name="type" />
        </div>
        <div className="form-field">
          <label htmlFor="event-date">Date</label>
          <input id="event-date" name="date" type="date" required value={form.date} onChange={change("date")} />
          <FieldError errors={errors.fields} name="date" />
        </div>
        <div className="form-field">
          <label htmlFor="event-course">Course <span>(optional)</span></label>
          <select id="event-course" name="courseId" value={form.courseId} onChange={change("courseId")}>
            <option value="">No course</option>
            {choices.map((course) => (
              <option key={course.id} value={course.id}>{course.name}</option>
            ))}
          </select>
          <FieldError errors={errors.fields} name="courseId" />
        </div>
        <div className="form-field">
          <label htmlFor="event-start">Starts</label>
          <input id="event-start" name="startTime" type="time" required value={form.startTime} onChange={change("startTime")} />
          <FieldError errors={errors.fields} name="startTime" />
        </div>
        <div className="form-field">
          <label htmlFor="event-end">Ends <span>(optional)</span></label>
          <input id="event-end" name="endTime" type="time" value={form.endTime} onChange={change("endTime")} />
          <FieldError errors={errors.fields} name="endTime" />
        </div>
        <div className="form-field">
          <label htmlFor="event-location">Location <span>(optional)</span></label>
          <input id="event-location" name="location" type="text" maxLength={80} placeholder="Room 204" value={form.location} onChange={change("location")} />
          <FieldError errors={errors.fields} name="location" />
        </div>
      </div>
      <p className="form-error" role="alert">{errors.form}</p>
      <div className="popup-btns">
        <button type="button" className="reset-btn" onClick={onClose}>Cancel</button>
        <button type="submit" disabled={saving}>Save event</button>
      </div>
    </form>
  );
}

/*
 * Schedule page.
 *   GET /api/events, /api/courses        calendar dots, weekly and daily agenda, event colours
 *   POST / PUT / DELETE /api/events      add, edit, delete an event
 */
export default function SchedulePage() {
  const { user } = useAuth();
  const canEdit = Boolean(user);
  const events = useApi("/events");
  const courses = useApi("/courses");

  const [selectedDate, setSelectedDate] = useState(todayISO()); // day shown in the Daily view
  const [view, setView] = useState("weekly");
  const [dialog, setDialog] = useState({ open: false, event: null });
  const [actionError, setActionError] = useState("");

  const today = todayISO();
  const courseFor = (id) => (courses.data ?? []).find((course) => course.id === id);

  // Events grouped by day, sorted by start time; recalculated only when the events change.
  const byDate = useMemo(() => {
    const groups = new Map();
    (events.data ?? [])
      .slice()
      .sort((first, second) => first.startTime.localeCompare(second.startTime))
      .forEach((event) => groups.set(event.date, [...(groups.get(event.date) ?? []), event]));
    return groups;
  }, [events.data]);
  const eventsOn = (date) => byDate.get(date) ?? [];

  function handleSaved(saved) {
    events.setData((current) =>
      current.some((item) => item.id === saved.id) ? current.map((item) => (item.id === saved.id ? saved : item)) : [...current, saved]
    );
  }

  async function remove(event) {
    if (!confirm(`Delete "${event.title}"?`)) {
      return;
    }
    setActionError("");
    try {
      await apiRequest("DELETE", `/events/${event.id}`);
      events.setData((current) => current.filter((item) => item.id !== event.id));
    } catch (error) {
      setActionError(`Couldn't delete "${event.title}". ${error.message}`);
    }
  }

  const status = actionError
    ? { state: "error", message: actionError }
    : listStatus({
        loading: events.loading || courses.loading,
        error: events.error ?? courses.error,
        isEmpty: Boolean(events.data) && events.data.length === 0,
        loadingText: "Loading your schedule…",
        errorText: "Couldn't load your schedule.",
        emptyText: "No events yet. Add your first one with Add event.",
      });

  function agendaItem(event) {
    const course = courseFor(event.courseId);
    const meta = [capitalize(event.type), event.endTime && `until ${event.endTime}`, event.location].filter(Boolean).join(" · ");
    return (
      <li className={`agenda-item with-actions${course ? ` has-color ${colorClass(course.color)}` : ""}`} key={event.id}>
        <time dateTime={event.startTime}>{event.startTime}</time>
        <div>
          <h4>{event.title}</h4>
          <p>{meta}</p>
        </div>
        <div className="course-card-actions">
          <button type="button" className="text-button" aria-label={`Edit ${event.title}`} disabled={!canEdit} onClick={() => setDialog({ open: true, event })}>Edit</button>
          <button type="button" className="text-button danger" aria-label={`Delete ${event.title}`} disabled={!canEdit} onClick={() => remove(event)}>Delete</button>
        </div>
      </li>
    );
  }

  // Month calendar (current month), weeks start on Monday.
  const firstDay = parseLocalDate(`${today.slice(0, 8)}01`);
  const daysInMonth = new Date(firstDay.getFullYear(), firstDay.getMonth() + 1, 0).getDate();
  const emptyCells = (firstDay.getDay() + 6) % 7;
  const week = [0, 1, 2, 3, 4, 5, 6].map((offset) => addDays(today, offset)); // weekly view: the next 7 days

  return (
    <Layout>
      <main className="schedule-main">
        <div className="schedule-heading">
          <div>
            <h1>Schedule</h1>
            <p>See your month at a glance and what’s on today.</p>
          </div>
          <button type="button" className="courses-add-button" disabled={!canEdit} title={canEdit ? "" : "Log in to add events"} onClick={() => setDialog({ open: true, event: null })}>
            <i className="fa-solid fa-plus" aria-hidden="true"></i>Add event
          </button>
        </div>
        <Status {...status} />
        <div className="schedule-layout">
          <section className="card month-card" aria-labelledby="month-title">
            <div className="card-header">
              <h2 className="card-title" id="month-title">{firstDay.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</h2>
              <span className="count">Monthly calendar</span>
            </div>
            <div className="month-calendar" role="group" aria-labelledby="month-title">
              <div className="month-weekdays" aria-hidden="true">
                <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
              </div>
              <ol className="month-days">
                {Array.from({ length: emptyCells }, (_, index) => <li className="outside-month" key={`empty-${index}`}></li>)}
                {Array.from({ length: daysInMonth }, (_, index) => {
                  const date = toISODate(new Date(firstDay.getFullYear(), firstDay.getMonth(), index + 1));
                  const classes = [eventsOn(date).length > 0 && "has-event", date === selectedDate && "selected-day"].filter(Boolean).join(" ");
                  return (
                    <li className={classes || undefined} key={date}>
                      <button
                        type="button"
                        className="month-day-button"
                        aria-label={`${formatLongDate(date)}, ${eventsOn(date).length} events`}
                        aria-current={date === today ? "date" : undefined}
                        onClick={() => {
                          setSelectedDate(date);
                          setView("daily"); // a click on a day switches to the Daily view
                        }}
                      >
                        {index + 1}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
            <div className="calendar-key">
              <span><i className="selected-key" aria-hidden="true"></i>Selected day</span>
              <span><i className="event-key" aria-hidden="true"></i>Has events</span>
            </div>
          </section>

          <section className="card day-agenda" aria-labelledby="agenda-title">
            <div className="card-header">
              <div>
                <h2 className="card-title" id="agenda-title">Your schedule</h2>
                <p className="agenda-date">{`${formatShortDate(week[0])} – ${formatShortDate(week[6])}`}</p>
              </div>
              <div className="schedule-view-switch" role="group" aria-label="Schedule view">
                <button className="schedule-view-button" type="button" aria-pressed={view === "weekly"} onClick={() => setView("weekly")}>Weekly</button>
                <button className="schedule-view-button" type="button" aria-pressed={view === "daily"} onClick={() => setView("daily")}>Daily</button>
              </div>
            </div>
            {view === "weekly" ? (
              <div className="agenda-view" aria-live="polite">
                {week.map((date) => {
                  const dayEvents = eventsOn(date);
                  return (
                    <div className={dayEvents.length ? "weekly-day" : "weekly-day weekly-day-empty"} key={date}>
                      <h3 className="weekly-day-heading">
                        <span>{parseLocalDate(date).toLocaleDateString("en-GB", { weekday: "long" })}</span>
                        <time dateTime={date}>{parseLocalDate(date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</time>
                      </h3>
                      {dayEvents.length > 0 ? <ol className="agenda-list">{dayEvents.map(agendaItem)}</ol> : <p>No events planned.</p>}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="agenda-view">
                <h3 className="daily-agenda-heading">
                  {parseLocalDate(selectedDate).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
                </h3>
                <ol className="agenda-list" aria-live="polite">
                  {eventsOn(selectedDate).map(agendaItem)}
                  {eventsOn(selectedDate).length === 0 && <li className="agenda-empty">No events planned.</li>}
                </ol>
              </div>
            )}
          </section>
        </div>

        <Dialog open={dialog.open} onClose={() => setDialog((current) => ({ ...current, open: false }))} labelledBy="event-form-title">
          <EventForm
            event={dialog.event}
            defaultDate={selectedDate}
            courses={courses.data ?? []}
            onClose={() => setDialog((current) => ({ ...current, open: false }))}
            onSaved={handleSaved}
          />
        </Dialog>
      </main>
    </Layout>
  );
}
