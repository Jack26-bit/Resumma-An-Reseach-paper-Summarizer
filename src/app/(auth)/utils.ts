/** State returned by sign-in and sign-up server actions. */
export type AuthFormState = {
  error?: string;
  info?: string;
  email?: string;
};

/**
 * Normalizes a `next` redirect parameter to a safe internal path.
 * Rejects protocol-relative URLs, backslashes, or external URLs.
 */
export function sanitizeNextPath(next: unknown): string {
  if (typeof next !== "string") {
    return "/library";
  }
  const trimmed = next.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\")
  ) {
    return "/library";
  }
  return trimmed;
}

/** Maps Supabase Auth errors into plain-language reader-facing messages. */
export function mapAuthError(error: {
  code?: string;
  message?: string;
  status?: number;
}): string {
  const code = error.code ?? "";
  const message = (error.message ?? "").toLowerCase();

  if (
    code === "invalid_credentials" ||
    message.includes("invalid login credentials")
  ) {
    return "That email and password don\u2019t match.";
  }

  if (
    code === "email_not_confirmed" ||
    message.includes("email not confirmed")
  ) {
    return "Please confirm your email address before signing in.";
  }

  if (
    code === "user_already_exists" ||
    code === "email_exists" ||
    message.includes("already registered") ||
    message.includes("already exists")
  ) {
    return "An account with that email already exists. Try signing in instead.";
  }

  if (
    code === "weak_password" ||
    message.includes("password should be at least")
  ) {
    return "Please choose a password with at least 8 characters.";
  }

  if (
    code === "validation_failed" ||
    message.includes("unable to validate email") ||
    message.includes("invalid format")
  ) {
    return "Please enter a valid email address.";
  }

  if (
    error.status === 429 ||
    code === "over_request_rate_limit" ||
    code === "over_email_send_rate_limit" ||
    message.includes("rate limit")
  ) {
    return "Too many attempts right now. Please wait a moment and try again.";
  }

  return "Something went wrong while signing in. Please try again.";
}
