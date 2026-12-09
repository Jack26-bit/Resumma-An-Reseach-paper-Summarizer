import { useId, type TextareaHTMLAttributes } from "react";
import { controlClassName, fieldIds, FieldShell } from "./FieldShell";

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export function Textarea({
  label,
  hint,
  error,
  id,
  rows = 4,
  className,
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const { hintId, errorId, describedBy } = fieldIds(textareaId, hint, error);

  return (
    <FieldShell
      htmlFor={textareaId}
      label={label}
      hint={hint}
      error={error}
      hintId={hintId}
      errorId={errorId}
    >
      <textarea
        id={textareaId}
        rows={rows}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        className={controlClassName(Boolean(error), `resize-y ${className ?? ""}`)}
        {...props}
      />
    </FieldShell>
  );
}
