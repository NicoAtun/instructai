import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { EmptyState } from "@/components/admin/EmptyState";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  useAddLeadNote,
  useArchiveLead,
  useAssignLead,
  useConvertLeadToProject,
  useLeads,
  useSetLeadFollowUpDate,
  useUpdateLeadStatus,
} from "@/hooks/useQueries";
import type { Lead, LeadNote } from "@/types";
import { LeadStatus } from "@/types";
import {
  Archive,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Download,
  Filter,
  Inbox,
  Loader2,
  Mail,
  MessageSquare,
  Save,
  Search,
  Sparkles,
  TriangleAlert,
  UserCog,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

/**
 * Admin leads page. Extracted verbatim from the prior monolithic Admin.tsx
 * LeadsPanel — preserves all existing leads UI: filters, table, detail view,
 * notes, CSV export, status management, assignment, follow-up, conversion,
 * and archive.
 */
export function Leads() {
  return (
    <section className="container py-8 sm:py-10" data-ocid="admin.leads.page">
      <div className="mx-auto max-w-6xl space-y-8">
        <AdminPageHeader
          eyebrow="Administration"
          title="Contact leads"
          description="Submissions from the public contact form. Review, qualify, and convert leads into client projects."
          icon={MessageSquare}
        />
        <LeadsPanel />
      </div>
    </section>
  );
}

const STATUS_ORDER: LeadStatus[] = [
  LeadStatus.NewInquiry,
  LeadStatus.InitialReview,
  LeadStatus.DiscoveryScheduled,
  LeadStatus.QualifiedOpportunity,
  LeadStatus.ProposalInDevelopment,
  LeadStatus.ProposalSent,
  LeadStatus.DecisionPending,
  LeadStatus.ActiveClient,
  LeadStatus.ClosedWon,
  LeadStatus.ClosedNotPursued,
  LeadStatus.Archived,
];

const STATUS_LABELS: Record<LeadStatus, string> = {
  [LeadStatus.NewInquiry]: "New Inquiry",
  [LeadStatus.InitialReview]: "Initial Review",
  [LeadStatus.DiscoveryScheduled]: "Discovery Scheduled",
  [LeadStatus.QualifiedOpportunity]: "Qualified Opportunity",
  [LeadStatus.ProposalInDevelopment]: "Proposal in Development",
  [LeadStatus.ProposalSent]: "Proposal Sent",
  [LeadStatus.DecisionPending]: "Decision Pending",
  [LeadStatus.ActiveClient]: "Active Client",
  [LeadStatus.ClosedWon]: "Closed Won",
  [LeadStatus.ClosedNotPursued]: "Closed Not Pursued",
  [LeadStatus.Archived]: "Archived",
};

type StatusTone = "neutral" | "info" | "warning" | "success" | "muted";

const STATUS_TONES: Record<LeadStatus, StatusTone> = {
  [LeadStatus.NewInquiry]: "info",
  [LeadStatus.InitialReview]: "info",
  [LeadStatus.DiscoveryScheduled]: "info",
  [LeadStatus.QualifiedOpportunity]: "warning",
  [LeadStatus.ProposalInDevelopment]: "warning",
  [LeadStatus.ProposalSent]: "warning",
  [LeadStatus.DecisionPending]: "warning",
  [LeadStatus.ActiveClient]: "success",
  [LeadStatus.ClosedWon]: "success",
  [LeadStatus.ClosedNotPursued]: "muted",
  [LeadStatus.Archived]: "muted",
};

const TONE_CLASSES: Record<StatusTone, string> = {
  neutral: "border-border bg-secondary text-secondary-foreground",
  info: "border-accent/30 bg-accent/10 text-accent",
  warning: "border-warning/30 bg-warning/10 text-warning-foreground",
  success: "border-success/30 bg-success/10 text-success",
  muted: "border-border bg-muted text-muted-foreground",
};

function LeadsPanel() {
  const { data, isLoading, isError, refetch, isFetching } = useLeads();
  const leads = data ?? [];

  const [activeTab, setActiveTab] = useState<"active" | "archived">("active");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "all">("all");
  const [assigneeFilter, setAssigneeFilter] = useState("");
  const [followUpFrom, setFollowUpFrom] = useState("");
  const [followUpTo, setFollowUpTo] = useState("");
  const [selectedLeadId, setSelectedLeadId] = useState<bigint | null>(null);

  const activeLeads = useMemo(() => leads.filter((l) => !l.archived), [leads]);
  const archivedLeads = useMemo(() => leads.filter((l) => l.archived), [leads]);

  const baseList = activeTab === "active" ? activeLeads : archivedLeads;

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    const fromMs = followUpFrom ? Date.parse(followUpFrom) : null;
    const toMs = followUpTo ? Date.parse(followUpTo) + 86_400_000 : null; // inclusive end of day

    return baseList.filter((lead) => {
      if (q) {
        const haystack = [
          lead.firstName,
          lead.lastName,
          `${lead.firstName} ${lead.lastName}`,
          lead.institution,
          lead.workEmail,
          lead.referenceNumber,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (statusFilter !== "all" && lead.status !== statusFilter) return false;
      if (assigneeFilter.trim()) {
        const a = (lead.assignee ?? "").toLowerCase();
        if (!a.includes(assigneeFilter.trim().toLowerCase())) return false;
      }
      if (fromMs !== null || toMs !== null) {
        const fu = lead.followUpDate ? Number(lead.followUpDate) : null;
        if (fu === null) return false;
        if (fromMs !== null && fu < fromMs) return false;
        if (toMs !== null && fu > toMs) return false;
      }
      return true;
    });
  }, [
    baseList,
    search,
    statusFilter,
    assigneeFilter,
    followUpFrom,
    followUpTo,
  ]);

  const hasFilters =
    search.trim() !== "" ||
    statusFilter !== "all" ||
    assigneeFilter.trim() !== "" ||
    followUpFrom !== "" ||
    followUpTo !== "";

  function clearFilters() {
    setSearch("");
    setStatusFilter("all");
    setAssigneeFilter("");
    setFollowUpFrom("");
    setFollowUpTo("");
  }

  function handleExport() {
    const csv = leadsToCsv(filteredLeads);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `instructai-leads-${activeTab}-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  const selectedLead = selectedLeadId
    ? (leads.find((l) => l.id === selectedLeadId) ?? null)
    : null;

  return (
    <Card data-ocid="admin.leads.panel">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-md bg-secondary text-foreground">
              <Inbox className="size-4" aria-hidden />
            </span>
            <div>
              <CardTitle className="font-display text-lg">
                Contact leads
              </CardTitle>
              <CardDescription>
                Submissions from the public contact form.
              </CardDescription>
            </div>
          </div>
          <span
            className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground"
            data-ocid="admin.leads.count"
          >
            {filteredLeads.length} of {baseList.length}{" "}
            {baseList.length === 1 ? "lead" : "leads"}
          </span>
        </div>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <LeadsSkeleton />
        ) : isError ? (
          <Alert variant="destructive" data-ocid="admin.leads.error_state">
            <TriangleAlert className="size-4" aria-hidden />
            <AlertTitle>Could not load leads</AlertTitle>
            <AlertDescription className="flex items-center gap-3">
              <span>Something went wrong while fetching submissions.</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                disabled={isFetching}
                data-ocid="admin.leads.retry_button"
              >
                {isFetching ? "Retrying…" : "Retry"}
              </Button>
            </AlertDescription>
          </Alert>
        ) : leads.length === 0 ? (
          <EmptyState
            icon={Inbox}
            headline="No leads yet"
            description="Contact form submissions will appear here."
            dataOcid="admin.leads.empty_state"
          />
        ) : selectedLead ? (
          <LeadDetail
            lead={selectedLead}
            onBack={() => setSelectedLeadId(null)}
          />
        ) : (
          <div className="space-y-5">
            <Tabs
              value={activeTab}
              onValueChange={(v) =>
                setActiveTab(v === "archived" ? "archived" : "active")
              }
            >
              <TabsList data-ocid="admin.leads.tabs">
                <TabsTrigger value="active" data-ocid="admin.leads.tab.active">
                  Active ({activeLeads.length})
                </TabsTrigger>
                <TabsTrigger
                  value="archived"
                  data-ocid="admin.leads.tab.archived"
                >
                  Archived ({archivedLeads.length})
                </TabsTrigger>
              </TabsList>
              <TabsContent value="active" />
              <TabsContent value="archived" />
            </Tabs>

            <LeadFilters
              search={search}
              onSearchChange={setSearch}
              statusFilter={statusFilter}
              onStatusChange={setStatusFilter}
              assigneeFilter={assigneeFilter}
              onAssigneeChange={setAssigneeFilter}
              followUpFrom={followUpFrom}
              onFollowUpFromChange={setFollowUpFrom}
              followUpTo={followUpTo}
              onFollowUpToChange={setFollowUpTo}
              hasFilters={hasFilters}
              onClearFilters={clearFilters}
              onExport={handleExport}
              exportCount={filteredLeads.length}
            />

            {filteredLeads.length === 0 ? (
              <EmptyFilteredLeads onClear={clearFilters} />
            ) : (
              <LeadsTable
                leads={filteredLeads}
                onSelect={(id) => setSelectedLeadId(id)}
              />
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Filters
// ---------------------------------------------------------------------------

interface LeadFiltersProps {
  search: string;
  onSearchChange: (v: string) => void;
  statusFilter: LeadStatus | "all";
  onStatusChange: (v: LeadStatus | "all") => void;
  assigneeFilter: string;
  onAssigneeChange: (v: string) => void;
  followUpFrom: string;
  onFollowUpFromChange: (v: string) => void;
  followUpTo: string;
  onFollowUpToChange: (v: string) => void;
  hasFilters: boolean;
  onClearFilters: () => void;
  onExport: () => void;
  exportCount: number;
}

function LeadFilters({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  assigneeFilter,
  onAssigneeChange,
  followUpFrom,
  onFollowUpFromChange,
  followUpTo,
  onFollowUpToChange,
  hasFilters,
  onClearFilters,
  onExport,
  exportCount,
}: LeadFiltersProps) {
  return (
    <div
      className="rounded-lg border border-border bg-secondary/30 p-4"
      data-ocid="admin.leads.filters"
    >
      <div className="mb-3 flex items-center gap-2 text-sm font-medium text-foreground">
        <Filter className="size-4 text-muted-foreground" aria-hidden />
        Filter leads
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-1.5">
          <Label
            htmlFor="lead-search"
            className="text-xs font-medium text-muted-foreground"
          >
            Search
          </Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              id="lead-search"
              type="search"
              placeholder="Name, institution, email, ref #"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-8"
              data-ocid="admin.leads.input.search"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="lead-status"
            className="text-xs font-medium text-muted-foreground"
          >
            Status
          </Label>
          <Select
            value={statusFilter}
            onValueChange={(v) =>
              onStatusChange(v === "all" ? "all" : (v as LeadStatus))
            }
          >
            <SelectTrigger
              id="lead-status"
              className="w-full"
              data-ocid="admin.leads.select.status"
            >
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {STATUS_ORDER.map((s) => (
                <SelectItem key={s} value={s}>
                  {STATUS_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="lead-assignee"
            className="text-xs font-medium text-muted-foreground"
          >
            Assignee
          </Label>
          <Input
            id="lead-assignee"
            type="text"
            placeholder="Filter by assignee"
            value={assigneeFilter}
            onChange={(e) => onAssigneeChange(e.target.value)}
            data-ocid="admin.leads.input.assignee"
          />
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="lead-followup-from"
            className="text-xs font-medium text-muted-foreground"
          >
            Follow-up from
          </Label>
          <Input
            id="lead-followup-from"
            type="date"
            value={followUpFrom}
            onChange={(e) => onFollowUpFromChange(e.target.value)}
            data-ocid="admin.leads.input.followup_from"
          />
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="lead-followup-to"
            className="text-xs font-medium text-muted-foreground"
          >
            Follow-up to
          </Label>
          <Input
            id="lead-followup-to"
            type="date"
            value={followUpTo}
            onChange={(e) => onFollowUpToChange(e.target.value)}
            data-ocid="admin.leads.input.followup_to"
          />
        </div>

        <div className="flex items-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClearFilters}
            disabled={!hasFilters}
            data-ocid="admin.leads.clear_filters_button"
          >
            Clear
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onExport}
            disabled={exportCount === 0}
            data-ocid="admin.leads.export_button"
          >
            <Download className="size-4" aria-hidden />
            Export CSV ({exportCount})
          </Button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Leads table
// ---------------------------------------------------------------------------

function LeadsTable({
  leads,
  onSelect,
}: {
  leads: Lead[];
  onSelect: (id: bigint) => void;
}) {
  return (
    <div
      className="overflow-x-auto rounded-lg border border-border"
      data-ocid="admin.leads.table"
    >
      <Table>
        <TableHeader>
          <TableRow className="bg-secondary/60">
            <TableHead className="pl-4">Reference</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Institution</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Assignee</TableHead>
            <TableHead className="pr-4 text-right">Submitted</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {leads.map((lead, index) => (
            <TableRow
              key={lead.id}
              onClick={() => onSelect(lead.id)}
              className="cursor-pointer transition-smooth hover:bg-secondary/40"
              data-ocid={`admin.leads.row.${index + 1}`}
            >
              <TableCell className="pl-4 font-mono text-xs text-muted-foreground">
                {lead.referenceNumber || "—"}
              </TableCell>
              <TableCell className="font-medium text-foreground">
                {[lead.firstName, lead.lastName].filter(Boolean).join(" ") ||
                  "—"}
              </TableCell>
              <TableCell className="text-muted-foreground">
                {lead.institution || "—"}
              </TableCell>
              <TableCell>
                {lead.workEmail ? (
                  <a
                    href={`mailto:${lead.workEmail}`}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center gap-1.5 text-accent transition-smooth hover:underline"
                    data-ocid={`admin.leads.email.${index + 1}`}
                  >
                    <Mail className="size-3.5" aria-hidden />
                    {lead.workEmail}
                  </a>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell>
                <StatusBadge status={lead.status} />
              </TableCell>
              <TableCell className="text-muted-foreground">
                {lead.assignee || "—"}
              </TableCell>
              <TableCell className="pr-4 text-right text-muted-foreground">
                <time
                  dateTime={new Date(Number(lead.submittedAt)).toISOString()}
                >
                  {formatTimestamp(Number(lead.submittedAt))}
                </time>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function StatusBadge({ status }: { status: LeadStatus }) {
  const tone = STATUS_TONES[status];
  return (
    <Badge
      variant="outline"
      className={TONE_CLASSES[tone]}
      data-ocid={`admin.leads.status.${status.toLowerCase()}`}
    >
      {STATUS_LABELS[status]}
    </Badge>
  );
}

// ---------------------------------------------------------------------------
// Lead detail view (dedicated layout, not a modal)
// ---------------------------------------------------------------------------

function LeadDetail({ lead, onBack }: { lead: Lead; onBack: () => void }) {
  return (
    <div className="space-y-6" data-ocid="admin.leads.detail">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onBack}
          data-ocid="admin.leads.detail.back_button"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to list
        </Button>
        <StatusBadge status={lead.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <LeadDetailMain lead={lead} />
        <LeadDetailSidebar lead={lead} />
      </div>
    </div>
  );
}

function LeadDetailMain({ lead }: { lead: Lead }) {
  const fullName = [lead.firstName, lead.lastName].filter(Boolean).join(" ");
  return (
    <div className="space-y-6">
      <Card data-ocid="admin.leads.detail.inquiry">
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                Inquiry
              </p>
              <CardTitle className="font-display text-2xl">
                {fullName || "Unnamed lead"}
              </CardTitle>
              <CardDescription className="mt-1">
                {lead.institution || "—"}
                {lead.department ? ` · ${lead.department}` : ""}
                {lead.roleOrTitle ? ` · ${lead.roleOrTitle}` : ""}
              </CardDescription>
            </div>
            <div className="text-right text-xs text-muted-foreground">
              <p className="font-mono">{lead.referenceNumber || "—"}</p>
              <p>
                Submitted{" "}
                <time
                  dateTime={new Date(Number(lead.submittedAt)).toISOString()}
                >
                  {formatTimestamp(Number(lead.submittedAt))}
                </time>
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            <DetailField label="Work email" value={lead.workEmail} />
            <DetailField label="Phone" value={lead.phone} />
            <DetailField
              label="Intended student audience"
              value={lead.intendedStudentAudience}
            />
            <DetailField
              label="Approximate video count"
              value={lead.approximateVideoCount}
            />
            <DetailField
              label="Desired completion date"
              value={lead.desiredCompletionDate}
            />
            <DetailField
              label="Current communication method"
              value={lead.currentCommunicationMethod}
            />
            <DetailField label="Budget range" value={lead.budgetRange} />
            <DetailField
              label="Procurement requirements"
              value={lead.procurementRequirements}
            />
            <DetailField
              label="Accessibility requirements"
              value={lead.accessibilityRequirements}
              full
            />
            <DetailField
              label="Language needs"
              value={lead.languageNeeds}
              full
            />
            <DetailField
              label="Source material link"
              value={lead.sourceMaterialLink}
              full
            />
            <DetailField
              label="Referral source"
              value={lead.referralSource}
              full
            />
            <DetailField
              label="Communication challenge"
              value={lead.communicationChallenge}
              full
            />
            <DetailField
              label="Process or topic"
              value={lead.processOrTopic}
              full
            />
            <DetailField
              label="Additional details"
              value={lead.additionalDetails}
              full
            />
          </dl>
          <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
            <span>
              Marketing consent:{" "}
              {lead.marketingConsent ? "Granted" : "Not granted"}
            </span>
            <span aria-hidden>·</span>
            <span>
              Privacy acknowledgement:{" "}
              {lead.privacyAcknowledgement ? "Accepted" : "Not accepted"}
            </span>
          </div>
        </CardContent>
      </Card>

      <NotesCard lead={lead} />
    </div>
  );
}

function DetailField({
  label,
  value,
  full,
}: {
  label: string;
  value: string;
  full?: boolean;
}) {
  return (
    <div className={full ? "sm:col-span-2" : undefined}>
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 whitespace-pre-wrap text-sm text-foreground">
        {value || <span className="text-muted-foreground">—</span>}
      </dd>
    </div>
  );
}

function LeadDetailSidebar({ lead }: { lead: Lead }) {
  return (
    <div className="space-y-6">
      <StatusManagementCard lead={lead} />
      <AssignmentCard lead={lead} />
      <FollowUpCard lead={lead} />
      <ConversionCard lead={lead} />
    </div>
  );
}

function StatusManagementCard({ lead }: { lead: Lead }) {
  const updateStatus = useUpdateLeadStatus();
  const [status, setStatus] = useState<LeadStatus>(lead.status);

  useEffect(() => {
    setStatus(lead.status);
  }, [lead.status]);

  function handleSave() {
    if (status === lead.status) return;
    updateStatus.mutate({ leadId: lead.id, status });
  }

  const currentIndex = STATUS_ORDER.indexOf(lead.status);

  return (
    <Card data-ocid="admin.leads.detail.status">
      <CardHeader>
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-md bg-secondary text-foreground">
            <ClipboardList className="size-4" aria-hidden />
          </span>
          <div>
            <CardTitle className="font-display text-base">Status</CardTitle>
            <CardDescription>
              Move the lead through the pipeline.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="lead-status-edit" className="text-xs font-medium">
            Current status
          </Label>
          <Select
            value={status}
            onValueChange={(v) => setStatus(v as LeadStatus)}
          >
            <SelectTrigger
              id="lead-status-edit"
              className="w-full"
              data-ocid="admin.leads.detail.select.status"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_ORDER.map((s) => (
                <SelectItem key={s} value={s}>
                  {STATUS_LABELS[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          type="button"
          size="sm"
          onClick={handleSave}
          disabled={status === lead.status || updateStatus.isPending}
          data-ocid="admin.leads.detail.save_status_button"
        >
          {updateStatus.isPending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : (
            <Save className="size-4" aria-hidden />
          )}
          Update status
        </Button>

        {updateStatus.isError && (
          <Alert
            variant="destructive"
            data-ocid="admin.leads.detail.status_error"
          >
            <TriangleAlert className="size-4" aria-hidden />
            <AlertDescription>Could not update status.</AlertDescription>
          </Alert>
        )}

        <Separator />

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Pipeline progress
          </p>
          <ol className="space-y-1.5" data-ocid="admin.leads.detail.timeline">
            {STATUS_ORDER.map((s, i) => {
              const done = i < currentIndex;
              const current = i === currentIndex;
              return (
                <li
                  key={s}
                  className="flex items-center gap-2 text-xs"
                  data-ocid={`admin.leads.detail.timeline.item.${i + 1}`}
                >
                  <span
                    className={
                      current
                        ? "flex size-4 items-center justify-center rounded-full bg-accent text-accent-foreground"
                        : done
                          ? "flex size-4 items-center justify-center rounded-full bg-success/20 text-success"
                          : "flex size-4 items-center justify-center rounded-full bg-muted text-muted-foreground"
                    }
                    aria-hidden
                  >
                    {done ? (
                      <CheckCircle2 className="size-3" />
                    ) : current ? (
                      <span className="size-1.5 rounded-full bg-accent-foreground" />
                    ) : (
                      <span className="size-1.5 rounded-full bg-muted-foreground/50" />
                    )}
                  </span>
                  <span
                    className={
                      current
                        ? "font-medium text-foreground"
                        : done
                          ? "text-foreground"
                          : "text-muted-foreground"
                    }
                  >
                    {STATUS_LABELS[s]}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </CardContent>
    </Card>
  );
}

function AssignmentCard({ lead }: { lead: Lead }) {
  const assignLead = useAssignLead();
  const [assignee, setAssignee] = useState(lead.assignee ?? "");

  useEffect(() => {
    setAssignee(lead.assignee ?? "");
  }, [lead.assignee]);

  const isDirty = assignee.trim() !== (lead.assignee ?? "");

  function handleSave() {
    if (!isDirty) return;
    assignLead.mutate({
      leadId: lead.id,
      assignee: assignee.trim() || null,
    });
  }

  function handleClear() {
    setAssignee("");
    if (lead.assignee) {
      assignLead.mutate({ leadId: lead.id, assignee: null });
    }
  }

  return (
    <Card data-ocid="admin.leads.detail.assignment">
      <CardHeader>
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-md bg-secondary text-foreground">
            <UserCog className="size-4" aria-hidden />
          </span>
          <div>
            <CardTitle className="font-display text-base">Assignment</CardTitle>
            <CardDescription>
              Assign this lead to an administrator.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="lead-assignee-edit" className="text-xs font-medium">
            Assignee
          </Label>
          <Input
            id="lead-assignee-edit"
            type="text"
            placeholder="Administrator name"
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
            data-ocid="admin.leads.detail.input.assignee"
          />
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            disabled={!isDirty || assignLead.isPending}
            data-ocid="admin.leads.detail.save_assignee_button"
          >
            {assignLead.isPending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <Save className="size-4" aria-hidden />
            )}
            Save
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleClear}
            disabled={!lead.assignee && !assignee}
            data-ocid="admin.leads.detail.clear_assignee_button"
          >
            Clear
          </Button>
        </div>
        {assignLead.isError && (
          <Alert
            variant="destructive"
            data-ocid="admin.leads.detail.assignee_error"
          >
            <TriangleAlert className="size-4" aria-hidden />
            <AlertDescription>Could not update assignment.</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}

function FollowUpCard({ lead }: { lead: Lead }) {
  const setFollowUp = useSetLeadFollowUpDate();
  const initialDate = lead.followUpDate
    ? new Date(Number(lead.followUpDate))
    : undefined;
  const [date, setDate] = useState<Date | undefined>(initialDate);

  useEffect(() => {
    setDate(
      lead.followUpDate ? new Date(Number(lead.followUpDate)) : undefined,
    );
  }, [lead.followUpDate]);

  const currentMs = lead.followUpDate ? Number(lead.followUpDate) : null;
  const newMs = date ? date.getTime() : null;
  const isDirty = currentMs !== newMs;

  function handleSave() {
    if (!isDirty) return;
    setFollowUp.mutate({
      leadId: lead.id,
      followUpDate: date ? BigInt(date.getTime()) : null,
    });
  }

  function handleClear() {
    setDate(undefined);
    if (lead.followUpDate) {
      setFollowUp.mutate({ leadId: lead.id, followUpDate: null });
    }
  }

  return (
    <Card data-ocid="admin.leads.detail.followup">
      <CardHeader>
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-md bg-secondary text-foreground">
            <CalendarClock className="size-4" aria-hidden />
          </span>
          <div>
            <CardTitle className="font-display text-base">
              Follow-up date
            </CardTitle>
            <CardDescription>
              Schedule the next touchpoint for this lead.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="outline"
              className="w-full justify-start text-left font-normal"
              data-ocid="admin.leads.detail.followup_trigger"
            >
              <CalendarClock className="size-4" aria-hidden />
              {date
                ? date.toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })
                : "Pick a follow-up date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent
            className="w-auto p-0"
            align="start"
            data-ocid="admin.leads.detail.followup_calendar"
          >
            <Calendar
              mode="single"
              selected={date}
              onSelect={(d) => setDate(d ?? undefined)}
              initialFocus
            />
          </PopoverContent>
        </Popover>

        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            disabled={!isDirty || setFollowUp.isPending}
            data-ocid="admin.leads.detail.save_followup_button"
          >
            {setFollowUp.isPending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <Save className="size-4" aria-hidden />
            )}
            Save date
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleClear}
            disabled={!lead.followUpDate && !date}
            data-ocid="admin.leads.detail.clear_followup_button"
          >
            Clear
          </Button>
        </div>
        {setFollowUp.isError && (
          <Alert
            variant="destructive"
            data-ocid="admin.leads.detail.followup_error"
          >
            <TriangleAlert className="size-4" aria-hidden />
            <AlertDescription>
              Could not update follow-up date.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}

function ConversionCard({ lead }: { lead: Lead }) {
  const archiveLead = useArchiveLead();
  const convertLead = useConvertLeadToProject();

  const isArchived = lead.archived;
  const isConverted = lead.convertedToProject;

  return (
    <Card data-ocid="admin.leads.detail.actions">
      <CardHeader>
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-md bg-secondary text-foreground">
            <Sparkles className="size-4" aria-hidden />
          </span>
          <div>
            <CardTitle className="font-display text-base">
              Pipeline actions
            </CardTitle>
            <CardDescription>
              Convert this lead into a client project or archive it.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {isConverted && (
          <Alert
            className="border-success/30 bg-success/10 text-foreground"
            data-ocid="admin.leads.detail.converted_state"
          >
            <CheckCircle2 className="size-4 text-success" aria-hidden />
            <AlertDescription>
              This lead has been converted to a client project.
            </AlertDescription>
          </Alert>
        )}
        <Button
          type="button"
          className="w-full"
          onClick={() => convertLead.mutate(lead.id)}
          disabled={convertLead.isPending || isConverted}
          data-ocid="admin.leads.detail.convert_button"
        >
          {convertLead.isPending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : (
            <Sparkles className="size-4" aria-hidden />
          )}
          Convert to client project
        </Button>
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => archiveLead.mutate(lead.id)}
          disabled={archiveLead.isPending || isArchived}
          data-ocid="admin.leads.detail.archive_button"
        >
          {archiveLead.isPending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : (
            <Archive className="size-4" aria-hidden />
          )}
          {isArchived ? "Already archived" : "Archive lead"}
        </Button>
        {convertLead.isError && (
          <Alert
            variant="destructive"
            data-ocid="admin.leads.detail.convert_error"
          >
            <TriangleAlert className="size-4" aria-hidden />
            <AlertDescription>Could not convert lead.</AlertDescription>
          </Alert>
        )}
        {archiveLead.isError && (
          <Alert
            variant="destructive"
            data-ocid="admin.leads.detail.archive_error"
          >
            <TriangleAlert className="size-4" aria-hidden />
            <AlertDescription>Could not archive lead.</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Notes
// ---------------------------------------------------------------------------

function NotesCard({ lead }: { lead: Lead }) {
  const addNote = useAddLeadNote();
  const [text, setText] = useState("");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    addNote.mutate(
      { leadId: lead.id, noteText: trimmed },
      { onSuccess: () => setText("") },
    );
  }

  const notes = lead.notes ?? [];

  return (
    <Card data-ocid="admin.leads.detail.notes">
      <CardHeader>
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-md bg-secondary text-foreground">
            <ClipboardList className="size-4" aria-hidden />
          </span>
          <div>
            <CardTitle className="font-display text-base">
              Notes ({notes.length})
            </CardTitle>
            <CardDescription>
              Timestamped notes from the administrator team.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <form
          onSubmit={handleSubmit}
          className="space-y-2"
          data-ocid="admin.leads.detail.notes_form"
        >
          <Label htmlFor="lead-note" className="text-xs font-medium">
            Add a note
          </Label>
          <Textarea
            id="lead-note"
            placeholder="Record context, decisions, or next steps…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            data-ocid="admin.leads.detail.input.note"
          />
          <div className="flex items-center gap-3">
            <Button
              type="submit"
              size="sm"
              disabled={!text.trim() || addNote.isPending}
              data-ocid="admin.leads.detail.add_note_button"
            >
              {addNote.isPending ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <Save className="size-4" aria-hidden />
              )}
              Add note
            </Button>
            {addNote.isError && (
              <span className="text-xs text-destructive">
                Could not add note.
              </span>
            )}
          </div>
        </form>

        <Separator />

        {notes.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No notes yet. Add the first note above.
          </p>
        ) : (
          <ol className="space-y-3" data-ocid="admin.leads.detail.notes_list">
            {notes.map((note, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: LeadNote has no stable id field
              <NoteItem key={i} note={note} index={i} />
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}

function NoteItem({ note, index }: { note: LeadNote; index: number }) {
  return (
    <li
      className="rounded-md border border-border bg-secondary/30 p-3"
      data-ocid={`admin.leads.detail.note.${index + 1}`}
    >
      <div className="mb-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">
          {note.author || "Administrator"}
        </span>
        <time dateTime={new Date(Number(note.timestamp)).toISOString()}>
          {formatTimestamp(Number(note.timestamp))}
        </time>
      </div>
      <p className="whitespace-pre-wrap text-sm text-foreground">{note.text}</p>
    </li>
  );
}

// ---------------------------------------------------------------------------
// Empty states
// ---------------------------------------------------------------------------

function EmptyFilteredLeads({ onClear }: { onClear: () => void }) {
  return (
    <EmptyState
      icon={Search}
      headline="No leads match your filters"
      description="Try adjusting the search or filter criteria."
      actionLabel="Clear filters"
      onAction={onClear}
      actionDataOcid="admin.leads.empty_filtered_clear_button"
      dataOcid="admin.leads.empty_filtered_state"
    />
  );
}

function LeadsSkeleton() {
  return (
    <div
      className="space-y-3 rounded-lg border border-border p-4"
      data-ocid="admin.leads.loading_state"
    >
      {Array.from({ length: 4 }).map((_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static loading skeleton, order never changes
        <Skeleton key={i} className="h-10 w-full" />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// CSV export
// ---------------------------------------------------------------------------

const CSV_COLUMNS: { header: string; get: (l: Lead) => string }[] = [
  { header: "Reference", get: (l) => l.referenceNumber },
  { header: "First name", get: (l) => l.firstName },
  { header: "Last name", get: (l) => l.lastName },
  { header: "Work email", get: (l) => l.workEmail },
  { header: "Phone", get: (l) => l.phone },
  { header: "Institution", get: (l) => l.institution },
  { header: "Department", get: (l) => l.department },
  { header: "Role or title", get: (l) => l.roleOrTitle },
  { header: "Status", get: (l) => STATUS_LABELS[l.status] },
  { header: "Assignee", get: (l) => l.assignee ?? "" },
  {
    header: "Follow-up date",
    get: (l) =>
      l.followUpDate
        ? new Date(Number(l.followUpDate)).toISOString().slice(0, 10)
        : "",
  },
  {
    header: "Submitted at",
    get: (l) => new Date(Number(l.submittedAt)).toISOString(),
  },
  { header: "Archived", get: (l) => (l.archived ? "Yes" : "No") },
  {
    header: "Converted to project",
    get: (l) => (l.convertedToProject ? "Yes" : "No"),
  },
  { header: "Communication challenge", get: (l) => l.communicationChallenge },
  { header: "Process or topic", get: (l) => l.processOrTopic },
  {
    header: "Intended student audience",
    get: (l) => l.intendedStudentAudience,
  },
  {
    header: "Current communication method",
    get: (l) => l.currentCommunicationMethod,
  },
  { header: "Approximate video count", get: (l) => l.approximateVideoCount },
  { header: "Desired completion date", get: (l) => l.desiredCompletionDate },
  {
    header: "Accessibility requirements",
    get: (l) => l.accessibilityRequirements,
  },
  { header: "Language needs", get: (l) => l.languageNeeds },
  { header: "Source material link", get: (l) => l.sourceMaterialLink },
  { header: "Budget range", get: (l) => l.budgetRange },
  {
    header: "Procurement requirements",
    get: (l) => l.procurementRequirements,
  },
  { header: "Additional details", get: (l) => l.additionalDetails },
  { header: "Referral source", get: (l) => l.referralSource },
  {
    header: "Marketing consent",
    get: (l) => (l.marketingConsent ? "Yes" : "No"),
  },
  {
    header: "Privacy acknowledgement",
    get: (l) => (l.privacyAcknowledgement ? "Yes" : "No"),
  },
];

function csvEscape(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function leadsToCsv(leads: Lead[]): string {
  const header = CSV_COLUMNS.map((c) => c.header).join(",");
  const rows = leads.map((l) =>
    CSV_COLUMNS.map((c) => csvEscape(c.get(l))).join(","),
  );
  return [header, ...rows].join("\n");
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatTimestamp(ms: number): string {
  if (!ms || Number.isNaN(ms)) return "—";
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
