import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Captions, GraduationCap, ShieldCheck } from "lucide-react";

const PRINCIPLES = [
  {
    icon: GraduationCap,
    title: "Higher-education focus",
    body: "We work exclusively with universities, research labs, and academic publishers. We understand the regulatory, ethical, and editorial expectations of the academy.",
  },
  {
    icon: Captions,
    title: "Accessibility as default",
    body: "Every film ships with open captions, a transcript, and audio description where appropriate. Accessibility is not an add-on — it is part of the brief.",
  },
  {
    icon: ShieldCheck,
    title: "Editorial credibility",
    body: "Subject-matter experts review each script before production. We protect the rigor of the work while making it legible to a broader audience.",
  },
];

export function About() {
  return (
    <>
      <section
        className="border-b border-border bg-gradient-subtle"
        aria-label="About InstructAI"
      >
        <div className="container py-24 sm:py-32">
          <PageHeader
            eyebrow="About"
            title="Built for academic credibility"
            description="InstructAI is a production studio focused exclusively on higher education. We translate complex scholarship and institutional processes into clear, accessible films — for faculty, students, staff, and the public."
          />
        </div>
      </section>

      <section
        className="container py-20 sm:py-28"
        aria-labelledby="about-mission-heading"
      >
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Our mission
          </p>
          <h2
            id="about-mission-heading"
            className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
          >
            Make the academy's knowledge reachable.
          </h2>
          <div className="mt-6 space-y-5 text-base leading-relaxed text-muted-foreground">
            <p>
              Universities produce some of the most important knowledge in the
              world — and some of the least accessible. Financial aid policy,
              disability accommodation, registration logic, and peer-reviewed
              research all routinely fail the very people they are meant to
              serve, simply because they are hard to follow.
            </p>
            <p>
              InstructAI exists to close that gap. We partner with institutions
              to produce short, accurate, accessible explainer videos that
              respect both the rigor of the source material and the time of the
              audience. Every film is built around a real student or staff
              journey, reviewed by subject-matter experts, and delivered with
              the accessibility features the academy expects.
            </p>
            <p>
              We do not chase volume. We take on a limited number of engagements
              each term so that each film receives the editorial attention it
              deserves.
            </p>
          </div>
        </div>
      </section>

      <section
        className="border-y border-border bg-secondary"
        aria-labelledby="about-founder-heading"
      >
        <div className="container py-20 sm:py-28">
          <div className="mx-auto max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              The founder
            </p>
            <h2
              id="about-founder-heading"
              className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
            >
              Created from direct student-support experience.
            </h2>
            <div className="mt-6 space-y-5 text-base leading-relaxed text-muted-foreground">
              <p>
                InstructAI was created by Rich Dunlop, a higher-education case
                manager and communications professional with student-support
                experience across Whitman College, the University of Delaware,
                and the University of Maryland, Baltimore County. Through direct
                work with students and university offices, Rich observed that
                students are often expected to navigate complicated processes
                through lengthy webpages, policy documents, email instructions,
                and administrative systems. InstructAI was developed to convert
                those processes into concise, accessible, institutionally
                reviewed video explanations.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        className="border-b border-border bg-secondary"
        aria-labelledby="about-principles-heading"
      >
        <div className="container py-20 sm:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              What we believe
            </p>
            <h2
              id="about-principles-heading"
              className="font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl"
            >
              Three principles guide every engagement
            </h2>
          </div>
          <div className="mx-auto mt-16 grid max-w-5xl gap-8 sm:grid-cols-3">
            {PRINCIPLES.map((principle, idx) => {
              const Icon = principle.icon;
              return (
                <div
                  key={principle.title}
                  data-ocid={`about.principle.${idx}`}
                  className="rounded-xl border border-border bg-card p-6 shadow-subtle"
                >
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
                    {principle.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {principle.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section
        className="container py-20 sm:py-28"
        aria-labelledby="about-accessibility-heading"
      >
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Our approach to accessibility
          </p>
          <h2
            id="about-accessibility-heading"
            className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
          >
            Accessible by design, not by retrofit.
          </h2>
          <div className="mt-6 space-y-5 text-base leading-relaxed text-muted-foreground">
            <p>
              Accessibility is decided in the script, not in post-production. We
              write to WCAG 2.1 AA color-contrast and reading-level targets,
              caption every film with accurate verbatim or edited captions, and
              provide full transcripts as a deliverable alongside the video.
            </p>
            <p>
              Where a topic benefits from audio description, we produce a
              described version. Where a film will reach multilingual audiences,
              we coordinate translation and caption localization with native
              reviewers. Our player supports keyboard navigation, visible focus,
              and respects user motion preferences.
            </p>
            <p>
              We publish our{" "}
              <Link
                to="/accessibility"
                className="font-medium text-foreground underline-offset-4 hover:text-accent hover:underline"
              >
                Accessibility Statement
              </Link>{" "}
              so institutions can evaluate our commitment against their own
              standards.
            </p>
          </div>
        </div>
      </section>

      <section
        className="border-t border-border bg-secondary"
        aria-labelledby="about-cta-heading"
      >
        <div className="container flex flex-col items-center gap-6 py-20 text-center sm:py-24">
          <h2
            id="about-cta-heading"
            className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
          >
            Let's discuss your institution's needs.
          </h2>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
            We take on a limited number of engagements each term. Reach out
            early so we can hold space for your project.
          </p>
          <Button asChild size="lg" data-ocid="about.cta.contact">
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
