import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DeadlineAlert } from "@/components/admin/DeadlineAlert";
import { StagePipeline } from "@/components/admin/StagePipeline";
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
import { Textarea } from "@/components/ui/textarea";
import {
  useContacts,
  useInstitution,
  useProject,
  useSetProjectStage,
  useUpdateProject,
} from "@/hooks/useQueries";
import type {
  ApprovalStatus,
  AssetStatus,
  Contact,
  PermissionStatus,
  ProductionStatus,
  Project,
  ProjectInput,
  ProjectStage,
  ScriptStatus,
} from "@/types";
import {
  ApprovalStatus as ApprovalStatusEnum,
  AssetStatus as AssetStatusEnum,
  PermissionStatus as PermissionStatusEnum,
  ProductionStatus as ProductionStatusEnum,
  ProjectStage as ProjectStageEnum,
  ScriptStatus as ScriptStatusEnum,
} from "@/types";
import { Link, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  ClipboardList,
  ExternalLink,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

/**
 * Admin project detail. Reads :id from the route, shows the full project
 * record with the 13-stage pipeline, manual stage change control, edit mode
 * for all project fields, source-material link management (external URLs
 * only), and deadline alerts for approaching review / delivery / renewal
 * dates.
 */
export function ProjectDetail() {
  const { id } = useParams({ strict: false });
  const projectId = useMemo(() => {
    const n = Number(id);
    return Number.isFinite(n) && n > 0 ? BigInt(n) : null;
  }, [id]);

  const projectQuery = useProject(projectId);
  const project = projectQuery.data ?? null;

  const [editing, setEditing] = useState(false);

  return (
    <section
      className="container py-8 sm:py-10"
      data-ocid="admin.project_detail.page"
    >
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            asChild
            data-ocid="admin.project_detail.back_button"
          >
            <Link to="/admin/projects">
              <ArrowLeft className="size-4" aria-hidden />
              Back to projects
            </Link>
          </Button>
          {project && !editing && (
            <Button
              type="button"
              size="sm"
              onClick={() => setEditing(true)}
              data-ocid="admin.project_detail.edit_button"
            >
              <Pencil className="size-4" aria-hidden />
              Edit project
            </Button>
          )}
        </div>

        {projectId === null ? (
          <Alert
            variant="destructive"
            data-ocid="admin.project_detail.invalid_id"
          >
            <TriangleAlert className="size-4" aria-hidden />
            <AlertTitle>Invalid project id</AlertTitle>
            <AlertDescription>
              The project id in the URL is not valid.
            </AlertDescription>
          </Alert>
        ) : projectQuery.isLoading ? (
          <ProjectDetailSkeleton />
        ) : projectQuery.isError ? (
          <Alert
            variant="destructive"
            data-ocid="admin.project_detail.error_state"
          >
            <TriangleAlert className="size-4" aria-hidden />
            <AlertTitle>Could not load project</AlertTitle>
            <AlertDescription className="flex items-center gap-3">
              <span>Something went wrong while fetching this project.</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => projectQuery.refetch()}
                disabled={projectQuery.isFetching}
                data-ocid="admin.project_detail.retry_button"
              >
                {projectQuery.isFetching ? "Retrying…" : "Retry"}
              </Button>
            </AlertDescription>
          </Alert>
        ) : !project ? (
          <Alert data-ocid="admin.project_detail.not_found">
            <ClipboardList className="size-4" aria-hidden />
            <AlertTitle>Project not found</AlertTitle>
            <AlertDescription>
              This project may have been removed. Return to the projects list.
            </AlertDescription>
          </Alert>
        ) : editing ? (
          <ProjectEditForm
            project={project}
            onCancel={() => setEditing(false)}
            onSaved={() => setEditing(false)}
          />
        ) : (
          <ProjectReadView project={project} />
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Read view
// ---------------------------------------------------------------------------

function ProjectReadView({ project }: { project: Project }) {
  const institutionQuery = useInstitution(project.institutionId);
  const institution = institutionQuery.data ?? null;
  const contactsQuery = useContacts();
  const contacts = contactsQuery.data ?? [];

  const contactMap = useMemo(() => {
    const m = new Map<string, Contact>();
    for (const c of contacts) m.set(c.id.toString(), c);
    return m;
  }, [contacts]);

  const primaryContact = project.primaryContactId
    ? (contactMap.get(project.primaryContactId.toString()) ?? null)
    : null;
  const additionalReviewers = project.additionalReviewerIds
    .map((id) => contactMap.get(id.toString()) ?? null)
    .filter((c): c is Contact => c !== null);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Administration"
        title={project.title || "Untitled project"}
        description={[project.department, institution?.name]
          .filter(Boolean)
          .join(" · ")}
        icon={ClipboardList}
      />

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <ProjectOverviewCard
            project={project}
            institutionName={institution?.name ?? null}
            institutionId={project.institutionId}
            primaryContact={primaryContact}
            additionalReviewers={additionalReviewers}
          />
          <ProjectContentCard project={project} />
          <SourceMaterialLinksCard project={project} readOnly />
          <InternalNotesCard project={project} readOnly />
        </div>
        <div className="space-y-6">
          <StageCard project={project} />
          <DeadlinesCard project={project} />
          <StatusesCard project={project} />
        </div>
      </div>
    </div>
  );
}

function ProjectOverviewCard({
  project,
  institutionName,
  institutionId,
  primaryContact,
  additionalReviewers,
}: {
  project: Project;
  institutionName: string | null;
  institutionId: bigint;
  primaryContact: Contact | null;
  additionalReviewers: Contact[];
}) {
  return (
    <Card data-ocid="admin.project_detail.overview">
      <CardHeader>
        <CardTitle className="font-display text-lg">Overview</CardTitle>
        <CardDescription>
          Institution, department, and key contacts for this engagement.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
          <DetailField label="Institution">
            {institutionName ? (
              <Link
                to="/admin/institutions/$id"
                params={{ id: institutionId.toString() }}
                className="text-foreground transition-smooth hover:text-accent hover:underline"
                data-ocid="admin.project_detail.institution_link"
              >
                {institutionName}
              </Link>
            ) : (
              <span className="text-muted-foreground">—</span>
            )}
          </DetailField>
          <DetailField label="Department">
            {project.department || (
              <span className="text-muted-foreground">—</span>
            )}
          </DetailField>
          <DetailField label="Primary contact">
            {primaryContact ? (
              <Link
                to="/admin/contacts/$id"
                params={{ id: primaryContact.id.toString() }}
                className="text-foreground transition-smooth hover:text-accent hover:underline"
                data-ocid="admin.project_detail.primary_contact_link"
              >
                {primaryContact.name}
              </Link>
            ) : (
              <span className="text-muted-foreground">—</span>
            )}
          </DetailField>
          <DetailField label="Additional reviewers">
            {additionalReviewers.length === 0 ? (
              <span className="text-muted-foreground">—</span>
            ) : (
              <ul className="space-y-1">
                {additionalReviewers.map((c, i) => (
                  <li key={c.id.toString()}>
                    <Link
                      to="/admin/contacts/$id"
                      params={{ id: c.id.toString() }}
                      className="text-foreground transition-smooth hover:text-accent hover:underline"
                      data-ocid={`admin.project_detail.reviewer_link.${i + 1}`}
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </DetailField>
        </dl>
      </CardContent>
    </Card>
  );
}

function ProjectContentCard({ project }: { project: Project }) {
  return (
    <Card data-ocid="admin.project_detail.content">
      <CardHeader>
        <CardTitle className="font-display text-lg">Project content</CardTitle>
        <CardDescription>
          The video topic, audience, and communication objective.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
          <DetailField label="Video topic" full>
            {project.videoTopic || (
              <span className="text-muted-foreground">—</span>
            )}
          </DetailField>
          <DetailField label="Intended audience">
            {project.intendedAudience || (
              <span className="text-muted-foreground">—</span>
            )}
          </DetailField>
          <DetailField label="Required student action">
            {project.requiredStudentAction || (
              <span className="text-muted-foreground">—</span>
            )}
          </DetailField>
          <DetailField label="Communication objective" full>
            {project.communicationObjective || (
              <span className="text-muted-foreground">—</span>
            )}
          </DetailField>
          <DetailField label="Final video link" full>
            {project.finalVideoLink ? (
              <a
                href={project.finalVideoLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-accent transition-smooth hover:underline"
                data-ocid="admin.project_detail.final_video_link"
              >
                <ExternalLink className="size-3.5" aria-hidden />
                {project.finalVideoLink}
              </a>
            ) : (
              <span className="text-muted-foreground">—</span>
            )}
          </DetailField>
          <DetailField label="Publication location">
            {project.publicationLocation || (
              <span className="text-muted-foreground">—</span>
            )}
          </DetailField>
          <DetailField label="Revision round">
            <span className="text-tabular">
              {Number(project.revisionRound)}
            </span>
          </DetailField>
        </dl>
      </CardContent>
    </Card>
  );
}

function SourceMaterialLinksCard({
  project,
  readOnly,
}: {
  project: Project;
  readOnly?: boolean;
}) {
  const links = project.sourceMaterialLinks ?? [];
  return (
    <Card data-ocid="admin.project_detail.source_materials">
      <CardHeader>
        <CardTitle className="font-display text-lg">
          Source material links
        </CardTitle>
        <CardDescription>
          External URLs to source materials. No files are uploaded.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {links.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No source material links yet.
          </p>
        ) : (
          <ul
            className="space-y-2"
            data-ocid="admin.project_detail.source_links_list"
          >
            {links.map((url, i) => (
              <li
                key={url}
                className="flex items-center justify-between gap-3 rounded-md border border-border bg-secondary/30 px-3 py-2"
                data-ocid={`admin.project_detail.source_link.${i + 1}`}
              >
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-w-0 flex-1 items-center gap-1.5 text-sm text-accent transition-smooth hover:underline"
                >
                  <ExternalLink className="size-3.5 shrink-0" aria-hidden />
                  <span className="truncate">{url}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
        {readOnly && links.length > 0 && (
          <p className="mt-3 text-xs text-muted-foreground">
            Edit the project to add or remove source material links.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function InternalNotesCard({
  project,
  readOnly,
}: {
  project: Project;
  readOnly?: boolean;
}) {
  return (
    <Card data-ocid="admin.project_detail.internal_notes">
      <CardHeader>
        <CardTitle className="font-display text-lg">Internal notes</CardTitle>
        <CardDescription>
          Private notes for the InstructAI team (not shared with the client).
        </CardDescription>
      </CardHeader>
      <CardContent>
        {project.internalNotes.trim() ? (
          <p className="whitespace-pre-wrap text-sm text-foreground">
            {project.internalNotes}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            {readOnly ? "No internal notes yet." : "Add internal notes below."}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function StageCard({ project }: { project: Project }) {
  const updateStage = useSetProjectStage();
  const [stage, setStage] = useState<ProjectStage>(project.stage);

  useEffect(() => {
    setStage(project.stage);
  }, [project.stage]);

  const isDirty = stage !== project.stage;

  function handleSave() {
    if (!isDirty) return;
    updateStage.mutate({ id: project.id, stage });
  }

  return (
    <Card data-ocid="admin.project_detail.stage">
      <CardHeader>
        <CardTitle className="font-display text-lg">Stage</CardTitle>
        <CardDescription>
          Manually advance the project through the 13-stage workflow.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="project-stage" className="text-xs font-medium">
            Current stage
          </Label>
          <Select
            value={stage}
            onValueChange={(v) => setStage(v as ProjectStage)}
          >
            <SelectTrigger
              id="project-stage"
              className="w-full"
              data-ocid="admin.project_detail.select.stage"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STAGE_ORDER.map((s) => (
                <SelectItem key={s} value={s}>
                  {STAGE_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          type="button"
          size="sm"
          onClick={handleSave}
          disabled={!isDirty || updateStage.isPending}
          data-ocid="admin.project_detail.save_stage_button"
        >
          {updateStage.isPending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : (
            <Save className="size-4" aria-hidden />
          )}
          Update stage
        </Button>
        {updateStage.isError && (
          <Alert
            variant="destructive"
            data-ocid="admin.project_detail.stage_error"
          >
            <TriangleAlert className="size-4" aria-hidden />
            <AlertDescription>Could not update stage.</AlertDescription>
          </Alert>
        )}
        <Separator />
        <StagePipeline
          currentStage={project.stage}
          dataOcid="admin.project_detail.stage_pipeline"
        />
      </CardContent>
    </Card>
  );
}

function DeadlinesCard({ project }: { project: Project }) {
  return (
    <Card data-ocid="admin.project_detail.deadlines">
      <CardHeader>
        <CardTitle className="font-display text-lg">Deadlines</CardTitle>
        <CardDescription>
          Review, delivery, and renewal dates with urgency indicators.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <DeadlineAlert
          deadline={project.reviewDeadline ?? null}
          label="Review deadline"
          description="When the client should complete their review."
          dataOcid="admin.project_detail.review_deadline"
        />
        <DeadlineAlert
          deadline={project.deliveryDeadline ?? null}
          label="Delivery deadline"
          description="When the final video is due to the client."
          dataOcid="admin.project_detail.delivery_deadline"
        />
        <DeadlineAlert
          deadline={project.renewalDate ?? null}
          label="Renewal date"
          description="When this video is due for an update or renewal."
          dataOcid="admin.project_detail.renewal_date"
        />
      </CardContent>
    </Card>
  );
}

function StatusesCard({ project }: { project: Project }) {
  return (
    <Card data-ocid="admin.project_detail.statuses">
      <CardHeader>
        <CardTitle className="font-display text-lg">Statuses</CardTitle>
        <CardDescription>
          Brand assets, script, production, approval, and permission.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
          <StatusField label="Brand assets">
            <StatusBadge tone={ASSET_TONES[project.brandAssetsStatus]}>
              {ASSET_LABELS[project.brandAssetsStatus]}
            </StatusBadge>
          </StatusField>
          <StatusField label="Script">
            <StatusBadge tone={SCRIPT_TONES[project.scriptStatus]}>
              {SCRIPT_LABELS[project.scriptStatus]}
            </StatusBadge>
          </StatusField>
          <StatusField label="Production">
            <StatusBadge tone={PRODUCTION_TONES[project.productionStatus]}>
              {PRODUCTION_LABELS[project.productionStatus]}
            </StatusBadge>
          </StatusField>
          <StatusField label="Approval">
            <StatusBadge tone={APPROVAL_TONES[project.approvalStatus]}>
              {APPROVAL_LABELS[project.approvalStatus]}
            </StatusBadge>
          </StatusField>
          <StatusField label="Permission" full>
            <StatusBadge tone={PERMISSION_TONES[project.permissionStatus]}>
              {PERMISSION_LABELS[project.permissionStatus]}
            </StatusBadge>
          </StatusField>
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

function StatusField({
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
      <dd className="mt-1.5">{children}</dd>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Edit form
// ---------------------------------------------------------------------------

function ProjectEditForm({
  project,
  onCancel,
  onSaved,
}: {
  project: Project;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const updateProject = useUpdateProject();
  const contactsQuery = useContacts();
  const contacts = contactsQuery.data ?? [];

  const [form, setForm] = useState<ProjectInput>(() => toInput(project));
  const [sourceLink, setSourceLink] = useState("");

  // Keep form in sync if the project record changes (e.g. after invalidation).
  useEffect(() => {
    setForm(toInput(project));
  }, [project]);

  function setField<K extends keyof ProjectInput>(
    key: K,
    value: ProjectInput[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function addSourceLink() {
    const url = sourceLink.trim();
    if (!url) return;
    setField("sourceMaterialLinks", [...form.sourceMaterialLinks, url]);
    setSourceLink("");
  }

  function removeSourceLink(index: number) {
    setField(
      "sourceMaterialLinks",
      form.sourceMaterialLinks.filter((_, i) => i !== index),
    );
  }

  function handleDateField(
    key: "reviewDeadline" | "deliveryDeadline" | "renewalDate",
    value: string,
  ) {
    if (!value) {
      setField(key, undefined);
      return;
    }
    const ms = Date.parse(value);
    if (Number.isNaN(ms)) return;
    setField(key, BigInt(ms));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    updateProject.mutate(
      { id: project.id, input: form },
      { onSuccess: onSaved },
    );
  }

  const isPending = updateProject.isPending;

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
      data-ocid="admin.project_detail.edit_form"
    >
      <AdminPageHeader
        eyebrow="Administration"
        title="Edit project"
        description={project.title || "Untitled project"}
        icon={ClipboardList}
        actions={
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onCancel}
              disabled={isPending}
              data-ocid="admin.project_detail.cancel_button"
            >
              <X className="size-4" aria-hidden />
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={isPending}
              data-ocid="admin.project_detail.save_button"
            >
              {isPending ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <Save className="size-4" aria-hidden />
              )}
              Save changes
            </Button>
          </div>
        }
      />

      {updateProject.isError && (
        <Alert
          variant="destructive"
          data-ocid="admin.project_detail.save_error"
        >
          <TriangleAlert className="size-4" aria-hidden />
          <AlertTitle>Could not save project</AlertTitle>
          <AlertDescription>
            Something went wrong while saving. Please try again.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Card data-ocid="admin.project_detail.edit_overview">
            <CardHeader>
              <CardTitle className="font-display text-lg">Overview</CardTitle>
              <CardDescription>
                Title, institution, department, and contacts.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField id="edit-title" label="Project title">
                <Input
                  id="edit-title"
                  value={form.title}
                  onChange={(e) => setField("title", e.target.value)}
                  data-ocid="admin.project_detail.input.title"
                />
              </FormField>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField id="edit-department" label="Department">
                  <Input
                    id="edit-department"
                    value={form.department}
                    onChange={(e) => setField("department", e.target.value)}
                    data-ocid="admin.project_detail.input.department"
                  />
                </FormField>
                <FormField id="edit-primary-contact" label="Primary contact">
                  <Select
                    value={form.primaryContactId?.toString() ?? "none"}
                    onValueChange={(v) =>
                      setField(
                        "primaryContactId",
                        v === "none" ? undefined : BigInt(v),
                      )
                    }
                  >
                    <SelectTrigger
                      id="edit-primary-contact"
                      className="w-full"
                      data-ocid="admin.project_detail.select.primary_contact"
                    >
                      <SelectValue placeholder="No primary contact" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No primary contact</SelectItem>
                      {contacts.map((c) => (
                        <SelectItem
                          key={c.id.toString()}
                          value={c.id.toString()}
                        >
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
              </div>
              <FormField id="edit-reviewers" label="Additional reviewers">
                <AdditionalReviewersInput
                  contacts={contacts}
                  selectedIds={form.additionalReviewerIds}
                  onChange={(ids) => setField("additionalReviewerIds", ids)}
                />
              </FormField>
            </CardContent>
          </Card>

          <Card data-ocid="admin.project_detail.edit_content">
            <CardHeader>
              <CardTitle className="font-display text-lg">
                Project content
              </CardTitle>
              <CardDescription>
                Video topic, audience, objective, and deliverables.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField id="edit-video-topic" label="Video topic">
                <Input
                  id="edit-video-topic"
                  value={form.videoTopic}
                  onChange={(e) => setField("videoTopic", e.target.value)}
                  data-ocid="admin.project_detail.input.video_topic"
                />
              </FormField>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  id="edit-intended-audience"
                  label="Intended audience"
                >
                  <Input
                    id="edit-intended-audience"
                    value={form.intendedAudience}
                    onChange={(e) =>
                      setField("intendedAudience", e.target.value)
                    }
                    data-ocid="admin.project_detail.input.intended_audience"
                  />
                </FormField>
                <FormField
                  id="edit-required-action"
                  label="Required student action"
                >
                  <Input
                    id="edit-required-action"
                    value={form.requiredStudentAction}
                    onChange={(e) =>
                      setField("requiredStudentAction", e.target.value)
                    }
                    data-ocid="admin.project_detail.input.required_action"
                  />
                </FormField>
              </div>
              <FormField id="edit-objective" label="Communication objective">
                <Textarea
                  id="edit-objective"
                  rows={3}
                  value={form.communicationObjective}
                  onChange={(e) =>
                    setField("communicationObjective", e.target.value)
                  }
                  data-ocid="admin.project_detail.input.objective"
                />
              </FormField>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  id="edit-final-video"
                  label="Final video link (external URL)"
                >
                  <Input
                    id="edit-final-video"
                    type="url"
                    placeholder="https://…"
                    value={form.finalVideoLink}
                    onChange={(e) => setField("finalVideoLink", e.target.value)}
                    data-ocid="admin.project_detail.input.final_video"
                  />
                </FormField>
                <FormField id="edit-publication" label="Publication location">
                  <Input
                    id="edit-publication"
                    value={form.publicationLocation}
                    onChange={(e) =>
                      setField("publicationLocation", e.target.value)
                    }
                    data-ocid="admin.project_detail.input.publication"
                  />
                </FormField>
              </div>
              <FormField id="edit-revision-round" label="Revision round">
                <Input
                  id="edit-revision-round"
                  type="number"
                  min={0}
                  value={Number(form.revisionRound)}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    setField(
                      "revisionRound",
                      BigInt(Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0),
                    );
                  }}
                  className="max-w-[10rem] text-tabular"
                  data-ocid="admin.project_detail.input.revision_round"
                />
              </FormField>
            </CardContent>
          </Card>

          <Card data-ocid="admin.project_detail.edit_source_links">
            <CardHeader>
              <CardTitle className="font-display text-lg">
                Source material links
              </CardTitle>
              <CardDescription>
                Add external URLs to source materials. No file uploads.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {form.sourceMaterialLinks.length > 0 && (
                <ul
                  className="space-y-2"
                  data-ocid="admin.project_detail.edit_source_links_list"
                >
                  {form.sourceMaterialLinks.map((url, i) => (
                    <li
                      key={url}
                      className="flex items-center justify-between gap-3 rounded-md border border-border bg-secondary/30 px-3 py-2"
                      data-ocid={`admin.project_detail.edit_source_link.${i + 1}`}
                    >
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-w-0 flex-1 items-center gap-1.5 text-sm text-accent transition-smooth hover:underline"
                      >
                        <ExternalLink
                          className="size-3.5 shrink-0"
                          aria-hidden
                        />
                        <span className="truncate">{url}</span>
                      </a>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeSourceLink(i)}
                        aria-label={`Remove ${url}`}
                        data-ocid={`admin.project_detail.remove_source_link.${i + 1}`}
                      >
                        <Trash2
                          className="size-4 text-destructive"
                          aria-hidden
                        />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex items-end gap-2">
                <div className="flex-1 space-y-1.5">
                  <Label
                    htmlFor="edit-new-source-link"
                    className="text-xs font-medium"
                  >
                    Add source material link
                  </Label>
                  <Input
                    id="edit-new-source-link"
                    type="url"
                    placeholder="https://…"
                    value={sourceLink}
                    onChange={(e) => setSourceLink(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSourceLink();
                      }
                    }}
                    data-ocid="admin.project_detail.input.new_source_link"
                  />
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={addSourceLink}
                  disabled={!sourceLink.trim()}
                  data-ocid="admin.project_detail.add_source_link_button"
                >
                  <Plus className="size-4" aria-hidden />
                  Add
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card data-ocid="admin.project_detail.edit_notes">
            <CardHeader>
              <CardTitle className="font-display text-lg">
                Internal notes
              </CardTitle>
              <CardDescription>
                Private notes for the InstructAI team.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                id="edit-internal-notes"
                rows={4}
                value={form.internalNotes}
                onChange={(e) => setField("internalNotes", e.target.value)}
                data-ocid="admin.project_detail.input.internal_notes"
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card data-ocid="admin.project_detail.edit_deadlines">
            <CardHeader>
              <CardTitle className="font-display text-lg">Deadlines</CardTitle>
              <CardDescription>
                Review, delivery, and renewal dates.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField id="edit-review-deadline" label="Review deadline">
                <Input
                  id="edit-review-deadline"
                  type="date"
                  value={toDateInputValue(form.reviewDeadline)}
                  onChange={(e) =>
                    handleDateField("reviewDeadline", e.target.value)
                  }
                  className="text-tabular"
                  data-ocid="admin.project_detail.input.review_deadline"
                />
              </FormField>
              <FormField id="edit-delivery-deadline" label="Delivery deadline">
                <Input
                  id="edit-delivery-deadline"
                  type="date"
                  value={toDateInputValue(form.deliveryDeadline)}
                  onChange={(e) =>
                    handleDateField("deliveryDeadline", e.target.value)
                  }
                  className="text-tabular"
                  data-ocid="admin.project_detail.input.delivery_deadline"
                />
              </FormField>
              <FormField id="edit-renewal-date" label="Renewal date">
                <Input
                  id="edit-renewal-date"
                  type="date"
                  value={toDateInputValue(form.renewalDate)}
                  onChange={(e) =>
                    handleDateField("renewalDate", e.target.value)
                  }
                  className="text-tabular"
                  data-ocid="admin.project_detail.input.renewal_date"
                />
              </FormField>
            </CardContent>
          </Card>

          <Card data-ocid="admin.project_detail.edit_statuses">
            <CardHeader>
              <CardTitle className="font-display text-lg">Statuses</CardTitle>
              <CardDescription>
                Brand assets, script, production, approval, and permission.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField id="edit-brand-assets" label="Brand assets status">
                <EnumSelect
                  id="edit-brand-assets"
                  value={form.brandAssetsStatus}
                  options={ASSET_OPTIONS}
                  onChange={(v) =>
                    setField("brandAssetsStatus", v as AssetStatus)
                  }
                  dataOcid="admin.project_detail.select.brand_assets"
                />
              </FormField>
              <FormField id="edit-script-status" label="Script status">
                <EnumSelect
                  id="edit-script-status"
                  value={form.scriptStatus}
                  options={SCRIPT_OPTIONS}
                  onChange={(v) => setField("scriptStatus", v as ScriptStatus)}
                  dataOcid="admin.project_detail.select.script_status"
                />
              </FormField>
              <FormField id="edit-production-status" label="Production status">
                <EnumSelect
                  id="edit-production-status"
                  value={form.productionStatus}
                  options={PRODUCTION_OPTIONS}
                  onChange={(v) =>
                    setField("productionStatus", v as ProductionStatus)
                  }
                  dataOcid="admin.project_detail.select.production_status"
                />
              </FormField>
              <FormField id="edit-approval-status" label="Approval status">
                <EnumSelect
                  id="edit-approval-status"
                  value={form.approvalStatus}
                  options={APPROVAL_OPTIONS}
                  onChange={(v) =>
                    setField("approvalStatus", v as ApprovalStatus)
                  }
                  dataOcid="admin.project_detail.select.approval_status"
                />
              </FormField>
              <FormField id="edit-permission-status" label="Permission status">
                <EnumSelect
                  id="edit-permission-status"
                  value={form.permissionStatus}
                  options={PERMISSION_OPTIONS}
                  onChange={(v) =>
                    setField("permissionStatus", v as PermissionStatus)
                  }
                  dataOcid="admin.project_detail.select.permission_status"
                />
              </FormField>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}

function AdditionalReviewersInput({
  contacts,
  selectedIds,
  onChange,
}: {
  contacts: Contact[];
  selectedIds: bigint[];
  onChange: (ids: bigint[]) => void;
}) {
  const selectedSet = useMemo(
    () => new Set(selectedIds.map((id) => id.toString())),
    [selectedIds],
  );

  function toggle(id: bigint) {
    const key = id.toString();
    if (selectedSet.has(key)) {
      onChange(selectedIds.filter((x) => x.toString() !== key));
    } else {
      onChange([...selectedIds, id]);
    }
  }

  if (contacts.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No contacts available. Add contacts from the Contacts page first.
      </p>
    );
  }

  return (
    <div
      className="grid gap-2 sm:grid-cols-2"
      data-ocid="admin.project_detail.reviewers_grid"
    >
      {contacts.map((c, i) => {
        const checked = selectedSet.has(c.id.toString());
        return (
          <label
            key={c.id.toString()}
            className="flex cursor-pointer items-center gap-2 rounded-md border border-border bg-secondary/30 px-3 py-2 text-sm transition-smooth hover:bg-secondary/60"
            data-ocid={`admin.project_detail.reviewer_toggle.${i + 1}`}
          >
            <input
              type="checkbox"
              checked={checked}
              onChange={() => toggle(c.id)}
              className="size-4 rounded border-border accent-accent"
              data-ocid={`admin.project_detail.reviewer_checkbox.${i + 1}`}
            />
            <span className="min-w-0 flex-1 truncate text-foreground">
              {c.name}
            </span>
          </label>
        );
      })}
    </div>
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

interface EnumOption {
  value: string;
  label: string;
}

function EnumSelect({
  id,
  value,
  options,
  onChange,
  dataOcid,
}: {
  id: string;
  value: string;
  options: EnumOption[];
  onChange: (v: string) => void;
  dataOcid: string;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} className="w-full" data-ocid={dataOcid}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toInput(project: Project): ProjectInput {
  return {
    title: project.title,
    institutionId: project.institutionId,
    department: project.department,
    videoTopic: project.videoTopic,
    communicationObjective: project.communicationObjective,
    intendedAudience: project.intendedAudience,
    requiredStudentAction: project.requiredStudentAction,
    stage: project.stage,
    approvalStatus: project.approvalStatus,
    permissionStatus: project.permissionStatus,
    brandAssetsStatus: project.brandAssetsStatus,
    scriptStatus: project.scriptStatus,
    productionStatus: project.productionStatus,
    sourceMaterialLinks: [...project.sourceMaterialLinks],
    finalVideoLink: project.finalVideoLink,
    publicationLocation: project.publicationLocation,
    primaryContactId: project.primaryContactId,
    additionalReviewerIds: [...project.additionalReviewerIds],
    revisionRound: project.revisionRound,
    internalNotes: project.internalNotes,
    reviewDeadline: project.reviewDeadline,
    deliveryDeadline: project.deliveryDeadline,
    renewalDate: project.renewalDate,
  };
}

function toDateInputValue(ms: bigint | undefined): string {
  if (ms === undefined) return "";
  const n = Number(ms);
  if (!Number.isFinite(n) || n <= 0) return "";
  const d = new Date(n);
  if (Number.isNaN(d.getTime())) return "";
  // yyyy-mm-dd in local time
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function ProjectDetailSkeleton() {
  return (
    <div className="space-y-4" data-ocid="admin.project_detail.loading_state">
      <Skeleton className="h-16 w-full" />
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Stage / status metadata (shared with the list page)
// ---------------------------------------------------------------------------

const STAGE_ORDER: ProjectStage[] = [
  ProjectStageEnum.Intake,
  ProjectStageEnum.SourceMaterialsRequested,
  ProjectStageEnum.SourceMaterialsReceived,
  ProjectStageEnum.ScriptDevelopment,
  ProjectStageEnum.ClientScriptReview,
  ProjectStageEnum.Production,
  ProjectStageEnum.ClientVideoReview,
  ProjectStageEnum.Revision,
  ProjectStageEnum.FinalApproval,
  ProjectStageEnum.Delivered,
  ProjectStageEnum.Published,
  ProjectStageEnum.UpdateOrRenewalDue,
  ProjectStageEnum.Archived,
];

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

const APPROVAL_LABELS: Record<ApprovalStatus, string> = {
  [ApprovalStatusEnum.Pending]: "Pending",
  [ApprovalStatusEnum.InReview]: "In review",
  [ApprovalStatusEnum.Approved]: "Approved",
  [ApprovalStatusEnum.ChangesRequested]: "Changes requested",
};

const APPROVAL_TONES: Record<ApprovalStatus, BadgeTone> = {
  [ApprovalStatusEnum.Pending]: "muted",
  [ApprovalStatusEnum.InReview]: "info",
  [ApprovalStatusEnum.Approved]: "success",
  [ApprovalStatusEnum.ChangesRequested]: "warning",
};

const APPROVAL_OPTIONS: EnumOption[] = [
  { value: ApprovalStatusEnum.Pending, label: "Pending" },
  { value: ApprovalStatusEnum.InReview, label: "In review" },
  { value: ApprovalStatusEnum.Approved, label: "Approved" },
  { value: ApprovalStatusEnum.ChangesRequested, label: "Changes requested" },
];

const ASSET_LABELS: Record<AssetStatus, string> = {
  [AssetStatusEnum.NotRequested]: "Not requested",
  [AssetStatusEnum.NotRequired]: "Not required",
  [AssetStatusEnum.Requested]: "Requested",
  [AssetStatusEnum.Received]: "Received",
};

const ASSET_TONES: Record<AssetStatus, BadgeTone> = {
  [AssetStatusEnum.NotRequested]: "muted",
  [AssetStatusEnum.NotRequired]: "muted",
  [AssetStatusEnum.Requested]: "warning",
  [AssetStatusEnum.Received]: "success",
};

const ASSET_OPTIONS: EnumOption[] = [
  { value: AssetStatusEnum.NotRequested, label: "Not requested" },
  { value: AssetStatusEnum.NotRequired, label: "Not required" },
  { value: AssetStatusEnum.Requested, label: "Requested" },
  { value: AssetStatusEnum.Received, label: "Received" },
];

const SCRIPT_LABELS: Record<ScriptStatus, string> = {
  [ScriptStatusEnum.NotStarted]: "Not started",
  [ScriptStatusEnum.NotRequired]: "Not required",
  [ScriptStatusEnum.Drafting]: "Drafting",
  [ScriptStatusEnum.InClientReview]: "In client review",
  [ScriptStatusEnum.Approved]: "Approved",
};

const SCRIPT_TONES: Record<ScriptStatus, BadgeTone> = {
  [ScriptStatusEnum.NotStarted]: "muted",
  [ScriptStatusEnum.NotRequired]: "muted",
  [ScriptStatusEnum.Drafting]: "info",
  [ScriptStatusEnum.InClientReview]: "warning",
  [ScriptStatusEnum.Approved]: "success",
};

const SCRIPT_OPTIONS: EnumOption[] = [
  { value: ScriptStatusEnum.NotStarted, label: "Not started" },
  { value: ScriptStatusEnum.NotRequired, label: "Not required" },
  { value: ScriptStatusEnum.Drafting, label: "Drafting" },
  { value: ScriptStatusEnum.InClientReview, label: "In client review" },
  { value: ScriptStatusEnum.Approved, label: "Approved" },
];

const PRODUCTION_LABELS: Record<ProductionStatus, string> = {
  [ProductionStatusEnum.NotStarted]: "Not started",
  [ProductionStatusEnum.InProduction]: "In production",
  [ProductionStatusEnum.InClientReview]: "In client review",
  [ProductionStatusEnum.Revising]: "Revising",
  [ProductionStatusEnum.Finalized]: "Finalized",
};

const PRODUCTION_TONES: Record<ProductionStatus, BadgeTone> = {
  [ProductionStatusEnum.NotStarted]: "muted",
  [ProductionStatusEnum.InProduction]: "info",
  [ProductionStatusEnum.InClientReview]: "warning",
  [ProductionStatusEnum.Revising]: "warning",
  [ProductionStatusEnum.Finalized]: "success",
};

const PRODUCTION_OPTIONS: EnumOption[] = [
  { value: ProductionStatusEnum.NotStarted, label: "Not started" },
  { value: ProductionStatusEnum.InProduction, label: "In production" },
  { value: ProductionStatusEnum.InClientReview, label: "In client review" },
  { value: ProductionStatusEnum.Revising, label: "Revising" },
  { value: ProductionStatusEnum.Finalized, label: "Finalized" },
];

const PERMISSION_LABELS: Record<PermissionStatus, string> = {
  [PermissionStatusEnum.NotRequested]: "Not requested",
  [PermissionStatusEnum.Requested]: "Requested",
  [PermissionStatusEnum.Approved]: "Approved",
  [PermissionStatusEnum.ApprovedWithConditions]: "Approved with conditions",
  [PermissionStatusEnum.Expired]: "Expired",
  [PermissionStatusEnum.Revoked]: "Revoked",
};

const PERMISSION_TONES: Record<PermissionStatus, BadgeTone> = {
  [PermissionStatusEnum.NotRequested]: "muted",
  [PermissionStatusEnum.Requested]: "info",
  [PermissionStatusEnum.Approved]: "success",
  [PermissionStatusEnum.ApprovedWithConditions]: "info",
  [PermissionStatusEnum.Expired]: "warning",
  [PermissionStatusEnum.Revoked]: "danger",
};

const PERMISSION_OPTIONS: EnumOption[] = [
  { value: PermissionStatusEnum.NotRequested, label: "Not requested" },
  { value: PermissionStatusEnum.Requested, label: "Requested" },
  { value: PermissionStatusEnum.Approved, label: "Approved" },
  {
    value: PermissionStatusEnum.ApprovedWithConditions,
    label: "Approved with conditions",
  },
  { value: PermissionStatusEnum.Expired, label: "Expired" },
  { value: PermissionStatusEnum.Revoked, label: "Revoked" },
];
