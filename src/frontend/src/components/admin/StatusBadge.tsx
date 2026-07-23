import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type BadgeTone =
  | "neutral"
  | "info"
  | "warning"
  | "success"
  | "muted"
  | "danger";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "border-border bg-secondary text-secondary-foreground",
  info: "border-accent/30 bg-accent/10 text-accent",
  warning: "border-warning/30 bg-warning/10 text-warning-foreground",
  success: "border-success/30 bg-success/10 text-success",
  muted: "border-border bg-muted text-muted-foreground",
  danger: "border-destructive/30 bg-destructive/10 text-destructive",
};

interface StatusBadgeProps {
  tone?: BadgeTone;
  children: React.ReactNode;
  dataOcid?: string;
  className?: string;
}

export function StatusBadge({
  tone = "neutral",
  children,
  dataOcid,
  className,
}: StatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(TONE_CLASSES[tone], className)}
      data-ocid={dataOcid}
    >
      {children}
    </Badge>
  );
}
