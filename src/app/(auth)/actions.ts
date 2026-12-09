"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { type AuthFormState, mapAuthError, sanitizeNextPath } from "./utils";

/** Signs an existing reader in with email and password. */
export async function signInAction(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const nextPath = sanitizeNextPath(formData.get("next"));

  if (!email || !password) {
    return {
      error: "Please enter both your email and password.",
      email,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return {
      error: mapAuthError(error),
      email,
    };
  }

  revalidatePath("/", "layout");
  redirect(nextPath);
}

/** Creates a new reader account with email and password. */
export async function signUpAction(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const nextPath = sanitizeNextPath(formData.get("next"));

  if (!email) {
    return {
      error: "Please enter your email address.",
      email,
    };
  }

  if (password.length < 8) {
    return {
      error: "Please choose a password with at least 8 characters.",
      email,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    return {
      error: mapAuthError(error),
      email,
    };
  }

  if (!data.session) {
    return {
      info: "Account created. Check your email for a confirmation link, then sign in.",
      email,
    };
  }

  revalidatePath("/", "layout");
  redirect(nextPath);
}

/** Signs the current reader out and returns to the sign-in card. */
export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
