import { useEffect, useRef } from 'react';
import { Button } from './Button';
import styles from './ConfirmDialog.module.css';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  text: string;
  confirmLabel: string;
  cancelLabel: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Confirmation bottom sheet (Figma 5.5) on the native modal <dialog>: focus trap, Esc and the
 * backdrop come from the browser; a click on the backdrop cancels.
 */
export function ConfirmDialog({ open, title, text, confirmLabel, cancelLabel, busy, onConfirm, onCancel }: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={styles.sheet}
      aria-labelledby="confirm-dialog-title"
      onCancel={(event) => {
        event.preventDefault(); // Esc: let React state close it
        if (!busy) onCancel();
      }}
      onClick={(event) => {
        // The <dialog> box is the sheet's content; a click that lands on the dialog itself is the backdrop.
        if (event.target === event.currentTarget && !busy) onCancel();
      }}
    >
      <div className={styles.content}>
        <span className={styles.handle} aria-hidden="true" />
        <h2 id="confirm-dialog-title" className={`${styles.title} t-h2`}>
          {title}
        </h2>
        <p className={`${styles.text} t-body muted`}>{text}</p>
        <div className={styles.actions}>
          <Button onClick={onConfirm} loading={busy}>
            {confirmLabel}
          </Button>
          <Button variant="secondary" onClick={onCancel} disabled={busy}>
            {cancelLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
