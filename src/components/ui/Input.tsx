import { useId, type InputHTMLAttributes } from "react";
import { controlClassName, fieldIds, FieldShell } from "./FieldShell";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export function Input({
  label,
  hint,
  error,
  id,
  className,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const { hintId, errorId, describedBy } = fieldIds(inputId, hint, error);

  return (
    <FieldShell
      htmlFor={inputId}
      label={label}
      hint={hint}
      error={error}
      hintId={hintId}
      errorId={errorId}
    >
      <input
        id={inputId}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        className={controlClassName(Boolean(error), className)}
        {...props}
      />
    </FieldShell>
  );
}
