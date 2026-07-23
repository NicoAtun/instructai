import { u as useParams, a as useCaseStudy, j as jsxRuntimeExports, S as Skeleton, B as Button, L as Link, A as ArrowLeft, r as reactExports, g as getYouTubeEmbedUrl, C as ClaimVerificationStatus, b as Captions, F as FileText, E as ExternalLink, c as CirclePlay, G as GraduationCap, M as MapPin, U as Users, d as Collapsible, e as CollapsibleTrigger, f as ChevronDown, h as CollapsibleContent } from "./index-fmfsyxON.js";
const VERIFICATION_LABEL_CONFIG = {
  [ClaimVerificationStatus.ClientReported]: {
    label: "Client-reported outcome",
    className: "bg-secondary text-muted-foreground border-border"
  },
  [ClaimVerificationStatus.InternallyVerified]: {
    label: "Internally verified outcome",
    className: "bg-accent/15 text-accent border-accent/30"
  },
  [ClaimVerificationStatus.ClientVerified]: {
    label: "Client-verified outcome",
    className: "bg-success/15 text-success border-success/30"
  },
  [ClaimVerificationStatus.ThirdPartyVerified]: {
    label: "Third-party verified outcome",
    className: "bg-success/15 text-success border-success/30"
  }
};
function MetaItem({
  icon,
  label,
  value,
  ocid
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col gap-1", "data-ocid": ocid, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("dt", { className: "inline-flex items-center gap-1.5 text-[0.7rem] font-semibold uppercase tracking-wider text-muted-foreground", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-accent", "aria-hidden": "true", children: icon }),
      label
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { className: "text-sm leading-relaxed text-foreground/90", children: value })
  ] });
}
function CaseStudyDetailSkeleton() {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "container py-16 sm:py-20",
      "data-ocid": "case_study.loading_state",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-4 w-24" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-6", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-9 w-2/3" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "mt-2 h-5 w-1/3" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "mt-8 aspect-[16/9] w-full rounded-xl" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-8 grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-16 w-full" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-16 w-full" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-16 w-full" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-16 w-full" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "mt-8 h-24 w-full" })
      ]
    }
  );
}
function NotAvailable() {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "section",
    {
      className: "container flex min-h-[60vh] flex-col items-center justify-center py-24 text-center",
      "data-ocid": "case_study.not_available",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold uppercase tracking-[0.18em] text-accent", children: "Not available" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "mt-3 font-display text-4xl font-semibold tracking-tight text-foreground", children: "This case study is not available" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-4 max-w-md text-muted-foreground", children: "The case study you're looking for doesn't exist or isn't currently published." }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { asChild: true, className: "mt-8", "data-ocid": "case_study.back_to_work", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/work", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { className: "size-4", "aria-hidden": "true" }),
          "Back to all work"
        ] }) })
      ]
    }
  );
}
function CaseStudyView({ caseStudy }) {
  const [transcriptOpen, setTranscriptOpen] = reactExports.useState(false);
  const embedUrl = getYouTubeEmbedUrl(caseStudy.videoUrl);
  const hasTranscript = caseStudy.transcript.trim().length > 0;
  const showQualifiedResult = !!caseStudy.qualifiedResult && caseStudy.qualifiedResultVerification !== ClaimVerificationStatus.Unverified;
  const verification = showQualifiedResult && caseStudy.qualifiedResultVerification !== ClaimVerificationStatus.Unverified ? VERIFICATION_LABEL_CONFIG[caseStudy.qualifiedResultVerification] : null;
  const playerTitle = `${caseStudy.client} — ${caseStudy.department} explainer video`;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { className: "container py-12 sm:py-16", "data-ocid": "case_study.page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
      Link,
      {
        to: "/work",
        "data-ocid": "case_study.back_link",
        className: "inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground underline-offset-4 transition-smooth hover:text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { className: "size-4", "aria-hidden": "true" }),
          "Back to all work"
        ]
      }
    ) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "mt-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "p",
        {
          className: "text-xs font-semibold uppercase tracking-[0.18em] text-accent",
          "data-ocid": "case_study.eyebrow",
          children: "Case study"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "h1",
          {
            className: "font-display text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl",
            "data-ocid": "case_study.client",
            children: caseStudy.client
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-muted-foreground/60", children: "·" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "p",
          {
            className: "text-base font-medium uppercase tracking-wider text-muted-foreground",
            "data-ocid": "case_study.department",
            children: caseStudy.department
          }
        )
      ] })
    ] }),
    embedUrl ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-8", "data-ocid": "case_study.player", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "overflow-hidden rounded-xl border border-border bg-card shadow-subtle", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "relative w-full", style: { aspectRatio: "16 / 9" }, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "iframe",
        {
          src: `${embedUrl}?autoplay=0&rel=0`,
          title: playerTitle,
          loading: "lazy",
          allow: "accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
          allowFullScreen: true,
          referrerPolicy: "strict-origin-when-cross-origin",
          className: "absolute inset-0 size-full border-0",
          "data-ocid": "case_study.iframe"
        }
      ) }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 flex flex-wrap items-center gap-x-4 gap-y-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "span",
          {
            className: "inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/15 px-2.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider text-success",
            "data-ocid": "case_study.captions_indicator",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Captions, { className: "size-3.5", "aria-hidden": "true" }),
              "Captions available"
            ]
          }
        ),
        hasTranscript && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "a",
          {
            href: "#transcript",
            "data-ocid": "case_study.transcript_link",
            className: "inline-flex items-center gap-1.5 text-sm font-medium text-accent underline-offset-4 transition-smooth hover:text-accent/80 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(FileText, { className: "size-4", "aria-hidden": "true" }),
              "Jump to transcript"
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "a",
          {
            href: caseStudy.videoUrl,
            target: "_blank",
            rel: "noopener noreferrer",
            "data-ocid": "case_study.video_external_link",
            className: "inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground underline-offset-4 transition-smooth hover:text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-sm",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(ExternalLink, { className: "size-3.5", "aria-hidden": "true" }),
              "Open on YouTube",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sr-only", children: "(opens in a new tab)" })
            ]
          }
        )
      ] })
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "mt-8 flex aspect-video w-full items-center justify-center rounded-xl border border-dashed border-border bg-secondary/60 text-muted-foreground",
        "data-ocid": "case_study.player_placeholder",
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-col items-center gap-2 text-center", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(CirclePlay, { className: "size-10 opacity-40", "aria-hidden": "true" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm", children: "Video coming soon." })
        ] })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "dl",
      {
        className: "mt-10 grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-2",
        "data-ocid": "case_study.metadata",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            MetaItem,
            {
              icon: /* @__PURE__ */ jsxRuntimeExports.jsx(GraduationCap, { className: "size-4" }),
              label: "Communication challenge",
              value: caseStudy.communicationChallenge,
              ocid: "case_study.challenge"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            MetaItem,
            {
              icon: /* @__PURE__ */ jsxRuntimeExports.jsx(CirclePlay, { className: "size-4" }),
              label: "Video purpose",
              value: caseStudy.videoPurpose,
              ocid: "case_study.purpose"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            MetaItem,
            {
              icon: /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "size-4" }),
              label: "Deployment location",
              value: caseStudy.deploymentLocation,
              ocid: "case_study.deployment"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            MetaItem,
            {
              icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Users, { className: "size-4" }),
              label: "Intended audience",
              value: caseStudy.intendedAudience,
              ocid: "case_study.audience"
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "mt-10", "data-ocid": "case_study.description_section", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-xl font-semibold tracking-tight text-foreground", children: "About this film" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "p",
        {
          className: "mt-3 max-w-3xl text-base leading-relaxed text-foreground/90",
          "data-ocid": "case_study.description",
          children: caseStudy.description
        }
      )
    ] }),
    showQualifiedResult && verification && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "section",
      {
        className: "mt-8",
        "data-ocid": "case_study.qualified_result_section",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-xl font-semibold tracking-tight text-foreground", children: "Outcome" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "p",
            {
              className: "mt-3 max-w-3xl border-l-2 border-accent/50 pl-4 text-base italic leading-relaxed text-muted-foreground",
              "data-ocid": "case_study.qualified_result",
              children: caseStudy.qualifiedResult
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              "aria-label": verification.label,
              "data-ocid": "case_study.qualified_result_verification",
              className: `mt-3 inline-flex w-fit items-center rounded-full border px-2.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider ${verification.className}`,
              children: verification.label
            }
          )
        ]
      }
    ),
    hasTranscript && /* @__PURE__ */ jsxRuntimeExports.jsx(
      "section",
      {
        id: "transcript",
        className: "mt-10 scroll-mt-24",
        "data-ocid": "case_study.transcript_section",
        "aria-label": `Transcript for ${caseStudy.client} — ${caseStudy.department}`,
        children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Collapsible,
          {
            open: transcriptOpen,
            onOpenChange: setTranscriptOpen,
            "data-ocid": "case_study.transcript",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(CollapsibleTrigger, { asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
                Button,
                {
                  type: "button",
                  variant: "outline",
                  size: "sm",
                  "data-ocid": "case_study.transcript_toggle",
                  "aria-expanded": transcriptOpen,
                  "aria-controls": "case-study-transcript-region",
                  className: "w-full justify-between sm:w-auto",
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-2", children: [
                      /* @__PURE__ */ jsxRuntimeExports.jsx(FileText, { className: "size-4", "aria-hidden": "true" }),
                      transcriptOpen ? "Hide transcript" : "Read transcript"
                    ] }),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      ChevronDown,
                      {
                        className: "size-4 transition-transform duration-200 data-[state=open]:rotate-180",
                        "aria-hidden": "true"
                      }
                    )
                  ]
                }
              ) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(CollapsibleContent, { id: "case-study-transcript-region", asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                "div",
                {
                  "data-ocid": "case_study.transcript_content",
                  className: "mt-4 max-h-96 overflow-y-auto rounded-md border border-border bg-secondary/60 p-5 text-sm leading-relaxed text-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                  children: caseStudy.transcript
                }
              ) })
            ]
          }
        )
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "mt-12 border-t border-border pt-8",
        "data-ocid": "case_study.footer",
        children: /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { asChild: true, variant: "outline", "data-ocid": "case_study.footer_back", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/work", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { className: "size-4", "aria-hidden": "true" }),
          "Back to all work"
        ] }) })
      }
    )
  ] });
}
function CaseStudyDetail() {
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
    return /* @__PURE__ */ jsxRuntimeExports.jsx(CaseStudyDetailSkeleton, {});
  }
  if (!caseStudy) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(NotAvailable, {});
  }
  return /* @__PURE__ */ jsxRuntimeExports.jsx(CaseStudyView, { caseStudy });
}
export {
  CaseStudyDetail as default
};
