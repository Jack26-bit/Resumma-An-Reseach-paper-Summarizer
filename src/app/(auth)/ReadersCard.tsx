"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  Button,
  Eyebrow,
  Input,
  Note,
  Rule,
  Skeleton,
  buttonClassName,
} from "@/components/ui";
import { SITE } from "@/lib/site";
import { signInAction, signUpAction } from "./actions";
import type { AuthFormState } from "./utils";

export interface ReadersCardProps {
  mode: "login" | "signup";
  nextPath: string;
}

const INITIAL_STATE: AuthFormState = {};

/** Centred 420px reader's card for email + password sign-in and sign-up. */
export function ReadersCard({ mode, nextPath }: ReadersCardProps) {
  const isLogin = mode === "login";
  const action = isLogin ? signInAction : signUpAction;
  const [state, formAction, isPending] = useActionState(action, INITIAL_STATE);

  const otherPath = isLogin ? "/signup" : "/login";
  const otherHref =
    nextPath && nextPath !== "/library"
      ? `${otherPath}?next=${encodeURIComponent(nextPath)}`
      : otherPath;

  return (
    <section className="mx-auto flex min-h-[calc(100dvh-10rem)] max-w-[1200px] items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-[420px] rounded-[var(--radius-2)] border border-rule bg-surface p-6 sm:p-8">
        <div className="flex flex-col gap-3">
          <span className="font-display text-[28px] leading-none tracking-[-0.01em] text-ink">
            {SITE.name}
          </span>
          <Eyebrow index="§" label="READER'S CARD" />
          <h1 className="t-heading mt-1 text-ink">
            {isLogin ? "Sign in to your desk" : "Open a reader\u2019s card"}
          </h1>
        </div>

        <Rule className="my-5" />

        {state.error ? (
          <Note
            variant="error"
            title={isLogin ? "Could not sign in" : "Could not create card"}
            className="mb-5"
          >
            {state.error}
          </Note>
        ) : null}

        {state.info ? (
          <Note
            variant="info"
            title="Check your inbox"
            className="mb-5"
          >
            {state.info}
          </Note>
        ) : null}

        <form action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="next" value={nextPath} />

          <Input
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={state.email ?? ""}
            placeholder="reader@university.edu"
            required
          />

          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete={isLogin ? "current-password" : "new-password"}
            hint={isLogin ? undefined : "At least 8 characters."}
            minLength={isLogin ? undefined : 8}
            required
          />

          <Button
            type="submit"
            variant="primary"
            arrow
            loading={isPending}
            className="mt-2 w-full"
          >
            {isLogin ? "Sign in" : "Create card"}
          </Button>
        </form>

        <Rule className="my-5" />

        <div className="flex flex-wrap items-center justify-between gap-2 text-[0.875rem] text-graphite">
          <span>
            {isLogin ? "New to the reading room?" : "Already have a card?"}
          </span>
          <Link
            href={otherHref}
            className={buttonClassName({ variant: "quiet", size: "sm" })}
          >
            {isLogin ? "Create a card" : "Sign in"}
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Loading placeholder matching the Reader's Card footprint during Suspense streaming. */
export function ReadersCardSkeleton() {
  return (
    <section className="mx-auto flex min-h-[calc(100dvh-10rem)] max-w-[1200px] items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-[420px] rounded-[var(--radius-2)] border border-rule bg-surface p-6 sm:p-8">
        <div className="flex flex-col gap-3">
          <Skeleton className="h-7 w-28" />
          <Skeleton className="h-4 w-36" />
          <Skeleton className="mt-1 h-7 w-52" />
        </div>
        <Rule className="my-5" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="mt-2 h-10 w-full" />
        </div>
      </div>
    </section>
  );
}
