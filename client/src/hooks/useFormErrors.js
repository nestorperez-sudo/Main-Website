import { useCallback, useState } from "react";

/*
 * Holds the error messages of one form:
 *   fields: { title: "This field is required." }   shown under each input
 *   form:   "Could not reach the server."          shown once, at the bottom
 *
 *   const { fields, form, clear, showFields, showApiError } = useFormErrors();
 */
export function useFormErrors() {
  const [errors, setErrors] = useState({ fields: {}, form: "" });

  const clear = useCallback(() => setErrors({ fields: {}, form: "" }), []);

  // fields: { name: message } (the browser's own validation messages)
  const showFields = useCallback((fields) => setErrors({ fields, form: "" }), []);

  // After a failed request: a 400 goes next to the fields, anything else at the bottom.
  const showApiError = useCallback((error) => {
    if (error.status === 400 && error.errors?.length > 0) {
      setErrors({
        fields: Object.fromEntries(error.errors.map(({ field, message }) => [field, message])),
        form: "",
      });
    } else {
      setErrors({ fields: {}, form: error.message });
    }
  }, []);

  return { fields: errors.fields, form: errors.form, clear, showFields, showApiError };
}

// Client-side check before sending: uses the HTML rules written on each input
// (required, min, max, maxlength, pattern...), which mirror the API validators.
// Returns { fieldName: message } with only the fields that failed.
export function checkForm(formElement) {
  const errors = {};
  Array.from(formElement.elements).forEach((element) => {
    if (element.name && element.willValidate && !element.checkValidity() && !(element.name in errors)) {
      errors[element.name] = element.validationMessage;
    }
  });
  return errors;
}
