import { useEffect, useRef } from "react";

/*
 * A native <dialog> opened with showModal(). The children are only drawn while
 * it is open, so every form starts fresh each time the dialog opens.
 */
export default function Dialog({ open, onClose, labelledBy, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="course-detail-dialog"
      aria-labelledby={labelledBy}
      onClose={onClose}
      // A click on the dark backdrop (outside the content) closes the dialog.
      onClick={(event) => {
        if (event.target === ref.current) {
          onClose();
        }
      }}
    >
      {open ? children : null}
    </dialog>
  );
}
