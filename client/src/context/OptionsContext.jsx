import { createContext, useContext } from "react";
import { useApi } from "../hooks/useApi.js";

/*
 * Every <select> list (semesters, colours, task types, priorities...) comes
 * from GET /api/options, so the client hard-codes none. It is loaded once for
 * the whole app:  const { options } = useOptions();  options.semesters -> [{ value, label }]
 */
const OptionsContext = createContext(null);

export function OptionsProvider({ children }) {
  const { data, loading, error } = useApi("/options");
  return <OptionsContext.Provider value={{ options: data, loading, error }}>{children}</OptionsContext.Provider>;
}

export function useOptions() {
  const context = useContext(OptionsContext);
  if (!context) {
    throw new Error("useOptions must be used inside <OptionsProvider>.");
  }
  return context;
}

// <option> elements for one of the lists; empty while the list is still loading.
export function OptionList({ items }) {
  return (items ?? []).map((item) => (
    <option key={item.value} value={item.value}>
      {item.label}
    </option>
  ));
}
