import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { Switch } from "@/components/ui/switch";
import {
  useContacts,
  useCreateHubSpotDeal,
  useHubSpotConfig,
  useInstitutions,
  useProjects,
  useRetryHubSpotSync,
  useSaveHubSpotConfig,
  useSyncHubSpotContact,
  useSyncHubSpotInstitution,
  useUpdateHubSpotDealStage,
} from "@/hooks/useQueries";
import type { Contact, Institution, Project } from "@/types";
import { ProjectStage } from "@/types";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Info,
  RefreshCw,
  Users,
  Workflow,
  Zap,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

// ---------------------------------------------------------------------------
// Project stage -> HubSpot deal stage mapping
// ---------------------------------------------------------------------------

const STAGE_MAPPING: {
  project: ProjectStage;
  hubspot: string;
  label: string;
}[] = [
  {
    project: ProjectStage.Intake,
    hubspot: "appointmentscheduled",
    label: "Appointment Scheduled",
  },
  {
    project: ProjectStage.SourceMaterialsRequested,
    hubspot: "appointmentscheduled",
    label: "Appointment Scheduled",
  },
  {
    project: ProjectStage.SourceMaterialsReceived,
    hubspot: "qualifiedtobuy",
    label: "Qualified to Buy",
  },
  {
    project: ProjectStage.ScriptDevelopment,
    hubspot: "qualifiedtobuy",
    label: "Qualified to Buy",
  },
  {
    project: ProjectStage.ClientScriptReview,
    hubspot: "presentationscheduled",
    label: "Presentation Scheduled",
  },
  {
    project: ProjectStage.Production,
    hubspot: "presentationscheduled",
    label: "Presentation Scheduled",
  },
  {
    project: ProjectStage.ClientVideoReview,
    hubspot: "presentationscheduled",
    label: "Presentation Scheduled",
  },
  {
    project: ProjectStage.Revision,
    hubspot: "presentationscheduled",
    label: "Presentation Scheduled",
  },
  {
    project: ProjectStage.FinalApproval,
    hubspot: "contractsent",
    label: "Contract Sent",
  },
  {
    project: ProjectStage.Delivered,
    hubspot: "closedwon",
    label: "Closed Won",
  },
  {
    project: ProjectStage.Published,
    hubspot: "closedwon",
    label: "Closed Won",
  },
  {
    project: ProjectStage.UpdateOrRenewalDue,
    hubspot: "closedwon",
    label: "Closed Won",
  },
  {
    project: ProjectStage.Archived,
    hubspot: "closedlost",
    label: "Closed Lost",
  },
];

function hubspotStageForProject(stage: ProjectStage): string {
  return (
    STAGE_MAPPING.find((m) => m.project === stage)?.hubspot ??
    "appointmentscheduled"
  );
}

function hubspotStageLabel(hubspotId: string): string {
  return STAGE_MAPPING.find((m) => m.hubspot === hubspotId)?.label ?? hubspotId;
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export function HubSpot() {
  const configQuery = useHubSpotConfig();
  const config = configQuery.data;

  return (
    <section className="container py-8 sm:py-10" data-ocid="admin.hubspot.page">
      <Toaster richColors position="top-right" />
      <div className="mx-auto max-w-6xl space-y-8">
        <AdminPageHeader
          eyebrow="Administration"
          title="HubSpot Integration"
          description="Optional CRM sync layer. All InstructAI features work standalone — enable HubSpot to sync contacts, institutions, and deals."
          icon={Workflow}
        />

        {configQuery.isLoading ? (
          <ConfigSkeleton />
        ) : configQuery.isError ? (
          <ConfigError onRetry={() => configQuery.refetch()} />
        ) : (
          <>
            <ConfigurationSection config={config ?? null} />
            {config?.enabled ? (
              <>
                <SyncStatusSection />
                <DealStageMappingSection />
              </>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Section 1 — Configuration
// ---------------------------------------------------------------------------

function ConfigurationSection({
  config,
}: { config: HubSpotConfigShape | null }) {
  const saveConfig = useSaveHubSpotConfig();
  const enabled = config?.enabled ?? false;
  const configured = enabled && !!config?.portalId;

  const [apiKey, setApiKey] = useState("");
  const [portalId, setPortalId] = useState(config?.portalId ?? "");
  const [showApiKey, setShowApiKey] = useState(false);

  function handleToggle(next: boolean) {
    saveConfig.mutate(
      {
        enabled: next,
        apiKey: config?.apiKey ?? "",
        portalId: config?.portalId ?? "",
      },
      {
        onSuccess: () =>
          toast.success(next ? "HubSpot enabled." : "HubSpot disabled."),
        onError: (e) =>
          toast.error("Could not update HubSpot status.", {
            description: String(e),
          }),
      },
    );
  }

  function handleSaveConfig(e: React.FormEvent) {
    e.preventDefault();
    saveConfig.mutate(
      {
        enabled: true,
        apiKey: apiKey.trim() || config?.apiKey || "",
        portalId: portalId.trim(),
      },
      {
        onSuccess: () => {
          toast.success("HubSpot configuration saved.");
          setApiKey("");
        },
        onError: (e) =>
          toast.error("Could not save configuration.", {
            description: String(e),
          }),
      },
    );
  }

  return (
    <section
      className="space-y-4 rounded-lg border border-border bg-card p-6 shadow-subtle"
      data-ocid="admin.hubspot.section.configuration"
      aria-labelledby="hubspot-config-heading"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h2
            id="hubspot-config-heading"
            className="font-display text-lg font-semibold tracking-tight text-foreground"
          >
            Configuration
          </h2>
          <p className="text-sm text-muted-foreground">
            Enable the HubSpot sync and store your API key securely in the
            backend.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge
            tone={configured ? "success" : enabled ? "warning" : "muted"}
            dataOcid="admin.hubspot.config.status"
          >
            {configured ? (
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="size-3" aria-hidden /> Enabled &amp;
                configured
              </span>
            ) : enabled ? (
              <span className="inline-flex items-center gap-1">
                <AlertCircle className="size-3" aria-hidden /> Enabled — needs
                config
              </span>
            ) : (
              "Disabled"
            )}
          </StatusBadge>
        </div>
      </div>

      <div
        className="flex items-center justify-between gap-4 rounded-md border border-border bg-secondary/40 px-4 py-3"
        data-ocid="admin.hubspot.config.toggle_row"
      >
        <div className="flex items-start gap-3">
          <Zap className="mt-0.5 size-4 text-muted-foreground" aria-hidden />
          <div>
            <Label
              htmlFor="hubspot-enabled"
              className="text-sm font-medium text-foreground"
            >
              Enable HubSpot integration
            </Label>
            <p className="text-xs text-muted-foreground">
              When off, all CRM features continue to work standalone.
            </p>
          </div>
        </div>
        <Switch
          id="hubspot-enabled"
          checked={enabled}
          onCheckedChange={handleToggle}
          disabled={saveConfig.isPending}
          aria-label="Toggle HubSpot integration"
          data-ocid="admin.hubspot.config.toggle"
        />
      </div>

      {!enabled ? (
        <output
          className="flex items-start gap-3 rounded-md border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-accent"
          data-ocid="admin.hubspot.config.disabled_banner"
        >
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>
            HubSpot integration is disabled. All CRM features work standalone.
            Enable HubSpot to sync contacts, institutions, and deals.
          </p>
        </output>
      ) : (
        <form
          onSubmit={handleSaveConfig}
          className="space-y-4 rounded-md border border-border bg-secondary/20 p-4"
          data-ocid="admin.hubspot.config.form"
        >
          <div className="space-y-1.5">
            <Label htmlFor="hubspot-api-key" className="text-sm font-medium">
              API key
            </Label>
            <div className="relative">
              <Input
                id="hubspot-api-key"
                type={showApiKey ? "text" : "password"}
                autoComplete="off"
                placeholder={
                  config?.apiKey
                    ? "•••••••••••••••• (stored — enter a new key to replace)"
                    : "Enter your HubSpot API key"
                }
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                data-ocid="admin.hubspot.config.input.api_key"
              />
              <button
                type="button"
                onClick={() => setShowApiKey((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-medium text-muted-foreground transition-smooth hover:text-foreground"
                aria-label={showApiKey ? "Hide API key" : "Show API key"}
                data-ocid="admin.hubspot.config.toggle_api_key_visibility"
              >
                {showApiKey ? "Hide" : "Show"}
              </button>
            </div>
            <p className="text-xs text-muted-foreground">
              Stored in the backend only. Never displayed in plain text after
              saving.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="hubspot-portal-id" className="text-sm font-medium">
              Portal ID
            </Label>
            <Input
              id="hubspot-portal-id"
              type="text"
              autoComplete="off"
              placeholder="e.g. 12345678"
              value={portalId}
              onChange={(e) => setPortalId(e.target.value)}
              data-ocid="admin.hubspot.config.input.portal_id"
            />
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              size="sm"
              disabled={saveConfig.isPending}
              data-ocid="admin.hubspot.config.save_button"
            >
              {saveConfig.isPending ? "Saving…" : "Save configuration"}
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}

type HubSpotConfigShape = {
  enabled: boolean;
  apiKey: string;
  portalId: string;
  lastSyncAt?: bigint;
};

// ---------------------------------------------------------------------------
// Section 2 — Sync Status
// ---------------------------------------------------------------------------

function SyncStatusSection() {
  const contactsQuery = useContacts();
  const institutionsQuery = useInstitutions();
  const projectsQuery = useProjects();

  const contacts = contactsQuery.data ?? [];
  const institutions = institutionsQuery.data ?? [];
  const projects = projectsQuery.data ?? [];

  const isLoading =
    contactsQuery.isLoading ||
    institutionsQuery.isLoading ||
    projectsQuery.isLoading;

  if (isLoading) {
    return <SyncSkeleton />;
  }

  return (
    <section
      className="space-y-6"
      data-ocid="admin.hubspot.section.sync_status"
      aria-labelledby="hubspot-sync-heading"
    >
      <div>
        <h2
          id="hubspot-sync-heading"
          className="font-display text-lg font-semibold tracking-tight text-foreground"
        >
          Sync status
        </h2>
        <p className="text-sm text-muted-foreground">
          Sync records to HubSpot individually. Retry failed syncs without
          re-entering data.
        </p>
      </div>

      <ContactsSyncTable contacts={contacts} />
      <InstitutionsSyncTable institutions={institutions} />
      <ProjectsSyncTable projects={projects} />
    </section>
  );
}

function ContactsSyncTable({ contacts }: { contacts: Contact[] }) {
  const syncContact = useSyncHubSpotContact();
  const retrySync = useRetryHubSpotSync();

  function handleSync(contact: Contact) {
    syncContact.mutate(
      { contactId: contact.id },
      {
        onSuccess: (r) =>
          r.success
            ? toast.success("Contact synced to HubSpot.", {
                description: r.message,
              })
            : toast.error("Contact sync failed.", { description: r.message }),
        onError: (e) =>
          toast.error("Contact sync failed.", { description: String(e) }),
      },
    );
  }

  function handleRetry(contact: Contact) {
    retrySync.mutate(
      { kind: "contact", id: contact.id },
      {
        onSuccess: (r) =>
          r.success
            ? toast.success("Contact retry succeeded.", {
                description: r.message,
              })
            : toast.error("Contact retry failed.", { description: r.message }),
        onError: (e) =>
          toast.error("Contact retry failed.", { description: String(e) }),
      },
    );
  }

  const columns: DataTableColumn<Contact>[] = [
    {
      header: "Name",
      cell: (row) => (
        <span className="font-medium text-foreground">{row.name || "—"}</span>
      ),
    },
    {
      header: "Email",
      cell: (row) => (
        <span className="text-muted-foreground">{row.email || "—"}</span>
      ),
    },
    {
      header: "HubSpot ID",
      cell: (row) =>
        row.hubspotId ? (
          <span className="font-mono text-xs text-muted-foreground">
            {row.hubspotId}
          </span>
        ) : (
          <span className="text-muted-foreground">Not synced</span>
        ),
    },
    {
      header: "Status",
      cell: (row) => <SyncStatusBadge synced={!!row.hubspotId} />,
    },
    {
      header: "Actions",
      cell: (row) => (
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={syncContact.isPending}
            onClick={() => handleSync(row)}
            data-ocid={`admin.hubspot.contacts.sync_button.${row.id}`}
          >
            {row.hubspotId ? "Re-sync" : "Sync"}
          </Button>
          {row.hubspotId ? null : (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={retrySync.isPending}
              onClick={() => handleRetry(row)}
              data-ocid={`admin.hubspot.contacts.retry_button.${row.id}`}
            >
              <RefreshCw className="size-3.5" aria-hidden /> Retry
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-3" data-ocid="admin.hubspot.contacts.panel">
      <div className="flex items-center gap-2 text-sm font-medium text-foreground">
        <Users className="size-4 text-muted-foreground" aria-hidden />
        Contacts
        <span className="text-muted-foreground">({contacts.length})</span>
      </div>
      {contacts.length === 0 ? (
        <EmptyState
          icon={Users}
          headline="No contacts to sync"
          description="Contacts created from leads will appear here."
          dataOcid="admin.hubspot.contacts.empty_state"
        />
      ) : (
        <DataTable
          columns={columns}
          rows={contacts}
          getRowKey={(row) => row.id.toString()}
          caption="Contacts sync status"
          dataOcid="admin.hubspot.contacts.table"
        />
      )}
    </div>
  );
}

function InstitutionsSyncTable({
  institutions,
}: { institutions: Institution[] }) {
  const syncInstitution = useSyncHubSpotInstitution();
  const retrySync = useRetryHubSpotSync();

  function handleSync(inst: Institution) {
    syncInstitution.mutate(
      { institutionId: inst.id },
      {
        onSuccess: (r) =>
          r.success
            ? toast.success("Institution synced to HubSpot.", {
                description: r.message,
              })
            : toast.error("Institution sync failed.", {
                description: r.message,
              }),
        onError: (e) =>
          toast.error("Institution sync failed.", { description: String(e) }),
      },
    );
  }

  function handleRetry(inst: Institution) {
    retrySync.mutate(
      { kind: "institution", id: inst.id },
      {
        onSuccess: (r) =>
          r.success
            ? toast.success("Institution retry succeeded.", {
                description: r.message,
              })
            : toast.error("Institution retry failed.", {
                description: r.message,
              }),
        onError: (e) =>
          toast.error("Institution retry failed.", { description: String(e) }),
      },
    );
  }

  const columns: DataTableColumn<Institution>[] = [
    {
      header: "Institution",
      cell: (row) => (
        <span className="font-medium text-foreground">{row.name || "—"}</span>
      ),
    },
    {
      header: "HubSpot ID",
      cell: (row) =>
        row.hubspotId ? (
          <span className="font-mono text-xs text-muted-foreground">
            {row.hubspotId}
          </span>
        ) : (
          <span className="text-muted-foreground">Not synced</span>
        ),
    },
    {
      header: "Status",
      cell: (row) => <SyncStatusBadge synced={!!row.hubspotId} />,
    },
    {
      header: "Actions",
      cell: (row) => (
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={syncInstitution.isPending}
            onClick={() => handleSync(row)}
            data-ocid={`admin.hubspot.institutions.sync_button.${row.id}`}
          >
            {row.hubspotId ? "Re-sync" : "Sync"}
          </Button>
          {row.hubspotId ? null : (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={retrySync.isPending}
              onClick={() => handleRetry(row)}
              data-ocid={`admin.hubspot.institutions.retry_button.${row.id}`}
            >
              <RefreshCw className="size-3.5" aria-hidden /> Retry
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-3" data-ocid="admin.hubspot.institutions.panel">
      <div className="flex items-center gap-2 text-sm font-medium text-foreground">
        <Building2 className="size-4 text-muted-foreground" aria-hidden />
        Institutions
        <span className="text-muted-foreground">({institutions.length})</span>
      </div>
      {institutions.length === 0 ? (
        <EmptyState
          icon={Building2}
          headline="No institutions to sync"
          description="Institutions created from converted leads will appear here."
          dataOcid="admin.hubspot.institutions.empty_state"
        />
      ) : (
        <DataTable
          columns={columns}
          rows={institutions}
          getRowKey={(row) => row.id.toString()}
          caption="Institutions sync status"
          dataOcid="admin.hubspot.institutions.table"
        />
      )}
    </div>
  );
}

function ProjectsSyncTable({ projects }: { projects: Project[] }) {
  const createDeal = useCreateHubSpotDeal();

  function handleCreateDeal(project: Project) {
    createDeal.mutate(
      { projectId: project.id },
      {
        onSuccess: (r) =>
          r.success
            ? toast.success("Deal created in HubSpot.", {
                description: r.message,
              })
            : toast.error("Deal creation failed.", { description: r.message }),
        onError: (e) =>
          toast.error("Deal creation failed.", { description: String(e) }),
      },
    );
  }

  const columns: DataTableColumn<Project>[] = [
    {
      header: "Project",
      cell: (row) => (
        <span className="font-medium text-foreground">{row.title || "—"}</span>
      ),
    },
    {
      header: "HubSpot deal ID",
      cell: (row) =>
        row.hubspotDealId ? (
          <span className="font-mono text-xs text-muted-foreground">
            {row.hubspotDealId}
          </span>
        ) : (
          <span className="text-muted-foreground">No deal</span>
        ),
    },
    {
      header: "Deal stage",
      cell: (row) =>
        row.hubspotDealId ? (
          <StatusBadge
            tone="info"
            dataOcid={`admin.hubspot.projects.stage.${row.id}`}
          >
            {hubspotStageLabel(hubspotStageForProject(row.stage))}
          </StatusBadge>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      header: "Status",
      cell: (row) => <SyncStatusBadge synced={!!row.hubspotDealId} />,
    },
    {
      header: "Actions",
      cell: (row) => (
        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={createDeal.isPending}
          onClick={() => handleCreateDeal(row)}
          data-ocid={`admin.hubspot.projects.create_deal_button.${row.id}`}
        >
          {row.hubspotDealId ? "Re-create deal" : "Create deal"}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-3" data-ocid="admin.hubspot.projects.panel">
      <div className="flex items-center gap-2 text-sm font-medium text-foreground">
        <Workflow className="size-4 text-muted-foreground" aria-hidden />
        Projects &amp; deals
        <span className="text-muted-foreground">({projects.length})</span>
      </div>
      {projects.length === 0 ? (
        <EmptyState
          icon={Workflow}
          headline="No projects to sync"
          description="Projects converted from leads will appear here."
          dataOcid="admin.hubspot.projects.empty_state"
        />
      ) : (
        <DataTable
          columns={columns}
          rows={projects}
          getRowKey={(row) => row.id.toString()}
          caption="Projects and HubSpot deals"
          dataOcid="admin.hubspot.projects.table"
        />
      )}
    </div>
  );
}

function SyncStatusBadge({ synced }: { synced: boolean }) {
  return synced ? (
    <StatusBadge tone="success" dataOcid="admin.hubspot.sync_status.synced">
      <span className="inline-flex items-center gap-1">
        <CheckCircle2 className="size-3" aria-hidden /> Synced
      </span>
    </StatusBadge>
  ) : (
    <StatusBadge tone="muted" dataOcid="admin.hubspot.sync_status.not_synced">
      Not synced
    </StatusBadge>
  );
}

// ---------------------------------------------------------------------------
// Section 3 — Deal Stage Mapping
// ---------------------------------------------------------------------------

function DealStageMappingSection() {
  const projectsQuery = useProjects();
  const updateDealStage = useUpdateHubSpotDealStage();
  const projects = projectsQuery.data ?? [];

  const syncedProjects = useMemo(
    () => projects.filter((p) => !!p.hubspotDealId),
    [projects],
  );

  function handleUpdateStage(project: Project) {
    const hubspotStage = hubspotStageForProject(project.stage);
    updateDealStage.mutate(
      { projectId: project.id, newStage: hubspotStage },
      {
        onSuccess: (r) =>
          r.success
            ? toast.success("Deal stage updated in HubSpot.", {
                description: r.message,
              })
            : toast.error("Could not update deal stage.", {
                description: r.message,
              }),
        onError: (e) =>
          toast.error("Could not update deal stage.", {
            description: String(e),
          }),
      },
    );
  }

  return (
    <section
      className="space-y-4 rounded-lg border border-border bg-card p-6 shadow-subtle"
      data-ocid="admin.hubspot.section.deal_stage_mapping"
      aria-labelledby="hubspot-stage-heading"
    >
      <div>
        <h2
          id="hubspot-stage-heading"
          className="font-display text-lg font-semibold tracking-tight text-foreground"
        >
          Deal stage mapping
        </h2>
        <p className="text-sm text-muted-foreground">
          Project stages map to HubSpot deal stages. When a project stage
          changes, push the updated deal stage to HubSpot.
        </p>
      </div>

      <div
        className="overflow-x-auto rounded-lg border border-border"
        data-ocid="admin.hubspot.stage_mapping.table"
      >
        <table className="w-full text-sm">
          <thead className="bg-secondary/60 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-2.5 text-left">
                InstructAI project stage
              </th>
              <th className="px-4 py-2.5" aria-label="maps to" />
              <th className="px-4 py-2.5 text-left">HubSpot deal stage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {STAGE_MAPPING.map((m, i) => (
              <tr
                key={`${m.project}-${m.hubspot}-${i}`}
                className="row-stripe row-hover transition-smooth"
                data-ocid={`admin.hubspot.stage_mapping.row.${i + 1}`}
              >
                <td className="px-4 py-2.5 font-medium text-foreground">
                  {m.project.replace(/([A-Z])/g, " $1").trim()}
                </td>
                <td className="px-4 py-2.5 text-center text-muted-foreground">
                  <ArrowRight className="mx-auto size-4" aria-hidden />
                </td>
                <td className="px-4 py-2.5 text-muted-foreground">
                  <span className="font-mono text-xs">{m.hubspot}</span>
                  <span className="ml-2">({m.label})</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-medium text-foreground">
          Synced deals awaiting stage update
        </h3>
        {syncedProjects.length === 0 ? (
          <EmptyState
            icon={Workflow}
            headline="No synced deals"
            description="Create deals from the sync status section above, then push stage updates here."
            dataOcid="admin.hubspot.stage_mapping.empty_state"
          />
        ) : (
          <DataTable
            columns={[
              {
                header: "Project",
                cell: (row) => (
                  <span className="font-medium text-foreground">
                    {row.title || "—"}
                  </span>
                ),
              },
              {
                header: "Current stage",
                cell: (row) => (
                  <StatusBadge
                    tone="neutral"
                    dataOcid={`admin.hubspot.stage_mapping.current.${row.id}`}
                  >
                    {row.stage.replace(/([A-Z])/g, " $1").trim()}
                  </StatusBadge>
                ),
              },
              {
                header: "Mapped HubSpot stage",
                cell: (row) => (
                  <StatusBadge
                    tone="info"
                    dataOcid={`admin.hubspot.stage_mapping.mapped.${row.id}`}
                  >
                    {hubspotStageLabel(hubspotStageForProject(row.stage))}
                  </StatusBadge>
                ),
              },
              {
                header: "Actions",
                cell: (row) => (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    disabled={updateDealStage.isPending}
                    onClick={() => handleUpdateStage(row)}
                    data-ocid={`admin.hubspot.stage_mapping.update_button.${row.id}`}
                  >
                    Update deal stage
                  </Button>
                ),
              },
            ]}
            rows={syncedProjects}
            getRowKey={(row) => row.id.toString()}
            caption="Synced deals awaiting stage update"
            dataOcid="admin.hubspot.stage_mapping.deals_table"
          />
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Loading / error states
// ---------------------------------------------------------------------------

function ConfigSkeleton() {
  return (
    <div
      className="space-y-4 rounded-lg border border-border bg-card p-6"
      data-ocid="admin.hubspot.config.loading_state"
    >
      <Skeleton className="h-6 w-48" />
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}

function ConfigError({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      className="flex flex-col items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4"
      data-ocid="admin.hubspot.config.error_state"
      role="alert"
    >
      <div className="flex items-center gap-2 text-destructive">
        <AlertCircle className="size-4" aria-hidden />
        <p className="text-sm font-medium">
          Could not load HubSpot configuration
        </p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="text-sm font-medium text-accent transition-smooth hover:underline"
        data-ocid="admin.hubspot.config.retry_button"
      >
        Retry
      </button>
    </div>
  );
}

function SyncSkeleton() {
  return (
    <div className="space-y-6" data-ocid="admin.hubspot.sync.loading_state">
      <Skeleton className="h-6 w-40" />
      {Array.from({ length: 3 }).map((_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static loading skeleton
        <Skeleton key={i} className="h-48 w-full" />
      ))}
    </div>
  );
}
