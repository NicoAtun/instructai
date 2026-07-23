import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Link } from "@tanstack/react-router";
import { Loader2, LockKeyhole } from "lucide-react";

/**
 * Guards the /admin route. Public visitors are never required to sign in to
 * browse the public site, but the admin area requires an authenticated
 * Internet Identity session. While the identity is initializing we show a
 * loading state; if the visitor is not authenticated we show a sign-in
 * prompt instead of the protected page body.
 */
export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isInitializing, login, isLoggingIn } =
    useInternetIdentity();

  if (isInitializing) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="size-6 animate-spin" aria-hidden />
          <p className="text-sm">Verifying session…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center py-16">
        <div className="mx-auto flex max-w-md flex-col items-center gap-5 rounded-lg border border-border bg-card p-8 text-center shadow-subtle">
          <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-foreground">
            <LockKeyhole className="size-6" aria-hidden />
          </span>
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-semibold text-foreground">
              Admin access required
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              This area is restricted to InstructAI administrators. Sign in to
              manage site settings and review contact leads.
            </p>
          </div>
          <Button
            onClick={login}
            disabled={isLoggingIn}
            data-ocid="admin.signin.button"
            className="w-full"
          >
            {isLoggingIn ? "Signing in…" : "Sign in"}
          </Button>
          <Link
            to="/"
            data-ocid="admin.back.home"
            className="text-sm text-muted-foreground transition-smooth hover:text-foreground"
          >
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
