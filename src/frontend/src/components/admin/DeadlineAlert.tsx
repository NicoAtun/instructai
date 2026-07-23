import { cn } from "@/lib/utils";
import { AlertTriangle, CalendarClock, CalendarPlus } from "lucide-react";
import { type ComponentType, useMemo } from "react";

export type UrgencyTier = "urgent" | "soon" | "future" | "none";

interface DeadlineAlertProps {
  /** Deadline as epoch milliseconds (bigint from backend) or null. */
  deadline: bigint | null | undefined;
  /** Human label for what the deadline refers to (e.g. "Review deadline"). */
  label: string;
  /** Optional secondary description shown beneath the label. */
  description?: string;
  className?: string;
  dataOcid?: string;
}

const DAY_MS = 86_400_000;

function computeTier(deadlineMs: number): UrgencyTier {
  const now = Date.now();
  const diff = deadlineMs - now;
  if (diff < 0) return "urgent"; // overdue
  if (diff <= 3 * DAY_MS) return "urgent"; // within 3 days
  if (diff <= 14 * DAY_MS) return "soon"; // within 2 weeks
  return "future";
}

const TIER_CONFIG: Record<
  UrgencyTier,
  {
    container: string;
    icon: ComponentType<{ className?: string }>;
    iconClass: string;
    label: string;
    showPulse: boolean;
  }
> = {
  urgent: {
    container: "border-alert-urgent/30 bg-alert-urgent/10",
    icon: AlertTriangle,
    iconClass: "text-alert-urgent",
    label: "Urgent",
    showPulse: true,
  },
  soon: {
    container: "border-alert-soon/30 bg-alert-soon/10",
    icon: CalendarClock,
    iconClass: "text-alert-soon-foreground",
    label: "Approaching",
    showPulse: false,
  },
  future: {
    container: "border-alert-future/30 bg-alert-future/10",
    icon: CalendarPlus,
    iconClass: "text-alert-future-foreground",
    label: "Upcoming",
    showPulse: false,
  },
  none: {
    container: "border-border bg-secondary/30",
    icon: CalendarPlus,
    iconClass: "text-muted-foreground",
    label: "No deadline",
    showPulse: false,
  },
};

function formatDeadline(ms: number): string {
  return new Date(ms).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function relativeDays(ms: number): string {
  const now = Date.now();
  const diffDays = Math.round((ms - now) / DAY_MS);
  if (diffDays === 0) return "today";
  if (diffDays < 0)
    return `${Math.abs(diffDays)} day${Math.abs(diffDays) === 1 ? "" : "s"} overdue`;
  if (diffDays === 1) return "tomorrow";
  return `in ${diffDays} days`;
}

/**
 * Tinted-fill alert for a single deadline. Computes an urgency tier from the
 * deadline date and renders the matching tinted band (urgent/soon/future).
 * Only the urgent tier's indicator dot uses animate-pulse-soft.
 */
export function DeadlineAlert({
  deadline,
  label,
  description,
  className,
  dataOcid = "admin.deadline_alert",
}: DeadlineAlertProps) {
  const { tier, ms } = useMemo(() => {
    if (deadline === null || deadline === undefined) {
      return { tier: "none" as UrgencyTier, ms: null };
    }
    const n = Number(deadline);
    return { tier: computeTier(n), ms: n };
  }, [deadline]);

  const config = TIER_CONFIG[tier];
  const Icon = config.icon;

  return (
    <output
      className={cn(
        "flex items-start gap-3 rounded-lg border px-4 py-3",
        config.container,
        className,
      )}
      data-ocid={dataOcid}
    >
      <span className="relative mt-0.5 flex size-5 shrink-0 items-center justify-center">
        {config.showPulse && (
          <span
            className="absolute inline-flex size-full animate-pulse-soft rounded-full bg-alert-urgent/40"
            aria-hidden
          />
        )}
        <Icon className={cn("relative size-5", config.iconClass)} aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <p className="text-sm font-semibold text-foreground">{label}</p>
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {config.label}
          </span>
        </div>
        {description && (
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
        {ms !== null && (
          <p className="mt-1 text-xs text-muted-foreground">
            <time
              dateTime={new Date(ms).toISOString()}
              className="text-tabular"
            >
              {formatDeadline(ms)}
            </time>
            <span className="mx-1.5" aria-hidden>
              ·
            </span>
            <span>{relativeDays(ms)}</span>
          </p>
        )}
      </div>
    </output>
  );
}
