/** Moves focus to the first invalid input after React has rendered the error state. */
export function focusFirstInvalid(form: HTMLFormElement | null) {
  requestAnimationFrame(() => {
    form?.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus();
  });
}
