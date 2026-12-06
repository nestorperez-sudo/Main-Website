import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../api.js";

/*
 * useApi(path): loads GET /api<path> and gives back what every page needs:
 *
 *   const { data, loading, error, reload, setData } = useApi("/courses");
 *
 * It replaces the useState + useEffect + try/catch block that every page would
 * otherwise repeat for each resource. It runs again when `path` changes (the
 * search and filter values are part of the path) and when reload() is called.
 * Pass null to skip the request (for example while waiting for a user id).
 */
export function useApi(path) {
  const [state, setState] = useState({ data: null, loading: path !== null, error: null });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (path === null) {
      setState({ data: null, loading: false, error: null });
      return undefined;
    }

    // If the path changes (or the page closes) before the answer arrives,
    // the old answer must be ignored.
    let ignore = false;
    setState((previous) => ({ ...previous, loading: true, error: null }));

    apiRequest("GET", path)
      .then((data) => {
        if (!ignore) {
          setState({ data, loading: false, error: null });
        }
      })
      .catch((error) => {
        if (!ignore) {
          setState({ data: null, loading: false, error });
        }
      });

    return () => {
      ignore = true;
    };
  }, [path, version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);

  // Lets a page update the list after a save or a delete without asking the server again.
  const setData = useCallback(
    (update) =>
      setState((previous) => ({
        ...previous,
        data: typeof update === "function" ? update(previous.data) : update,
      })),
    []
  );

  return { data: state.data, loading: state.loading, error: state.error, reload, setData };
}
