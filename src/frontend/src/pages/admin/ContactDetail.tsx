import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { EmptyState } from "@/components/admin/EmptyState";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  useCommunicationsByContact,
  useContact,
  useInstitutions,
  useSetContactMarketingConsent,
  useSetContactUnsubscribed,
  useUpdateContact,
} from "@/hooks/useQueries";
import type {
  CommunicationChannel,
  CommunicationPreference,
  Contact,
  ContactInput,
} from "@/types";
import { CommunicationPreference as CommPref } from "@/types";
import { Link, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  CheckCircle2,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Save,
  TriangleAlert,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const COMM_PREF_LABELS: Record<CommunicationPreference, string> = {
  [CommPref.Email]: "Email",
  [CommPref.Phone]: "Phone",
  [CommPref.VideoMeeting]: "Video meeting",
  [CommPref.InPerson]: "In person",
  [CommPref.NoPreference]: "No preference",
};

const CHANNEL_LABELS: Record<CommunicationChannel, string> = {
  Email: "Email",
  Phone: "Phone",
  VideoMeeting: "Video meeting",
  InPersonMeeting: "In-person meeting",
  Proposal: "Proposal",
  Other: "Other",
};

function formatDate(ms: bigint | undefined): string {
  if (!ms) return "—";
  const n = Number(ms);
  if (Number.isNaN(n)) return "—";
  return new Date(n).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateTimeAttr(ms: bigint | undefined): string {
  if (!ms) return "";
  return new Date(Number(ms)).toISOString();
}

/**
 * Admin contact detail. Shows contact fields, institution link, communication
 * preference, marketing-consent and unsubscribe toggles (with a confirm dialog
 * for unsubscribing), last/next follow-up dates, notes, an edit mode for
 * updating contact fields, and a communication history section.
 */
export function ContactDetail() {
  const { id } = useParams({ strict: false });
  const contactId = id ? BigInt(id) : null;

  const {
    data: contact,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useContact(contactId);
  const { data: institutionsData } = useInstitutions();
  const institutions = institutionsData ?? [];

  const institutionName = useMemo(() => {
    if (!contact) return "—";
    return (
      institutions.find((i) => i.id === contact.institutionId)?.name ?? "—"
    );
  }, [contact, institutions]);

  if (isLoading) {
    return (
      <section
        className="container py-8 sm:py-10"
        data-ocid="admin.contact_detail.page"
      >
        <div className="mx-auto max-w-5xl space-y-8">
          <AdminPageHeader
            eyebrow="Administration"
            title="Contact"
            description="Loading contact…"
            icon={Users}
          />
          <div
            className="space-y-3"
            data-ocid="admin.contact_detail.loading_state"
          >
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        </div>
      </section>
    );
  }

  if (isError || !contact) {
    return (
      <section
        className="container py-8 sm:py-10"
        data-ocid="admin.contact_detail.page"
      >
        <div className="mx-auto max-w-5xl space-y-8">
          <AdminPageHeader
            eyebrow="Administration"
            title="Contact"
            description="Contact detail view."
            icon={Users}
          />
          <Alert
            variant="destructive"
            data-ocid="admin.contact_detail.error_state"
          >
            <TriangleAlert className="size-4" aria-hidden />
            <AlertTitle>Could not load contact</AlertTitle>
            <AlertDescription className="flex items-center gap-3">
              <span>This contact may not exist or could not be fetched.</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                disabled={isFetching}
                data-ocid="admin.contact_detail.retry_button"
              >
                {isFetching ? "Retrying…" : "Retry"}
              </Button>
            </AlertDescription>
          </Alert>
          <BackLink />
        </div>
      </section>
    );
  }

  return (
    <section
      className="container py-8 sm:py-10"
      data-ocid="admin.contact_detail.page"
    >
      <div className="mx-auto max-w-5xl space-y-8">
        <AdminPageHeader
          eyebrow="Administration"
          title={contact.name || "Unnamed contact"}
          description={[contact.title, contact.department, institutionName]
            .filter(Boolean)
            .join(" · ")}
          icon={Users}
        />
        <BackLink />
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <ContactMainCard
            contact={contact}
            institutionName={institutionName}
          />
          <ContactSidebar contact={contact} />
        </div>
        <CommunicationsSection contactId={contact.id} />
      </div>
    </section>
  );
}

function BackLink() {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="-ml-2"
      data-ocid="admin.contact_detail.back_button"
    >
      <Link to="/admin/contacts" className="inline-flex items-center gap-2">
        <ArrowLeft className="size-4" aria-hidden />
        Back to contacts
      </Link>
    </Button>
  );
}

// ---------------------------------------------------------------------------
// Main card — contact fields + edit mode
// ---------------------------------------------------------------------------

function ContactMainCard({
  contact,
  institutionName,
}: {
  contact: Contact;
  institutionName: string;
}) {
  const [editing, setEditing] = useState(false);

  return (
    <Card data-ocid="admin.contact_detail.main">
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              Contact record
            </p>
            <CardTitle className="font-display text-2xl">
              {contact.name || "Unnamed contact"}
            </CardTitle>
            <CardDescription className="mt-1">
              {contact.title || "—"}
              {contact.department ? ` · ${contact.department}` : ""}
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setEditing((v) => !v)}
            data-ocid="admin.contact_detail.edit_button"
          >
            {editing ? "Cancel edit" : "Edit contact"}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {editing ? (
          <ContactEditForm contact={contact} onDone={() => setEditing(false)} />
        ) : (
          <ContactReadView
            contact={contact}
            institutionName={institutionName}
          />
        )}
      </CardContent>
    </Card>
  );
}

function ContactReadView({
  contact,
  institutionName,
}: {
  contact: Contact;
  institutionName: string;
}) {
  return (
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
      <Field label="Email">
        {contact.email ? (
          <a
            href={`mailto:${contact.email}`}
            className="inline-flex items-center gap-1.5 text-accent transition-smooth hover:underline"
            data-ocid="admin.contact_detail.email_link"
          >
            <Mail className="size-3.5" aria-hidden />
            {contact.email}
          </a>
        ) : (
          "—"
        )}
      </Field>
      <Field label="Phone">
        {contact.phone ? (
          <a
            href={`tel:${contact.phone}`}
            className="inline-flex items-center gap-1.5 text-accent transition-smooth hover:underline"
            data-ocid="admin.contact_detail.phone_link"
          >
            <Phone className="size-3.5" aria-hidden />
            {contact.phone}
          </a>
        ) : (
          "—"
        )}
      </Field>
      <Field label="Institution">
        <Link
          to="/admin/institutions/$id"
          params={{ id: contact.institutionId.toString() }}
          className="inline-flex items-center gap-1.5 text-accent transition-smooth hover:underline"
          data-ocid="admin.contact_detail.institution_link"
        >
          <Building2 className="size-3.5" aria-hidden />
          {institutionName}
        </Link>
      </Field>
      <Field label="Department">{contact.department || "—"}</Field>
      <Field label="Title">{contact.title || "—"}</Field>
      <Field label="Communication preference">
        {COMM_PREF_LABELS[contact.communicationPreference]}
      </Field>
      <Field label="Last contact">
        <time dateTime={formatDateTimeAttr(contact.lastContact)}>
          {formatDate(contact.lastContact)}
        </time>
      </Field>
      <Field label="Next follow-up">
        <time dateTime={formatDateTimeAttr(contact.nextFollowUp)}>
          {formatDate(contact.nextFollowUp)}
        </time>
      </Field>
      <Field label="Notes" full>
        <p className="whitespace-pre-wrap text-sm text-foreground">
          {contact.notes || (
            <span className="text-muted-foreground">No notes recorded.</span>
          )}
        </p>
      </Field>
    </dl>
  );
}

function Field({
  label,
  children,
  full,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <div className={full ? "sm:col-span-2" : undefined}>
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 text-sm text-foreground">{children}</dd>
    </div>
  );
}

function ContactEditForm({
  contact,
  onDone,
}: {
  contact: Contact;
  onDone: () => void;
}) {
  const updateContact = useUpdateContact();
  const { data: institutionsData } = useInstitutions();
  const institutions = institutionsData ?? [];

  const [name, setName] = useState(contact.name);
  const [title, setTitle] = useState(contact.title);
  const [department, setDepartment] = useState(contact.department);
  const [email, setEmail] = useState(contact.email);
  const [phone, setPhone] = useState(contact.phone);
  const [institutionId, setInstitutionId] = useState<bigint>(
    contact.institutionId,
  );
  const [communicationPreference, setCommunicationPreference] =
    useState<CommunicationPreference>(contact.communicationPreference);
  const [notes, setNotes] = useState(contact.notes);

  useEffect(() => {
    setName(contact.name);
    setTitle(contact.title);
    setDepartment(contact.department);
    setEmail(contact.email);
    setPhone(contact.phone);
    setInstitutionId(contact.institutionId);
    setCommunicationPreference(contact.communicationPreference);
    setNotes(contact.notes);
  }, [contact]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const input: ContactInput = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      title: title.trim(),
      department: department.trim(),
      institutionId,
      communicationPreference,
      marketingConsent: contact.marketingConsent,
      unsubscribed: contact.unsubscribed,
      notes: notes.trim(),
      lastContact: contact.lastContact,
      nextFollowUp: contact.nextFollowUp,
    };
    updateContact.mutate({ id: contact.id, input }, { onSuccess: onDone });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4"
      data-ocid="admin.contact_detail.edit_form"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="contact-name" className="text-xs font-medium">
            Name
          </Label>
          <Input
            id="contact-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            data-ocid="admin.contact_detail.input.name"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contact-title" className="text-xs font-medium">
            Title
          </Label>
          <Input
            id="contact-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            data-ocid="admin.contact_detail.input.title"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contact-department" className="text-xs font-medium">
            Department
          </Label>
          <Input
            id="contact-department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            data-ocid="admin.contact_detail.input.department"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contact-institution" className="text-xs font-medium">
            Institution
          </Label>
          <Select
            value={institutionId.toString()}
            onValueChange={(v) => setInstitutionId(BigInt(v))}
          >
            <SelectTrigger
              id="contact-institution"
              className="w-full"
              data-ocid="admin.contact_detail.select.institution"
            >
              <SelectValue placeholder="Select institution" />
            </SelectTrigger>
            <SelectContent>
              {institutions.map((inst) => (
                <SelectItem key={inst.id} value={inst.id.toString()}>
                  {inst.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contact-email" className="text-xs font-medium">
            Email
          </Label>
          <Input
            id="contact-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            data-ocid="admin.contact_detail.input.email"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contact-phone" className="text-xs font-medium">
            Phone
          </Label>
          <Input
            id="contact-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            data-ocid="admin.contact_detail.input.phone"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contact-preference" className="text-xs font-medium">
            Communication preference
          </Label>
          <Select
            value={communicationPreference}
            onValueChange={(v) =>
              setCommunicationPreference(v as CommunicationPreference)
            }
          >
            <SelectTrigger
              id="contact-preference"
              className="w-full"
              data-ocid="admin.contact_detail.select.preference"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.values(CommPref).map((p) => (
                <SelectItem key={p} value={p}>
                  {COMM_PREF_LABELS[p]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="contact-notes" className="text-xs font-medium">
            Notes
          </Label>
          <Textarea
            id="contact-notes"
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            data-ocid="admin.contact_detail.input.notes"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button
          type="submit"
          size="sm"
          disabled={updateContact.isPending}
          data-ocid="admin.contact_detail.save_button"
        >
          {updateContact.isPending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : (
            <Save className="size-4" aria-hidden />
          )}
          Save changes
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onDone}
          data-ocid="admin.contact_detail.cancel_edit_button"
        >
          Cancel
        </Button>
        {updateContact.isError && (
          <span className="text-xs text-destructive">
            Could not save changes.
          </span>
        )}
      </div>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Sidebar — consent / unsubscribe toggles + dates
// ---------------------------------------------------------------------------

function ContactSidebar({ contact }: { contact: Contact }) {
  const setConsent = useSetContactMarketingConsent();
  const setUnsubscribed = useSetContactUnsubscribed();

  return (
    <div className="space-y-6">
      <Card data-ocid="admin.contact_detail.consent">
        <CardHeader>
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-md bg-secondary text-foreground">
              <CheckCircle2 className="size-4" aria-hidden />
            </span>
            <div>
              <CardTitle className="font-display text-base">
                Marketing consent
              </CardTitle>
              <CardDescription>
                Manage this contact's marketing preferences.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-foreground">
                Marketing consent
              </p>
              <p className="text-xs text-muted-foreground">
                {contact.marketingConsent
                  ? "Contact has granted marketing consent."
                  : "Contact has not granted marketing consent."}
              </p>
            </div>
            <Switch
              checked={contact.marketingConsent}
              onCheckedChange={(checked) =>
                setConsent.mutate({ id: contact.id, consent: checked })
              }
              disabled={setConsent.isPending}
              aria-label="Toggle marketing consent"
              data-ocid="admin.contact_detail.toggle.consent"
            />
          </div>
          <Separator />
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-foreground">
                Subscription status
              </p>
              <p className="text-xs text-muted-foreground">
                {contact.unsubscribed
                  ? "Contact is unsubscribed from all email."
                  : "Contact is subscribed to email."}
              </p>
            </div>
            {contact.unsubscribed ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  setUnsubscribed.mutate({
                    id: contact.id,
                    unsubscribed: false,
                  })
                }
                disabled={setUnsubscribed.isPending}
                data-ocid="admin.contact_detail.resubscribe_button"
              >
                {setUnsubscribed.isPending ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                ) : null}
                Resubscribe
              </Button>
            ) : (
              <ConfirmDialog
                trigger={
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    data-ocid="admin.contact_detail.unsubscribe_button"
                  >
                    Unsubscribe
                  </Button>
                }
                title="Unsubscribe this contact?"
                description="This contact will stop receiving all marketing and newsletter email. You can resubscribe them later."
                confirmLabel="Unsubscribe"
                destructive
                confirmPending={setUnsubscribed.isPending}
                confirmPendingLabel="Working…"
                onConfirm={async () => {
                  await setUnsubscribed.mutateAsync({
                    id: contact.id,
                    unsubscribed: true,
                  });
                }}
                dataOcid="admin.contact_detail.unsubscribe_dialog"
              />
            )}
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <StatusBadge
              tone={contact.marketingConsent ? "success" : "muted"}
              dataOcid="admin.contact_detail.consent_badge"
            >
              {contact.marketingConsent ? "Consent granted" : "No consent"}
            </StatusBadge>
            <StatusBadge
              tone={contact.unsubscribed ? "danger" : "neutral"}
              dataOcid="admin.contact_detail.subscription_badge"
            >
              {contact.unsubscribed ? "Unsubscribed" : "Subscribed"}
            </StatusBadge>
          </div>
          {(setConsent.isError || setUnsubscribed.isError) && (
            <Alert
              variant="destructive"
              data-ocid="admin.contact_detail.consent_error"
            >
              <TriangleAlert className="size-4" aria-hidden />
              <AlertDescription>
                Could not update marketing preferences.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <Card data-ocid="admin.contact_detail.dates">
        <CardHeader>
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-md bg-secondary text-foreground">
              <CalendarClock className="size-4" aria-hidden />
            </span>
            <div>
              <CardTitle className="font-display text-base">
                Touchpoints
              </CardTitle>
              <CardDescription>
                Last contact and next follow-up dates.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">Last contact</span>
            <time
              dateTime={formatDateTimeAttr(contact.lastContact)}
              className="font-medium text-foreground text-tabular"
            >
              {formatDate(contact.lastContact)}
            </time>
          </div>
          <Separator />
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">Next follow-up</span>
            <time
              dateTime={formatDateTimeAttr(contact.nextFollowUp)}
              className="font-medium text-foreground text-tabular"
            >
              {formatDate(contact.nextFollowUp)}
            </time>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Communications history
// ---------------------------------------------------------------------------

function CommunicationsSection({ contactId }: { contactId: bigint }) {
  const { data, isLoading } = useCommunicationsByContact(contactId);
  const communications = data ?? [];

  return (
    <Card data-ocid="admin.contact_detail.communications">
      <CardHeader>
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-md bg-secondary text-foreground">
            <MessageSquare className="size-4" aria-hidden />
          </span>
          <div>
            <CardTitle className="font-display text-base">
              Communication history ({communications.length})
            </CardTitle>
            <CardDescription>
              Logged interactions with this contact.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div
            className="space-y-3"
            data-ocid="admin.contact_detail.communications_loading"
          >
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : communications.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            headline="No communications logged"
            description="Logged emails, calls, and meetings with this contact will appear here."
            dataOcid="admin.contact_detail.communications_empty"
          />
        ) : (
          <ol
            className="space-y-3"
            data-ocid="admin.contact_detail.communications_list"
          >
            {communications.map((c) => (
              <li
                key={c.id.toString()}
                className="rounded-md border border-border bg-secondary/30 p-3"
                data-ocid={`admin.contact_detail.communication.${c.id}`}
              >
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <StatusBadge tone="info">
                      {CHANNEL_LABELS[c.channel]}
                    </StatusBadge>
                    <span className="font-medium text-foreground">
                      {c.subject || "—"}
                    </span>
                  </div>
                  <time
                    dateTime={formatDateTimeAttr(c.date)}
                    className="text-xs text-muted-foreground text-tabular"
                  >
                    {formatDate(c.date)}
                  </time>
                </div>
                {c.summary && (
                  <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                    {c.summary}
                  </p>
                )}
                {c.followUpRequired && (
                  <p className="mt-2 text-xs font-medium text-warning-foreground">
                    Follow-up required
                    {c.followUpDate ? (
                      <>
                        {" · "}
                        <time dateTime={formatDateTimeAttr(c.followUpDate)}>
                          {formatDate(c.followUpDate)}
                        </time>
                      </>
                    ) : null}
                  </p>
                )}
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
