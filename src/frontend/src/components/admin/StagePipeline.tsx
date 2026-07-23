import { cn } from "@/lib/utils";
import { ProjectStage } from "@/types";
import { Check } from "lucide-react";
import { Fragment } from "react";

/**
 * Ordered pipeline stages. Mirrors the ProjectStage enum progression used by
 * the backend. Archived is intentionally excluded from the visual track.
 */
const PIPELINE_STAGES: { stage: ProjectStage; label: string }[] = [
  { stage: ProjectStage.Intake, label: "Intake" },
  {
    stage: ProjectStage.SourceMaterialsRequested,
    label: "Source materials requested",
  },
  {
    stage: ProjectStage.SourceMaterialsReceived,
    label: "Source materials received",
  },
  { stage: ProjectStage.ScriptDevelopment, label: "Script development" },
  { stage: ProjectStage.ClientScriptReview, label: "Client script review" },
  { stage: ProjectStage.Production, label: "Production" },
  { stage: ProjectStage.ClientVideoReview, label: "Client video review" },
  { stage: ProjectStage.Revision, label: "Revision" },
  { stage: ProjectStage.FinalApproval, label: "Final approval" },
  { stage: ProjectStage.Delivered, label: "Delivered" },
  { stage: ProjectStage.Published, label: "Published" },
  { stage: ProjectStage.UpdateOrRenewalDue, label: "Update or renewal due" },
];

interface StagePipelineProps {
  currentStage: ProjectStage;
  className?: string;
  dataOcid?: string;
}

/**
 * 13-stage hairline track with rounded nodes. Complete stages use navy
 * (--stage-complete), the current stage uses blue + ring-2
 * (--stage-current), and pending stages use light grey (--stage-pending).
 * Stage labels appear below each node and are always visible (not hover-only)
 * to keep the pipeline legible on touch and assistive-tech contexts.
 */
export function StagePipeline({
  currentStage,
  className,
  dataOcid = "admin.stage_pipeline",
}: StagePipelineProps) {
  const currentIndex = PIPELINE_STAGES.findIndex(
    (s) => s.stage === currentStage,
  );

  return (
    <ol
      className={cn("flex flex-col gap-0", className)}
      data-ocid={dataOcid}
      aria-label="Project stage pipeline"
    >
      {PIPELINE_STAGES.map((item, i) => {
        const done = i < currentIndex;
        const current = i === currentIndex;
        const isLast = i === PIPELINE_STAGES.length - 1;
        return (
          <li
            key={item.stage}
            className="relative flex items-start gap-3 pb-4 last:pb-0"
            data-ocid={`${dataOcid}.item.${i + 1}`}
          >
            {/* Vertical connector */}
            {!isLast && (
              <span
                className={cn(
                  "absolute left-[0.8125rem] top-5 h-[calc(100%-0.5rem)] w-0.5",
                  done
                    ? "bg-stage-complete"
                    : current
                      ? "bg-gradient-to-b from-stage-current to-stage-track"
                      : "bg-stage-track",
                )}
                aria-hidden
              />
            )}

            {/* Node */}
            <span
              className={cn(
                "relative z-10 flex size-[1.625rem] shrink-0 items-center justify-center rounded-full border-2 transition-smooth",
                done &&
                  "border-stage-complete bg-stage-complete text-stage-complete-foreground",
                current &&
                  "border-stage-current bg-stage-current text-stage-current-foreground ring-2 ring-stage-current/30 ring-offset-2 ring-offset-background",
                !done &&
                  !current &&
                  "border-stage-pending bg-stage-pending text-stage-pending-foreground",
              )}
              aria-hidden
            >
              {done ? (
                <Check className="size-3.5" strokeWidth={3} />
              ) : current ? (
                <span className="size-1.5 rounded-full bg-stage-current-foreground" />
              ) : (
                <span className="size-1.5 rounded-full bg-stage-pending-foreground/50" />
              )}
            </span>

            {/* Label */}
            <div className="flex flex-col gap-0.5 pt-1.5">
              <span
                className={cn(
                  "text-xs font-medium leading-tight",
                  current
                    ? "text-foreground"
                    : done
                      ? "text-foreground"
                      : "text-muted-foreground",
                )}
              >
                {item.label}
              </span>
              <span className="text-[0.6875rem] uppercase tracking-wide text-muted-foreground">
                {done ? "Complete" : current ? "In progress" : "Pending"}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Compact horizontal variant of the pipeline — a single hairline track with
 * rounded nodes. Useful in dense table rows or card headers where vertical
 * space is constrained. Labels appear on hover via a title attribute.
 */
export function StagePipelineCompact({
  currentStage,
  className,
  dataOcid = "admin.stage_pipeline_compact",
}: StagePipelineProps) {
  const currentIndex = PIPELINE_STAGES.findIndex(
    (s) => s.stage === currentStage,
  );

  return (
    <div
      className={cn("flex items-center", className)}
      data-ocid={dataOcid}
      role="img"
      aria-label={`Project stage: ${PIPELINE_STAGES[currentIndex]?.label ?? currentStage}`}
    >
      {PIPELINE_STAGES.map((item, i) => {
        const done = i < currentIndex;
        const current = i === currentIndex;
        return (
          <Fragment key={item.stage}>
            {i > 0 && (
              <span
                className={cn(
                  "h-0.5 flex-1",
                  done ? "bg-stage-complete" : "bg-stage-track",
                )}
                aria-hidden
              />
            )}
            <span
              title={item.label}
              className={cn(
                "size-2.5 shrink-0 rounded-full transition-smooth",
                done && "bg-stage-complete",
                current &&
                  "bg-stage-current ring-2 ring-stage-current/30 ring-offset-1 ring-offset-background",
                !done && !current && "bg-stage-pending",
              )}
              data-ocid={`${dataOcid}.node.${i + 1}`}
            />
          </Fragment>
        );
      })}
    </div>
  );
}
