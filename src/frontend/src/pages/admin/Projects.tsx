import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { DeadlineAlert } from "@/components/admin/DeadlineAlert";
import { EmptyState } from "@/components/admin/EmptyState";
import {
  FilterBar,
  FilterField,
  SearchFilter,
} from "@/components/admin/FilterBar";
import { type BadgeTone, StatusBadge } from "@/components/admin/StatusBadge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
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
  useContacts,
  useCreateProject,
  useInstitutions,
  useProjects,
} from "@/hooks/useQueries";
import type {
  ApprovalStatus,
  AssetStatus,
  Contact,
  Institution,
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
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ClipboardList,
  Loader2,
  Plus,
  Search,
  TriangleAlert,
} from "lucide-react";
import { useMemo, useState } from "react";

/**
 * Admin projects list. Full project management surface: search, filters by
 * stage / institution / approval status, dense data table with deadline
 * alerts, and an empty state when no projects exist (or match filters).
 * The "New Project" button opens a create dialog.
 */
export function Projects() {
  const projectsQuery = useProjects();
  const institutionsQuery = useInstitutions();
  const contactsQuery = useContacts();
  const projects = projectsQuery.data ?? [];
  const institutions = institutionsQuery.data ?? [];
  const contacts = contactsQuery.data ?? [];

  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState<ProjectStage | "all">("all");
  const [institutionFilter, setInstitutionFilter] = useState<string>("all");
  const [approvalFilter, setApprovalFilter] = useState<ApprovalStatus | "all">(
    "all",
  );

  const institutionMap = useMemo(() => {
    const m = new Map<string, Institution>();
    for (const inst of institutions) m.set(inst.id.toString(), inst);
    return m;
  }, [institutions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (q && !p.title.toLowerCase().includes(q)) return false;
      if (stageFilter !== "all" && p.stage !== stageFilter) return false;
      if (
        institutionFilter !== "all" &&
        p.institutionId.toString() !== institutionFilter
      )
        return false;
      if (approvalFilter !== "all" && p.approvalStatus !== approvalFilter)
        return false;
      return true;
    });
  }, [projects, search, stageFilter, institutionFilter, approvalFilter]);

  const hasFilters =
    search.trim() !== "" ||
    stageFilter !== "all" ||
    institutionFilter !== "all" ||
    approvalFilter !== "all";

  function clearFilters() {
    setSearch("");
    setStageFilter("all");
    setInstitutionFilter("all");
    setApprovalFilter("all");
  }

  const isLoading = projectsQuery.isLoading || institutionsQuery.isLoading;
  const isError = projectsQuery.isError;

  return (
    <section
      className="container py-8 sm:py-10"
      data-ocid="admin.projects.page"
    >
      <div className="mx-auto max-w-7xl space-y-8">
        <AdminPageHeader
          eyebrow="Administration"
          title="Projects"
          description="Active and historical InstructAI engagements across client institutions."
          icon={ClipboardList}
          actions={
            <CreateProjectButton
              institutions={institutions}
              contacts={contacts}
            />
          }
        />

        {isLoading ? (
          <ProjectsSkeleton />
        ) : isError ? (
          <Alert variant="destructive" data-ocid="admin.projects.error_state">
            <TriangleAlert className="size-4" aria-hidden />
            <AlertTitle>Could not load projects</AlertTitle>
            <AlertDescription className="flex items-center gap-3">
              <span>Something went wrong while fetching projects.</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => projectsQuery.refetch()}
                disabled={projectsQuery.isFetching}
                data-ocid="admin.projects.retry_button"
              >
                {projectsQuery.isFetching ? "Retrying…" : "Retry"}
              </Button>
            </AlertDescription>
          </Alert>
        ) : projects.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            headline="No projects yet"
            description="Projects created from converted leads will appear here."
            dataOcid="admin.projects.empty_state"
          />
        ) : (
          <div className="space-y-5">
            <FilterBar
              onClear={clearFilters}
              hasFilters={hasFilters}
              dataOcid="admin.projects.filter_bar"
            >
              <SearchFilter
                id="projects-search"
                label="Search by title"
                placeholder="Project title…"
                value={search}
                onChange={setSearch}
                dataOcid="admin.projects.input.search"
              />
              <FilterField id="projects-stage" label="Stage">
                <Select
                  value={stageFilter}
                  onValueChange={(v) =>
                    setStageFilter(v === "all" ? "all" : (v as ProjectStage))
                  }
                >
                  <SelectTrigger
                    id="projects-stage"
                    className="w-full"
                    data-ocid="admin.projects.select.stage"
                  >
                    <SelectValue placeholder="All stages" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All stages</SelectItem>
                    {STAGE_ORDER.map((s) => (
                      <SelectItem key={s} value={s}>
                        {STAGE_LABELS[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FilterField>
              <FilterField id="projects-institution" label="Institution">
                <Select
                  value={institutionFilter}
                  onValueChange={setInstitutionFilter}
                >
                  <SelectTrigger
                    id="projects-institution"
                    className="w-full"
                    data-ocid="admin.projects.select.institution"
                  >
                    <SelectValue placeholder="All institutions" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All institutions</SelectItem>
                    {institutions.map((inst) => (
                      <SelectItem
                        key={inst.id.toString()}
                        value={inst.id.toString()}
                      >
                        {inst.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FilterField>
              <FilterField id="projects-approval" label="Approval status">
                <Select
                  value={approvalFilter}
                  onValueChange={(v) =>
                    setApprovalFilter(
                      v === "all" ? "all" : (v as ApprovalStatus),
                    )
                  }
                >
                  <SelectTrigger
                    id="projects-approval"
                    className="w-full"
                    data-ocid="admin.projects.select.approval"
                  >
                    <SelectValue placeholder="All approval statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All approval statuses</SelectItem>
                    {APPROVAL_ORDER.map((s) => (
                      <SelectItem key={s} value={s}>
                        {APPROVAL_LABELS[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FilterField>
            </FilterBar>

            {filtered.length === 0 ? (
              <EmptyState
                icon={Search}
                headline="No projects match your filters"
                description="Try adjusting the search or filter criteria."
                actionLabel="Clear filters"
                onAction={clearFilters}
                actionDataOcid="admin.projects.empty_filtered_clear_button"
                dataOcid="admin.projects.empty_filtered_state"
              />
            ) : (
              <DataTable
                columns={columns(institutionMap)}
                rows={filtered}
                getRowKey={(p) => p.id.toString()}
                dataOcid="admin.projects.table"
                caption="Projects with stage, institution, deadlines, and approval status"
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Create project dialog
// ---------------------------------------------------------------------------

function CreateProjectButton({
  institutions,
  contacts,
}: {
  institutions: { id: bigint; name: string }[];
  contacts: Contact[];
}) {
  const createProject = useCreateProject();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<ProjectInput>(EMPTY_PROJECT_INPUT);

  function reset() {
    setForm(EMPTY_PROJECT_INPUT);
  }

  // Contacts at the currently selected institution, for the primary-contact select.
  const institutionContacts = useMemo(() => {
    if (!form.institutionId) return [];
    return contacts.filter((c) => c.institutionId === form.institutionId);
  }, [contacts, form.institutionId]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.title.trim() || !form.institutionId) return;
    const payload: ProjectInput = {
      ...form,
      primaryContactId:
        form.primaryContactId === undefined || form.primaryContactId === 0n
          ? undefined
          : form.primaryContactId,
      reviewDeadline: form.reviewDeadline || undefined,
      deliveryDeadline: form.deliveryDeadline || undefined,
    };
    createProject.mutate(payload, {
      onSuccess: (created) => {
        setOpen(false);
        reset();
        navigate({
          to: "/admin/projects/$id",
          params: { id: created.id.toString() },
        });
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
        <Button type="button" size="sm" data-ocid="admin.projects.new_button">
          <Plus className="size-4" aria-hidden />
          New Project
        </Button>
      </DialogTrigger>
      <DialogContent
        data-ocid="admin.projects.create_dialog"
        className="sm:max-w-2xl"
      >
        <DialogHeader>
          <DialogTitle>New project</DialogTitle>
          <DialogDescription>
            Start a new InstructAI engagement. Additional details can be added
            on the project detail page.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit}
          className="space-y-4"
          data-ocid="admin.projects.create_form"
        >
          <div className="space-y-1.5">
            <Label htmlFor="new-project-title" className="text-xs font-medium">
              Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="new-project-title"
              type="text"
              required
              placeholder="e.g. Fall orientation accessibility video"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              data-ocid="admin.projects.create.input.title"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label
                htmlFor="new-project-institution"
                className="text-xs font-medium"
              >
                Institution <span className="text-destructive">*</span>
              </Label>
              <Select
                value={form.institutionId?.toString() ?? ""}
                onValueChange={(v) =>
                  setForm({
                    ...form,
                    institutionId: BigInt(v),
                    primaryContactId: undefined,
                  })
                }
              >
                <SelectTrigger
                  id="new-project-institution"
                  className="w-full"
                  data-ocid="admin.projects.create.select.institution"
                >
                  <SelectValue placeholder="Select an institution" />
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
              <Label
                htmlFor="new-project-department"
                className="text-xs font-medium"
              >
                Department
              </Label>
              <Input
                id="new-project-department"
                type="text"
                placeholder="e.g. Office of Communications"
                value={form.department}
                onChange={(e) =>
                  setForm({ ...form, department: e.target.value })
                }
                data-ocid="admin.projects.create.input.department"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="new-project-contact"
              className="text-xs font-medium"
            >
              Primary contact
            </Label>
            <Select
              value={form.primaryContactId?.toString() ?? "none"}
              onValueChange={(v) =>
                setForm({
                  ...form,
                  primaryContactId: v === "none" ? undefined : BigInt(v),
                })
              }
              disabled={!form.institutionId || institutionContacts.length === 0}
            >
              <SelectTrigger
                id="new-project-contact"
                className="w-full"
                data-ocid="admin.projects.create.select.contact"
              >
                <SelectValue
                  placeholder={
                    !form.institutionId
                      ? "Select an institution first"
                      : institutionContacts.length === 0
                        ? "No contacts at this institution"
                        : "Select a contact (optional)"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No primary contact</SelectItem>
                {institutionContacts.map((c) => (
                  <SelectItem key={c.id} value={c.id.toString()}>
                    {c.name || c.email || `Contact ${c.id.toString()}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="new-project-topic" className="text-xs font-medium">
              Video topic
            </Label>
            <Input
              id="new-project-topic"
              type="text"
              placeholder="What the video is about"
              value={form.videoTopic}
              onChange={(e) => setForm({ ...form, videoTopic: e.target.value })}
              data-ocid="admin.projects.create.input.topic"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label
                htmlFor="new-project-audience"
                className="text-xs font-medium"
              >
                Intended audience
              </Label>
              <Input
                id="new-project-audience"
                type="text"
                placeholder="e.g. Incoming students"
                value={form.intendedAudience}
                onChange={(e) =>
                  setForm({ ...form, intendedAudience: e.target.value })
                }
                data-ocid="admin.projects.create.input.audience"
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="new-project-action"
                className="text-xs font-medium"
              >
                Required student action
              </Label>
              <Input
                id="new-project-action"
                type="text"
                placeholder="e.g. Complete orientation module"
                value={form.requiredStudentAction}
                onChange={(e) =>
                  setForm({ ...form, requiredStudentAction: e.target.value })
                }
                data-ocid="admin.projects.create.input.action"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="new-project-objective"
              className="text-xs font-medium"
            >
              Communication objective
            </Label>
            <Textarea
              id="new-project-objective"
              rows={3}
              placeholder="What the video should help students understand or do"
              value={form.communicationObjective}
              onChange={(e) =>
                setForm({ ...form, communicationObjective: e.target.value })
              }
              data-ocid="admin.projects.create.input.objective"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label
                htmlFor="new-project-stage"
                className="text-xs font-medium"
              >
                Stage
              </Label>
              <Select
                value={form.stage}
                onValueChange={(v) =>
                  setForm({ ...form, stage: v as ProjectStage })
                }
              >
                <SelectTrigger
                  id="new-project-stage"
                  className="w-full"
                  data-ocid="admin.projects.create.select.stage"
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
            <div className="space-y-1.5">
              <Label
                htmlFor="new-project-review-deadline"
                className="text-xs font-medium"
              >
                Review deadline
              </Label>
              <Input
                id="new-project-review-deadline"
                type="date"
                value={
                  form.reviewDeadline
                    ? new Date(Number(form.reviewDeadline))
                        .toISOString()
                        .slice(0, 10)
                    : ""
                }
                onChange={(e) =>
                  setForm({
                    ...form,
                    reviewDeadline: e.target.value
                      ? BigInt(new Date(e.target.value).getTime())
                      : undefined,
                  })
                }
                data-ocid="admin.projects.create.input.review_deadline"
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="new-project-delivery-deadline"
                className="text-xs font-medium"
              >
                Delivery deadline
              </Label>
              <Input
                id="new-project-delivery-deadline"
                type="date"
                value={
                  form.deliveryDeadline
                    ? new Date(Number(form.deliveryDeadline))
                        .toISOString()
                        .slice(0, 10)
                    : ""
                }
                onChange={(e) =>
                  setForm({
                    ...form,
                    deliveryDeadline: e.target.value
                      ? BigInt(new Date(e.target.value).getTime())
                      : undefined,
                  })
                }
                data-ocid="admin.projects.create.input.delivery_deadline"
              />
            </div>
          </div>
          {createProject.isError && (
            <p
              className="text-xs text-destructive"
              data-ocid="admin.projects.create.error"
            >
              Could not create project. Please try again.
            </p>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOpen(false)}
              data-ocid="admin.projects.create.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={
                !form.title.trim() ||
                !form.institutionId ||
                createProject.isPending
              }
              data-ocid="admin.projects.create.submit_button"
            >
              {createProject.isPending ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <Plus className="size-4" aria-hidden />
              )}
              Create project
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ---------------------------------------------------------------------------
// Table columns
// ---------------------------------------------------------------------------

function columns(
  institutionMap: Map<string, Institution>,
): DataTableColumn<Project>[] {
  return [
    {
      header: "Project",
      cell: (p, i) => (
        <Link
          to="/admin/projects/$id"
          params={{ id: p.id.toString() }}
          className="font-medium text-foreground transition-smooth hover:text-accent hover:underline"
          data-ocid={`admin.projects.link.${i + 1}`}
        >
          {p.title || "Untitled project"}
        </Link>
      ),
      width: "min-w-[14rem]",
    },
    {
      header: "Institution",
      cell: (p, i) => {
        const inst = institutionMap.get(p.institutionId.toString());
        if (!inst) {
          return <span className="text-muted-foreground">—</span>;
        }
        return (
          <Link
            to="/admin/institutions/$id"
            params={{ id: inst.id.toString() }}
            className="text-muted-foreground transition-smooth hover:text-accent hover:underline"
            data-ocid={`admin.projects.institution_link.${i + 1}`}
          >
            {inst.name}
          </Link>
        );
      },
      width: "min-w-[12rem]",
    },
    {
      header: "Stage",
      cell: (p) => (
        <StatusBadge
          tone={STAGE_TONES[p.stage]}
          dataOcid={`admin.projects.stage.${p.id}`}
        >
          {STAGE_LABELS[p.stage]}
        </StatusBadge>
      ),
      width: "min-w-[10rem]",
    },
    {
      header: "Review deadline",
      cell: (p, i) => (
        <DeadlineAlert
          deadline={p.reviewDeadline ?? null}
          label="Review"
          dataOcid={`admin.projects.review_deadline.${i + 1}`}
        />
      ),
      width: "min-w-[12rem]",
    },
    {
      header: "Delivery deadline",
      cell: (p, i) => (
        <DeadlineAlert
          deadline={p.deliveryDeadline ?? null}
          label="Delivery"
          dataOcid={`admin.projects.delivery_deadline.${i + 1}`}
        />
      ),
      width: "min-w-[12rem]",
    },
    {
      header: "Renewal date",
      cell: (p, i) => (
        <DeadlineAlert
          deadline={p.renewalDate ?? null}
          label="Renewal"
          dataOcid={`admin.projects.renewal_date.${i + 1}`}
        />
      ),
      width: "min-w-[12rem]",
    },
    {
      header: "Approval",
      cell: (p) => (
        <StatusBadge
          tone={APPROVAL_TONES[p.approvalStatus]}
          dataOcid={`admin.projects.approval.${p.id}`}
        >
          {APPROVAL_LABELS[p.approvalStatus]}
        </StatusBadge>
      ),
      width: "min-w-[9rem]",
    },
  ];
}

// ---------------------------------------------------------------------------
// Stage / approval metadata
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

const APPROVAL_ORDER: ApprovalStatus[] = [
  ApprovalStatusEnum.Pending,
  ApprovalStatusEnum.InReview,
  ApprovalStatusEnum.Approved,
  ApprovalStatusEnum.ChangesRequested,
];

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

// ---------------------------------------------------------------------------
// Default ProjectInput — sensible defaults for a new project
// ---------------------------------------------------------------------------

const EMPTY_PROJECT_INPUT: ProjectInput = {
  title: "",
  institutionId: 0n,
  department: "",
  videoTopic: "",
  communicationObjective: "",
  intendedAudience: "",
  requiredStudentAction: "",
  stage: ProjectStageEnum.Intake,
  approvalStatus: ApprovalStatusEnum.Pending,
  permissionStatus: PermissionStatusEnum.NotRequested,
  brandAssetsStatus: AssetStatusEnum.NotRequested,
  scriptStatus: ScriptStatusEnum.NotStarted,
  productionStatus: ProductionStatusEnum.NotStarted,
  sourceMaterialLinks: [],
  finalVideoLink: "",
  publicationLocation: "",
  primaryContactId: undefined,
  additionalReviewerIds: [],
  revisionRound: 0n,
  internalNotes: "",
  reviewDeadline: undefined,
  deliveryDeadline: undefined,
};

// ---------------------------------------------------------------------------
// Loading skeleton
// ---------------------------------------------------------------------------

function ProjectsSkeleton() {
  return (
    <div
      className="space-y-3 rounded-lg border border-border p-4"
      data-ocid="admin.projects.loading_state"
    >
      {Array.from({ length: 5 }).map((_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static loading skeleton
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  );
}
