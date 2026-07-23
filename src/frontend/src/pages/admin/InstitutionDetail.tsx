import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { EmptyState } from "@/components/admin/EmptyState";
import { type BadgeTone, StatusBadge } from "@/components/admin/StatusBadge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  useContactsByInstitution,
  useCreateContact,
  useInstitution,
  useProjectsByInstitution,
  useUpdateInstitution,
} from "@/hooks/useQueries";
import type {
  CommunicationPreference,
  Contact,
  ContactInput,
  Institution,
  InstitutionInput,
  InstitutionType,
  Project,
  ProjectStage,
} from "@/types";
import {
  CommunicationPreference as CommPref,
  InstitutionType as InstitutionTypeEnum,
  ProjectStage as ProjectStageEnum,
} from "@/types";
import { Link, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  Building2,
  ClipboardList,
  ExternalLink,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Save,
  TriangleAlert,
  Users,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

/**
 * Admin institution detail. Reads :id from the route, shows the full
 * institution record (name, website, type, location, active-client status,
 * notes) with an edit mode toggle, plus sections for associated contacts and
 * current/completed projects. Includes an "Add Contact" dialog that presets
 * the institutionId.
 */
export function InstitutionDetail() {
  const { id } = useParams({ strict: false });
  const institutionId = id ? BigInt(id) : null;

  const {
    data: institution,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useInstitution(institutionId);

  return (
    <section
      className="container py-8 sm:py-10"
      data-ocid="admin.institution_detail.page"
    >
      <div className="mx-auto max-w-6xl space-y-8">
        <BackLink />

        {isLoading ? (
          <InstitutionDetailSkeleton />
        ) : isError || !institution ? (
          <>
            <AdminPageHeader
              eyebrow="Administration"
              title="Institution"
              description="Institution detail view."
              icon={Building2}
            />
            <Alert
              variant="destructive"
              data-ocid="admin.institution_detail.error_state"
            >
              <TriangleAlert className="size-4" aria-hidden />
              <AlertTitle>Could not load institution</AlertTitle>
              <AlertDescription className="flex items-center gap-3">
                <span>
                  This institution may not exist or could not be fetched.
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => refetch()}
                  disabled={isFetching}
                  data-ocid="admin.institution_detail.retry_button"
                >
                  {isFetching ? "Retrying…" : "Retry"}
                </Button>
              </AlertDescription>
            </Alert>
          </>
        ) : (
          <InstitutionDetailBody institution={institution} />
        )}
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
      asChild
      className="-ml-2"
      data-ocid="admin.institution_detail.back_button"
    >
      <Link to="/admin/institutions">
        <ArrowLeft className="size-4" aria-hidden />
        Back to institutions
      </Link>
    </Button>
  );
}

function InstitutionDetailBody({ institution }: { institution: Institution }) {
  const [editing, setEditing] = useState(false);

  return (
    <>
      <AdminPageHeader
        eyebrow="Administration"
        title={institution.name || "Unnamed institution"}
        description={[
          institution.location,
          institution.activeClient ? "Active client" : "Inactive",
        ]
          .filter(Boolean)
          .join(" · ")}
        icon={Building2}
        actions={
          !editing ? (
            <Button
              type="button"
              size="sm"
              onClick={() => setEditing(true)}
              data-ocid="admin.institution_detail.edit_button"
            >
              <Pencil className="size-4" aria-hidden />
              Edit institution
            </Button>
          ) : null
        }
      />

      {editing ? (
        <InstitutionEditForm
          institution={institution}
          onCancel={() => setEditing(false)}
          onSaved={() => setEditing(false)}
        />
      ) : (
        <InstitutionReadView institution={institution} />
      )}

      <ContactsSection institutionId={institution.id} />
      <ProjectsSection institutionId={institution.id} />
    </>
  );
}

// ---------------------------------------------------------------------------
// Read view
// ---------------------------------------------------------------------------

function InstitutionReadView({ institution }: { institution: Institution }) {
  return (
    <Card data-ocid="admin.institution_detail.overview">
      <CardHeader>
        <CardTitle className="font-display text-lg">Overview</CardTitle>
        <CardDescription>
          Institution record, contact information, and notes.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
          <DetailField label="Name">
            {institution.name || (
              <span className="text-muted-foreground">—</span>
            )}
          </DetailField>
          <DetailField label="Type">
            <StatusBadge
              tone="info"
              dataOcid="admin.institution_detail.type_badge"
            >
              {INSTITUTION_TYPE_LABELS[institution.institutionType] ??
                institution.institutionType}
            </StatusBadge>
          </DetailField>
          <DetailField label="Website">
            {institution.website ? (
              <a
                href={institution.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-accent transition-smooth hover:underline"
                data-ocid="admin.institution_detail.website_link"
              >
                <ExternalLink className="size-3.5" aria-hidden />
                {institution.website}
              </a>
            ) : (
              <span className="text-muted-foreground">—</span>
            )}
          </DetailField>
          <DetailField label="Location">
            {institution.location ? (
              <span className="inline-flex items-center gap-1.5 text-foreground">
                <MapPin
                  className="size-3.5 text-muted-foreground/70"
                  aria-hidden
                />
                {institution.location}
              </span>
            ) : (
              <span className="text-muted-foreground">—</span>
            )}
          </DetailField>
          <DetailField label="Client status">
            <StatusBadge
              tone={institution.activeClient ? "success" : "muted"}
              dataOcid="admin.institution_detail.status_badge"
            >
              {institution.activeClient ? "Active client" : "Inactive"}
            </StatusBadge>
          </DetailField>
          <DetailField label="Notes" full>
            {institution.notes.trim() ? (
              <p className="whitespace-pre-wrap text-sm text-foreground">
                {institution.notes}
              </p>
            ) : (
              <span className="text-muted-foreground">No notes recorded.</span>
            )}
          </DetailField>
        </dl>
      </CardContent>
    </Card>
  );
}

function DetailField({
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

// ---------------------------------------------------------------------------
// Edit form
// ---------------------------------------------------------------------------

function InstitutionEditForm({
  institution,
  onCancel,
  onSaved,
}: {
  institution: Institution;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const updateInstitution = useUpdateInstitution();
  const [form, setForm] = useState<InstitutionInput>(() =>
    toInput(institution),
  );

  useEffect(() => {
    setForm(toInput(institution));
  }, [institution]);

  function setField<K extends keyof InstitutionInput>(
    key: K,
    value: InstitutionInput[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    updateInstitution.mutate(
      { id: institution.id, input: form },
      { onSuccess: onSaved },
    );
  }

  const isPending = updateInstitution.isPending;

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
      data-ocid="admin.institution_detail.edit_form"
    >
      <Card data-ocid="admin.institution_detail.edit_overview">
        <CardHeader>
          <CardTitle className="font-display text-lg">
            Edit institution
          </CardTitle>
          <CardDescription>
            Update the institution record fields.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {updateInstitution.isError && (
            <Alert
              variant="destructive"
              data-ocid="admin.institution_detail.save_error"
            >
              <TriangleAlert className="size-4" aria-hidden />
              <AlertDescription>Could not save institution.</AlertDescription>
            </Alert>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="edit-inst-name" label="Name">
              <Input
                id="edit-inst-name"
                value={form.name}
                onChange={(e) => setField("name", e.target.value)}
                data-ocid="admin.institution_detail.input.name"
              />
            </FormField>
            <FormField id="edit-inst-type" label="Institution type">
              <Select
                value={form.institutionType}
                onValueChange={(v) =>
                  setField("institutionType", v as InstitutionType)
                }
              >
                <SelectTrigger
                  id="edit-inst-type"
                  className="w-full"
                  data-ocid="admin.institution_detail.select.type"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {INSTITUTION_TYPE_ORDER.map((t) => (
                    <SelectItem key={t} value={t}>
                      {INSTITUTION_TYPE_LABELS[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField id="edit-inst-location" label="Location">
              <Input
                id="edit-inst-location"
                value={form.location}
                onChange={(e) => setField("location", e.target.value)}
                data-ocid="admin.institution_detail.input.location"
              />
            </FormField>
            <FormField id="edit-inst-website" label="Website">
              <Input
                id="edit-inst-website"
                type="url"
                placeholder="https://"
                value={form.website}
                onChange={(e) => setField("website", e.target.value)}
                data-ocid="admin.institution_detail.input.website"
              />
            </FormField>
          </div>
          <FormField id="edit-inst-notes" label="Notes">
            <Textarea
              id="edit-inst-notes"
              rows={4}
              value={form.notes}
              onChange={(e) => setField("notes", e.target.value)}
              data-ocid="admin.institution_detail.input.notes"
            />
          </FormField>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={form.activeClient}
              onChange={(e) => setField("activeClient", e.target.checked)}
              className="size-4 rounded border-border accent-accent"
              data-ocid="admin.institution_detail.input.active"
            />
            Mark as active client
          </label>
        </CardContent>
      </Card>

      <div className="flex items-center gap-3">
        <Button
          type="submit"
          size="sm"
          disabled={isPending}
          data-ocid="admin.institution_detail.save_button"
        >
          {isPending ? (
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
          onClick={onCancel}
          disabled={isPending}
          data-ocid="admin.institution_detail.cancel_button"
        >
          <X className="size-4" aria-hidden />
          Cancel
        </Button>
      </div>
    </form>
  );
}

function FormField({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs font-medium">
        {label}
      </Label>
      {children}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Contacts section
// ---------------------------------------------------------------------------

function ContactsSection({ institutionId }: { institutionId: bigint }) {
  const { data, isLoading } = useContactsByInstitution(institutionId);
  const contacts = data ?? [];

  return (
    <Card data-ocid="admin.institution_detail.contacts">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-md bg-secondary text-foreground">
              <Users className="size-4" aria-hidden />
            </span>
            <div>
              <CardTitle className="font-display text-base">
                Contacts ({contacts.length})
              </CardTitle>
              <CardDescription>People at this institution.</CardDescription>
            </div>
          </div>
          <AddContactButton institutionId={institutionId} />
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div
            className="space-y-3"
            data-ocid="admin.institution_detail.contacts_loading"
          >
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        ) : contacts.length === 0 ? (
          <EmptyState
            icon={Users}
            headline="No contacts at this institution"
            description="Add a contact to start tracking people at this institution."
            dataOcid="admin.institution_detail.contacts_empty"
          />
        ) : (
          <ul
            className="divide-y divide-border"
            data-ocid="admin.institution_detail.contacts_list"
          >
            {contacts.map((c, i) => (
              <li
                key={c.id.toString()}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
                data-ocid={`admin.institution_detail.contact.${i + 1}`}
              >
                <div className="min-w-0">
                  <Link
                    to="/admin/contacts/$id"
                    params={{ id: c.id.toString() }}
                    className="font-medium text-foreground transition-smooth hover:text-accent hover:underline"
                    data-ocid={`admin.institution_detail.contact_link.${i + 1}`}
                  >
                    {c.name || "Unnamed contact"}
                  </Link>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {[c.title, c.department].filter(Boolean).join(" · ") || "—"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {c.email && (
                    <a
                      href={`mailto:${c.email}`}
                      className="text-xs text-accent transition-smooth hover:underline"
                      data-ocid={`admin.institution_detail.contact_email.${i + 1}`}
                    >
                      {c.email}
                    </a>
                  )}
                  <StatusBadge
                    tone={c.marketingConsent ? "success" : "muted"}
                    dataOcid={`admin.institution_detail.contact_consent.${i + 1}`}
                  >
                    {c.marketingConsent ? "Consent" : "No consent"}
                  </StatusBadge>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function AddContactButton({ institutionId }: { institutionId: bigint }) {
  const createContact = useCreateContact();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<ContactInput>(() =>
    emptyContactInput(institutionId),
  );

  function reset() {
    setForm(emptyContactInput(institutionId));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    createContact.mutate(form, {
      onSuccess: () => {
        setOpen(false);
        reset();
      },
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button
          type="button"
          size="sm"
          data-ocid="admin.institution_detail.add_contact_button"
        >
          <Plus className="size-4" aria-hidden />
          Add Contact
        </Button>
      </DialogTrigger>
      <DialogContent data-ocid="admin.institution_detail.add_contact_dialog">
        <DialogHeader>
          <DialogTitle>Add contact</DialogTitle>
          <DialogDescription>
            Create a new contact at this institution. The institution is preset.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit}
          className="space-y-4"
          data-ocid="admin.institution_detail.add_contact_form"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="new-contact-name" label="Name">
              <Input
                id="new-contact-name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                data-ocid="admin.institution_detail.add_contact.input.name"
              />
            </FormField>
            <FormField id="new-contact-email" label="Email">
              <Input
                id="new-contact-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                data-ocid="admin.institution_detail.add_contact.input.email"
              />
            </FormField>
            <FormField id="new-contact-title" label="Title">
              <Input
                id="new-contact-title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                data-ocid="admin.institution_detail.add_contact.input.title"
              />
            </FormField>
            <FormField id="new-contact-department" label="Department">
              <Input
                id="new-contact-department"
                value={form.department}
                onChange={(e) =>
                  setForm({ ...form, department: e.target.value })
                }
                data-ocid="admin.institution_detail.add_contact.input.department"
              />
            </FormField>
            <FormField id="new-contact-phone" label="Phone">
              <Input
                id="new-contact-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                data-ocid="admin.institution_detail.add_contact.input.phone"
              />
            </FormField>
            <FormField id="new-contact-pref" label="Communication preference">
              <Select
                value={form.communicationPreference}
                onValueChange={(v) =>
                  setForm({
                    ...form,
                    communicationPreference: v as CommunicationPreference,
                  })
                }
              >
                <SelectTrigger
                  id="new-contact-pref"
                  className="w-full"
                  data-ocid="admin.institution_detail.add_contact.select.preference"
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
            </FormField>
          </div>
          <FormField id="new-contact-notes" label="Notes">
            <Textarea
              id="new-contact-notes"
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              data-ocid="admin.institution_detail.add_contact.input.notes"
            />
          </FormField>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={form.marketingConsent}
              onChange={(e) =>
                setForm({ ...form, marketingConsent: e.target.checked })
              }
              className="size-4 rounded border-border accent-accent"
              data-ocid="admin.institution_detail.add_contact.input.consent"
            />
            Contact has granted marketing consent
          </label>
          {createContact.isError && (
            <p
              className="text-xs text-destructive"
              data-ocid="admin.institution_detail.add_contact.error"
            >
              Could not create contact. Please try again.
            </p>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOpen(false)}
              data-ocid="admin.institution_detail.add_contact.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={
                !form.name.trim() ||
                !form.email.trim() ||
                createContact.isPending
              }
              data-ocid="admin.institution_detail.add_contact.submit_button"
            >
              {createContact.isPending ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <Plus className="size-4" aria-hidden />
              )}
              Add contact
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ---------------------------------------------------------------------------
// Projects section
// ---------------------------------------------------------------------------

function ProjectsSection({ institutionId }: { institutionId: bigint }) {
  const { data, isLoading } = useProjectsByInstitution(institutionId);
  const allProjects = data ?? [];

  const { currentProjects, completedProjects } = useMemo(() => {
    const current: Project[] = [];
    const completed: Project[] = [];
    for (const p of allProjects) {
      if (COMPLETED_STAGES.has(p.stage)) {
        completed.push(p);
      } else {
        current.push(p);
      }
    }
    return { currentProjects: current, completedProjects: completed };
  }, [allProjects]);

  return (
    <div className="space-y-6">
      <Card data-ocid="admin.institution_detail.current_projects">
        <CardHeader>
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-md bg-secondary text-foreground">
              <ClipboardList className="size-4" aria-hidden />
            </span>
            <div>
              <CardTitle className="font-display text-base">
                Current projects ({currentProjects.length})
              </CardTitle>
              <CardDescription>
                Active and in-progress engagements at this institution.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div
              className="space-y-3"
              data-ocid="admin.institution_detail.current_projects_loading"
            >
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          ) : currentProjects.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              headline="No current projects"
              description="Active engagements at this institution will appear here."
              dataOcid="admin.institution_detail.current_projects_empty"
            />
          ) : (
            <ul
              className="divide-y divide-border"
              data-ocid="admin.institution_detail.current_projects_list"
            >
              {currentProjects.map((p, i) => (
                <li
                  key={p.id.toString()}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                  data-ocid={`admin.institution_detail.current_project.${i + 1}`}
                >
                  <div className="min-w-0">
                    <Link
                      to="/admin/projects/$id"
                      params={{ id: p.id.toString() }}
                      className="font-medium text-foreground transition-smooth hover:text-accent hover:underline"
                      data-ocid={`admin.institution_detail.current_project_link.${i + 1}`}
                    >
                      {p.title || "Untitled project"}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {p.department || "—"}
                    </p>
                  </div>
                  <StatusBadge
                    tone={STAGE_TONES[p.stage]}
                    dataOcid={`admin.institution_detail.current_project_stage.${i + 1}`}
                  >
                    {STAGE_LABELS[p.stage]}
                  </StatusBadge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card data-ocid="admin.institution_detail.completed_projects">
        <CardHeader>
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-md bg-secondary text-foreground">
              <ClipboardList className="size-4" aria-hidden />
            </span>
            <div>
              <CardTitle className="font-display text-base">
                Completed projects ({completedProjects.length})
              </CardTitle>
              <CardDescription>
                Delivered, published, or archived engagements.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div
              className="space-y-3"
              data-ocid="admin.institution_detail.completed_projects_loading"
            >
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          ) : completedProjects.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              headline="No completed projects"
              description="Delivered, published, or archived projects will appear here."
              dataOcid="admin.institution_detail.completed_projects_empty"
            />
          ) : (
            <ul
              className="divide-y divide-border"
              data-ocid="admin.institution_detail.completed_projects_list"
            >
              {completedProjects.map((p, i) => (
                <li
                  key={p.id.toString()}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                  data-ocid={`admin.institution_detail.completed_project.${i + 1}`}
                >
                  <div className="min-w-0">
                    <Link
                      to="/admin/projects/$id"
                      params={{ id: p.id.toString() }}
                      className="font-medium text-foreground transition-smooth hover:text-accent hover:underline"
                      data-ocid={`admin.institution_detail.completed_project_link.${i + 1}`}
                    >
                      {p.title || "Untitled project"}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {p.department || "—"}
                    </p>
                  </div>
                  <StatusBadge
                    tone={STAGE_TONES[p.stage]}
                    dataOcid={`admin.institution_detail.completed_project_stage.${i + 1}`}
                  >
                    {STAGE_LABELS[p.stage]}
                  </StatusBadge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Loading skeleton
// ---------------------------------------------------------------------------

function InstitutionDetailSkeleton() {
  return (
    <div
      className="space-y-4"
      data-ocid="admin.institution_detail.loading_state"
    >
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-48 w-full" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toInput(institution: Institution): InstitutionInput {
  return {
    name: institution.name,
    institutionType: institution.institutionType,
    location: institution.location,
    website: institution.website,
    activeClient: institution.activeClient,
    notes: institution.notes,
  };
}

function emptyContactInput(institutionId: bigint): ContactInput {
  return {
    name: "",
    email: "",
    phone: "",
    title: "",
    department: "",
    institutionId,
    communicationPreference: CommPref.Email,
    marketingConsent: false,
    unsubscribed: false,
    notes: "",
  };
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const INSTITUTION_TYPE_ORDER: InstitutionType[] = [
  InstitutionTypeEnum.University,
  InstitutionTypeEnum.College,
  InstitutionTypeEnum.CommunityCollege,
  InstitutionTypeEnum.ResearchInstitute,
  InstitutionTypeEnum.GovernmentAgency,
  InstitutionTypeEnum.Nonprofit,
  InstitutionTypeEnum.K12,
  InstitutionTypeEnum.Other,
];

const INSTITUTION_TYPE_LABELS: Record<InstitutionType, string> = {
  [InstitutionTypeEnum.University]: "University",
  [InstitutionTypeEnum.College]: "College",
  [InstitutionTypeEnum.CommunityCollege]: "Community College",
  [InstitutionTypeEnum.ResearchInstitute]: "Research Institute",
  [InstitutionTypeEnum.GovernmentAgency]: "Government Agency",
  [InstitutionTypeEnum.Nonprofit]: "Nonprofit",
  [InstitutionTypeEnum.K12]: "K-12",
  [InstitutionTypeEnum.Other]: "Other",
};

const COMM_PREF_LABELS: Record<CommunicationPreference, string> = {
  [CommPref.Email]: "Email",
  [CommPref.Phone]: "Phone",
  [CommPref.VideoMeeting]: "Video meeting",
  [CommPref.InPerson]: "In person",
  [CommPref.NoPreference]: "No preference",
};

const COMPLETED_STAGES: Set<ProjectStage> = new Set([
  ProjectStageEnum.Delivered,
  ProjectStageEnum.Published,
  ProjectStageEnum.Archived,
]);

const STAGE_LABELS: Record<ProjectStage, string> = {
  [ProjectStageEnum.Intake]: "Intake",
  [ProjectStageEnum.SourceMaterialsRequested]: "Source materials requested",
  [ProjectStageEnum.SourceMaterialsReceived]: "Source materials received",
  [ProjectStageEnum.ScriptDevelopment]: "Script development",
  [ProjectStageEnum.ClientScriptReview]: "Client script review",
  [ProjectStageEnum.Production]: "Production",
  [ProjectStageEnum.ClientVideoReview]: "Client video review",
  [ProjectStageEnum.Revision]: "Revision",
  [ProjectStageEnum.FinalApproval]: "Final approval",
  [ProjectStageEnum.Delivered]: "Delivered",
  [ProjectStageEnum.Published]: "Published",
  [ProjectStageEnum.UpdateOrRenewalDue]: "Update or renewal due",
  [ProjectStageEnum.Archived]: "Archived",
};

const STAGE_TONES: Record<ProjectStage, BadgeTone> = {
  [ProjectStageEnum.Intake]: "info",
  [ProjectStageEnum.SourceMaterialsRequested]: "info",
  [ProjectStageEnum.SourceMaterialsReceived]: "info",
  [ProjectStageEnum.ScriptDevelopment]: "warning",
  [ProjectStageEnum.ClientScriptReview]: "warning",
  [ProjectStageEnum.Production]: "warning",
  [ProjectStageEnum.ClientVideoReview]: "warning",
  [ProjectStageEnum.Revision]: "warning",
  [ProjectStageEnum.FinalApproval]: "warning",
  [ProjectStageEnum.Delivered]: "success",
  [ProjectStageEnum.Published]: "success",
  [ProjectStageEnum.UpdateOrRenewalDue]: "warning",
  [ProjectStageEnum.Archived]: "muted",
};
