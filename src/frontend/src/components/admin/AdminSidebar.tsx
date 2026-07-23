import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Link, useLocation } from "@tanstack/react-router";
import {
  BookOpen,
  Building2,
  CalendarClock,
  LayoutDashboard,
  Mail,
  Megaphone,
  MessageSquare,
  Plug,
  Settings,
  Users,
  X,
} from "lucide-react";
import { type ComponentType, useEffect } from "react";

export interface AdminNavItem {
  label: string;
  to: string;
  icon: ComponentType<{ className?: string }>;
  // Match function: returns true if this item is active for the given path.
  match: (pathname: string) => boolean;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    label: "Dashboard",
    to: "/admin/dashboard",
    icon: LayoutDashboard,
    match: (p) => p === "/admin" || p === "/admin/dashboard",
  },
  {
    label: "Leads",
    to: "/admin/leads",
    icon: MessageSquare,
    match: (p) => p === "/admin/leads",
  },
  {
    label: "Institutions",
    to: "/admin/institutions",
    icon: Building2,
    match: (p) => p.startsWith("/admin/institutions"),
  },
  {
    label: "Contacts",
    to: "/admin/contacts",
    icon: Users,
    match: (p) => p.startsWith("/admin/contacts"),
  },
  {
    label: "Projects",
    to: "/admin/projects",
    icon: CalendarClock,
    match: (p) => p.startsWith("/admin/projects"),
  },
  {
    label: "Case Studies",
    to: "/admin/case-studies",
    icon: BookOpen,
    match: (p) => p.startsWith("/admin/case-studies"),
  },
  {
    label: "Communication History",
    to: "/admin/communications",
    icon: MessageSquare,
    match: (p) => p === "/admin/communications",
  },
  {
    label: "Email Settings",
    to: "/admin/email-settings",
    icon: Mail,
    match: (p) => p === "/admin/email-settings",
  },
  {
    label: "HubSpot Integration",
    to: "/admin/hubspot",
    icon: Plug,
    match: (p) => p === "/admin/hubspot",
  },
  {
    label: "Newsletter Campaigns",
    to: "/admin/newsletter",
    icon: Megaphone,
    match: (p) => p.startsWith("/admin/newsletter"),
  },
  {
    label: "Site Settings",
    to: "/admin/site-settings",
    icon: Settings,
    match: (p) => p === "/admin/site-settings",
  },
];

interface AdminSidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function AdminSidebar({ mobileOpen, onMobileClose }: AdminSidebarProps) {
  const location = useLocation();
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal().toText();

  // Close the mobile drawer on route change.
  useEffect(() => {
    // Reading location.pathname keeps this effect re-fired on every route
    // change so the mobile drawer closes after navigation.
    if (location.pathname) {
      onMobileClose();
    }
  }, [location.pathname, onMobileClose]);

  // Lock body scroll while the mobile drawer is open.
  useEffect(() => {
    if (!mobileOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [mobileOpen]);

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-foreground/30 backdrop-blur-sm lg:hidden"
          aria-hidden
          onClick={onMobileClose}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onMobileClose();
            }
          }}
          role="button"
          tabIndex={0}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-card transition-smooth lg:static lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
        data-ocid="admin.sidebar"
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-5">
          <Link
            to="/admin/dashboard"
            className="font-display text-lg font-semibold tracking-tight text-foreground"
            data-ocid="admin.sidebar.wordmark"
          >
            InstructAI
            <span className="ml-2 text-xs font-body font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Admin
            </span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Close navigation"
            onClick={onMobileClose}
            data-ocid="admin.sidebar.close_button"
          >
            <X className="size-5" aria-hidden />
          </Button>
        </div>

        <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {ADMIN_NAV_ITEMS.map((item) => {
              const active = item.match(location.pathname);
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    aria-current={active ? "page" : undefined}
                    data-ocid={`admin.sidebar.link.${item.label.toLowerCase().replace(/\s+/g, "_")}`}
                    className={cn(
                      "relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-smooth",
                      active
                        ? "bg-admin-active text-admin-active-foreground"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                    )}
                  >
                    {active && (
                      <span
                        className="absolute left-0 top-1/2 h-6 w-0.5 -translate-y-1/2 rounded-r bg-admin-active-indicator"
                        aria-hidden
                      />
                    )}
                    <Icon className="size-4 shrink-0" aria-hidden />
                    <span className="truncate">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {principal && (
          <div className="border-t border-border px-5 py-4">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Signed in
            </p>
            <p
              className="mt-1 break-all font-mono text-xs text-muted-foreground"
              title={principal}
            >
              {principal}
            </p>
          </div>
        )}
      </aside>
    </>
  );
}
