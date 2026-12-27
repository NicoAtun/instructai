import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Skeleton } from "@/components/ui/skeleton";
import { useCaseStudy } from "@/hooks/useQueries";
import { getYouTubeEmbedUrl } from "@/lib/youtube";
import type { CaseStudy } from "@/types";
import { ClaimVerificationStatus } from "@/types";
import { Link, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  Captions,
  ChevronDown,
  ExternalLink,
  FileText,
  GraduationCap,
  MapPin,
  PlayCircle,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";

// Verification label for the qualified result. Mirrors the config used on the
// Work page so the two surfaces stay visually consistent. When the status is
// Unverified the qualified result is hidden entirely (never publish unverified
// metrics).
const VERIFICATION_LABEL_CONFIG: Record<
  Exclude<ClaimVerificationStatus, typeof ClaimVerificationStatus.Unverified>,
  { label: string; className: string }
> = {
  [ClaimVerificationStatus.ClientReported]: {
    label: "Client-reported outcome",
    className: "bg-secondary text-muted-foreground border-border",
  },
  [ClaimVerificationStatus.InternallyVerified]: {
    label: "Internally verified outcome",
    className: "bg-accent/15 text-accent border-accent/30",
  },
  [ClaimVerificationStatus.ClientVerified]: {
    label: "Client-verified outcome",
    className: "bg-success/15 text-foreground border-success/30",
  },
  [ClaimVerificationStatus.ThirdPartyVerified]: {
    label: "Third-party verified outcome",
    className: "bg-success/15 text-foreground border-success/30",
  },
};

function MetaItem({
  icon,
  label,
  value,
  ocid,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  ocid: string;
}) {
  return (
    <div className="flex flex-col gap-1" data-ocid={ocid}>
      <dt className="inline-flex items-center gap-1.5 text-[0.7rem] font-semibold uppercase tracking-wider text-muted-foreground">
        <span className="text-accent" aria-hidden="true">
          {icon}
        </span>
        {label}
      </dt>
      <dd className="text-sm leading-relaxed text-foreground/90">{value}</dd>
    </div>
  );
}

function CaseStudyDetailSkeleton() {
  return (
    <div
      className="container py-16 sm:py-20"
      data-ocid="case_study.loading_state"
    >
      <Skeleton className="h-4 w-24" />
      <div className="mt-6">
        <Skeleton className="h-9 w-2/3" />
        <Skeleton className="mt-2 h-5 w-1/3" />
      </div>
      <Skeleton className="mt-8 aspect-[16/9] w-full rounded-xl" />
      <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-2">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
      <Skeleton className="mt-8 h-24 w-full" />
    </div>
  );
}

function NotAvailable() {
  return (
    <section
      className="container flex min-h-[60vh] flex-col items-center justify-center py-24 text-center"
      data-ocid="case_study.not_available"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
        Not available
      </p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-foreground">
        This case study is not available
      </h1>
      <p className="mt-4 max-w-md text-muted-foreground">
        The case study you're looking for doesn't exist or isn't currently
        published.
      </p>
      <Button asChild className="mt-8" data-ocid="case_study.back_to_work">
        <Link to="/work">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to all work
        </Link>
      </Button>
    </section>
  );
}

function CaseStudyView({ caseStudy }: { caseStudy: CaseStudy }) {
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const embedUrl = getYouTubeEmbedUrl(caseStudy.videoUrl);
  useEffect(() => {
    document.title = `${caseStudy.client} · ${caseStudy.department} | InstructAI`;
  }, [caseStudy.client, caseStudy.department]);
  const hasTranscript = caseStudy.transcript.trim().length > 0;
  const showQualifiedResult =
    !!caseStudy.qualifiedResult &&
    caseStudy.qualifiedResultVerification !==
      ClaimVerificationStatus.Unverified;
  const verification =
    showQualifiedResult &&
    caseStudy.qualifiedResultVerification !== ClaimVerificationStatus.Unverified
      ? VERIFICATION_LABEL_CONFIG[caseStudy.qualifiedResultVerification]
      : null;
  const playerTitle = `${caseStudy.client} — ${caseStudy.department} explainer video`;

  return (
    <article className="container py-12 sm:py-16" data-ocid="case_study.page">
      {/* Back link */}
      <div>
        <Link
          to="/work"
          data-ocid="case_study.back_link"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground underline-offset-4 transition-smooth hover:text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to all work
        </Link>
      </div>

      {/* Title — client + department */}
      <header className="mt-6">
        <p
          className="text-xs font-semibold uppercase tracking-[0.18em] text-accent"
          data-ocid="case_study.eyebrow"
        >
          Case study
        </p>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1
            className="font-display text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl"
            data-ocid="case_study.client"
          >
            {caseStudy.client}
          </h1>
          <span className="text-muted-foreground/60">·</span>
          <p
            className="text-base font-medium uppercase tracking-wider text-muted-foreground"
            data-ocid="case_study.department"
          >
            {caseStudy.department}
          </p>
        </div>
      </header>

      {/* YouTube player + accessibility affordances */}
      {embedUrl ? (
        <div className="mt-8" data-ocid="case_study.player">
          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-subtle">
            <div className="relative w-full" style={{ aspectRatio: "16 / 9" }}>
              <iframe
                src={`${embedUrl}?autoplay=0&rel=0`}
                title={playerTitle}
                loading="lazy"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                className="absolute inset-0 size-full border-0"
                data-ocid="case_study.iframe"
              />
            </div>
          </div>
          {/* Captions indicator + transcript link — WCAG 2.2 AA */}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/15 px-2.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider text-foreground"
              data-ocid="case_study.captions_indicator"
            >
              <Captions className="size-3.5" aria-hidden="true" />
              Captions available
            </span>
            {hasTranscript && (
              <button
                type="button"
                onClick={() => {
                  setTranscriptOpen(true);
                  document.getElementById("transcript")?.focus();
                }}
                data-ocid="case_study.transcript_link"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-accent underline-offset-4 transition-smooth hover:text-accent/80 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm"
              >
                <FileText className="size-4" aria-hidden="true" />
                Jump to transcript
              </button>
            )}
            <a
              href={caseStudy.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-ocid="case_study.video_external_link"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground underline-offset-4 transition-smooth hover:text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm"
            >
              <ExternalLink className="size-3.5" aria-hidden="true" />
              Open on YouTube
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>
      ) : (
        <div
          className="mt-8 flex aspect-video w-full items-center justify-center rounded-xl border border-dashed border-border bg-secondary/60 text-muted-foreground"
          data-ocid="case_study.player_placeholder"
        >
          <div className="flex flex-col items-center gap-2 text-center">
            <PlayCircle className="size-10 opacity-40" aria-hidden="true" />
            <p className="text-sm">Video coming soon.</p>
          </div>
        </div>
      )}

      {/* Metadata grid */}
      <dl
        className="mt-10 grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-2"
        data-ocid="case_study.metadata"
      >
        <MetaItem
          icon={<GraduationCap className="size-4" />}
          label="Communication challenge"
          value={caseStudy.communicationChallenge}
          ocid="case_study.challenge"
        />
        <MetaItem
          icon={<PlayCircle className="size-4" />}
          label="Video purpose"
          value={caseStudy.videoPurpose}
          ocid="case_study.purpose"
        />
        <MetaItem
          icon={<MapPin className="size-4" />}
          label="Deployment location"
          value={caseStudy.deploymentLocation}
          ocid="case_study.deployment"
        />
        <MetaItem
          icon={<Users className="size-4" />}
          label="Intended audience"
          value={caseStudy.intendedAudience}
          ocid="case_study.audience"
        />
      </dl>

      {/* Description */}
      <section className="mt-10" data-ocid="case_study.description_section">
        <h2 className="font-display text-xl font-semibold tracking-tight text-foreground">
          About this film
        </h2>
        <p
          className="mt-3 max-w-3xl text-base leading-relaxed text-foreground/90"
          data-ocid="case_study.description"
        >
          {caseStudy.description}
        </p>
      </section>

      {/* Qualified result — only when verification is not Unverified */}
      {showQualifiedResult && verification && (
        <section
          className="mt-8"
          data-ocid="case_study.qualified_result_section"
        >
          <h2 className="font-display text-xl font-semibold tracking-tight text-foreground">
            Outcome
          </h2>
          <p
            className="mt-3 max-w-3xl border-l-2 border-accent/50 pl-4 text-base italic leading-relaxed text-muted-foreground"
            data-ocid="case_study.qualified_result"
          >
            {caseStudy.qualifiedResult}
          </p>
          <span
            aria-label={verification.label}
            data-ocid="case_study.qualified_result_verification"
            className={`mt-3 inline-flex w-fit items-center rounded-full border px-2.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider ${verification.className}`}
          >
            {verification.label}
          </span>
        </section>
      )}

      {/* Transcript section */}
      {hasTranscript && (
        <section
          id="transcript"
          tabIndex={-1}
          className="mt-10 scroll-mt-24"
          data-ocid="case_study.transcript_section"
          aria-label={`Transcript for ${caseStudy.client} — ${caseStudy.department}`}
        >
          <Collapsible
            open={transcriptOpen}
            onOpenChange={setTranscriptOpen}
            data-ocid="case_study.transcript"
          >
            <CollapsibleTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                data-ocid="case_study.transcript_toggle"
                aria-expanded={transcriptOpen}
                aria-controls="case-study-transcript-region"
                className="w-full justify-between sm:w-auto"
              >
                <span className="inline-flex items-center gap-2">
                  <FileText className="size-4" aria-hidden="true" />
                  {transcriptOpen ? "Hide transcript" : "Read transcript"}
                </span>
                <ChevronDown
                  className="size-4 transition-transform duration-200 data-[state=open]:rotate-180"
                  aria-hidden="true"
                />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent
              forceMount
              hidden={!transcriptOpen}
              id="case-study-transcript-region"
              asChild
            >
              <div
                data-ocid="case_study.transcript_content"
                className="mt-4 max-h-96 overflow-y-auto rounded-md border border-border bg-secondary/60 p-5 text-sm leading-relaxed text-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                {caseStudy.transcript}
              </div>
            </CollapsibleContent>
          </Collapsible>
        </section>
      )}

      {/* Footer CTA back to all work */}
      <div
        className="mt-12 border-t border-border pt-8"
        data-ocid="case_study.footer"
      >
        <Button asChild variant="outline" data-ocid="case_study.footer_back">
          <Link to="/work">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to all work
          </Link>
        </Button>
      </div>
    </article>
  );
}

export default function CaseStudyDetail() {
  const { id } = useParams({ from: "/work/$id" });
  const caseStudyId = (() => {
    try {
      return BigInt(id);
    } catch {
      return null;
    }
  })();
  const { data: caseStudy, isLoading } = useCaseStudy(caseStudyId);

  if (isLoading) {
    return <CaseStudyDetailSkeleton />;
  }

  if (!caseStudy) {
    return <NotAvailable />;
  }

  return <CaseStudyView caseStudy={caseStudy} />;
}
