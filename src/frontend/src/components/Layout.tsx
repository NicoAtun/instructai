import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Link, useLocation } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

const NAV_LINKS = [
  { label: "Work", to: "/work" },
  { label: "Solutions", to: "/solutions" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
] as const;

const FOOTER_LINKS = [
  { label: "Company Info", to: "/company-info" },
  { label: "Privacy", to: "/privacy" },
  { label: "Terms", to: "/terms" },
  { label: "Accessibility Statement", to: "/accessibility" },
] as const;

function Wordmark() {
  return (
    <Link
      to="/"
      data-ocid="nav.wordmark"
      className="font-display text-xl font-semibold tracking-tight text-foreground"
    >
      InstructAI
    </Link>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const location = useLocation();
  return (
    <nav
      aria-label="Primary"
      className="flex flex-col gap-1 md:flex-row md:items-center md:gap-1"
    >
      {NAV_LINKS.map((link) => {
        const active = location.pathname === link.to;
        return (
          <Link
            key={link.to}
            to={link.to}
            onClick={onNavigate}
            data-ocid={`nav.link.${link.label.toLowerCase()}`}
            aria-current={active ? "page" : undefined}
            className={cn(
              "min-h-touch-44 rounded-md px-3 py-2 text-sm font-medium transition-smooth md:min-h-0",
              active
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();

  // Close the mobile menu on route change.
  useEffect(() => {
    // Re-running this effect on every pathname change closes the menu.
    if (location.pathname) {
      setOpen(false);
    }
  }, [location.pathname]);

  // Close on Escape and restore focus to the toggle; trap focus within the
  // menu while it is open.
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (e.key === "Tab" && menuRef.current) {
        const focusables = menuRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    // Move focus into the menu when it opens.
    const t = window.setTimeout(() => {
      const first = menuRef.current?.querySelector<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      first?.focus();
    }, 0);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      window.clearTimeout(t);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 shadow-subtle backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Wordmark />

        <div className="hidden items-center gap-6 md:flex">
          <NavLinks />
          <Button asChild size="default" data-ocid="nav.cta.discuss">
            <Link to="/contact">Discuss a Video Project</Link>
          </Button>
        </div>

        <div className="md:hidden">
          <Button
            ref={toggleRef}
            variant="ghost"
            size="icon"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls={open ? menuId : undefined}
            data-ocid="nav.menu.toggle"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      {open && (
        <div
          ref={menuRef}
          id={menuId}
          className="border-t border-border bg-card md:hidden"
        >
          <div className="container flex flex-col gap-3 py-4">
            <NavLinks onNavigate={() => setOpen(false)} />
            <Button
              asChild
              className="w-full"
              data-ocid="nav.cta.discuss.mobile"
            >
              <Link to="/contact" onClick={() => setOpen(false)}>
                Discuss a Video Project
              </Link>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}

function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-border bg-secondary">
      <div className="container flex flex-col gap-8 py-12 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <Wordmark />
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Explainer videos for higher education — translating complex
            scholarship into clear, accessible films.
          </p>
        </div>

        <nav aria-label="Legal" className="flex flex-col gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Legal
          </h2>
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              data-ocid={`footer.link.${link.label.toLowerCase().replace(/\s+/g, "_")}`}
              className="min-h-touch-44 text-sm text-muted-foreground transition-smooth hover:text-foreground md:min-h-0"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="border-t border-border">
        <div className="container flex flex-col items-center justify-between gap-2 py-6 text-xs text-muted-foreground sm:flex-row">
          <p>&copy; {year} InstructAI. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const page = [...NAV_LINKS, ...FOOTER_LINKS].find(
    (link) => link.to === pathname,
  );
  const title =
    page?.label ?? (pathname.startsWith("/work/") ? "Case Study" : undefined);
  useLayoutEffect(() => {
    document.title = title
      ? `${title} | InstructAI`
      : "InstructAI — Explainer Videos for Higher Education";
  }, [title]);
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <a
        href="#main-content"
        data-ocid="nav.skip_to_content"
        className="skip-to-content"
      >
        Skip to content
      </a>
      <Header />
      <main id="main-content" className="flex-1 bg-background">
        {children}
      </main>
      <Footer />
    </div>
  );
}
