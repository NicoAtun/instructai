import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Outlet } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useState } from "react";

/**
 * Admin layout. Wraps the protected admin area in <ProtectedRoute>, renders
 * the fixed left sidebar, and yields to nested admin routes via <Outlet/>.
 * Public visitors see the sign-in prompt from ProtectedRoute; authenticated
 * administrators see the sidebar + the active child route.
 */
export function Admin() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <ProtectedRoute>
      <div className="flex min-h-dvh bg-background" data-ocid="admin.layout">
        <AdminSidebar
          mobileOpen={mobileOpen}
          onMobileClose={() => setMobileOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Mobile top bar with menu toggle */}
          <div className="flex h-14 items-center gap-3 border-b border-border bg-card px-4 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="flex size-9 items-center justify-center rounded-md text-muted-foreground transition-smooth hover:bg-secondary hover:text-foreground"
              data-ocid="admin.menu.open_button"
            >
              <Menu className="size-5" aria-hidden />
            </button>
            <span className="font-display text-base font-semibold tracking-tight text-foreground">
              InstructAI{" "}
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                Admin
              </span>
            </span>
          </div>

          <main
            className="flex-1 overflow-x-hidden bg-background"
            data-ocid="admin.main"
          >
            <Outlet />
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
