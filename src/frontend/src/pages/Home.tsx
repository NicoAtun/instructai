import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCaseStudies, useSiteSettings } from "@/hooks/useQueries";
import { getYouTubeThumbnailUrl } from "@/lib/youtube";
import type { CaseStudy } from "@/types";
import { ClaimVerificationStatus, PermissionStatus } from "@/types";
import { Link } from "@tanstack/react-router";
import {
  Accessibility,
  CalendarClock,
  Captions,
  ClipboardList,
  FileText,
  GraduationCap,
  HeartPulse,
  Layers,
  MessagesSquare,
  Play,
  Repeat,
  ScrollText,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  ShieldQuestion,
  Sparkles,
  SplitSquareHorizontal,
  University,
  Video,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

// ---------------------------------------------------------------------------
// Content data
// ---------------------------------------------------------------------------

const PROBLEMS = [
  {
    icon: Layers,
    title: "Complex processes",
    body: "Financial aid appeals, accommodation requests, insurance enrollment — multi-step workflows that students struggle to navigate from text alone.",
  },
  {
    icon: MessagesSquare,
    title: "Repetitive inquiries",
    body: "Staff answer the same questions hundreds of times each term. A single clear video can absorb that load and free advisors for higher-value work.",
  },
  {
    icon: SplitSquareHorizontal,
    title: "Inconsistent communication",
    body: "Different offices explain the same policy differently. One approved video gives every student the same, accurate answer every time.",
  },
] as const;

const REUSE_CHANNELS = [
  "Websites",
  "Email",
  "Orientation",
  "Learning platforms",
  "Portals",
  "Presentations",
] as const;

const APPLICATIONS = [
  {
    icon: Accessibility,
    title: "Accessibility and Disability Services",
    body: "Walk students through accommodation requests, exam scheduling, and assistive technology setup with captioned, screen-reader-friendly video.",
  },
  {
    icon: HeartPulse,
    title: "Health, Wellness, and Insurance",
    body: "Explain insurance enrollment, appointment booking, and mental health resources so students know exactly what to do and where to go.",
  },
  {
    icon: GraduationCap,
    title: "Financial Aid and Enrollment",
    body: "Demystify FAFSA, verification, appeals, and registration holds with step-by-step videos that reduce office traffic and phone calls.",
  },
  {
    icon: ScrollText,
    title: "Academic Policies and Advising",
    body: "Clarify add/drop, withdrawal, academic standing, and degree planning so students make informed decisions without confusion.",
  },
  {
    icon: Sparkles,
    title: "Orientation and Student Life",
    body: "Welcome new students with consistent, on-demand orientation content they can revisit anytime — before, during, and after arrival.",
  },
  {
    icon: ClipboardList,
    title: "Campus Systems and Portals",
    body: "Show students how to navigate the LMS, SIS, and single sign-on with short, task-focused videos that cut help-desk tickets.",
  },
] as const;

const PROCESS_STAGES = [
  {
    step: "01",
    title: "Define",
    body: "We meet with your subject-matter experts to map the process, identify the student questions, and agree on the learning outcome.",
  },
  {
    step: "02",
    title: "Develop",
    body: "We draft a script and storyboard, refine the language for clarity and accessibility, and confirm accuracy with your team.",
  },
  {
    step: "03",
    title: "Produce",
    body: "We record voiceover, design visuals, caption every word, and assemble a broadcast-quality video branded to your institution.",
  },
  {
    step: "04",
    title: "Review and Deploy",
    body: "You review, we revise, and we deliver captioned files ready to embed on websites, in emails and orientation materials, and on learning platforms.",
  },
] as const;

// ---------------------------------------------------------------------------
// Hero video preview card
// ---------------------------------------------------------------------------

function HeroVideoCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
      className="overflow-hidden rounded-xl border border-border bg-card shadow-elevated"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-secondary">
        <img
          src="/assets/generated/hero-video-thumbnail.dim_1280x720.jpg"
          alt="University students reviewing an accessible captioned explainer video on a shared screen."
          className="h-full w-full object-cover"
          loading="eager"
        />
        {/* Play button overlay — links to the UMBC Student Disability
            Services case study detail page (/work/1). Does not autoplay. */}
        <Link
          to="/work/$id"
          params={{ id: "1" }}
          aria-label="Play sample explainer video — open the UMBC Student Disability Services case study"
          data-ocid="home.hero.video.play"
          className="group absolute inset-0 flex items-center justify-center bg-foreground/20 transition-smooth hover:bg-foreground/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/60"
        >
          <span className="flex size-16 items-center justify-center rounded-full bg-card/95 shadow-elevated transition-smooth group-hover:scale-105">
            <Play
              className="size-7 translate-x-0.5 text-primary"
              aria-hidden="true"
            />
          </span>
        </Link>
        {/* Captions indicator */}
        <Badge
          variant="secondary"
          className="absolute left-3 top-3 gap-1 bg-card/95 font-semibold text-foreground shadow-subtle"
        >
          <Captions className="size-3.5" aria-hidden="true" />
          CC
        </Badge>
      </div>

      <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            UMBC Student Disability Services
          </p>
          <h2 className="mt-1 font-display text-lg font-semibold text-foreground">
            Getting to know UMBC Student Disability Services
          </h2>
        </div>
        <Link
          to="/work/$id"
          params={{ id: "1" }}
          data-ocid="home.hero.video.case_study"
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary transition-smooth hover:text-accent"
        >
          <FileText className="size-4" aria-hidden="true" />
          View case study
        </Link>
      </div>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Section: Hero
// ---------------------------------------------------------------------------

function HeroSection() {
  const { data: settings } = useSiteSettings();
  const configuredUrl = settings?.schedulingUrl?.trim();
  // The original seeded Calendly event is invalid. Keep future settings usable.
  const schedulingUrl =
    configuredUrl &&
    !/^https?:\/\/(?:www\.)?calendly\.com\/instructai\/30min\/?(?:[?#]|$)/i.test(
      configuredUrl,
    )
      ? configuredUrl
      : undefined;

  return (
    <section
      data-ocid="home.section.hero"
      className="relative overflow-hidden border-b border-border bg-gradient-subtle"
    >
      <div className="container py-20 sm:py-24 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
            className="max-w-xl"
          >
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              Explainer videos for higher education
            </p>
            <h1 className="font-display text-4xl font-semibold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem] text-balance">
              Turn complex campus processes into videos students can use.
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground text-balance">
              InstructAI creates clear, accessible, institutionally branded
              explainer videos for colleges and universities. Our videos help
              students understand what to do next while reducing repetitive
              communication burdens on staff.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button asChild size="lg" data-ocid="home.cta.discuss">
                <Link to="/contact">Discuss a Video Project</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                data-ocid="home.cta.work"
              >
                <Link to="/work">View Our Work</Link>
              </Button>
              {schedulingUrl ? (
                <Button
                  asChild
                  size="lg"
                  variant="ghost"
                  data-ocid="home.cta.schedule"
                >
                  <a
                    href={schedulingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="gap-2"
                  >
                    <CalendarClock className="size-4" aria-hidden="true" />
                    Schedule a Meeting
                  </a>
                </Button>
              ) : (
                <Button
                  asChild
                  size="lg"
                  variant="ghost"
                  data-ocid="home.cta.schedule"
                >
                  <Link to="/contact" className="gap-2">
                    <CalendarClock className="size-4" aria-hidden="true" />
                    Request a Meeting
                  </Link>
                </Button>
              )}
            </div>
          </motion.div>

          <HeroVideoCard />
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Section: Institutional proof
// ---------------------------------------------------------------------------

// The backend now returns publicationPermission as a PermissionStatus enum
// (6 variants). The public listCaseStudies endpoint already filters to
// Approved / ApprovedWithConditions, so any case study rendered here is
// already permitted for publication. We still surface the permission state
// as a distinct text-labelled badge so the status is conveyed by text, not
// color alone.
const PERMISSION_BADGE_CONFIG: Record<
  PermissionStatus,
  {
    icon: typeof ShieldCheck;
    label: string;
    className: string;
  }
> = {
  [PermissionStatus.Approved]: {
    icon: ShieldCheck,
    label: "Publication permitted",
    className: "bg-success/15 text-foreground border-success/30",
  },
  [PermissionStatus.ApprovedWithConditions]: {
    icon: ShieldCheck,
    label: "Publication permitted with conditions",
    className: "bg-success/15 text-foreground border-success/30",
  },
  [PermissionStatus.Requested]: {
    icon: ShieldQuestion,
    label: "Publication permission requested",
    className: "bg-warning/15 text-warning border-warning/30",
  },
  [PermissionStatus.NotRequested]: {
    icon: ShieldQuestion,
    label: "Publication permission not requested",
    className: "bg-muted text-muted-foreground border-border",
  },
  [PermissionStatus.Expired]: {
    icon: ShieldAlert,
    label: "Publication permission expired",
    className: "bg-warning/15 text-warning border-warning/30",
  },
  [PermissionStatus.Revoked]: {
    icon: ShieldOff,
    label: "Publication permission revoked",
    className: "bg-destructive/10 text-destructive border-destructive/30",
  },
};

function PermissionIndicator({ value }: { value: PermissionStatus }) {
  const config = PERMISSION_BADGE_CONFIG[value];
  const Icon = config.icon;
  return (
    <output
      aria-label={config.label}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${config.className}`}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {config.label}
    </output>
  );
}

// Verification label for the qualified result. The backend returns a
// ClaimVerificationStatus enum (5 variants). When the status is Unverified we
// hide the qualified result entirely; otherwise we show a distinct text
// label next to the verbatim client-reported outcome.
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

function QualifiedResultBlock({ study }: { study: CaseStudy }) {
  // Hide the qualified result entirely when its verification status is
  // Unverified — no fabricated or unverified metric is ever shown publicly.
  if (
    !study.qualifiedResult ||
    study.qualifiedResultVerification === ClaimVerificationStatus.Unverified
  ) {
    return null;
  }
  const verification =
    VERIFICATION_LABEL_CONFIG[study.qualifiedResultVerification];
  return (
    <div className="flex flex-col gap-2">
      <p className="rounded-lg border border-border bg-secondary p-3 text-sm font-medium leading-relaxed text-foreground">
        {study.qualifiedResult}
      </p>
      <span
        aria-label={verification.label}
        className={`inline-flex w-fit items-center rounded-full border px-2.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider ${verification.className}`}
      >
        {verification.label}
      </span>
    </div>
  );
}

function CaseStudyCard({
  study,
  index,
}: {
  study: CaseStudy;
  index: number;
}) {
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const transcriptId = `case-study-transcript-${index}`;
  const buttonId = `case-study-transcript-toggle-${index}`;

  return (
    <article
      data-ocid={`home.proof.case_study.${index + 1}`}
      className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-subtle transition-smooth hover:shadow-elevated"
    >
      {/* Thumbnail — links to the case study detail page. When thumbnailUrl
          is empty, fall back to the YouTube video thumbnail; if that is also
          null, keep the existing Video icon placeholder. */}
      <div className="relative aspect-video w-full overflow-hidden bg-secondary">
        {(() => {
          const thumb =
            study.thumbnailUrl ||
            (study.videoUrl ? getYouTubeThumbnailUrl(study.videoUrl) : null);
          return thumb ? (
            <img
              src={thumb}
              alt={`${study.client} — ${study.department} explainer video thumbnail`}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <Video
                className="size-8 text-muted-foreground"
                aria-hidden="true"
              />
            </div>
          );
        })()}
        {/* Play button overlay — internal link to the case study detail page */}
        <Link
          to="/work/$id"
          params={{ id: study.id.toString() }}
          aria-label={`Open case study details for ${study.client} — ${study.department}`}
          data-ocid={`home.proof.case_study.${index + 1}.thumbnail_play_link`}
          className="group/play absolute inset-0 flex items-center justify-center bg-foreground/0 transition-smooth hover:bg-foreground/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/60"
        >
          <span className="flex size-14 items-center justify-center rounded-full bg-card/95 shadow-elevated transition-smooth group-hover/play:scale-105">
            <Play
              className="size-6 translate-x-0.5 text-primary"
              aria-hidden="true"
            />
          </span>
        </Link>
        <Badge
          variant="secondary"
          className="pointer-events-none absolute left-3 top-3 gap-1 bg-card/95 font-semibold text-foreground shadow-subtle"
        >
          <Captions className="size-3.5" aria-hidden="true" />
          Captioned
        </Badge>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-4 p-6">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            {study.client}
          </p>
          <h3 className="font-display text-xl font-semibold leading-tight text-foreground">
            {study.department}
          </h3>
        </div>

        {/* Description (verbatim from backend) */}
        <p className="text-sm leading-relaxed text-muted-foreground">
          {study.description}
        </p>

        {/* Qualified result (verbatim, no fabricated statistic).
            Hidden entirely when verification status is Unverified; a
            verification label is shown alongside the metric otherwise. */}
        <QualifiedResultBlock study={study} />

        {/* Metadata grid */}
        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
          <div className="min-w-0">
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Communication challenge
            </dt>
            <dd className="mt-1 text-sm leading-relaxed text-foreground">
              {study.communicationChallenge}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Video purpose
            </dt>
            <dd className="mt-1 text-sm leading-relaxed text-foreground">
              {study.videoPurpose}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Deployment location
            </dt>
            <dd className="mt-1 text-sm leading-relaxed text-foreground">
              {study.deploymentLocation}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Intended audience
            </dt>
            <dd className="mt-1 text-sm leading-relaxed text-foreground">
              {study.intendedAudience}
            </dd>
          </div>
        </dl>

        {/* Link to case study detail page — internal navigation */}
        {study.videoUrl ? (
          <Link
            to="/work/$id"
            params={{ id: study.id.toString() }}
            data-ocid={`home.proof.case_study.${index + 1}.video_link`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-smooth hover:text-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/60"
          >
            <Play className="size-4" aria-hidden="true" />
            Watch the explainer video
            <span className="sr-only">
              {" "}
              for {study.client} {study.department}
            </span>
          </Link>
        ) : null}

        {/* Transcript — accessible expandable region */}
        {study.transcript.trim() ? (
          <div className="mt-1">
            <button
              type="button"
              id={buttonId}
              aria-expanded={transcriptOpen}
              aria-controls={transcriptId}
              onClick={() => setTranscriptOpen((v) => !v)}
              data-ocid={`home.proof.case_study.${index + 1}.transcript_toggle`}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-smooth hover:text-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/60"
            >
              <FileText className="size-4" aria-hidden="true" />
              {transcriptOpen ? "Hide transcript" : "Read transcript"}
            </button>
            <section
              id={transcriptId}
              aria-label={`Transcript for ${study.client} ${study.department} explainer video`}
              hidden={!transcriptOpen}
              className="mt-3 max-h-64 overflow-y-auto rounded-lg border border-border bg-secondary p-4 text-sm leading-relaxed text-foreground"
            >
              {study.transcript}
            </section>
          </div>
        ) : null}

        {/* Publication permission status indicator */}
        <div className="mt-auto pt-2">
          <PermissionIndicator value={study.publicationPermission} />
        </div>
      </div>
    </article>
  );
}

function InstitutionalProofSection() {
  const { data: caseStudies = [], isLoading } = useCaseStudies();
  // Render in the backend-defined sortOrder; fall back to insertion order.
  const sorted = [...caseStudies].sort(
    (a, b) => Number(a.sortOrder) - Number(b.sortOrder),
  );

  return (
    <section
      data-ocid="home.section.proof"
      className="border-b border-border bg-secondary"
    >
      <div className="container py-14 sm:py-16">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-5 text-center sm:flex-row sm:gap-6 sm:text-left">
          <div className="flex shrink-0 items-center justify-center rounded-full border border-border bg-card p-3 shadow-subtle">
            <University className="size-7 text-primary" aria-hidden="true" />
          </div>
          <p className="font-display text-xl font-medium leading-relaxed text-foreground sm:text-2xl text-balance">
            Explainer videos currently supporting student communication at{" "}
            <span className="text-primary">
              UMBC Student Disability Services
            </span>{" "}
            and{" "}
            <span className="text-primary">
              UMBC Retriever Integrated Health
            </span>
            .
          </p>
        </div>

        {/* Featured client case study cards */}
        {isLoading ? (
          <div
            data-ocid="home.proof.case_studies.loading_state"
            className="mx-auto mt-12 grid max-w-6xl gap-6 lg:grid-cols-2"
            aria-busy="true"
            aria-label="Loading featured case studies"
          >
            {[0, 1].map((i) => (
              <div
                key={i}
                className="overflow-hidden rounded-xl border border-border bg-card shadow-subtle"
              >
                <div className="aspect-video w-full animate-pulse bg-muted" />
                <div className="space-y-3 p-6">
                  <div className="h-3 w-24 animate-pulse rounded bg-muted" />
                  <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
                  <div className="h-16 w-full animate-pulse rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        ) : sorted.length > 0 ? (
          <div className="mx-auto mt-12 grid max-w-6xl gap-6 lg:grid-cols-2">
            {sorted.map((study, i) => (
              <CaseStudyCard
                key={study.id.toString()}
                study={study}
                index={i}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Section: Problems solved
// ---------------------------------------------------------------------------

function ProblemsSection() {
  return (
    <section
      data-ocid="home.section.problems"
      className="container py-20 sm:py-24 lg:py-28"
    >
      <PageHeader
        as="h2"
        eyebrow="Problems we solve"
        title="The same questions, every term"
        description="Campus offices spend extraordinary staff time answering questions that a single clear video can resolve — permanently and consistently."
      />

      <div className="mx-auto mt-14 grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {PROBLEMS.map((item) => (
          <div
            key={item.title}
            data-ocid={`home.problems.card.${item.title.toLowerCase().replace(/\s+/g, "_")}`}
            className="flex flex-col rounded-xl border border-border bg-card p-6 shadow-subtle transition-smooth hover:shadow-elevated"
          >
            <div className="flex size-11 items-center justify-center rounded-lg bg-secondary text-primary">
              <item.icon className="size-5" aria-hidden="true" />
            </div>
            <h3 className="mt-5 font-display text-lg font-semibold text-foreground">
              {item.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {item.body}
            </p>
          </div>
        ))}
      </div>

      {/* Reuse message */}
      <div className="mx-auto mt-12 max-w-5xl rounded-xl border border-border bg-secondary p-6 sm:p-8">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-6">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-card text-primary shadow-subtle">
            <Repeat className="size-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-lg font-semibold text-foreground">
              One approved video, many channels
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              A single institutionally approved video can be reused across every
              student touchpoint — no rework, no inconsistency.
            </p>
          </div>
          <ul className="flex flex-wrap gap-2 sm:ml-auto">
            {REUSE_CHANNELS.map((channel) => (
              <li key={channel}>
                <Badge variant="outline" className="bg-card">
                  {channel}
                </Badge>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Section: Campus applications
// ---------------------------------------------------------------------------

function ApplicationsSection() {
  return (
    <section
      data-ocid="home.section.applications"
      className="border-y border-border bg-secondary"
    >
      <div className="container py-20 sm:py-24 lg:py-28">
        <PageHeader
          as="h2"
          eyebrow="Campus applications"
          title="Where explainer videos work hardest"
          description="From accessibility services to financial aid, every campus office has processes that students struggle to follow in writing alone."
        />

        <div className="mx-auto mt-14 grid max-w-6xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {APPLICATIONS.map((item) => (
            <div
              key={item.title}
              data-ocid={`home.applications.card.${item.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "_")
                .replace(/^_+|_+$/g, "")}`}
              className="flex flex-col rounded-xl border border-border bg-card p-6 shadow-subtle transition-smooth hover:shadow-elevated"
            >
              <div className="flex size-11 items-center justify-center rounded-lg bg-secondary text-primary">
                <item.icon className="size-5" aria-hidden="true" />
              </div>
              <h3 className="mt-5 font-display text-base font-semibold text-foreground">
                {item.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Section: Production process
// ---------------------------------------------------------------------------

function ProcessSection() {
  return (
    <section
      data-ocid="home.section.process"
      className="container py-20 sm:py-24 lg:py-28"
    >
      <PageHeader
        as="h2"
        eyebrow="Production process"
        title="From process map to deployed video"
        description="A focused four-stage workflow that keeps your subject-matter experts in control of accuracy at every step."
      />

      <ol className="mx-auto mt-14 grid max-w-6xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {PROCESS_STAGES.map((stage) => (
          <li
            key={stage.step}
            data-ocid={`home.process.stage.${stage.title.toLowerCase().replace(/\s+/g, "_")}`}
            className="relative flex flex-col rounded-xl border border-border bg-card p-6 shadow-subtle"
          >
            <span className="font-mono text-sm font-semibold text-accent">
              {stage.step}
            </span>
            <h3 className="mt-3 font-display text-lg font-semibold text-foreground">
              {stage.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {stage.body}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Section: Final CTA
// ---------------------------------------------------------------------------

function FinalCtaSection() {
  return (
    <section
      data-ocid="home.section.final_cta"
      className="border-t border-border bg-gradient-primary"
    >
      <div className="container py-20 sm:py-24 lg:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-primary-foreground/80">
            Start a conversation
          </p>
          <h2 className="font-display text-3xl font-semibold leading-tight tracking-tight text-primary-foreground sm:text-4xl lg:text-5xl text-balance">
            Which campus process generates the most student confusion?
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-primary-foreground/85 text-balance">
            Tell us which process eats the most staff time. We will show you how
            a single captioned video can resolve it — across every channel your
            students already use.
          </p>
          <div className="mt-9 flex justify-center">
            <Button
              asChild
              size="lg"
              data-ocid="home.final_cta.start_project"
              className="bg-card text-primary shadow-elevated hover:bg-card/90"
            >
              <Link to="/contact">Start a Project Conversation</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export function Home() {
  return (
    <>
      <HeroSection />
      <InstitutionalProofSection />
      <ProblemsSection />
      <ApplicationsSection />
      <ProcessSection />
      <FinalCtaSection />
    </>
  );
}
