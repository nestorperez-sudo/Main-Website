import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { OptionsProvider } from "./context/OptionsContext.jsx";

// The stylesheets (styles.css for the app, login.css for the login page) are
// loaded by the components that need them: see hooks/useStylesheet.js.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <OptionsProvider>
          <App />
        </OptionsProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
