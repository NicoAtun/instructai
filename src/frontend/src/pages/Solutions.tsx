import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import {
  Accessibility,
  ArrowRight,
  BookOpen,
  CalendarDays,
  GraduationCap,
  HeartPulse,
  LayoutGrid,
} from "lucide-react";

interface SolutionCategory {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  useCases: string[];
}

const CATEGORIES: SolutionCategory[] = [
  {
    title: "Accessibility and Disability Services",
    icon: Accessibility,
    description:
      "Films that help students navigate accommodations, assistive technology, and equal-access processes — produced to the same accessibility standards they describe.",
    useCases: [
      "Registering with Disability Services",
      "Requesting accessible textbook formats",
      "Using assistive technology in the classroom",
      "Understanding exam accommodation logistics",
    ],
  },
  {
    title: "Health, Wellness, and Insurance",
    icon: HeartPulse,
    description:
      "Sensitive, clinically reviewed explainers that demystify insurance, mental health resources, and wellness services for students and families.",
    useCases: [
      "Understanding student health insurance plans",
      "Finding in-network providers and prescriptions",
      "Accessing counseling and crisis resources",
      "Navigating immunization and compliance requirements",
    ],
  },
  {
    title: "Financial Aid and Enrollment",
    icon: GraduationCap,
    description:
      "Step-by-step films that turn dense financial-aid policy into clear, navigable guidance — reducing help-desk load and improving completion.",
    useCases: [
      "Completing the FAFSA",
      "Understanding satisfactory academic progress",
      "Appealing a financial aid decision",
      "Managing loan entrance and exit counseling",
    ],
  },
  {
    title: "Academic Policies and Advising",
    icon: BookOpen,
    description:
      "Plain-language explainers for academic standing, degree audits, and registration policy — built to support advisors, not replace them.",
    useCases: [
      "Reading a degree audit",
      "Understanding academic standing and probation",
      "Planning next-term registration",
      "Withdrawing or taking a leave of absence",
    ],
  },
  {
    title: "Orientation and Student Life",
    icon: CalendarDays,
    description:
      "Welcoming, multilingual orientation films that orient new students and families to campus life, resources, and expectations.",
    useCases: [
      "First-week onboarding and move-in",
      "Campus safety and emergency protocols",
      "Student organization and involvement",
      "Family and supporter orientation",
    ],
  },
  {
    title: "Campus Systems and Portals",
    icon: LayoutGrid,
    description:
      "Captioned, screen-recorded tours of the digital systems students use every day — single sign-on, billing, learning management, and more.",
    useCases: [
      "Navigating the student portal",
      "Resetting passwords without a help-desk ticket",
      "Accessing the learning management system",
      "Viewing and paying a student bill",
    ],
  },
];

export function Solutions() {
  return (
    <>
      <section className="border-b border-border bg-gradient-subtle">
        <div className="container py-24 sm:py-32">
          <PageHeader
            eyebrow="Solutions"
            title="How we help institutions"
            description="InstructAI organizes its work around the six campus areas where complex information most often fails the people who need it. Each category below maps to real student and staff journeys."
          />
        </div>
      </section>

      <section className="container py-20 sm:py-28">
        <div className="grid gap-8 lg:grid-cols-2">
          {CATEGORIES.map((category, idx) => {
            const Icon = category.icon;
            return (
              <article
                key={category.title}
                data-ocid={`solutions.card.${idx}`}
                className="flex flex-col rounded-xl border border-border bg-card p-8 shadow-subtle"
              >
                <div className="flex items-start gap-4">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-6" />
                  </div>
                  <div className="min-w-0">
                    <h2
                      className="font-display text-xl font-semibold leading-snug text-foreground"
                      data-ocid={`solutions.card.${idx}.title`}
                    >
                      {category.title}
                    </h2>
                  </div>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
                  {category.description}
                </p>

                <div className="mt-6">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Example use cases
                  </h3>
                  <ul
                    className="mt-3 space-y-2"
                    data-ocid={`solutions.card.${idx}.use_cases`}
                  >
                    {category.useCases.map((useCase, uIdx) => (
                      <li
                        key={useCase}
                        data-ocid={`solutions.card.${idx}.use_case.${uIdx}`}
                        className="flex items-start gap-2 text-sm leading-relaxed text-foreground"
                      >
                        <span
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-accent"
                          aria-hidden="true"
                        />
                        {useCase}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="border-t border-border bg-secondary">
        <div className="container flex flex-col items-center gap-6 py-20 text-center sm:py-24">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Don't see your category?
          </h2>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
            We work across the full higher-education landscape. If your topic
            doesn't fit neatly above, we'll scope it with you.
          </p>
          <Button asChild size="lg" data-ocid="solutions.cta.contact">
            <Link to="/contact">
              Talk to our team
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}
