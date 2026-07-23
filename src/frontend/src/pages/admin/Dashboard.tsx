import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { DeadlineAlert } from "@/components/admin/DeadlineAlert";
import { EmptyState } from "@/components/admin/EmptyState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useCampaigns,
  useCommunications,
  useContacts,
  useInstitutions,
  useProjects,
  useProjectsApproachingDeadlines,
} from "@/hooks/useQueries";
import { CampaignStatus, ProjectStage } from "@/types";
import type { CommunicationRecord, Project } from "@/types";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  Mail,
  Megaphone,
  MessageSquare,
  Users,
} from "lucide-react";
import { useMemo } from "react";

const DAY_MS = 86_400_000;

/**
 * Admin dashboard. The landing view for /admin/dashboard. Surfaces the three
 * things an administrator most needs at a glance:
 *   1. Deadline alerts — projects approaching a review, delivery, or renewal
 *      deadline within the next 30 days, sorted by urgency.
 *   2. Communication follow-ups due — communications flagged
 *      followUpRequired with a near-term followUpDate.
 *   3. Quick stats — counts of institutions, active clients, active projects,
 *      contacts with marketing consent, and draft campaigns.
 */
export function Dashboard() {
  return (
    <section
      className="container py-8 sm:py-10"
      data-ocid="admin.dashboard.page"
    >
      <div className="mx-auto max-w-6xl space-y-8">
        <AdminPageHeader
          eyebrow="Administration"
          title="Dashboard"
          description="An at-a-glance view of deadlines, follow-ups, and pipeline activity across InstructAI."
          icon={LayoutDashboard}
        />
        <div className="space-y-8">
          <QuickStatsRow />
          <DeadlineAlertsSection />
          <FollowUpsSection />
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Quick stats
// ---------------------------------------------------------------------------

interface StatCardProps {
  label: string;
  value: number | null;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  dataOcid: string;
  loadingHint?: string;
}

function StatCard({ label, value, icon: Icon, href, dataOcid }: StatCardProps) {
  return (
    <Link
      to={href}
      className="group flex flex-col gap-3 rounded-lg border border-border bg-card p-5 transition-smooth hover:border-accent/40 hover:shadow-subtle"
      data-ocid={dataOcid}
    >
      <div className="flex items-center justify-between">
        <span className="flex size-9 items-center justify-center rounded-md bg-secondary text-foreground">
          <Icon className="size-4" aria-hidden />
        </span>
        <ArrowRight
          className="size-4 text-muted-foreground transition-smooth group-hover:translate-x-0.5 group-hover:text-accent"
          aria-hidden
        />
      </div>
      <div>
        <p className="text-2xl font-semibold text-tabular text-foreground">
          {value === null ? <Skeleton className="h-7 w-10" /> : value}
        </p>
        <p className="mt-0.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
      </div>
    </Link>
  );
}

function QuickStatsRow() {
  const institutions = useInstitutions();
  const projects = useProjects();
  const contacts = useContacts();
  const campaigns = useCampaigns();

  const stats = useMemo(() => {
    const allInstitutions = institutions.data ?? [];
    const allProjects = projects.data ?? [];
    const allContacts = contacts.data ?? [];
    const allCampaigns = campaigns.data ?? [];

    const activeClients = allInstitutions.filter((i) => i.activeClient).length;
    const activeProjects = allProjects.filter(
      (p) =>
        p.stage !== ProjectStage.Delivered &&
        p.stage !== ProjectStage.Published &&
        p.stage !== ProjectStage.Archived,
    ).length;
    const marketingConsentContacts = allContacts.filter(
      (c) => c.marketingConsent && !c.unsubscribed,
    ).length;
    const draftCampaigns = allCampaigns.filter(
      (c) => c.status === CampaignStatus.Draft,
    ).length;

    return {
      institutions: allInstitutions.length,
      activeClients,
      activeProjects,
      marketingConsentContacts,
      draftCampaigns,
    };
  }, [institutions.data, projects.data, contacts.data, campaigns.data]);

  const loading =
    institutions.isLoading ||
    projects.isLoading ||
    contacts.isLoading ||
    campaigns.isLoading;

  return (
    <div
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
      data-ocid="admin.dashboard.stats"
    >
      <StatCard
        label="Institutions"
        value={loading ? null : stats.institutions}
        icon={Building2}
        href="/admin/institutions"
        dataOcid="admin.dashboard.stat.institutions"
      />
      <StatCard
        label="Active clients"
        value={loading ? null : stats.activeClients}
        icon={CheckCircle2}
        href="/admin/institutions"
        dataOcid="admin.dashboard.stat.active_clients"
      />
      <StatCard
        label="Active projects"
        value={loading ? null : stats.activeProjects}
        icon={ClipboardList}
        href="/admin/projects"
        dataOcid="admin.dashboard.stat.active_projects"
      />
      <StatCard
        label="Marketing-consent contacts"
        value={loading ? null : stats.marketingConsentContacts}
        icon={Users}
        href="/admin/contacts"
        dataOcid="admin.dashboard.stat.marketing_contacts"
      />
      <StatCard
        label="Draft campaigns"
        value={loading ? null : stats.draftCampaigns}
        icon={Megaphone}
        href="/admin/newsletter"
        dataOcid="admin.dashboard.stat.draft_campaigns"
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Deadline alerts
// ---------------------------------------------------------------------------

interface ProjectDeadlineItem {
  project: Project;
  deadline: bigint;
  kind: "review" | "delivery" | "renewal";
}

function collectDeadlines(projects: Project[]): ProjectDeadlineItem[] {
  const items: ProjectDeadlineItem[] = [];
  for (const project of projects) {
    if (project.reviewDeadline !== undefined) {
      items.push({ project, deadline: project.reviewDeadline, kind: "review" });
    }
    if (project.deliveryDeadline !== undefined) {
      items.push({
        project,
        deadline: project.deliveryDeadline,
        kind: "delivery",
      });
    }
    if (project.renewalDate !== undefined) {
      items.push({ project, deadline: project.renewalDate, kind: "renewal" });
    }
  }
  return items;
}

function sortDeadlinesByUrgency(
  items: ProjectDeadlineItem[],
): ProjectDeadlineItem[] {
  return [...items].sort((a, b) => {
    const aMs = Number(a.deadline);
    const bMs = Number(b.deadline);
    return aMs - bMs;
  });
}

const DEADLINE_KIND_LABEL: Record<ProjectDeadlineItem["kind"], string> = {
  review: "Review deadline",
  delivery: "Delivery deadline",
  renewal: "Renewal date",
};

function DeadlineAlertsSection() {
  const { data, isLoading, isError, refetch, isFetching } =
    useProjectsApproachingDeadlines(BigInt(30));
  const projects = data ?? [];

  const items = useMemo(
    () => sortDeadlinesByUrgency(collectDeadlines(projects)),
    [projects],
  );

  return (
    <Card data-ocid="admin.dashboard.deadline_alerts">
      <CardHeader>
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-md bg-secondary text-foreground">
            <CalendarClock className="size-4" aria-hidden />
          </span>
          <div>
            <CardTitle className="font-display text-lg">
              Deadline alerts
            </CardTitle>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Projects approaching a review, delivery, or renewal deadline in
              the next 30 days.
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <DeadlineAlertsSkeleton />
        ) : isError ? (
          <DeadlineAlertsError
            onRetry={() => refetch()}
            isFetching={isFetching}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            headline="No deadlines in the next 30 days"
            description="Projects with upcoming review, delivery, or renewal deadlines will appear here."
            dataOcid="admin.dashboard.deadline_alerts.empty_state"
          />
        ) : (
          <ul
            className="space-y-3"
            data-ocid="admin.dashboard.deadline_alerts.list"
          >
            {items.map((item, index) => (
              <li key={`${item.project.id}-${item.kind}`}>
                <Link
                  to="/admin/projects/$id"
                  params={{ id: item.project.id.toString() }}
                  className="block transition-smooth hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-lg"
                  data-ocid={`admin.dashboard.deadline_alerts.item.${index + 1}`}
                >
                  <DeadlineAlert
                    deadline={item.deadline}
                    label={`${item.project.title} — ${DEADLINE_KIND_LABEL[item.kind]}`}
                    description={item.project.department}
                    dataOcid={`admin.dashboard.deadline_alerts.alert.${index + 1}`}
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function DeadlineAlertsSkeleton() {
  return (
    <div
      className="space-y-3"
      data-ocid="admin.dashboard.deadline_alerts.loading_state"
    >
      {Array.from({ length: 3 }).map((_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static loading skeleton
        <Skeleton key={i} className="h-16 w-full rounded-lg" />
      ))}
    </div>
  );
}

function DeadlineAlertsError({
  onRetry,
  isFetching,
}: {
  onRetry: () => void;
  isFetching: boolean;
}) {
  return (
    <div
      className="flex flex-col items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4"
      data-ocid="admin.dashboard.deadline_alerts.error_state"
      role="alert"
    >
      <div className="flex items-center gap-2 text-destructive">
        <AlertTriangle className="size-4" aria-hidden />
        <p className="text-sm font-medium">Could not load deadline alerts</p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        disabled={isFetching}
        className="text-sm font-medium text-accent transition-smooth hover:underline disabled:opacity-50"
        data-ocid="admin.dashboard.deadline_alerts.retry_button"
      >
        {isFetching ? "Retrying…" : "Retry"}
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Communication follow-ups due
// ---------------------------------------------------------------------------

function isNearTerm(followUpDate: bigint): boolean {
  const ms = Number(followUpDate);
  // "Near-term" = within the next 14 days (including overdue).
  return ms <= Date.now() + 14 * DAY_MS;
}

function FollowUpsSection() {
  const { data, isLoading, isError, refetch, isFetching } = useCommunications();
  const communications = data ?? [];

  const due = useMemo(
    () =>
      communications.filter(
        (c) =>
          c.followUpRequired &&
          c.followUpDate !== undefined &&
          isNearTerm(c.followUpDate),
      ),
    [communications],
  );

  const columns: DataTableColumn<CommunicationRecord>[] = [
    {
      header: "Subject",
      cell: (row) => (
        <span className="font-medium text-foreground">{row.subject}</span>
      ),
    },
    {
      header: "Channel",
      cell: (row) => (
        <span className="text-muted-foreground">{row.channel}</span>
      ),
    },
    {
      header: "Follow-up date",
      numeric: true,
      cell: (row) =>
        row.followUpDate ? (
          <time
            dateTime={new Date(Number(row.followUpDate)).toISOString()}
            className="text-tabular text-muted-foreground"
          >
            {new Date(Number(row.followUpDate)).toLocaleDateString(undefined, {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </time>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      header: "Related to",
      cell: (row) => <RelatedToCell record={row} />,
    },
  ];

  return (
    <Card data-ocid="admin.dashboard.follow_ups">
      <CardHeader>
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-md bg-secondary text-foreground">
            <MessageSquare className="size-4" aria-hidden />
          </span>
          <div>
            <CardTitle className="font-display text-lg">
              Communication follow-ups due
            </CardTitle>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Logged communications flagged for follow-up within the next two
              weeks.
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <FollowUpsSkeleton />
        ) : isError ? (
          <FollowUpsError onRetry={() => refetch()} isFetching={isFetching} />
        ) : due.length === 0 ? (
          <EmptyState
            icon={Mail}
            headline="No follow-ups due"
            description="Communications flagged for near-term follow-up will appear here."
            dataOcid="admin.dashboard.follow_ups.empty_state"
          />
        ) : (
          <DataTable
            columns={columns}
            rows={due}
            getRowKey={(row) => row.id.toString()}
            caption="Communication follow-ups due"
            dataOcid="admin.dashboard.follow_ups.table"
          />
        )}
      </CardContent>
    </Card>
  );
}

function RelatedToCell({ record }: { record: CommunicationRecord }) {
  if (record.relatedProjectId !== undefined) {
    return (
      <Link
        to="/admin/projects/$id"
        params={{ id: record.relatedProjectId.toString() }}
        className="inline-flex items-center gap-1.5 text-accent transition-smooth hover:underline"
        data-ocid="admin.dashboard.follow_ups.related_project"
      >
        <ClipboardList className="size-3.5" aria-hidden />
        Project
      </Link>
    );
  }
  if (record.contactId !== undefined) {
    return (
      <Link
        to="/admin/contacts/$id"
        params={{ id: record.contactId.toString() }}
        className="inline-flex items-center gap-1.5 text-accent transition-smooth hover:underline"
        data-ocid="admin.dashboard.follow_ups.related_contact"
      >
        <Users className="size-3.5" aria-hidden />
        Contact
      </Link>
    );
  }
  if (record.institutionId !== undefined) {
    return (
      <Link
        to="/admin/institutions/$id"
        params={{ id: record.institutionId.toString() }}
        className="inline-flex items-center gap-1.5 text-accent transition-smooth hover:underline"
        data-ocid="admin.dashboard.follow_ups.related_institution"
      >
        <Building2 className="size-3.5" aria-hidden />
        Institution
      </Link>
    );
  }
  return <span className="text-muted-foreground">—</span>;
}

function FollowUpsSkeleton() {
  return (
    <div
      className="space-y-3"
      data-ocid="admin.dashboard.follow_ups.loading_state"
    >
      {Array.from({ length: 2 }).map((_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static loading skeleton
        <Skeleton key={i} className="h-12 w-full rounded-lg" />
      ))}
    </div>
  );
}

function FollowUpsError({
  onRetry,
  isFetching,
}: {
  onRetry: () => void;
  isFetching: boolean;
}) {
  return (
    <div
      className="flex flex-col items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4"
      data-ocid="admin.dashboard.follow_ups.error_state"
      role="alert"
    >
      <div className="flex items-center gap-2 text-destructive">
        <AlertTriangle className="size-4" aria-hidden />
        <p className="text-sm font-medium">
          Could not load communication follow-ups
        </p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        disabled={isFetching}
        className="text-sm font-medium text-accent transition-smooth hover:underline disabled:opacity-50"
        data-ocid="admin.dashboard.follow_ups.retry_button"
      >
        {isFetching ? "Retrying…" : "Retry"}
      </button>
    </div>
  );
}
