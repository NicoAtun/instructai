import { cn } from "@/lib/utils";

interface PageHeaderProps {
  as?: "h1" | "h2";
  eyebrow?: string;
  title: string;
  description?: string;
  className?: string;
}

export function PageHeader({
  as: Heading = "h1",
  eyebrow,
  title,
  description,
  className,
}: PageHeaderProps) {
  return (
    <header className={cn("mx-auto max-w-3xl text-center", className)}>
      {eyebrow && (
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          {eyebrow}
        </p>
      )}
      <Heading className="font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
        {title}
      </Heading>
      {description && (
        <p className="mt-5 text-lg leading-relaxed text-muted-foreground text-balance">
          {description}
        </p>
      )}
    </header>
  );
}

interface PlaceholderProps {
  eyebrow: string;
  title: string;
  description: string;
}

/**
 * Placeholder page body used by routes whose full content will be built in
 * subsequent tasks. Renders an intentional, finished-looking section so the
 * app never shows a blank screen.
 */
export function PlaceholderPage({
  eyebrow,
  title,
  description,
}: PlaceholderProps) {
  return (
    <section className="container py-24 sm:py-32">
      <PageHeader eyebrow={eyebrow} title={title} description={description} />
      <div className="mx-auto mt-12 max-w-2xl rounded-lg border border-dashed border-border bg-card/50 p-8 text-center">
        <p className="text-sm text-muted-foreground">
          Full page content coming soon.
        </p>
      </div>
    </section>
  );
}
