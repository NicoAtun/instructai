import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import {
  useDispatchEmail,
  useEmailProviderConfig,
  useEmailSettings,
  useSaveEmailProviderConfig,
  useSaveEmailSettings,
  useSiteSettings,
  useUpdateSiteSettings,
} from "@/hooks/useQueries";
import type { EmailDispatchResult, EmailFunction } from "@/types";
import { EmailFunction as EmailFunctionEnum } from "@/types";
import {
  AtSign,
  CheckCircle2,
  KeyRound,
  Loader2,
  Mail,
  MailCheck,
  Phone,
  Save,
  Send,
  TriangleAlert,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

/**
 * Admin email settings. Manages business email addresses, the transactional
 * email provider, a test-email dispatch, and a reference list of the six email
 * functions the backend can send.
 */
export function EmailSettings() {
  return (
    <section
      className="container py-8 sm:py-10"
      data-ocid="admin.email_settings.page"
    >
      <div className="mx-auto max-w-4xl space-y-8">
        <AdminPageHeader
          eyebrow="Administration"
          title="Email Settings"
          description="Manage sender identity, business inboxes, and the transactional email provider used for confirmations and notifications."
          icon={Mail}
        />
        <BusinessEmailsSection />
        <BusinessPhoneSection />
        <ProviderSection />
        <TestEmailSection />
        <FunctionsReferenceSection />
      </div>
      <Toaster richColors position="top-right" />
    </section>
  );
}

// ---------------------------------------------------------------------------
// Section 1 — Business Email Addresses
// ---------------------------------------------------------------------------

const BUSINESS_FIELDS = [
  {
    id: "primaryEmail",
    label: "Primary email",
    placeholder: "rich@instructai.org",
    help: "Default sender address for outbound email.",
  },
  {
    id: "generalInquiryEmail",
    label: "General inquiry email",
    placeholder: "hello@instructai.org",
    help: "Public-facing address for general questions.",
  },
  {
    id: "projectEmail",
    label: "Project email",
    placeholder: "projects@instructai.org",
    help: "Address used for active project correspondence.",
  },
  {
    id: "proposalEmail",
    label: "Proposal email",
    placeholder: "proposals@instructai.org",
    help: "Address used to send and receive proposals.",
  },
  {
    id: "senderDisplayName",
    label: "Sender display name",
    placeholder: "InstructAI",
    help: "Friendly name shown in the From field of outbound email.",
  },
  {
    id: "replyToAddress",
    label: "Reply-to address",
    placeholder: "rich@instructai.org",
    help: "Address that receives replies to outbound email.",
  },
] as const;

function BusinessEmailsSection() {
  const { data, isLoading } = useEmailSettings();
  const saveSettings = useSaveEmailSettings();

  const [form, setForm] = useState({
    primaryEmail: "",
    generalInquiryEmail: "",
    projectEmail: "",
    proposalEmail: "",
    senderDisplayName: "",
    replyToAddress: "",
  });

  useEffect(() => {
    if (data) {
      setForm({
        primaryEmail: data.primaryEmail ?? "",
        generalInquiryEmail: data.generalInquiryEmail ?? "",
        projectEmail: data.projectEmail ?? "",
        proposalEmail: data.proposalEmail ?? "",
        senderDisplayName: data.senderDisplayName ?? "",
        replyToAddress: data.replyToAddress ?? "",
      });
    }
  }, [data]);

  const isDirty =
    !!data &&
    BUSINESS_FIELDS.some(
      (f) => form[f.id] !== (data[f.id as keyof typeof data] ?? ""),
    );

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isDirty) return;
    saveSettings.mutate(form, {
      onSuccess: () => {
        toast.success("Email addresses saved", {
          description: "Business email addresses have been updated.",
        });
      },
      onError: () => {
        toast.error("Could not save email addresses", {
          description: "Please try again. Verify your admin session is active.",
        });
      },
    });
  }

  return (
    <Card data-ocid="admin.email_settings.business.panel">
      <CardHeader>
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-md bg-secondary text-foreground">
            <AtSign className="size-4" aria-hidden />
          </span>
          <div>
            <CardTitle className="font-display text-lg">
              Business Email Addresses
            </CardTitle>
            <CardDescription>
              Sender identity and the inboxes used for inquiries, projects, and
              proposals.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <BusinessSkeleton />
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-4"
            data-ocid="admin.email_settings.business.form"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              {BUSINESS_FIELDS.map((field) => (
                <div key={field.id} className="space-y-2">
                  <Label htmlFor={field.id} className="text-sm font-medium">
                    {field.label}
                  </Label>
                  <Input
                    id={field.id}
                    name={field.id}
                    type={field.id === "senderDisplayName" ? "text" : "email"}
                    autoComplete="email"
                    placeholder={field.placeholder}
                    value={form[field.id]}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        [field.id]: e.target.value,
                      }))
                    }
                    data-ocid={`admin.email_settings.business.input.${field.id}`}
                    aria-describedby={`${field.id}-help`}
                  />
                  <p
                    id={`${field.id}-help`}
                    className="text-xs text-muted-foreground"
                  >
                    {field.help}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="submit"
                disabled={!isDirty || saveSettings.isPending}
                data-ocid="admin.email_settings.business.save_button"
              >
                {saveSettings.isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                    Saving…
                  </>
                ) : (
                  <>
                    <Save className="size-4" aria-hidden />
                    Save changes
                  </>
                )}
              </Button>

              {saveSettings.isError && (
                <Alert
                  variant="destructive"
                  className="flex-1"
                  data-ocid="admin.email_settings.business.error_state"
                >
                  <TriangleAlert className="size-4" aria-hidden />
                  <AlertTitle>Could not save email addresses</AlertTitle>
                  <AlertDescription>
                    Please try again. If the problem persists, verify your
                    administrator session is still active.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Section 2 — Business Phone (editable on this page; persisted via SiteSettings)
// ---------------------------------------------------------------------------
//
// The business phone number lives on the SiteSettings record (not EmailSettings)
// so it can be surfaced on the public Contact page alongside the business
// email. This section lets the admin edit and save the phone directly on the
// Email Settings page without navigating away; the saved value is returned by
// the site settings query and reflected on the Contact page.

function BusinessPhoneSection() {
  const { data, isLoading } = useSiteSettings();
  const updateSettings = useUpdateSiteSettings();

  const [phone, setPhone] = useState("");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (data) {
      setPhone(data.businessPhone ?? "");
      setTouched(false);
    }
  }, [data]);

  const isDirty = !!data && touched && phone !== (data.businessPhone ?? "");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isDirty || !data) return;
    const payload = {
      schedulingUrl: data.schedulingUrl ?? "",
      businessEmail: data.businessEmail ?? "",
      businessPhone: phone.trim(),
    };
    updateSettings.mutate(payload, {
      onSuccess: () => {
        toast.success("Business phone saved", {
          description: "The business phone number has been updated.",
        });
      },
      onError: () => {
        toast.error("Could not save business phone", {
          description: "Please try again. Verify your admin session is active.",
        });
      },
    });
  }

  return (
    <Card data-ocid="admin.email_settings.business_phone.panel">
      <CardHeader>
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-md bg-secondary text-foreground">
            <Phone className="size-4" aria-hidden />
          </span>
          <div>
            <CardTitle className="font-display text-lg">
              Business Phone
            </CardTitle>
            <CardDescription>
              The business phone number shown on the public Contact page. Edit
              and save it here.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div
            className="space-y-2"
            data-ocid="admin.email_settings.business_phone.loading_state"
          >
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-9 w-full max-w-sm" />
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-4"
            data-ocid="admin.email_settings.business_phone.form"
          >
            <div className="space-y-2">
              <Label htmlFor="businessPhone" className="text-sm font-medium">
                Business phone
              </Label>
              <Input
                id="businessPhone"
                name="businessPhone"
                type="tel"
                autoComplete="tel"
                placeholder="515-229-1666"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setTouched(true);
                }}
                className="max-w-sm"
                data-ocid="admin.email_settings.business_phone.input"
                aria-describedby="businessPhone-help"
              />
              <p
                id="businessPhone-help"
                className="text-xs text-muted-foreground"
              >
                Shown as a clickable tel: link on the Contact page sidebar.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="submit"
                disabled={!isDirty || updateSettings.isPending}
                data-ocid="admin.email_settings.business_phone.save_button"
              >
                {updateSettings.isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                    Saving…
                  </>
                ) : (
                  <>
                    <Save className="size-4" aria-hidden />
                    Save phone
                  </>
                )}
              </Button>

              {updateSettings.isError && (
                <Alert
                  variant="destructive"
                  className="flex-1"
                  data-ocid="admin.email_settings.business_phone.error_state"
                >
                  <TriangleAlert className="size-4" aria-hidden />
                  <AlertTitle>Could not save business phone</AlertTitle>
                  <AlertDescription>
                    Please try again. If the problem persists, verify your
                    administrator session is still active.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Section 3 — Transactional Email Provider
// ---------------------------------------------------------------------------

const API_KEY_PLACEHOLDER = "••••••••";

function ProviderSection() {
  const { data, isLoading } = useEmailProviderConfig();
  const saveConfig = useSaveEmailProviderConfig();

  const [provider, setProvider] = useState("");
  const [fromDomain, setFromDomain] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [apiKeyTouched, setApiKeyTouched] = useState(false);

  useEffect(() => {
    if (data) {
      setProvider(data.provider ?? "");
      setFromDomain(data.fromDomain ?? "");
      // Never surface the stored key. Show the placeholder when configured.
      setApiKey("");
      setApiKeyTouched(false);
    }
  }, [data]);

  const configured = !!data?.configured;

  const isDirty =
    !!data &&
    (provider !== (data.provider ?? "") ||
      fromDomain !== (data.fromDomain ?? "") ||
      (apiKeyTouched && apiKey.length > 0));

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isDirty) return;
    // If the user left the API key field empty, send an empty string so the
    // backend preserves the existing key.
    const payload = {
      provider: provider.trim(),
      fromDomain: fromDomain.trim(),
      apiKey: apiKeyTouched && apiKey.length > 0 ? apiKey : "",
      configured: !!(provider.trim() && fromDomain.trim()),
    };
    saveConfig.mutate(payload, {
      onSuccess: () => {
        toast.success("Provider settings saved", {
          description: "Transactional email provider configuration updated.",
        });
        setApiKey("");
        setApiKeyTouched(false);
      },
      onError: () => {
        toast.error("Could not save provider settings", {
          description: "Please try again. Verify your admin session is active.",
        });
      },
    });
  }

  return (
    <Card data-ocid="admin.email_settings.provider.panel">
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-2">
            <span className="flex size-8 items-center justify-center rounded-md bg-secondary text-foreground">
              <KeyRound className="size-4" aria-hidden />
            </span>
            <div>
              <CardTitle className="font-display text-lg">
                Transactional Email Provider
              </CardTitle>
              <CardDescription>
                Credentials for the service that delivers outbound email. The
                API key is stored in the backend only and never displayed after
                saving.
              </CardDescription>
            </div>
          </div>
          <StatusBadge
            tone={configured ? "success" : "warning"}
            dataOcid="admin.email_settings.provider.status_badge"
          >
            {configured ? "Configured" : "Not configured"}
          </StatusBadge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {!configured && (
          <Alert
            className="border-warning/30 bg-warning/10"
            data-ocid="admin.email_settings.provider.warning_banner"
          >
            <TriangleAlert
              className="size-4 text-warning-foreground"
              aria-hidden
            />
            <AlertTitle>Email delivery is not configured</AlertTitle>
            <AlertDescription>
              Form submissions will still be stored, but no confirmation or
              notification emails will be sent.
            </AlertDescription>
          </Alert>
        )}

        {isLoading ? (
          <ProviderSkeleton />
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-4"
            data-ocid="admin.email_settings.provider.form"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="provider" className="text-sm font-medium">
                  Provider name
                </Label>
                <Input
                  id="provider"
                  name="provider"
                  type="text"
                  autoComplete="off"
                  placeholder="Resend"
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  data-ocid="admin.email_settings.provider.input.provider"
                />
                <p className="text-xs text-muted-foreground">
                  The transactional email service, e.g. “Resend”.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="fromDomain" className="text-sm font-medium">
                  From domain
                </Label>
                <Input
                  id="fromDomain"
                  name="fromDomain"
                  type="text"
                  autoComplete="off"
                  placeholder="instructai.org"
                  value={fromDomain}
                  onChange={(e) => setFromDomain(e.target.value)}
                  data-ocid="admin.email_settings.provider.input.from_domain"
                />
                <p className="text-xs text-muted-foreground">
                  The verified sending domain, e.g. “instructai.org”.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="apiKey" className="text-sm font-medium">
                API key
              </Label>
              <Input
                id="apiKey"
                name="apiKey"
                type="password"
                autoComplete="off"
                placeholder={configured ? API_KEY_PLACEHOLDER : "Enter API key"}
                value={apiKey}
                onChange={(e) => {
                  setApiKey(e.target.value);
                  setApiKeyTouched(true);
                }}
                data-ocid="admin.email_settings.provider.input.api_key"
                aria-describedby="apiKey-help"
              />
              <p id="apiKey-help" className="text-xs text-muted-foreground">
                {configured
                  ? "Leave blank to keep the existing key. Enter a new value to replace it."
                  : "Stored in the backend only — never displayed after saving."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="submit"
                disabled={!isDirty || saveConfig.isPending}
                data-ocid="admin.email_settings.provider.save_button"
              >
                {saveConfig.isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                    Saving…
                  </>
                ) : (
                  <>
                    <Save className="size-4" aria-hidden />
                    Save provider settings
                  </>
                )}
              </Button>

              {saveConfig.isError && (
                <Alert
                  variant="destructive"
                  className="flex-1"
                  data-ocid="admin.email_settings.provider.error_state"
                >
                  <TriangleAlert className="size-4" aria-hidden />
                  <AlertTitle>Could not save provider settings</AlertTitle>
                  <AlertDescription>
                    Please try again. If the problem persists, verify your
                    administrator session is still active.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Section 3 — Test Email
// ---------------------------------------------------------------------------

function TestEmailSection() {
  const { data, isLoading } = useEmailProviderConfig();
  const dispatchEmail = useDispatchEmail();
  const [recipient, setRecipient] = useState("");
  const [result, setResult] = useState<EmailDispatchResult | null>(null);

  const configured = !!data?.configured;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!configured) return;
    setResult(null);
    dispatchEmail.mutate(
      {
        func: EmailFunctionEnum.TestEmail,
        recipient: recipient.trim(),
        payload: "",
      },
      {
        onSuccess: (res) => setResult(res),
        onError: () =>
          toast.error("Test email failed", {
            description: "Please try again or verify the provider settings.",
          }),
      },
    );
  }

  return (
    <Card data-ocid="admin.email_settings.test.panel">
      <CardHeader>
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-md bg-secondary text-foreground">
            <Send className="size-4" aria-hidden />
          </span>
          <div>
            <CardTitle className="font-display text-lg">Test Email</CardTitle>
            <CardDescription>
              Send a test message to verify the provider is wired correctly.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <TestSkeleton />
        ) : configured ? (
          <form
            onSubmit={handleSubmit}
            className="space-y-4"
            data-ocid="admin.email_settings.test.form"
          >
            <div className="space-y-2">
              <Label htmlFor="testRecipient" className="text-sm font-medium">
                Recipient email
              </Label>
              <Input
                id="testRecipient"
                name="testRecipient"
                type="email"
                autoComplete="email"
                placeholder="you@instructai.org"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                required
                data-ocid="admin.email_settings.test.input.recipient"
              />
              <p className="text-xs text-muted-foreground">
                The test message will be sent from the configured provider.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="submit"
                disabled={!recipient.trim() || dispatchEmail.isPending}
                data-ocid="admin.email_settings.test.send_button"
              >
                {dispatchEmail.isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                    Sending…
                  </>
                ) : (
                  <>
                    <Send className="size-4" aria-hidden />
                    Send test email
                  </>
                )}
              </Button>

              {result && (
                <Alert
                  className={
                    result.delivered
                      ? "flex-1 border-success/30 bg-success/10 text-foreground"
                      : "flex-1 border-warning/30 bg-warning/10 text-foreground"
                  }
                  data-ocid="admin.email_settings.test.result"
                >
                  {result.delivered ? (
                    <CheckCircle2 className="size-4 text-success" aria-hidden />
                  ) : (
                    <TriangleAlert
                      className="size-4 text-warning-foreground"
                      aria-hidden
                    />
                  )}
                  <AlertTitle>
                    {result.delivered
                      ? "Test email delivered"
                      : "Delivery failed"}
                  </AlertTitle>
                  <AlertDescription>{result.message}</AlertDescription>
                </Alert>
              )}
            </div>
          </form>
        ) : (
          <p
            className="rounded-md border border-dashed border-border bg-muted/40 px-4 py-6 text-sm text-muted-foreground"
            data-ocid="admin.email_settings.test.not_configured_note"
          >
            Test email requires a configured email provider. Configure the
            provider above to enable test dispatch.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Section 4 — Email Functions Reference
// ---------------------------------------------------------------------------

const EMAIL_FUNCTIONS: {
  func: EmailFunction;
  label: string;
  description: string;
}[] = [
  {
    func: EmailFunctionEnum.VisitorInquiryConfirmation,
    label: "Visitor inquiry confirmation",
    description:
      "Sent to a visitor who submits the public contact form, confirming receipt of their inquiry.",
  },
  {
    func: EmailFunctionEnum.InternalNewLeadNotification,
    label: "Internal new-lead notification",
    description:
      "Sent to the internal team when a new lead is submitted through the public contact form.",
  },
  {
    func: EmailFunctionEnum.ProjectIntakeConfirmation,
    label: "Project-intake confirmation",
    description:
      "Sent to a client when a lead is converted into an active project, confirming intake.",
  },
  {
    func: EmailFunctionEnum.NewsletterConfirmation,
    label: "Newsletter confirmation",
    description:
      "Sent to a subscriber to confirm their newsletter subscription before marketing email begins.",
  },
  {
    func: EmailFunctionEnum.ProjectStatusNotification,
    label: "Project-status notification",
    description:
      "Sent to a client when a project moves to a new stage that requires their attention.",
  },
  {
    func: EmailFunctionEnum.TestEmail,
    label: "Test email",
    description:
      "Sent on demand from this page to verify the transactional email provider is configured correctly.",
  },
];

function FunctionsReferenceSection() {
  return (
    <Card data-ocid="admin.email_settings.functions.panel">
      <CardHeader>
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-md bg-secondary text-foreground">
            <MailCheck className="size-4" aria-hidden />
          </span>
          <div>
            <CardTitle className="font-display text-lg">
              Email Functions Reference
            </CardTitle>
            <CardDescription>
              The six email functions the backend can dispatch, and when each is
              triggered.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ul
          className="divide-y divide-border"
          data-ocid="admin.email_settings.functions.list"
        >
          {EMAIL_FUNCTIONS.map((item, index) => (
            <li
              key={item.func}
              className="flex flex-col gap-1 py-3 sm:flex-row sm:items-start sm:gap-4"
              data-ocid={`admin.email_settings.functions.item.${index + 1}`}
            >
              <div className="sm:w-64 sm:shrink-0">
                <p className="text-sm font-medium text-foreground">
                  {item.label}
                </p>
                <p className="font-mono text-xs text-muted-foreground">
                  {item.func}
                </p>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Skeletons
// ---------------------------------------------------------------------------

function BusinessSkeleton() {
  return (
    <div
      className="space-y-4"
      data-ocid="admin.email_settings.business.loading_state"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 6 }).map((_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholders have no stable identity
          <div key={i} className="space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-3 w-40" />
          </div>
        ))}
      </div>
      <Skeleton className="h-9 w-32" />
    </div>
  );
}

function ProviderSkeleton() {
  return (
    <div
      className="space-y-4"
      data-ocid="admin.email_settings.provider.loading_state"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholders have no stable identity
          <div key={i} className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-3 w-40" />
          </div>
        ))}
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-3 w-72" />
      </div>
      <Skeleton className="h-9 w-40" />
    </div>
  );
}

function TestSkeleton() {
  return (
    <div
      className="space-y-4"
      data-ocid="admin.email_settings.test.loading_state"
    >
      <div className="space-y-2">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-3 w-56" />
      </div>
      <Skeleton className="h-9 w-36" />
    </div>
  );
}
