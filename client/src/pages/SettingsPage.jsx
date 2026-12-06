import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api.js";
import FieldError from "../components/FieldError.jsx";
import Layout from "../components/Layout.jsx";
import Status, { listStatus } from "../components/Status.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { OptionList, useOptions } from "../context/OptionsContext.jsx";
import { useApi } from "../hooks/useApi.js";
import { checkForm, useFormErrors } from "../hooks/useFormErrors.js";
import { initials } from "../utils.js";

function formFromUser(user) {
  return {
    name: user.name,
    email: user.email,
    university: user.university ?? "",
    degree: user.degree ?? "",
    language: user.language,
    theme: user.theme,
    weeklyGoal: String(user.weeklyGoal),
    dailyGoal: String(user.dailyGoal),
  };
}

/*
 * Settings page: the account of the logged-in user. The rule is that you may
 * only edit or delete your own account, so only your own user is loaded.
 *   GET    /api/users/:id   fill the form
 *   PUT    /api/users/:id   Save changes
 *   DELETE /api/users/:id   Delete account
 * Only fields of the users resource are saved: name, email, university, degree,
 * language, theme, weeklyGoal and dailyGoal.
 */
export default function SettingsPage() {
  const { user, updateUser, logout } = useAuth();
  const { options } = useOptions();
  const navigate = useNavigate();
  const profile = useApi(user ? `/users/${user.id}` : null);

  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const errors = useFormErrors();

  // When the profile arrives, fill the form with it.
  useEffect(() => {
    if (profile.data) {
      setForm(formFromUser(profile.data));
    }
  }, [profile.data]);

  const change = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    errors.clear();
    setMessage("");
    const clientErrors = checkForm(event.currentTarget);
    if (Object.keys(clientErrors).length > 0) {
      errors.showFields(clientErrors);
      return;
    }

    const body = {
      name: form.name,
      email: form.email,
      university: form.university || null,
      degree: form.degree || null,
      language: form.language,
      theme: form.theme,
      weeklyGoal: Number(form.weeklyGoal),
      dailyGoal: Number(form.dailyGoal),
    };
    setSaving(true);
    try {
      const saved = await apiRequest("PUT", `/users/${user.id}`, body);
      profile.setData(saved);
      updateUser(saved); // the header and the dashboard use the stored copy
      setMessage("Changes saved.");
    } catch (error) {
      errors.showApiError(error);
    } finally {
      setSaving(false);
    }
  }

  // "Discard changes" goes back to the saved values.
  function discard() {
    errors.clear();
    setMessage("");
    if (profile.data) {
      setForm(formFromUser(profile.data));
    }
  }

  async function deleteAccount() {
    if (!confirm("Delete your account? This cannot be undone.")) {
      return;
    }
    setActionError("");
    try {
      await apiRequest("DELETE", `/users/${user.id}`);
      logout();
      navigate("/login");
    } catch (error) {
      setActionError(`Couldn't delete your account. ${error.message}`);
    }
  }

  const status = !user
    ? { state: "empty", message: "Log in to see and edit your profile." }
    : actionError
      ? { state: "error", message: actionError }
      : listStatus({
          loading: profile.loading && !profile.data,
          error: profile.error,
          isEmpty: false,
          loadingText: "Loading your profile…",
          errorText: "Couldn't load your profile.",
        });
  const ready = Boolean(user && form);

  return (
    <Layout>
      <main className="settings-main">
        <div className="settings-heading">
          <h1>Settings</h1>
          <p>Manage your profile, goals and notifications.</p>
        </div>
        <Status {...status} />
        {!user && (
          <p>
            <Link to="/login">Log in or sign up</Link> to use this page.
          </p>
        )}
        <div className="settings-layout">
          <nav className="settings-nav" aria-label="Settings sections">
            <a className="is-active" href="#profile">Profile</a>
            <a href="#preferences">Preferences</a>
            <a href="#goals">Study goals</a>
            <a href="#notifications">Notifications</a>
            <a href="#account">Account</a>
          </nav>
          {ready && (
            <form className="settings-form entity-form" noValidate onSubmit={handleSubmit} onReset={(event) => { event.preventDefault(); discard(); }}>
              <section className="card settings-section" id="profile">
                <div className="card-header"><h2 className="settings-section-title">Profile</h2></div>
                <div className="settings-profile-row">
                  <span className="settings-avatar" aria-hidden="true">{initials(form.name || user.name)}</span>
                  <div>
                    <label className="settings-photo-button" htmlFor="profile-photo">Change photo</label>
                    <input className="settings-file-input" id="profile-photo" name="photo" type="file" accept="image/png,image/jpeg" />
                    <p className="settings-hint">JPG or PNG, up to 2 MB.</p>
                  </div>
                </div>
                <div className="settings-field-grid">
                  <div className="settings-field">
                    <label htmlFor="full-name">Full name</label>
                    <input id="full-name" name="name" type="text" autoComplete="name" required maxLength={60} value={form.name} onChange={change("name")} />
                    <FieldError errors={errors.fields} name="name" />
                  </div>
                  <div className="settings-field">
                    <label htmlFor="email">Email</label>
                    <input id="email" name="email" type="email" autoComplete="email" required maxLength={100} value={form.email} onChange={change("email")} />
                    <FieldError errors={errors.fields} name="email" />
                  </div>
                  <div className="settings-field">
                    <label htmlFor="university">University</label>
                    <input id="university" name="university" type="text" placeholder="Your university" autoComplete="organization" maxLength={80} value={form.university} onChange={change("university")} />
                    <FieldError errors={errors.fields} name="university" />
                  </div>
                  <div className="settings-field">
                    <label htmlFor="degree">Degree and year</label>
                    <input id="degree" name="degree" type="text" placeholder="e.g. Economics, year 2" maxLength={80} value={form.degree} onChange={change("degree")} />
                    <FieldError errors={errors.fields} name="degree" />
                  </div>
                </div>
              </section>

              <section className="card settings-section" id="preferences">
                <div className="card-header"><h2 className="settings-section-title">Preferences</h2></div>
                <div className="settings-field-grid">
                  <div className="settings-field">
                    <label htmlFor="language">Language</label>
                    <select id="language" name="language" value={form.language} onChange={change("language")}>
                      <OptionList items={options?.languages} />
                    </select>
                    <FieldError errors={errors.fields} name="language" />
                  </div>
                  <fieldset className="settings-theme">
                    <legend>Theme</legend>
                    <div className="settings-theme-options">
                      {(options?.themes ?? []).map((item) => (
                        <label key={item.value}>
                          <input type="radio" name="theme" value={item.value} checked={form.theme === item.value} onChange={change("theme")} />
                          <span>{item.label}</span>
                        </label>
                      ))}
                    </div>
                    <FieldError errors={errors.fields} name="theme" />
                  </fieldset>
                </div>
              </section>

              <section className="card settings-section" id="goals">
                <div className="card-header"><h2 className="settings-section-title">Study goals</h2></div>
                <div className="settings-field-grid">
                  <div className="settings-field">
                    <label htmlFor="weekly-goal">Weekly study goal (hours)</label>
                    <input id="weekly-goal" name="weeklyGoal" type="number" min={1} max={80} step={1} required value={form.weeklyGoal} onChange={change("weeklyGoal")} />
                    <FieldError errors={errors.fields} name="weeklyGoal" />
                  </div>
                  <div className="settings-field">
                    <label htmlFor="daily-goal">Daily focus goal (hours)</label>
                    <input id="daily-goal" name="dailyGoal" type="number" min={1} max={12} step={1} required value={form.dailyGoal} onChange={change("dailyGoal")} />
                    <FieldError errors={errors.fields} name="dailyGoal" />
                  </div>
                </div>
                <p className="settings-hint settings-goal-hint">Goals appear on your dashboard and in your statistics.</p>
              </section>

              <section className="card settings-section" id="notifications">
                <div className="card-header"><h2 className="settings-section-title">Notifications</h2></div>
                {[
                  ["deadline-reminders", "Deadline reminders", "Get an alert before tasks are due, using the reminder you set.", true],
                  ["exam-countdown", "Exam countdown", "Remind me to plan study sessions as exams get closer.", true],
                  ["daily-summary", "Daily summary email", "Your plan for the day, sent at 7:30.", false],
                  ["weekly-report", "Weekly report", "A summary of your study time and grades every Monday.", true],
                ].map(([id, title, text, checked]) => (
                  <div className="settings-option-row" key={id}>
                    <div className="settings-option-description">
                      <label htmlFor={id}>{title}</label>
                      <small>{text}</small>
                    </div>
                    <label className="settings-switch" htmlFor={id}>
                      <input id={id} name={id} type="checkbox" defaultChecked={checked} />
                      <span aria-hidden="true"></span>
                    </label>
                  </div>
                ))}
              </section>

              <section className="card settings-section" id="account">
                <div className="card-header"><h2 className="settings-section-title">Account</h2></div>
                <div className="settings-option-row">
                  <div className="settings-option-description">
                    <strong>Log out</strong>
                    <small>You will need to sign in again on this device.</small>
                  </div>
                  <Link className="settings-secondary-button" to="/login" onClick={logout}>Log out</Link>
                </div>
              </section>

              <section className="card settings-section settings-danger-section">
                <div className="card-header"><h2 className="settings-section-title">Delete account</h2></div>
                <div className="settings-option-row">
                  <p>This permanently removes your account and all your data. You cannot undo this.</p>
                  <button type="button" className="settings-delete-button" disabled={saving} onClick={deleteAccount}>Delete account</button>
                </div>
              </section>

              <div className="settings-save-row">
                <div className="settings-save-text">
                  <p>{message || "Profile, preferences and study goals are saved to your account. Photo and notifications are not saved yet."}</p>
                  <p className="form-error" role="alert">{errors.form}</p>
                </div>
                <div>
                  <button type="reset" className="settings-secondary-button">Discard changes</button>
                  <button type="submit" className="settings-save-button" disabled={saving}>Save changes</button>
                </div>
              </div>
            </form>
          )}
        </div>
      </main>
    </Layout>
  );
}
