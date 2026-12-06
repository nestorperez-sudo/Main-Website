import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import loginStylesheet from "../login.css?url";
import FieldError from "../components/FieldError.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { checkForm, useFormErrors } from "../hooks/useFormErrors.js";
import { useStylesheet } from "../hooks/useStylesheet.js";

/*
 * Sign in (POST /api/auth/login) and sign up (POST /api/auth/signup).
 * Both save the token through AuthContext, so the person is logged in right away.
 */
export default function LoginPage() {
  useStylesheet(loginStylesheet);
  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const [showSignup, setShowSignup] = useState(false);
  const [busy, setBusy] = useState(false);
  const signinForm = useRef(null);

  const signinErrors = useFormErrors();
  const signupErrors = useFormErrors();

  async function handleSignin(event) {
    event.preventDefault();
    signinErrors.clear();
    const formElement = event.currentTarget;
    const clientErrors = checkForm(formElement);
    if (Object.keys(clientErrors).length > 0) {
      signinErrors.showFields(clientErrors);
      return;
    }

    setBusy(true);
    try {
      await login(formElement.elements.email.value, formElement.elements.password.value);
      navigate("/");
    } catch (error) {
      signinErrors.showApiError(error); // 401: "Invalid email or password."
      setBusy(false);
    }
  }

  async function handleSignup(event) {
    event.preventDefault();
    signupErrors.clear();
    const formElement = event.currentTarget;
    const { name, email, password } = formElement.elements;

    const clientErrors = checkForm(formElement);
    if (!clientErrors["confirm-password"] && formElement.elements["confirm-password"].value !== password.value) {
      clientErrors["confirm-password"] = "Passwords do not match.";
    }
    if (Object.keys(clientErrors).length > 0) {
      signupErrors.showFields(clientErrors);
      return;
    }

    setBusy(true);
    try {
      await signup(name.value, email.value, password.value);
      navigate("/");
    } catch (error) {
      signupErrors.showApiError(error); // 400 messages appear under each field
      setBusy(false);
    }
  }

  return (
    <div className="page-wrapper">
      <div className="grid-container">
        <div className="illustration-panel">
          <h1>
            Manage <br />
            your life
          </h1>
        </div>
        <div className="login-panel">
          <header className="header-login">
            <div className="sidebar-logo">
              <Link to="/login">
                <span>S</span> Study Flow
              </Link>
            </div>
            <button
              className="sign-up"
              type="button"
              aria-controls="signup-section"
              aria-expanded={showSignup}
              onClick={() => setShowSignup((current) => !current)}
            >
              <i className="fa-solid fa-circle-user" aria-hidden="true"></i>
              <span>{showSignup ? "Sign In" : "Sign Up"}</span>
            </button>
          </header>

          {!showSignup && (
            <form className="sign-in-section entity-form" id="signin-section" aria-labelledby="signin-heading" noValidate ref={signinForm} onSubmit={handleSignin}>
              <h1 id="signin-heading">Sign In</h1>
              <div className="prompt">
                <input type="email" id="signin-email" name="email" autoComplete="email" placeholder="Email" aria-label="Email" required />
              </div>
              <FieldError errors={signinErrors.fields} name="email" />
              <div className="prompt">
                <input type="password" id="signin-password" name="password" autoComplete="current-password" placeholder="Password" aria-label="Password" required />
                <i className="fa-regular fa-eye-slash" aria-hidden="true"></i>
              </div>
              <FieldError errors={signinErrors.fields} name="password" />
              <p>Forgot Password?</p>
              {/* The whole styled bar acts as the submit button, not only the inner text. */}
              <div
                className="signin-button"
                onClick={(event) => !event.target.closest("button") && signinForm.current.requestSubmit()}
              >
                <i className="fa-solid fa-arrow-right-to-bracket" aria-hidden="true"></i>
                <button type="submit" disabled={busy}>
                  Sign In
                </button>
              </div>
              <p className="form-error" role="alert">
                {signinErrors.form}
              </p>
            </form>
          )}

          {showSignup && (
            <section className="sign-up-section" id="signup-section" aria-labelledby="signup-heading">
              <h1 id="signup-heading">Create your account</h1>
              <p className="signup-intro">Start organizing your study life with Study Flow.</p>
              <form className="signup-form entity-form" noValidate onSubmit={handleSignup}>
                <label htmlFor="signup-name">Full name</label>
                <input id="signup-name" name="name" type="text" autoComplete="name" placeholder="Your name" required maxLength={60} />
                <FieldError errors={signupErrors.fields} name="name" />

                <label htmlFor="signup-email">Email</label>
                <input id="signup-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={100} />
                <FieldError errors={signupErrors.fields} name="email" />

                <label htmlFor="signup-password">Password</label>
                <input id="signup-password" name="password" type="password" autoComplete="new-password" minLength={8} placeholder="At least 8 characters" required />
                <FieldError errors={signupErrors.fields} name="password" />

                <label htmlFor="signup-confirm-password">Confirm password</label>
                <input id="signup-confirm-password" name="confirm-password" type="password" autoComplete="new-password" placeholder="Enter your password again" required />
                <FieldError errors={signupErrors.fields} name="confirm-password" />

                <button className="signin-button signup-submit" type="submit" disabled={busy}>
                  <i className="fa-solid fa-user-plus" aria-hidden="true"></i>
                  Create account
                </button>
                <p className="form-error" role="alert">
                  {signupErrors.form}
                </p>
              </form>
              <p className="signup-switch">
                Already have an account?{" "}
                <button type="button" onClick={() => setShowSignup(false)}>
                  Sign in
                </button>
              </p>
            </section>
          )}

          <footer className="footer-login">
            <p>2025 Study Flow</p>
            <div className="footer-login-end">
              <p className="p-link">Contact Us</p>
              <div className="language-login">
                <p>English</p>
                <i className="fa-solid fa-chevron-down"></i>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
