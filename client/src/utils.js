/*
 * Small helpers shared by the pages: dates, labels and course colours.
 * No fetch here; that lives in api.js.
 */

/* ---------- Dates ---------- */

// "2026-11-09" -> Date at local midnight (new Date("2026-11-09") would be UTC).
export function parseLocalDate(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// Date object -> "YYYY-MM-DD" in local time.
export function toISODate(date) {
  const pad = (number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const todayISO = () => toISODate(new Date());

// "YYYY-MM-DD" plus a number of days -> "YYYY-MM-DD".
export function addDays(isoDate, days) {
  const date = parseLocalDate(isoDate);
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

// The 7 dates of the current week, Monday to Sunday.
export function currentWeekDates() {
  const today = todayISO();
  const daysSinceMonday = (parseLocalDate(today).getDay() + 6) % 7; // getDay(): Sunday = 0
  const monday = addDays(today, -daysSinceMonday);
  return [0, 1, 2, 3, 4, 5, 6].map((offset) => addDays(monday, offset));
}

export const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// 90 -> "1.5 h"
export const formatHours = (minutes) => `${Math.round(minutes / 6) / 10} h`;

// "2026-11-09" -> "Mon, 9 Nov"
export const formatShortDate = (isoDate) =>
  parseLocalDate(isoDate).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

// "2026-11-09" -> "9 Nov 2026"
export const formatLongDate = (isoDate) =>
  parseLocalDate(isoDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/* ---------- Labels ---------- */

export const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

// Course colour -> CSS class that sets --course-color / --course-background.
export const colorClass = (color) => `color-${color}`;

// "Alex Lopez" -> "AL"
export const initials = (name) =>
  name.split(" ").filter(Boolean).map((word) => word[0]).join("").slice(0, 2).toUpperCase();

// Average of a list of grades, rounded; null when there are none.
export function averageScore(grades) {
  if (grades.length === 0) {
    return null;
  }
  return Math.round(grades.reduce((sum, grade) => sum + grade.score, 0) / grades.length);
}

/* ---------- Tasks ---------- */

export const taskDueKey = (task) => `${task.dueDate}T${task.dueTime ?? "23:59"}`;

// { text: "Due today", urgent: true } etc.
export function describeTaskDue(task) {
  const today = todayISO();
  const time = task.dueTime ? `, ${task.dueTime}` : "";
  if (task.dueDate === today) {
    return { text: `Due today${time}`, urgent: true };
  }
  if (task.dueDate < today && !task.completed) {
    return { text: `Overdue · ${formatShortDate(task.dueDate)}`, urgent: true };
  }
  return { text: `${formatShortDate(task.dueDate)}${time}`, urgent: false };
}
