import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Skeleton } from "@/components/ui/skeleton";
import { useCaseStudies } from "@/hooks/useQueries";
import { getYouTubeThumbnailUrl } from "@/lib/youtube";
import type { CaseStudy } from "@/types";
import { ClaimVerificationStatus, PermissionStatus } from "@/types";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ChevronDown,
  FileText,
  GraduationCap,
  MapPin,
  Play,
  PlayCircle,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  ShieldQuestion,
  Users,
} from "lucide-react";
import { useState } from "react";

interface ProjectCard {
  title: string;
  department: string;
  category: string;
  description: string;
}

const PROJECTS: ProjectCard[] = [
  {
    title: "How to Register with Disability Services",
    department: "Office of Disability Services",
    category: "Accessibility & Disability Services",
    description:
      "A step-by-step walkthrough of the accommodation request process, from documentation to meeting with a coordinator, designed for incoming and returning students.",
  },
  {
    title: "Understanding Your Student Health Insurance Plan",
    department: "Student Health & Wellness",
    category: "Health, Wellness & Insurance",
    description:
      "A clear breakdown of coverage, in-network providers, prescriptions, and how to file a claim — translated from a 40-page plan summary into a four-minute film.",
  },
  {
    title: "Completing the FAFSA: A Guided Walkthrough",
    department: "Office of Financial Aid",
    category: "Financial Aid & Enrollment",
    description:
      "An end-to-end explainer that demystifies the Free Application for Federal Student Aid, with timestamps for each section so students can navigate to what they need.",
  },
  {
    title: "Reading Your Academic Audit",
    department: "Office of the Registrar",
    category: "Academic Policies & Advising",
    description:
      "Helps undergraduates interpret degree-audit reports, understand unmet requirements, and plan next-term registration with their advisor.",
  },
  {
    title: "Your First Week on Campus",
    department: "New Student & Family Programs",
    category: "Orientation & Student Life",
    description:
      "A welcoming orientation film covering move-in, ID activation, campus navigation, and key resources — produced in five languages with open captions.",
  },
  {
    title: "Navigating the Student Portal",
    department: "Information Technology Services",
    category: "Campus Systems & Portals",
    description:
      "A screen-recorded, captioned tour of the single sign-on portal: registration, billing, grades, and how to reset a forgotten password without a help-desk ticket.",
  },
  {
    title: "Requesting an Accessible Textbook Format",
    department: "Office of Disability Services",
    category: "Accessibility & Disability Services",
    description:
      "Walks students through requesting alternative-format materials, including timelines, documentation, and pickup through the accessible media portal.",
  },
  {
    title: "Mental Health Resources and How to Reach Them",
    department: "Counseling & Psychological Services",
    category: "Health, Wellness & Insurance",
    description:
      "An empathetic, carefully worded film that explains counseling options, crisis lines, and insurance considerations — reviewed by clinicians before release.",
  },
  {
    title: "Understanding Satisfactory Academic Progress",
    department: "Office of Financial Aid",
    category: "Financial Aid & Enrollment",
    description:
      "Explains the SAP policy that keeps financial aid in good standing, what an appeal involves, and how to build a recovery plan with an advisor.",
  },
];

const CATEGORIES = [
  "All",
  "Accessibility & Disability Services",
  "Health, Wellness & Insurance",
  "Financial Aid & Enrollment",
  "Academic Policies & Advising",
  "Orientation & Student Life",
  "Campus Systems & Portals",
] as const;

// Publication permission is now a PermissionStatus enum (6 variants). The
// public listCaseStudies endpoint already filters to Approved /
// ApprovedWithConditions, so any case study rendered here is already
// permitted. We still surface the permission state as a distinct text-labelled
// badge so the status is conveyed by text, not color alone.
const PERMISSION_BADGE_CONFIG: Record<
  PermissionStatus,
  { icon: typeof ShieldCheck; label: string; className: string }
> = {
  [PermissionStatus.Approved]: {
    icon: ShieldCheck,
    label: "Publication permitted",
    className:
      "bg-success/15 text-foreground border-success/30 gap-1 inline-flex items-center",
  },
  [PermissionStatus.ApprovedWithConditions]: {
    icon: ShieldCheck,
    label: "Publication permitted with conditions",
    className:
      "bg-success/15 text-foreground border-success/30 gap-1 inline-flex items-center",
  },
  [PermissionStatus.Requested]: {
    icon: ShieldQuestion,
    label: "Publication permission requested",
    className:
      "bg-warning/15 text-warning border-warning/30 gap-1 inline-flex items-center",
  },
  [PermissionStatus.NotRequested]: {
    icon: ShieldQuestion,
    label: "Publication permission not requested",
    className:
      "bg-muted text-muted-foreground border-border gap-1 inline-flex items-center",
  },
  [PermissionStatus.Expired]: {
    icon: ShieldAlert,
    label: "Publication permission expired",
    className:
      "bg-warning/15 text-warning border-warning/30 gap-1 inline-flex items-center",
  },
  [PermissionStatus.Revoked]: {
    icon: ShieldOff,
    label: "Publication permission revoked",
    className:
      "bg-destructive/10 text-destructive border-destructive/30 gap-1 inline-flex items-center",
  },
};

// Verification label for the qualified result. ClaimVerificationStatus has 5
// variants; when the status is Unverified we hide the qualified result
// entirely, otherwise we show a distinct text label next to the verbatim
// client-reported outcome.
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

/**
 * Featured case study card. Visually distinguished from the generic project
 * cards below: larger media, two-column metadata grid, accessible transcript
 * collapsible, and a clear publication-permission status indicator. Content
 * comes entirely from the backend `listCaseStudies` payload — nothing is
 * hardcoded.
 */
function FeaturedCaseStudyCard({
  caseStudy,
  index,
}: {
  caseStudy: CaseStudy;
  index: number;
}) {
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const ocid = `work.featured.${index}`;

  return (
    <article
      data-ocid={ocid}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-subtle transition-smooth hover:border-accent/40 hover:shadow-md"
    >
      {/* Thumbnail — links to the case study detail page. When thumbnailUrl is
          empty, fall back to the YouTube video thumbnail; if that is also
          null, keep the existing PlayCircle icon placeholder. */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-secondary">
        {(() => {
          const thumb =
            caseStudy.thumbnailUrl ||
            (caseStudy.videoUrl
              ? getYouTubeThumbnailUrl(caseStudy.videoUrl)
              : null);
          return thumb ? (
            <img
              src={thumb}
              alt={`Thumbnail for ${caseStudy.client} — ${caseStudy.department}`}
              loading="lazy"
              className="size-full object-cover transition-smooth group-hover:scale-[1.02]"
              data-ocid={`${ocid}.thumbnail`}
            />
          ) : (
            <div
              className="flex size-full items-center justify-center text-muted-foreground"
              data-ocid={`${ocid}.thumbnail_placeholder`}
            >
              <PlayCircle className="size-10 opacity-40" />
            </div>
          );
        })()}
        {/* Play button overlay — internal link to the case study detail page */}
        <Link
          to="/work/$id"
          params={{ id: caseStudy.id.toString() }}
          aria-label={`Open case study details for ${caseStudy.client} — ${caseStudy.department}`}
          data-ocid={`${ocid}.thumbnail_play_link`}
          className="group/play absolute inset-0 flex items-center justify-center bg-foreground/0 transition-smooth hover:bg-foreground/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/60"
        >
          <span className="flex size-16 items-center justify-center rounded-full bg-card/95 shadow-elevated transition-smooth group-hover/play:scale-105">
            <Play
              className="size-7 translate-x-0.5 text-primary"
              aria-hidden="true"
            />
          </span>
        </Link>
        <div className="pointer-events-none absolute left-4 top-4">
          <Badge
            variant="default"
            data-ocid={`${ocid}.featured_badge`}
            className="bg-primary/95 text-primary-foreground shadow-sm"
          >
            Featured case study
          </Badge>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-6 sm:p-8">
        {/* Client + department */}
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <h3
            className="font-display text-2xl font-semibold leading-tight text-foreground"
            data-ocid={`${ocid}.client`}
          >
            {caseStudy.client}
          </h3>
          <span className="text-muted-foreground/60">·</span>
          <p
            className="text-sm font-medium uppercase tracking-wider text-muted-foreground"
            data-ocid={`${ocid}.department`}
          >
            {caseStudy.department}
          </p>
        </div>

        {/* Description (verbatim from backend) */}
        <p
          className="mt-4 text-base leading-relaxed text-foreground/90"
          data-ocid={`${ocid}.description`}
        >
          {caseStudy.description}
        </p>

        {/* Qualified result (verbatim, no fabricated stats).
            Hidden entirely when verification status is Unverified; a
            verification label is shown alongside the metric otherwise. */}
        {caseStudy.qualifiedResult &&
          caseStudy.qualifiedResultVerification !==
            ClaimVerificationStatus.Unverified && (
            <div className="mt-3 flex flex-col gap-2">
              <p
                className="border-l-2 border-accent/50 pl-3 text-sm italic leading-relaxed text-muted-foreground"
                data-ocid={`${ocid}.qualified_result`}
              >
                {caseStudy.qualifiedResult}
              </p>
              <span
                aria-label={
                  VERIFICATION_LABEL_CONFIG[
                    caseStudy.qualifiedResultVerification
                  ].label
                }
                className={`inline-flex w-fit items-center rounded-full border px-2.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider ${
                  VERIFICATION_LABEL_CONFIG[
                    caseStudy.qualifiedResultVerification
                  ].className
                }`}
                data-ocid={`${ocid}.qualified_result_verification`}
              >
                {
                  VERIFICATION_LABEL_CONFIG[
                    caseStudy.qualifiedResultVerification
                  ].label
                }
              </span>
            </div>
          )}

        {/* Metadata grid */}
        <dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
          <MetaItem
            icon={<GraduationCap className="size-4" />}
            label="Communication challenge"
            value={caseStudy.communicationChallenge}
            ocid={`${ocid}.challenge`}
          />
          <MetaItem
            icon={<PlayCircle className="size-4" />}
            label="Video purpose"
            value={caseStudy.videoPurpose}
            ocid={`${ocid}.purpose`}
          />
          <MetaItem
            icon={<MapPin className="size-4" />}
            label="Deployment location"
            value={caseStudy.deploymentLocation}
            ocid={`${ocid}.deployment`}
          />
          <MetaItem
            icon={<Users className="size-4" />}
            label="Intended audience"
            value={caseStudy.intendedAudience}
            ocid={`${ocid}.audience`}
          />
        </dl>

        {/* Publication permission status indicator — distinct text label per
            PermissionStatus variant (not color alone). The public endpoint
            already filters to Approved / ApprovedWithConditions. */}
        {(() => {
          const perm = PERMISSION_BADGE_CONFIG[caseStudy.publicationPermission];
          const PermIcon = perm.icon;
          return (
            <div
              className="mt-6 flex flex-wrap items-center gap-2"
              data-ocid={`${ocid}.publication_permission`}
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Publication permission:
              </span>
              <span
                aria-label={perm.label}
                data-ocid={`${ocid}.publication_permission_value`}
                className={`rounded-full border px-2.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider ${perm.className}`}
              >
                <PermIcon className="size-3" aria-hidden="true" />
                {perm.label}
              </span>
            </div>
          );
        })()}

        {/* Link to case study detail page — internal navigation */}
        {caseStudy.videoUrl && (
          <div className="mt-5">
            <Link
              to="/work/$id"
              params={{ id: caseStudy.id.toString() }}
              data-ocid={`${ocid}.video_link`}
              className="inline-flex items-center gap-2 text-sm font-semibold text-accent underline-offset-4 transition-smooth hover:text-accent/80 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card rounded-sm"
            >
              <PlayCircle className="size-4" aria-hidden="true" />
              <span>Watch the explainer video</span>
              <span className="sr-only">
                {" "}
                — view case study details for {caseStudy.client}{" "}
                {caseStudy.department}
              </span>
            </Link>
          </div>
        )}

        {caseStudy.transcript.trim() && (
          <Collapsible
            open={transcriptOpen}
            onOpenChange={setTranscriptOpen}
            className="mt-6"
            data-ocid={`${ocid}.transcript`}
          >
            <CollapsibleTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                data-ocid={`${ocid}.transcript_toggle`}
                aria-expanded={transcriptOpen}
                aria-controls={`${ocid}-transcript-region`}
                className="w-full justify-between"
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
              id={`${ocid}-transcript-region`}
              asChild
            >
              <section
                aria-label={`Transcript for ${caseStudy.client} — ${caseStudy.department}`}
                className="mt-3"
              >
                <div
                  data-ocid={`${ocid}.transcript_content`}
                  className="max-h-72 overflow-y-auto rounded-md border border-border bg-secondary/60 p-4 text-sm leading-relaxed text-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  {caseStudy.transcript}
                </div>
              </section>
            </CollapsibleContent>
          </Collapsible>
        )}
      </div>
    </article>
  );
}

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

function FeaturedCaseStudiesSkeleton() {
  return (
    <div
      className="grid gap-6 lg:grid-cols-2"
      data-ocid="work.featured.loading_state"
    >
      {[0, 1].map((i) => (
        <div
          key={i}
          className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card"
        >
          <Skeleton className="aspect-[16/9] w-full rounded-none" />
          <div className="flex flex-col gap-4 p-8">
            <Skeleton className="h-7 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <div className="mt-2 grid grid-cols-2 gap-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
            <Skeleton className="mt-2 h-10 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Work() {
  const { data: caseStudies = [], isLoading } = useCaseStudies();
  // Sort by sortOrder ascending, then fall back to id. Coerce bigint via Number().
  const sortedCaseStudies = [...caseStudies].sort((a, b) => {
    const sa = Number(a.sortOrder);
    const sb = Number(b.sortOrder);
    if (sa !== sb) return sa - sb;
    return Number(a.id) - Number(b.id);
  });

  return (
    <>
      <section className="border-b border-border bg-gradient-subtle">
        <div className="container py-24 sm:py-32">
          <PageHeader
            eyebrow="Selected work"
            title="Films for the academy"
            description="A selection of explainer videos produced for universities, research labs, and academic publishers. Each film is built around a real student or staff need — and delivered with captions, transcripts, and accessible playback."
          />
        </div>
      </section>

      {/* Featured case studies — fetched from backend */}
      <section className="border-b border-border bg-secondary/40">
        <div className="container py-20 sm:py-24">
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              Client case studies
            </p>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              In production at partner institutions
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground text-balance">
              Each case study below is live in a real university setting — with
              the client's permission to share how the film is used and the
              communication challenge it addresses.
            </p>
          </div>

          {isLoading ? (
            <FeaturedCaseStudiesSkeleton />
          ) : sortedCaseStudies.length > 0 ? (
            <div
              className="grid gap-6 lg:grid-cols-2"
              data-ocid="work.featured.list"
            >
              {sortedCaseStudies.map((caseStudy, idx) => (
                <FeaturedCaseStudyCard
                  key={caseStudy.id.toString()}
                  caseStudy={caseStudy}
                  index={idx}
                />
              ))}
            </div>
          ) : (
            <div
              className="mx-auto max-w-2xl rounded-lg border border-dashed border-border bg-card/50 p-8 text-center"
              data-ocid="work.featured.empty_state"
            >
              <p className="text-sm text-muted-foreground">
                Case studies will appear here once published.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Generic project cards — kept as-is */}
      <section className="container py-20 sm:py-28">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            Project catalog
          </p>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Representative engagements
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground text-balance">
            A representative sample of the explainer films we produce across the
            academic lifecycle. Project briefs are available on request.
          </p>
        </div>

        <div className="mx-auto mb-12 flex max-w-3xl flex-wrap items-center justify-center gap-2">
          {CATEGORIES.map((category, idx) => (
            <Badge
              key={category}
              variant={idx === 0 ? "default" : "outline"}
              data-ocid={`work.filter.${category.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`}
              className="px-3 py-1 text-xs"
            >
              {category}
            </Badge>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.map((project, idx) => (
            <article
              key={project.title}
              data-ocid={`work.card.${idx}`}
              className="group flex flex-col rounded-xl border border-border bg-card p-6 shadow-subtle transition-smooth hover:border-accent/40 hover:shadow-md"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <Badge
                  variant="secondary"
                  data-ocid={`work.card.${idx}.category`}
                  className="text-[0.7rem] uppercase tracking-wider"
                >
                  {project.category}
                </Badge>
              </div>

              <h3
                className="font-display text-xl font-semibold leading-snug text-foreground"
                data-ocid={`work.card.${idx}.title`}
              >
                {project.title}
              </h3>

              <p
                className="mt-2 text-xs font-medium uppercase tracking-wider text-muted-foreground"
                data-ocid={`work.card.${idx}.department`}
              >
                {project.department}
              </p>

              <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">
                {project.description}
              </p>

              <div className="mt-6 flex items-center gap-1.5 text-sm font-medium text-primary transition-smooth group-hover:opacity-100">
                <span>Project brief available on request</span>
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-border bg-secondary">
        <div className="container flex flex-col items-center gap-6 py-20 text-center sm:py-24">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Have a complex topic that needs a film?
          </h2>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
            Tell us about your research, course, or initiative. We'll respond
            with a tailored proposal and a production timeline.
          </p>
          <Button asChild size="lg" data-ocid="work.cta.contact">
            <Link to="/contact">
              Discuss a Video Project
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}
