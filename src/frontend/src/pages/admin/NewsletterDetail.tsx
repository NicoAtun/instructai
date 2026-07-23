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
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  useArchiveCampaign,
  useCampaign,
  useEmailProviderConfig,
  useExportAudience,
  useMarkCampaignSent,
  useUpdateCampaign,
} from "@/hooks/useQueries";
import type {
  AudienceExportResult,
  AudienceSegment,
  CampaignStatus,
  CampaignType,
  NewsletterCampaign,
  NewsletterCampaignInput,
} from "@/types";
import {
  AudienceSegment as AudienceSegmentEnum,
  CampaignStatus as CampaignStatusEnum,
  CampaignType as CampaignTypeEnum,
} from "@/types";
import { Link, useParams } from "@tanstack/react-router";
import {
  Archive,
  ArrowLeft,
  CheckCircle2,
  Download,
  Loader2,
  Megaphone,
  Save,
  Send,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

/**
 * Admin newsletter campaign detail/edit page. Reads :id from the route,
 * shows the full campaign record with inline editing for all fields, manual
 * status changes, "Mark as Sent", "Archive" (with confirm), and an audience
 * export section with a downloadable CSV.
 */
export function NewsletterDetail() {
  const { id } = useParams({ strict: false });
  const campaignId = id ? BigInt(id) : null;

  const {
    data: campaign,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useCampaign(campaignId);

  return (
    <section
      className="container py-8 sm:py-10"
      data-ocid="admin.newsletter_detail.page"
    >
      <div className="mx-auto max-w-5xl space-y-8">
        <BackLink />

        {isLoading ? (
          <NewsletterDetailSkeleton />
        ) : isError || !campaign ? (
          <>
            <AdminPageHeader
              eyebrow="Administration"
              title="Newsletter campaign"
              description="Campaign detail view."
              icon={Megaphone}
            />
            <Alert
              variant="destructive"
              data-ocid="admin.newsletter_detail.error_state"
            >
              <TriangleAlert className="size-4" aria-hidden />
              <AlertTitle>Could not load campaign</AlertTitle>
              <AlertDescription className="flex items-center gap-3">
                <span>
                  This campaign may not exist or could not be fetched.
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => refetch()}
                  disabled={isFetching}
                  data-ocid="admin.newsletter_detail.retry_button"
                >
                  {isFetching ? "Retrying…" : "Retry"}
                </Button>
              </AlertDescription>
            </Alert>
          </>
        ) : (
          <NewsletterDetailBody campaign={campaign} />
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
      data-ocid="admin.newsletter_detail.back_button"
    >
      <Link to="/admin/newsletter">
        <ArrowLeft className="size-4" aria-hidden />
        Back to campaigns
      </Link>
    </Button>
  );
}

function NewsletterDetailBody({
  campaign,
}: {
  campaign: NewsletterCampaign;
}) {
  const { data: providerConfig } = useEmailProviderConfig();
  const providerConfigured = providerConfig?.configured ?? false;

  return (
    <>
      <AdminPageHeader
        eyebrow="Administration"
        title={campaign.title || "Untitled campaign"}
        description={[
          CAMPAIGN_TYPE_LABELS[campaign.campaignType],
          AUDIENCE_LABELS[campaign.audience],
        ].join(" · ")}
        icon={Megaphone}
      />

      {!providerConfigured && (
        <Alert data-ocid="admin.newsletter_detail.no_provider">
          <ShieldCheck className="size-4" aria-hidden />
          <AlertTitle>No email-campaign provider configured</AlertTitle>
          <AlertDescription>
            You can still draft campaigns and export audiences, but sending
            requires a configured email provider. Configure one in Email
            Settings.
          </AlertDescription>
        </Alert>
      )}

      <CampaignEditForm campaign={campaign} />
      <CampaignActions campaign={campaign} />
      <ExportAudienceSection defaultSegment={campaign.audience} />
    </>
  );
}

// ---------------------------------------------------------------------------
// Edit form
// ---------------------------------------------------------------------------

function CampaignEditForm({ campaign }: { campaign: NewsletterCampaign }) {
  const updateCampaign = useUpdateCampaign();
  const [form, setForm] = useState<NewsletterCampaignInput>(() =>
    toInput(campaign),
  );

  useEffect(() => {
    setForm(toInput(campaign));
  }, [campaign]);

  function setField<K extends keyof NewsletterCampaignInput>(
    key: K,
    value: NewsletterCampaignInput[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleScheduledDate(value: string) {
    if (!value) {
      setField("scheduledDate", undefined);
      return;
    }
    const ms = Date.parse(value);
    if (Number.isNaN(ms)) return;
    setField("scheduledDate", BigInt(ms));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    updateCampaign.mutate({ id: campaign.id, input: form });
  }

  const isSent = campaign.status === CampaignStatusEnum.Sent;
  const isPending = updateCampaign.isPending;

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
      data-ocid="admin.newsletter_detail.edit_form"
    >
      {updateCampaign.isError && (
        <Alert
          variant="destructive"
          data-ocid="admin.newsletter_detail.save_error"
        >
          <TriangleAlert className="size-4" aria-hidden />
          <AlertTitle>Could not save campaign</AlertTitle>
          <AlertDescription>
            Something went wrong while saving. Please try again.
          </AlertDescription>
        </Alert>
      )}

      <Card data-ocid="admin.newsletter_detail.edit_basics">
        <CardHeader>
          <CardTitle className="font-display text-lg">
            Campaign details
          </CardTitle>
          <CardDescription>
            Title, subject, preview text, and content.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <FormField id="edit-campaign-title" label="Title">
            <Input
              id="edit-campaign-title"
              value={form.title}
              onChange={(e) => setField("title", e.target.value)}
              data-ocid="admin.newsletter_detail.input.title"
            />
          </FormField>
          <FormField id="edit-campaign-subject" label="Subject">
            <Input
              id="edit-campaign-subject"
              value={form.subject}
              onChange={(e) => setField("subject", e.target.value)}
              data-ocid="admin.newsletter_detail.input.subject"
            />
          </FormField>
          <FormField id="edit-campaign-preview" label="Preview text">
            <Input
              id="edit-campaign-preview"
              value={form.previewText}
              onChange={(e) => setField("previewText", e.target.value)}
              data-ocid="admin.newsletter_detail.input.preview_text"
            />
          </FormField>
          <FormField id="edit-campaign-content" label="Content">
            <Textarea
              id="edit-campaign-content"
              rows={10}
              value={form.content}
              onChange={(e) => setField("content", e.target.value)}
              data-ocid="admin.newsletter_detail.input.content"
            />
          </FormField>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card data-ocid="admin.newsletter_detail.edit_audience">
          <CardHeader>
            <CardTitle className="font-display text-lg">
              Audience & type
            </CardTitle>
            <CardDescription>
              Target segment and campaign category.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField id="edit-campaign-audience" label="Audience segment">
              <Select
                value={form.audience}
                onValueChange={(v) =>
                  setField("audience", v as AudienceSegment)
                }
              >
                <SelectTrigger
                  id="edit-campaign-audience"
                  className="w-full"
                  data-ocid="admin.newsletter_detail.select.audience"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {AUDIENCE_ORDER.map((s) => (
                    <SelectItem key={s} value={s}>
                      {AUDIENCE_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField id="edit-campaign-type" label="Campaign type">
              <Select
                value={form.campaignType}
                onValueChange={(v) =>
                  setField("campaignType", v as CampaignType)
                }
              >
                <SelectTrigger
                  id="edit-campaign-type"
                  className="w-full"
                  data-ocid="admin.newsletter_detail.select.type"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CAMPAIGN_TYPE_ORDER.map((t) => (
                    <SelectItem key={t} value={t}>
                      {CAMPAIGN_TYPE_LABELS[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
          </CardContent>
        </Card>

        <Card data-ocid="admin.newsletter_detail.edit_status">
          <CardHeader>
            <CardTitle className="font-display text-lg">
              Status & schedule
            </CardTitle>
            <CardDescription>
              Manual status, scheduled date, and send metadata.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField id="edit-campaign-status" label="Status">
              <Select
                value={form.status}
                onValueChange={(v) => setField("status", v as CampaignStatus)}
              >
                <SelectTrigger
                  id="edit-campaign-status"
                  className="w-full"
                  data-ocid="admin.newsletter_detail.select.status"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CAMPAIGN_STATUS_ORDER.map((s) => (
                    <SelectItem key={s} value={s}>
                      {CAMPAIGN_STATUS_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField id="edit-campaign-scheduled" label="Scheduled date">
              <Input
                id="edit-campaign-scheduled"
                type="date"
                value={toDateInputValue(form.scheduledDate)}
                onChange={(e) => handleScheduledDate(e.target.value)}
                className="text-tabular"
                data-ocid="admin.newsletter_detail.input.scheduled_date"
              />
            </FormField>
            <FormField id="edit-campaign-external" label="External campaign ID">
              <Input
                id="edit-campaign-external"
                value={form.externalCampaignId}
                onChange={(e) => setField("externalCampaignId", e.target.value)}
                data-ocid="admin.newsletter_detail.input.external_id"
              />
            </FormField>
            {isSent && (
              <div className="space-y-2 rounded-md border border-border bg-secondary/30 p-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Sent date</span>
                  <time
                    dateTime={toISO(campaign.sentDate)}
                    className="font-medium text-foreground text-tabular"
                  >
                    {formatDate(campaign.sentDate)}
                  </time>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Recipients</span>
                  <span className="font-medium text-foreground text-tabular">
                    {Number(campaign.recipientCount).toLocaleString()}
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center gap-3">
        <Button
          type="submit"
          size="sm"
          disabled={isPending}
          data-ocid="admin.newsletter_detail.save_button"
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : (
            <Save className="size-4" aria-hidden />
          )}
          Save changes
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
// Actions — Mark as Sent, Archive
// ---------------------------------------------------------------------------

function CampaignActions({ campaign }: { campaign: NewsletterCampaign }) {
  const markSent = useMarkCampaignSent();
  const archiveCampaign = useArchiveCampaign();

  const canMarkSent =
    campaign.status === CampaignStatusEnum.Ready ||
    campaign.status === CampaignStatusEnum.Scheduled;

  function handleMarkSent() {
    const count = Number(campaign.recipientCount);
    markSent.mutate({
      id: campaign.id,
      recipientCount: BigInt(Number.isFinite(count) && count >= 0 ? count : 0),
    });
  }

  return (
    <Card data-ocid="admin.newsletter_detail.actions">
      <CardHeader>
        <CardTitle className="font-display text-lg">Campaign actions</CardTitle>
        <CardDescription>
          Mark this campaign as sent or archive it.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-3">
        {canMarkSent ? (
          <Button
            type="button"
            size="sm"
            onClick={handleMarkSent}
            disabled={markSent.isPending}
            data-ocid="admin.newsletter_detail.mark_sent_button"
          >
            {markSent.isPending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <Send className="size-4" aria-hidden />
            )}
            Mark as Sent
          </Button>
        ) : (
          <StatusBadge
            tone="success"
            dataOcid="admin.newsletter_detail.sent_indicator"
          >
            <CheckCircle2 className="size-3.5" aria-hidden />
            {campaign.status === CampaignStatusEnum.Sent
              ? "Already sent"
              : "Not ready to send"}
          </StatusBadge>
        )}
        {markSent.isError && (
          <span className="text-xs text-destructive">
            Could not mark as sent.
          </span>
        )}

        <ConfirmDialog
          trigger={
            <Button
              type="button"
              size="sm"
              variant="outline"
              data-ocid="admin.newsletter_detail.archive_button"
            >
              <Archive className="size-4" aria-hidden />
              Archive
            </Button>
          }
          title="Archive this campaign?"
          description="The campaign will be moved to the Archived status. You can still view it, but it will be filtered out of active lists."
          confirmLabel="Archive"
          destructive
          confirmPending={archiveCampaign.isPending}
          confirmPendingLabel="Archiving…"
          onConfirm={async () => {
            await archiveCampaign.mutateAsync(campaign.id);
          }}
          dataOcid="admin.newsletter_detail.archive_dialog"
        />
        {archiveCampaign.isError && (
          <span className="text-xs text-destructive">
            Could not archive campaign.
          </span>
        )}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Export audience
// ---------------------------------------------------------------------------

function ExportAudienceSection({
  defaultSegment,
}: {
  defaultSegment: AudienceSegment;
}) {
  const exportAudience = useExportAudience();
  const [segment, setSegment] = useState<AudienceSegment>(defaultSegment);
  const [result, setResult] = useState<AudienceExportResult | null>(null);

  function handleExport() {
    setResult(null);
    exportAudience.mutate(
      { segment },
      {
        onSuccess: (data) => setResult(data),
      },
    );
  }

  function handleDownloadCsv() {
    if (!result) return;
    const csv = toCsv(result);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `audience-${segment}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <Card data-ocid="admin.newsletter_detail.export">
      <CardHeader>
        <CardTitle className="font-display text-lg">Export audience</CardTitle>
        <CardDescription>
          Export contacts in this segment who have granted marketing consent and
          have not unsubscribed. Excluded contacts are counted below.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-64 space-y-1.5">
            <Label
              htmlFor="export-segment"
              className="text-xs font-medium text-muted-foreground"
            >
              Audience segment
            </Label>
            <Select
              value={segment}
              onValueChange={(v) => setSegment(v as AudienceSegment)}
            >
              <SelectTrigger
                id="export-segment"
                className="w-full"
                data-ocid="admin.newsletter_detail.export.select.segment"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {AUDIENCE_ORDER.map((s) => (
                  <SelectItem key={s} value={s}>
                    {AUDIENCE_LABELS[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={handleExport}
            disabled={exportAudience.isPending}
            data-ocid="admin.newsletter_detail.export.button"
          >
            {exportAudience.isPending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <Download className="size-4" aria-hidden />
            )}
            Export audience
          </Button>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="size-3.5" aria-hidden />
          <span>
            Consent enforced — only contacts with marketing consent who have not
            unsubscribed are included.
          </span>
        </div>

        {exportAudience.isError && (
          <Alert
            variant="destructive"
            data-ocid="admin.newsletter_detail.export.error"
          >
            <TriangleAlert className="size-4" aria-hidden />
            <AlertDescription>
              Could not export audience. Please try again.
            </AlertDescription>
          </Alert>
        )}

        {result && (
          <div
            className="space-y-3"
            data-ocid="admin.newsletter_detail.export.results"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">
                  {result.rows.length}
                </span>{" "}
                recipients ·{" "}
                <span className="font-medium text-foreground">
                  {Number(result.excluded).toLocaleString()}
                </span>{" "}
                excluded (no consent or unsubscribed)
              </p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleDownloadCsv}
                disabled={result.rows.length === 0}
                data-ocid="admin.newsletter_detail.export.download_csv"
              >
                <Download className="size-4" aria-hidden />
                Download CSV
              </Button>
            </div>

            {result.rows.length === 0 ? (
              <EmptyState
                icon={Megaphone}
                headline="No recipients in this segment"
                description="No contacts with marketing consent match this segment."
                dataOcid="admin.newsletter_detail.export.empty"
              />
            ) : (
              <div
                className="overflow-x-auto rounded-lg border border-border table-grid"
                data-ocid="admin.newsletter_detail.export.table"
              >
                <table className="w-full text-sm">
                  <thead className="bg-secondary/60">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Name
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Email
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Institution
                      </th>
                      <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        Segment
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.rows.map((row, i) => (
                      <tr
                        key={row.contactId.toString()}
                        className="row-stripe row-hover"
                        data-ocid={`admin.newsletter_detail.export.row.${i + 1}`}
                      >
                        <td className="px-3 py-2 text-foreground">
                          {row.name || "—"}
                        </td>
                        <td className="px-3 py-2 text-accent">{row.email}</td>
                        <td className="px-3 py-2 text-muted-foreground">
                          {row.institutionName || "—"}
                        </td>
                        <td className="px-3 py-2 text-muted-foreground">
                          {AUDIENCE_LABELS[row.segment] ?? row.segment}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Loading skeleton
// ---------------------------------------------------------------------------

function NewsletterDetailSkeleton() {
  return (
    <div
      className="space-y-4"
      data-ocid="admin.newsletter_detail.loading_state"
    >
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-64 w-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function toInput(campaign: NewsletterCampaign): NewsletterCampaignInput {
  return {
    title: campaign.title,
    subject: campaign.subject,
    previewText: campaign.previewText,
    content: campaign.content,
    audience: campaign.audience,
    campaignType: campaign.campaignType,
    status: campaign.status,
    recipientCount: campaign.recipientCount,
    scheduledDate: campaign.scheduledDate,
    externalCampaignId: campaign.externalCampaignId,
  };
}

function toDateInputValue(ms: bigint | undefined): string {
  if (ms === undefined) return "";
  const n = Number(ms);
  if (!Number.isFinite(n) || n <= 0) return "";
  const d = new Date(n);
  if (Number.isNaN(d.getTime())) return "";
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function toISO(ms: bigint | undefined): string {
  if (ms === undefined) return "";
  return new Date(Number(ms)).toISOString();
}

function formatDate(ms: bigint | undefined): string {
  if (!ms) return "—";
  const n = Number(ms);
  if (!Number.isFinite(n)) return "—";
  return new Date(n).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function toCsv(result: AudienceExportResult): string {
  const header = ["Name", "Email", "Institution", "Segment"];
  const rows = result.rows.map((r) => [
    r.name,
    r.email,
    r.institutionName,
    AUDIENCE_LABELS[r.segment] ?? r.segment,
  ]);
  const all = [header, ...rows];
  return all
    .map((row) =>
      row
        .map((cell) => {
          const c = String(cell ?? "");
          if (c.includes(",") || c.includes('"') || c.includes("\n")) {
            return `"${c.replace(/"/g, '""')}"`;
          }
          return c;
        })
        .join(","),
    )
    .join("\n");
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const AUDIENCE_ORDER: AudienceSegment[] = [
  AudienceSegmentEnum.ProspectiveClients,
  AudienceSegmentEnum.CurrentClients,
  AudienceSegmentEnum.FormerClients,
  AudienceSegmentEnum.ProfessionalNetwork,
  AudienceSegmentEnum.MarketingSubscribers,
];

const AUDIENCE_LABELS: Record<AudienceSegment, string> = {
  [AudienceSegmentEnum.ProspectiveClients]: "Prospective Clients",
  [AudienceSegmentEnum.CurrentClients]: "Current Clients",
  [AudienceSegmentEnum.FormerClients]: "Former Clients",
  [AudienceSegmentEnum.ProfessionalNetwork]: "Professional Network",
  [AudienceSegmentEnum.MarketingSubscribers]: "Marketing Subscribers",
};

const CAMPAIGN_TYPE_ORDER: CampaignType[] = [
  CampaignTypeEnum.NewVideoExample,
  CampaignTypeEnum.CaseStudy,
  CampaignTypeEnum.AccessibilityGuidance,
  CampaignTypeEnum.ServiceAnnouncement,
  CampaignTypeEnum.CommunicationPlanningResource,
  CampaignTypeEnum.AnnualVideoUpdateReminder,
  CampaignTypeEnum.SemesterPlanningReminder,
];

const CAMPAIGN_TYPE_LABELS: Record<CampaignType, string> = {
  [CampaignTypeEnum.NewVideoExample]: "New Video Example",
  [CampaignTypeEnum.CaseStudy]: "Case Study",
  [CampaignTypeEnum.AccessibilityGuidance]: "Accessibility Guidance",
  [CampaignTypeEnum.ServiceAnnouncement]: "Service Announcement",
  [CampaignTypeEnum.CommunicationPlanningResource]:
    "Communication Planning Resource",
  [CampaignTypeEnum.AnnualVideoUpdateReminder]: "Annual Video Update Reminder",
  [CampaignTypeEnum.SemesterPlanningReminder]: "Semester Planning Reminder",
};

const CAMPAIGN_STATUS_ORDER: CampaignStatus[] = [
  CampaignStatusEnum.Draft,
  CampaignStatusEnum.Ready,
  CampaignStatusEnum.Scheduled,
  CampaignStatusEnum.Sent,
  CampaignStatusEnum.Archived,
];

const CAMPAIGN_STATUS_LABELS: Record<CampaignStatus, string> = {
  [CampaignStatusEnum.Draft]: "Draft",
  [CampaignStatusEnum.Ready]: "Ready",
  [CampaignStatusEnum.Scheduled]: "Scheduled",
  [CampaignStatusEnum.Sent]: "Sent",
  [CampaignStatusEnum.Archived]: "Archived",
};
