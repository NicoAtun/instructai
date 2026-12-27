import { PageHeader } from "@/components/PageHeader";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useSiteSettings, useSubmitLead } from "@/hooks/useQueries";
import type { LeadInput } from "@/types";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

// ---------------------------------------------------------------------------
// Form state + validation
// ---------------------------------------------------------------------------

interface FormState {
  // Contact Information
  firstName: string;
  lastName: string;
  workEmail: string;
  phone: string;
  institution: string;
  department: string;
  roleOrTitle: string;
  // Project Details
  communicationChallenge: string;
  processOrTopic: string;
  intendedStudentAudience: string;
  currentCommunicationMethod: string;
  approximateVideoCount: string;
  desiredCompletionDate: string;
  // Accessibility & Language
  accessibilityRequirements: string;
  languageNeeds: string;
  // Additional Information
  sourceMaterialLink: string;
  budgetRange: string;
  procurementRequirements: string;
  additionalDetails: string;
  referralSource: string;
  // Consents
  marketingConsent: boolean;
  privacyAcknowledgement: boolean;
}

type FormErrors = Partial<Record<keyof FormState, string>>;

const EMPTY: FormState = {
  firstName: "",
  lastName: "",
  workEmail: "",
  phone: "",
  institution: "",
  department: "",
  roleOrTitle: "",
  communicationChallenge: "",
  processOrTopic: "",
  intendedStudentAudience: "",
  currentCommunicationMethod: "",
  approximateVideoCount: "",
  desiredCompletionDate: "",
  accessibilityRequirements: "",
  languageNeeds: "",
  sourceMaterialLink: "",
  budgetRange: "",
  procurementRequirements: "",
  additionalDetails: "",
  referralSource: "",
  marketingConsent: false,
  privacyAcknowledgement: false,
};

// Institutional / work email: must look like a real org address. We reject
// the most common free-consumer providers so gmail.com/yahoo.com/outlook.com
// hotmail.com/aol.com/icloud.com/proton.me submissions are flagged.
const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "yahoo.com",
  "outlook.com",
  "hotmail.com",
  "aol.com",
  "icloud.com",
  "proton.me",
  "protonmail.com",
  "live.com",
  "msn.com",
]);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_RE =
  /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(:\d+)?(\/[^\s]*)?(\?[^\s]*)?(#[^\s]*)?$/i;

// Human-readable labels for each field, used by the error summary so the
// listed links carry meaningful context beyond the field id.
const FIELD_LABELS: Record<keyof FormState, string> = {
  firstName: "First name",
  lastName: "Last name",
  workEmail: "Work email",
  phone: "Phone",
  institution: "Institution",
  department: "Department or unit",
  roleOrTitle: "Role or title",
  communicationChallenge: "Communication challenge",
  processOrTopic: "Process or topic",
  intendedStudentAudience: "Intended student audience",
  currentCommunicationMethod: "Current communication method",
  approximateVideoCount: "Approximate video count",
  desiredCompletionDate: "Desired completion date",
  accessibilityRequirements: "Accessibility requirements",
  languageNeeds: "Language needs",
  sourceMaterialLink: "Source material link",
  budgetRange: "Budget range",
  procurementRequirements: "Procurement requirements",
  additionalDetails: "Additional details",
  referralSource: "How did you hear about us?",
  marketingConsent: "Marketing updates consent",
  privacyAcknowledgement: "Privacy acknowledgement",
};

function validateWorkEmail(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return "Please enter your work email.";
  if (!EMAIL_RE.test(trimmed)) return "Please enter a valid email address.";
  const domain = trimmed.split("@")[1]?.toLowerCase() ?? "";
  if (FREE_EMAIL_DOMAINS.has(domain)) {
    return "Please use your institutional or work email address.";
  }
  return undefined;
}

function validateUrl(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined; // optional
  if (!URL_RE.test(trimmed)) {
    return "Please enter a valid URL (e.g. https://example.edu).";
  }
  return undefined;
}

function validate(values: FormState): FormErrors {
  const errors: FormErrors = {};

  // Contact Information
  if (!values.firstName.trim())
    errors.firstName = "Please enter your first name.";
  if (!values.lastName.trim()) errors.lastName = "Please enter your last name.";
  const emailError = validateWorkEmail(values.workEmail);
  if (emailError) errors.workEmail = emailError;
  if (!values.institution.trim())
    errors.institution = "Please enter your institution.";
  if (!values.department.trim())
    errors.department = "Please enter your department or unit.";
  if (!values.roleOrTitle.trim())
    errors.roleOrTitle = "Please enter your role or title.";

  // Project Details
  if (!values.communicationChallenge.trim())
    errors.communicationChallenge =
      "Please describe the communication challenge you're trying to solve.";
  if (!values.processOrTopic.trim())
    errors.processOrTopic = "Please describe the process or topic.";
  if (!values.intendedStudentAudience.trim())
    errors.intendedStudentAudience =
      "Please describe the intended student audience.";
  if (!values.currentCommunicationMethod.trim())
    errors.currentCommunicationMethod =
      "Please describe how you currently communicate this material.";
  if (!values.approximateVideoCount)
    errors.approximateVideoCount = "Please select an approximate video count.";
  if (!values.desiredCompletionDate)
    errors.desiredCompletionDate = "Please select a desired completion date.";

  // Accessibility & Language
  if (!values.accessibilityRequirements.trim())
    errors.accessibilityRequirements =
      "Please describe your accessibility requirements (enter 'None' if none).";
  if (!values.languageNeeds.trim())
    errors.languageNeeds =
      "Please describe language needs (enter 'English only' if none).";

  // Additional Information
  const urlError = validateUrl(values.sourceMaterialLink);
  if (urlError) errors.sourceMaterialLink = urlError;

  if (!values.referralSource)
    errors.referralSource = "Please tell us how you heard about us.";

  // Consents
  if (!values.privacyAcknowledgement)
    errors.privacyAcknowledgement =
      "Please acknowledge the privacy notice to continue.";

  return errors;
}

// ---------------------------------------------------------------------------
// Field option sets
// ---------------------------------------------------------------------------

const VIDEO_COUNT_OPTIONS = [
  { value: "1", label: "1 video" },
  { value: "2-3", label: "2–3 videos" },
  { value: "4-6", label: "4–6 videos" },
  { value: "7-10", label: "7–10 videos" },
  { value: "10+", label: "More than 10" },
  { value: "unsure", label: "Not sure yet" },
];

const REFERRAL_OPTIONS = [
  { value: "colleague", label: "Colleague or peer" },
  { value: "conference", label: "Conference or event" },
  { value: "search", label: "Web search" },
  { value: "social", label: "Social media" },
  { value: "publication", label: "Publication or journal" },
  { value: "existing-client", label: "Existing client referral" },
  { value: "other", label: "Other" },
];

// ---------------------------------------------------------------------------
// Reusable field components
// ---------------------------------------------------------------------------

interface FieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}

function Field({
  id,
  label,
  required,
  error,
  hint,
  children,
  className,
}: FieldProps) {
  return (
    <div className={className ?? "space-y-2"}>
      <Label htmlFor={id} data-ocid={`contact.${id}.label`}>
        {label}
        {required && <span className="text-destructive"> *</span>}
      </Label>
      {hint && (
        <p className="text-xs leading-relaxed text-muted-foreground">{hint}</p>
      )}
      {children}
      {error && (
        <p
          id={`${id}-error`}
          className="text-xs text-destructive"
          data-ocid={`contact.${id}.error`}
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}

interface SectionProps {
  index: number;
  title: string;
  description: string;
  children: React.ReactNode;
}

function Section({ index, title, description, children }: SectionProps) {
  return (
    <fieldset className="border-t border-border pt-8 first:border-t-0 first:pt-0">
      <legend className="mb-1">
        <span className="flex items-baseline gap-3">
          <span
            className="font-mono text-xs font-semibold text-accent"
            aria-hidden="true"
          >
            {String(index).padStart(2, "0")}
          </span>
          <h3 className="font-display text-xl font-semibold tracking-tight text-foreground">
            {title}
          </h3>
        </span>
      </legend>
      <p className="mb-6 ml-8 text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------

const COOLDOWN_MS = 8000;

export function Contact() {
  const [values, setValues] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<
    Partial<Record<keyof FormState, boolean>>
  >({});
  const [submitted, setSubmitted] = useState(false);
  const [referenceNumber, setReferenceNumber] = useState<string>("");
  const [cooldownUntil, setCooldownUntil] = useState<number>(0);
  const [cooldownRemaining, setCooldownRemaining] = useState<number>(0);
  const submitLead = useSubmitLead();
  const siteSettings = useSiteSettings();
  const firstErrorRef = useRef<HTMLElement | null>(null);

  // Business contact info comes from site settings so admin edits
  // propagate to the public contact page. Fall back to defaults while
  // the query is loading or if the backend is unavailable.
  const businessEmail = siteSettings.data?.businessEmail ?? "";
  const businessPhone = siteSettings.data?.businessPhone ?? "";
  const phoneHref = businessPhone
    ? `tel:${businessPhone.replace(/[^+\d]/g, "")}`
    : "";
  const emailHref = businessEmail ? `mailto:${businessEmail}` : "";

  // Errors that should surface in the error summary. We mirror the per-field
  // display rule (touched + error present) so the summary stays in sync with
  // the inline role=alert messages and clears reactively as fields are fixed.
  const summaryErrors = useMemo(() => {
    return (Object.keys(values) as (keyof FormState)[])
      .filter((key) => touched[key] && errors[key])
      .map((key) => ({ field: key, message: errors[key] as string }));
  }, [touched, errors, values]);

  const today = useMemo(() => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }, []);

  // Cooldown countdown for duplicate-submission prevention.
  useEffect(() => {
    if (cooldownUntil === 0) {
      setCooldownRemaining(0);
      return;
    }
    const tick = () => {
      const remaining = Math.max(0, cooldownUntil - Date.now());
      setCooldownRemaining(remaining);
      if (remaining === 0) setCooldownUntil(0);
    };
    tick();
    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [cooldownUntil]);

  const updateText =
    (field: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
      setValues((v) => ({ ...v, [field]: e.target.value }));
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    };

  const updateSelect =
    (field: keyof FormState) =>
    (value: string): void => {
      setValues((v) => ({ ...v, [field]: value }));
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    };

  const updateCheckbox =
    (field: "marketingConsent" | "privacyAcknowledgement") =>
    (checked: boolean): void => {
      setValues((v) => ({ ...v, [field]: checked }));
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    };

  const handleBlur = (field: keyof FormState) => (): void => {
    setTouched((t) => ({ ...t, [field]: true }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    if (cooldownRemaining > 0) return;

    const nextErrors = validate(values);
    setErrors(nextErrors);
    setTouched(
      Object.fromEntries(Object.keys(values).map((k) => [k, true])) as Partial<
        Record<keyof FormState, boolean>
      >,
    );

    if (Object.keys(nextErrors).length > 0) {
      // Move focus to the first invalid field for accessibility.
      const firstErrorKey = Object.keys(nextErrors)[0] as keyof FormState;
      const el = document.getElementById(firstErrorKey);
      if (el) {
        firstErrorRef.current = el;
        el.focus();
      }
      return;
    }

    const payload: LeadInput = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      workEmail: values.workEmail.trim(),
      phone: values.phone.trim(),
      institution: values.institution.trim(),
      department: values.department.trim(),
      roleOrTitle: values.roleOrTitle.trim(),
      communicationChallenge: values.communicationChallenge.trim(),
      processOrTopic: values.processOrTopic.trim(),
      intendedStudentAudience: values.intendedStudentAudience.trim(),
      currentCommunicationMethod: values.currentCommunicationMethod.trim(),
      approximateVideoCount: values.approximateVideoCount,
      desiredCompletionDate: values.desiredCompletionDate,
      accessibilityRequirements: values.accessibilityRequirements.trim(),
      languageNeeds: values.languageNeeds.trim(),
      sourceMaterialLink: values.sourceMaterialLink.trim(),
      budgetRange: values.budgetRange.trim(),
      procurementRequirements: values.procurementRequirements.trim(),
      additionalDetails: values.additionalDetails.trim(),
      referralSource: values.referralSource,
      marketingConsent: values.marketingConsent,
      privacyAcknowledgement: values.privacyAcknowledgement,
    };

    submitLead.mutate(payload, {
      onSuccess: (lead) => {
        setReferenceNumber(lead.referenceNumber || "");
        setSubmitted(true);
        setCooldownUntil(Date.now() + COOLDOWN_MS);
      },
    });
  };

  const handleReset = (): void => {
    setValues(EMPTY);
    setErrors({});
    setTouched({});
    setSubmitted(false);
    setReferenceNumber("");
    submitLead.reset();
  };

  const cooldownSeconds = Math.ceil(cooldownRemaining / 1000);
  const submitDisabled = submitLead.isPending || cooldownRemaining > 0;

  return (
    <>
      <section className="border-b border-border bg-gradient-subtle">
        <div className="container py-24 sm:py-32">
          <PageHeader
            eyebrow="Project Inquiry"
            title="Start a video project"
            description="Tell us about your research, course, or initiative. A producer reads every submission and responds with a tailored proposal — usually within two business days."
          />
        </div>
      </section>

      <section className="container py-20 sm:py-28">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_2fr]">
          {/* Sidebar — what to expect */}
          <aside className="lg:pt-2">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">
              What to expect
            </h2>
            <ul className="mt-6 space-y-5">
              {[
                {
                  title: "A real response",
                  body: "A producer reads every submission and replies personally — no autoresponders.",
                },
                {
                  title: "A scoped proposal",
                  body: "We outline objectives, deliverables, accessibility features, timeline, and fee.",
                },
                {
                  title: "A limited roster",
                  body: "We take on a small number of engagements each term to protect editorial quality.",
                },
              ].map((item, idx) => (
                <li
                  key={item.title}
                  data-ocid={`contact.expectation.${idx}`}
                  className="flex gap-3"
                >
                  <span
                    className="mt-2 size-1.5 shrink-0 rounded-full bg-accent"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {item.title}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {item.body}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-10 rounded-lg border border-border bg-card p-5">
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <Mail className="size-4 text-accent" />
                Prefer to reach us directly?
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                For existing engagements or press inquiries, contact the team
                using the details below.
              </p>
              <ul className="mt-4 space-y-3">
                {businessEmail && (
                  <li>
                    <a
                      href={emailHref}
                      data-ocid="contact.sidebar.email_link"
                      className="group flex items-center gap-3 rounded-md text-sm font-medium text-foreground transition-smooth hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <span
                        className="flex size-8 shrink-0 items-center justify-center rounded-md bg-accent/10 text-accent"
                        aria-hidden="true"
                      >
                        <Mail className="size-4" />
                      </span>
                      <span className="min-w-0 break-all">{businessEmail}</span>
                    </a>
                  </li>
                )}
                {businessPhone && (
                  <li>
                    <a
                      href={phoneHref}
                      data-ocid="contact.sidebar.phone_link"
                      className="group flex items-center gap-3 rounded-md text-sm font-medium text-foreground transition-smooth hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <span
                        className="flex size-8 shrink-0 items-center justify-center rounded-md bg-accent/10 text-accent"
                        aria-hidden="true"
                      >
                        <Phone className="size-4" />
                      </span>
                      <span>{businessPhone}</span>
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </aside>

          {/* Form / confirmation */}
          <div className="lg:pt-2">
            {submitted ? (
              <output
                data-ocid="contact.success_state"
                aria-live="polite"
                className="rounded-xl border border-border bg-card p-8 shadow-subtle sm:p-10"
              >
                <div className="flex size-12 items-center justify-center rounded-full bg-success/10 text-success">
                  <CheckCircle2 className="size-6" />
                </div>
                <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight text-foreground">
                  Your inquiry is in.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  We've received your project inquiry and a producer will
                  respond within two business days. If your timeline is urgent,
                  please note that in your reply.
                </p>

                <dl className="mt-6 rounded-lg border border-border bg-muted/40 p-4">
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Your reference number
                  </dt>
                  <dd
                    className="mt-1 font-mono text-lg font-semibold text-foreground"
                    data-ocid="contact.reference_number"
                  >
                    {referenceNumber || "—"}
                  </dd>
                </dl>

                <div className="mt-6">
                  <h3 className="text-sm font-semibold text-foreground">
                    What happens next
                  </h3>
                  <ol className="mt-3 space-y-3">
                    {[
                      "A producer reviews your inquiry and confirms receipt by email.",
                      "We schedule a short discovery call to scope objectives, audience, and accessibility needs.",
                      "You receive a tailored proposal with deliverables, timeline, and fee.",
                    ].map((step, idx) => (
                      <li
                        key={step}
                        data-ocid={`contact.next_step.${idx}`}
                        className="flex gap-3"
                      >
                        <span
                          className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-accent/10 font-mono text-xs font-semibold text-accent"
                          aria-hidden="true"
                        >
                          {idx + 1}
                        </span>
                        <span className="text-sm leading-relaxed text-muted-foreground">
                          {step}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>

                <Button
                  variant="outline"
                  className="mt-8"
                  onClick={handleReset}
                  disabled={cooldownRemaining > 0}
                  data-ocid="contact.submit_another_button"
                >
                  {cooldownRemaining > 0
                    ? `Submit another in ${cooldownSeconds}s`
                    : "Submit another inquiry"}
                </Button>
              </output>
            ) : (
              <form
                noValidate
                onSubmit={handleSubmit}
                className="rounded-xl border border-border bg-card p-6 shadow-subtle sm:p-8"
                data-ocid="contact.form"
                aria-describedby="contact-warning"
              >
                {/* Error summary — announced when validation fails. Listed
                    links jump to the offending input. Renders only when there
                    are errors and is the first element in the form so it is
                    immediately visible and announced via aria-live. */}
                {summaryErrors.length > 0 && (
                  <section
                    aria-live="assertive"
                    aria-labelledby="contact-error-summary-title"
                    data-ocid="contact.error_summary"
                    className="mb-8 rounded-lg border border-destructive/40 bg-destructive/5 p-4 sm:p-5"
                  >
                    <h2
                      id="contact-error-summary-title"
                      className="font-display text-base font-semibold text-destructive"
                    >
                      Please correct the following errors
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      Review the fields below and try again.
                    </p>
                    <ul className="mt-3 space-y-1.5">
                      {summaryErrors.map(({ field, message }) => (
                        <li key={field}>
                          <a
                            href={`#${field}`}
                            className="text-sm font-medium text-destructive underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm"
                            data-ocid={`contact.error_summary.link.${field}`}
                          >
                            {FIELD_LABELS[field]}: {message}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* Prominent warning notice */}
                <Alert
                  variant="destructive"
                  className="mb-8"
                  data-ocid="contact.warning"
                  id="contact-warning"
                >
                  <AlertTriangle className="size-4" />
                  <AlertTitle>
                    Do not submit confidential information
                  </AlertTitle>
                  <AlertDescription>
                    Do not submit confidential student information, protected
                    health information, disability documentation, education
                    records, account credentials, or other sensitive personal
                    data. Share only what is necessary to scope the project.
                  </AlertDescription>
                </Alert>

                {/* Section 01 — Contact Information */}
                <Section
                  index={1}
                  title="Contact Information"
                  description="Tell us who you are and where you work."
                >
                  <Field
                    id="firstName"
                    label="First name"
                    required
                    error={touched.firstName ? errors.firstName : undefined}
                  >
                    <Input
                      id="firstName"
                      name="firstName"
                      autoComplete="given-name"
                      value={values.firstName}
                      onChange={updateText("firstName")}
                      onBlur={handleBlur("firstName")}
                      aria-invalid={!!errors.firstName}
                      aria-describedby={
                        errors.firstName ? "firstName-error" : undefined
                      }
                      data-ocid="contact.firstName.input"
                    />
                  </Field>

                  <Field
                    id="lastName"
                    label="Last name"
                    required
                    error={touched.lastName ? errors.lastName : undefined}
                  >
                    <Input
                      id="lastName"
                      name="lastName"
                      autoComplete="family-name"
                      value={values.lastName}
                      onChange={updateText("lastName")}
                      onBlur={handleBlur("lastName")}
                      aria-invalid={!!errors.lastName}
                      aria-describedby={
                        errors.lastName ? "lastName-error" : undefined
                      }
                      data-ocid="contact.lastName.input"
                    />
                  </Field>

                  <Field
                    id="workEmail"
                    label="Work email"
                    required
                    error={touched.workEmail ? errors.workEmail : undefined}
                    hint="Use your institutional or work email address."
                  >
                    <Input
                      id="workEmail"
                      name="workEmail"
                      type="email"
                      autoComplete="email"
                      value={values.workEmail}
                      onChange={updateText("workEmail")}
                      onBlur={handleBlur("workEmail")}
                      aria-invalid={!!errors.workEmail}
                      aria-describedby={
                        errors.workEmail ? "workEmail-error" : undefined
                      }
                      data-ocid="contact.workEmail.input"
                    />
                  </Field>

                  <Field
                    id="phone"
                    label="Phone"
                    error={touched.phone ? errors.phone : undefined}
                    hint="Optional — useful for time-sensitive projects."
                  >
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      value={values.phone}
                      onChange={updateText("phone")}
                      onBlur={handleBlur("phone")}
                      data-ocid="contact.phone.input"
                    />
                  </Field>

                  <Field
                    id="institution"
                    label="Institution"
                    required
                    error={touched.institution ? errors.institution : undefined}
                  >
                    <Input
                      id="institution"
                      name="institution"
                      autoComplete="organization"
                      value={values.institution}
                      onChange={updateText("institution")}
                      onBlur={handleBlur("institution")}
                      aria-invalid={!!errors.institution}
                      aria-describedby={
                        errors.institution ? "institution-error" : undefined
                      }
                      data-ocid="contact.institution.input"
                    />
                  </Field>

                  <Field
                    id="department"
                    label="Department or unit"
                    required
                    error={touched.department ? errors.department : undefined}
                  >
                    <Input
                      id="department"
                      name="department"
                      value={values.department}
                      onChange={updateText("department")}
                      onBlur={handleBlur("department")}
                      aria-invalid={!!errors.department}
                      aria-describedby={
                        errors.department ? "department-error" : undefined
                      }
                      data-ocid="contact.department.input"
                    />
                  </Field>

                  <Field
                    id="roleOrTitle"
                    label="Role or title"
                    required
                    error={touched.roleOrTitle ? errors.roleOrTitle : undefined}
                    className="sm:col-span-2"
                  >
                    <Input
                      id="roleOrTitle"
                      name="roleOrTitle"
                      autoComplete="organization-title"
                      value={values.roleOrTitle}
                      onChange={updateText("roleOrTitle")}
                      onBlur={handleBlur("roleOrTitle")}
                      aria-invalid={!!errors.roleOrTitle}
                      aria-describedby={
                        errors.roleOrTitle ? "roleOrTitle-error" : undefined
                      }
                      data-ocid="contact.roleOrTitle.input"
                    />
                  </Field>
                </Section>

                {/* Section 02 — Project Details */}
                <Section
                  index={2}
                  title="Project Details"
                  description="Help us understand what you're trying to communicate and to whom."
                >
                  <Field
                    id="communicationChallenge"
                    label="Communication challenge"
                    required
                    error={
                      touched.communicationChallenge
                        ? errors.communicationChallenge
                        : undefined
                    }
                    hint="What's hard to explain with text or static images today?"
                    className="sm:col-span-2"
                  >
                    <Textarea
                      id="communicationChallenge"
                      name="communicationChallenge"
                      rows={3}
                      value={values.communicationChallenge}
                      onChange={updateText("communicationChallenge")}
                      onBlur={handleBlur("communicationChallenge")}
                      aria-invalid={!!errors.communicationChallenge}
                      aria-describedby={
                        errors.communicationChallenge
                          ? "communicationChallenge-error"
                          : undefined
                      }
                      data-ocid="contact.communicationChallenge.input"
                    />
                  </Field>

                  <Field
                    id="processOrTopic"
                    label="Process or topic"
                    required
                    error={
                      touched.processOrTopic ? errors.processOrTopic : undefined
                    }
                    hint="The subject the video(s) will explain."
                    className="sm:col-span-2"
                  >
                    <Textarea
                      id="processOrTopic"
                      name="processOrTopic"
                      rows={3}
                      value={values.processOrTopic}
                      onChange={updateText("processOrTopic")}
                      onBlur={handleBlur("processOrTopic")}
                      aria-invalid={!!errors.processOrTopic}
                      aria-describedby={
                        errors.processOrTopic
                          ? "processOrTopic-error"
                          : undefined
                      }
                      data-ocid="contact.processOrTopic.input"
                    />
                  </Field>

                  <Field
                    id="intendedStudentAudience"
                    label="Intended student audience"
                    required
                    error={
                      touched.intendedStudentAudience
                        ? errors.intendedStudentAudience
                        : undefined
                    }
                    hint="Course level, major, prerequisites, etc."
                    className="sm:col-span-2"
                  >
                    <Textarea
                      id="intendedStudentAudience"
                      name="intendedStudentAudience"
                      rows={3}
                      value={values.intendedStudentAudience}
                      onChange={updateText("intendedStudentAudience")}
                      onBlur={handleBlur("intendedStudentAudience")}
                      aria-invalid={!!errors.intendedStudentAudience}
                      aria-describedby={
                        errors.intendedStudentAudience
                          ? "intendedStudentAudience-error"
                          : undefined
                      }
                      data-ocid="contact.intendedStudentAudience.input"
                    />
                  </Field>

                  <Field
                    id="currentCommunicationMethod"
                    label="Current communication method"
                    required
                    error={
                      touched.currentCommunicationMethod
                        ? errors.currentCommunicationMethod
                        : undefined
                    }
                    hint="How do students encounter this material today?"
                    className="sm:col-span-2"
                  >
                    <Textarea
                      id="currentCommunicationMethod"
                      name="currentCommunicationMethod"
                      rows={3}
                      value={values.currentCommunicationMethod}
                      onChange={updateText("currentCommunicationMethod")}
                      onBlur={handleBlur("currentCommunicationMethod")}
                      aria-invalid={!!errors.currentCommunicationMethod}
                      aria-describedby={
                        errors.currentCommunicationMethod
                          ? "currentCommunicationMethod-error"
                          : undefined
                      }
                      data-ocid="contact.currentCommunicationMethod.input"
                    />
                  </Field>

                  <Field
                    id="approximateVideoCount"
                    label="Approximate video count"
                    required
                    error={
                      touched.approximateVideoCount
                        ? errors.approximateVideoCount
                        : undefined
                    }
                  >
                    <Select
                      value={values.approximateVideoCount}
                      onValueChange={updateSelect("approximateVideoCount")}
                    >
                      <SelectTrigger
                        id="approximateVideoCount"
                        aria-invalid={!!errors.approximateVideoCount}
                        aria-describedby={
                          errors.approximateVideoCount
                            ? "approximateVideoCount-error"
                            : undefined
                        }
                        className="w-full"
                        data-ocid="contact.approximateVideoCount.select"
                      >
                        <SelectValue placeholder="Select a range" />
                      </SelectTrigger>
                      <SelectContent>
                        {VIDEO_COUNT_OPTIONS.map((opt) => (
                          <SelectItem
                            key={opt.value}
                            value={opt.value}
                            data-ocid={`contact.approximateVideoCount.option.${opt.value}`}
                          >
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>

                  <Field
                    id="desiredCompletionDate"
                    label="Desired completion date"
                    required
                    error={
                      touched.desiredCompletionDate
                        ? errors.desiredCompletionDate
                        : undefined
                    }
                    hint="Earliest selectable date is today."
                  >
                    <Input
                      id="desiredCompletionDate"
                      name="desiredCompletionDate"
                      type="date"
                      min={today}
                      value={values.desiredCompletionDate}
                      onChange={updateText("desiredCompletionDate")}
                      onBlur={handleBlur("desiredCompletionDate")}
                      aria-invalid={!!errors.desiredCompletionDate}
                      aria-describedby={
                        errors.desiredCompletionDate
                          ? "desiredCompletionDate-error"
                          : undefined
                      }
                      data-ocid="contact.desiredCompletionDate.input"
                    />
                  </Field>
                </Section>

                {/* Section 03 — Accessibility & Language */}
                <Section
                  index={3}
                  title="Accessibility & Language"
                  description="Accessibility is built into every engagement. Tell us your requirements."
                >
                  <Field
                    id="accessibilityRequirements"
                    label="Accessibility requirements"
                    required
                    error={
                      touched.accessibilityRequirements
                        ? errors.accessibilityRequirements
                        : undefined
                    }
                    hint="Captions, transcripts, audio description, screen-reader-friendly visuals, etc. Enter 'None' if none."
                    className="sm:col-span-2"
                  >
                    <Textarea
                      id="accessibilityRequirements"
                      name="accessibilityRequirements"
                      rows={3}
                      value={values.accessibilityRequirements}
                      onChange={updateText("accessibilityRequirements")}
                      onBlur={handleBlur("accessibilityRequirements")}
                      aria-invalid={!!errors.accessibilityRequirements}
                      aria-describedby={
                        errors.accessibilityRequirements
                          ? "accessibilityRequirements-error"
                          : undefined
                      }
                      data-ocid="contact.accessibilityRequirements.input"
                    />
                  </Field>

                  <Field
                    id="languageNeeds"
                    label="Language needs"
                    required
                    error={
                      touched.languageNeeds ? errors.languageNeeds : undefined
                    }
                    hint="Languages for narration, captions, or on-screen text. Enter 'English only' if none."
                    className="sm:col-span-2"
                  >
                    <Textarea
                      id="languageNeeds"
                      name="languageNeeds"
                      rows={3}
                      value={values.languageNeeds}
                      onChange={updateText("languageNeeds")}
                      onBlur={handleBlur("languageNeeds")}
                      aria-invalid={!!errors.languageNeeds}
                      aria-describedby={
                        errors.languageNeeds ? "languageNeeds-error" : undefined
                      }
                      data-ocid="contact.languageNeeds.input"
                    />
                  </Field>
                </Section>

                {/* Section 04 — Additional Information */}
                <Section
                  index={4}
                  title="Additional Information"
                  description="Tell us how you heard about us. Other details in this section are optional."
                >
                  <Field
                    id="sourceMaterialLink"
                    label="Source material link"
                    error={
                      touched.sourceMaterialLink
                        ? errors.sourceMaterialLink
                        : undefined
                    }
                    hint="Optional — a URL to existing slides, papers, or outlines."
                    className="sm:col-span-2"
                  >
                    <Input
                      id="sourceMaterialLink"
                      name="sourceMaterialLink"
                      type="url"
                      inputMode="url"
                      placeholder="https://"
                      value={values.sourceMaterialLink}
                      onChange={updateText("sourceMaterialLink")}
                      onBlur={handleBlur("sourceMaterialLink")}
                      aria-invalid={!!errors.sourceMaterialLink}
                      aria-describedby={
                        errors.sourceMaterialLink
                          ? "sourceMaterialLink-error"
                          : undefined
                      }
                      data-ocid="contact.sourceMaterialLink.input"
                    />
                  </Field>

                  <Field
                    id="budgetRange"
                    label="Budget range"
                    error={touched.budgetRange ? errors.budgetRange : undefined}
                    hint="Optional — helps us right-size the proposal."
                  >
                    <Input
                      id="budgetRange"
                      name="budgetRange"
                      placeholder="e.g. $10k–$25k"
                      value={values.budgetRange}
                      onChange={updateText("budgetRange")}
                      onBlur={handleBlur("budgetRange")}
                      data-ocid="contact.budgetRange.input"
                    />
                  </Field>

                  <Field
                    id="procurementRequirements"
                    label="Procurement requirements"
                    error={
                      touched.procurementRequirements
                        ? errors.procurementRequirements
                        : undefined
                    }
                    hint="Optional — PO number, vendor forms, contract review, etc."
                  >
                    <Input
                      id="procurementRequirements"
                      name="procurementRequirements"
                      value={values.procurementRequirements}
                      onChange={updateText("procurementRequirements")}
                      onBlur={handleBlur("procurementRequirements")}
                      data-ocid="contact.procurementRequirements.input"
                    />
                  </Field>

                  <Field
                    id="additionalDetails"
                    label="Additional details"
                    error={
                      touched.additionalDetails
                        ? errors.additionalDetails
                        : undefined
                    }
                    hint="Anything else we should know."
                    className="sm:col-span-2"
                  >
                    <Textarea
                      id="additionalDetails"
                      name="additionalDetails"
                      rows={4}
                      value={values.additionalDetails}
                      onChange={updateText("additionalDetails")}
                      onBlur={handleBlur("additionalDetails")}
                      data-ocid="contact.additionalDetails.input"
                    />
                  </Field>

                  <Field
                    id="referralSource"
                    label="How did you hear about us?"
                    required
                    error={
                      touched.referralSource ? errors.referralSource : undefined
                    }
                    className="sm:col-span-2"
                  >
                    <Select
                      value={values.referralSource}
                      onValueChange={updateSelect("referralSource")}
                    >
                      <SelectTrigger
                        id="referralSource"
                        aria-invalid={!!errors.referralSource}
                        aria-describedby={
                          errors.referralSource
                            ? "referralSource-error"
                            : undefined
                        }
                        className="w-full"
                        data-ocid="contact.referralSource.select"
                      >
                        <SelectValue placeholder="Select a source" />
                      </SelectTrigger>
                      <SelectContent>
                        {REFERRAL_OPTIONS.map((opt) => (
                          <SelectItem
                            key={opt.value}
                            value={opt.value}
                            data-ocid={`contact.referralSource.option.${opt.value}`}
                          >
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                </Section>

                {/* Section 05 — Consents */}
                <Section
                  index={5}
                  title="Consents"
                  description="Please review and acknowledge before submitting."
                >
                  <div className="sm:col-span-2 space-y-5">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        id="marketingConsent"
                        checked={values.marketingConsent}
                        onCheckedChange={(c) =>
                          updateCheckbox("marketingConsent")(c === true)
                        }
                        data-ocid="contact.marketingConsent.checkbox"
                      />
                      <div className="space-y-1">
                        <Label
                          htmlFor="marketingConsent"
                          className="text-sm font-medium leading-relaxed text-foreground"
                          data-ocid="contact.marketingConsent.label"
                        >
                          Send me occasional updates about accessible
                          communication for higher education.
                        </Label>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          Optional. You can unsubscribe at any time.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Checkbox
                        id="privacyAcknowledgement"
                        checked={values.privacyAcknowledgement}
                        onCheckedChange={(c) =>
                          updateCheckbox("privacyAcknowledgement")(c === true)
                        }
                        aria-invalid={!!errors.privacyAcknowledgement}
                        aria-describedby={
                          errors.privacyAcknowledgement
                            ? "privacyAcknowledgement-error"
                            : undefined
                        }
                        data-ocid="contact.privacyAcknowledgement.checkbox"
                      />
                      <div className="space-y-1">
                        <Label
                          htmlFor="privacyAcknowledgement"
                          className="text-sm font-medium leading-relaxed text-foreground"
                          data-ocid="contact.privacyAcknowledgement.label"
                        >
                          I acknowledge that I will not submit confidential
                          student information, protected health information,
                          disability documentation, education records, account
                          credentials, or other sensitive personal data, and I
                          agree to the{" "}
                          <a
                            href="/privacy"
                            className="font-medium text-accent underline-offset-4 hover:underline"
                          >
                            Privacy Policy
                          </a>
                          .
                        </Label>
                        {errors.privacyAcknowledgement && (
                          <p
                            id="privacyAcknowledgement-error"
                            className="text-xs text-destructive"
                            data-ocid="contact.privacyAcknowledgement.error"
                            role="alert"
                          >
                            {errors.privacyAcknowledgement}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </Section>

                {submitLead.isError && (
                  <Alert
                    variant="destructive"
                    className="mt-6"
                    data-ocid="contact.error_state"
                  >
                    <AlertTriangle className="size-4" />
                    <AlertTitle>Something went wrong.</AlertTitle>
                    <AlertDescription>
                      We couldn't submit your inquiry. Please try again, or
                      email hello@instructai.studio directly.
                    </AlertDescription>
                  </Alert>
                )}

                <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <Button
                    type="submit"
                    disabled={submitDisabled}
                    data-ocid="contact.submit_button"
                  >
                    {submitLead.isPending ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Submitting…
                      </>
                    ) : cooldownRemaining > 0 ? (
                      <>
                        <Clock className="size-4" />
                        Please wait {cooldownSeconds}s
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="size-4" />
                        Submit inquiry
                      </>
                    )}
                  </Button>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    A producer responds within two business days. See our{" "}
                    <a href="/privacy" className="underline">
                      Privacy Policy
                    </a>{" "}
                    for how we use your information.
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
