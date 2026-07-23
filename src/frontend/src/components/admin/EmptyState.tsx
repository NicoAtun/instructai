import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ComponentType } from "react";

interface EmptyStateProps {
  /** Lucide icon component shown in the circular badge. */
  icon: ComponentType<{ className?: string }>;
  /** Headline message, e.g. "No institutions yet". */
  headline: string;
  /** Supporting description shown beneath the headline. */
  description?: string;
  /** Primary action button label. */
  actionLabel?: string;
  /** Primary action handler. */
  onAction?: () => void;
  /** data-ocid for the action button. */
  actionDataOcid?: string;
  /** Optional className override for the container. */
  className?: string;
  /** data-ocid for the empty state container. */
  dataOcid?: string;
}

/**
 * Reusable empty state with an icon badge, headline, supporting description,
 * and an optional primary action button. Used across admin list views when a
 * collection has no records (or no records match the active filters).
 */
export function EmptyState({
  icon: Icon,
  headline,
  description,
  actionLabel,
  onAction,
  actionDataOcid,
  className,
  dataOcid = "admin.empty_state",
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-secondary/30 px-6 py-12 text-center",
        className,
      )}
      data-ocid={dataOcid}
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-card text-muted-foreground shadow-subtle">
        <Icon className="size-6" aria-hidden />
      </span>
      <div className="space-y-1">
        <p className="font-medium text-foreground">{headline}</p>
        {description && (
          <p className="mx-auto max-w-sm text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {actionLabel && onAction && (
        <Button
          type="button"
          size="sm"
          onClick={onAction}
          data-ocid={actionDataOcid ?? `${dataOcid}.action_button`}
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
