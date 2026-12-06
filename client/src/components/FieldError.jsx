// The message under an input. It stays in the page (empty) so the layout does not jump.
export default function FieldError({ errors, name }) {
  return <p className="field-error">{errors[name]}</p>;
}
