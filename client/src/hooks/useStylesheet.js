import { useEffect } from "react";

/*
 * Loads a stylesheet while a component is on screen and removes it when the
 * component goes away. The login page (login.css) and the app pages
 * (styles.css) both style body, a, h1 and .sidebar-logo, so they must never be
 * loaded together.
 */
export function useStylesheet(href) {
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.append(link);
    return () => link.remove();
  }, [href]);
}
