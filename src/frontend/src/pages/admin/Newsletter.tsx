import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import {
  FilterBar,
  FilterField,
  SearchFilter,
} from "@/components/admin/FilterBar";
import { type BadgeTone, StatusBadge } from "@/components/admin/StatusBadge";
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
import { Textarea } from "@/components/ui/textarea";
import { useCampaigns, useCreateCampaign } from "@/hooks/useQueries";
import type { NewsletterCampaign, NewsletterCampaignInput } from "@/types";
import { AudienceSegment, CampaignStatus, CampaignType } from "@/types";
import { Link, useNavigate } from "@tanstack/react-router";
import { Loader2, Megaphone, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";

/**
 * Admin newsletter campaigns list. Shows every campaign with search by title,
 * filter by status and audience segment, and a dense table linking each row to
 * its detail/edit page. Recipient counts and dates use tabular-nums alignment.
 * The "New Campaign" button opens a create dialog.
 */
export function Newsletter() {
  const { data, isLoading } = useCampaigns();
  const campaigns = data ?? [];

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<CampaignStatus | "all">(
    "all",
  );
  const [audienceFilter, setAudienceFilter] = useState<AudienceSegment | "all">(
    "all",
  );

  const filteredCampaigns = useMemo(() => {
    const q = search.trim().toLowerCase();
    return campaigns.filter((c) => {
      if (q && !c.title.toLowerCase().includes(q)) return false;
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (audienceFilter !== "all" && c.audience !== audienceFilter)
        return false;
      return true;
    });
  }, [campaigns, search, statusFilter, audienceFilter]);

  const hasFilters =
    search.trim() !== "" || statusFilter !== "all" || audienceFilter !== "all";

  function clearFilters() {
    setSearch("");
    setStatusFilter("all");
    setAudienceFilter("all");
  }

  const columns: DataTableColumn<NewsletterCampaign>[] = [
    {
      header: "Title",
      width: "w-[28%]",
      cell: (c) => (
        <Link
          to="/admin/newsletter/$id"
          params={{ id: c.id.toString() }}
          className="font-medium text-foreground transition-smooth hover:text-accent hover:underline"
          data-ocid={`admin.newsletter.link.${c.id}`}
        >
          {c.title || "Untitled campaign"}
        </Link>
      ),
    },
    {
      header: "Type",
      width: "w-[16%]",
      cell: (c) => (
        <StatusBadge tone="neutral" dataOcid={`admin.newsletter.type.${c.id}`}>
          {CAMPAIGN_TYPE_LABELS[c.campaignType]}
        </StatusBadge>
      ),
    },
    {
      header: "Audience",
      width: "w-[16%]",
      cell: (c) => (
        <StatusBadge tone="info" dataOcid={`admin.newsletter.audience.${c.id}`}>
          {AUDIENCE_LABELS[c.audience]}
        </StatusBadge>
      ),
    },
    {
      header: "Status",
      width: "w-[12%]",
      cell: (c) => (
        <StatusBadge
          tone={STATUS_TONES[c.status]}
          dataOcid={`admin.newsletter.status.${c.id}`}
        >
          {CAMPAIGN_STATUS_LABELS[c.status]}
        </StatusBadge>
      ),
    },
    {
      header: "Scheduled",
      width: "w-[12%]",
      numeric: true,
      cell: (c) =>
        c.scheduledDate ? (
          <time
            dateTime={new Date(Number(c.scheduledDate)).toISOString()}
            className="text-muted-foreground"
          >
            {new Date(Number(c.scheduledDate)).toLocaleDateString(undefined, {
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
      header: "Sent",
      width: "w-[12%]",
      numeric: true,
      cell: (c) =>
        c.sentDate ? (
          <time
            dateTime={new Date(Number(c.sentDate)).toISOString()}
            className="text-muted-foreground"
          >
            {new Date(Number(c.sentDate)).toLocaleDateString(undefined, {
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
      header: "Recipients",
      width: "w-[10%]",
      numeric: true,
      cell: (c) => (
        <span className="text-muted-foreground">
          {Number(c.recipientCount).toLocaleString()}
        </span>
      ),
    },
  ];

  return (
    <section
      className="container py-8 sm:py-10"
      data-ocid="admin.newsletter.page"
    >
      <div className="mx-auto max-w-7xl space-y-8">
        <AdminPageHeader
          eyebrow="Administration"
          title="Newsletter Campaigns"
          description="Marketing campaigns sent to contacts with marketing consent. Drafts, audience exports, and external campaign links are supported even without an email provider."
          icon={Megaphone}
          actions={<CreateCampaignButton />}
        />

        {isLoading ? (
          <div
            className="rounded-lg border border-border bg-secondary/30 p-12 text-center text-sm text-muted-foreground"
            data-ocid="admin.newsletter.loading_state"
          >
            Loading campaigns…
          </div>
        ) : campaigns.length === 0 ? (
          <EmptyState
            icon={Megaphone}
            headline="No campaigns yet"
            description="Newsletter campaigns created for marketing-consent contacts will appear here."
            dataOcid="admin.newsletter.empty_state"
          />
        ) : (
          <div className="space-y-5">
            <FilterBar
              hasFilters={hasFilters}
              onClear={clearFilters}
              dataOcid="admin.newsletter.filter_bar"
            >
              <SearchFilter
                id="newsletter-search"
                label="Search by title"
                placeholder="Campaign title…"
                value={search}
                onChange={setSearch}
                dataOcid="admin.newsletter.input.search"
              />
              <FilterField id="newsletter-status" label="Status">
                <Select
                  value={statusFilter}
                  onValueChange={(v) =>
                    setStatusFilter(v === "all" ? "all" : (v as CampaignStatus))
                  }
                >
                  <SelectTrigger
                    id="newsletter-status"
                    className="w-full"
                    data-ocid="admin.newsletter.select.status"
                  >
                    <SelectValue placeholder="All statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    {CAMPAIGN_STATUS_ORDER.map((s) => (
                      <SelectItem key={s} value={s}>
                        {CAMPAIGN_STATUS_LABELS[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FilterField>
              <FilterField id="newsletter-audience" label="Audience segment">
                <Select
                  value={audienceFilter}
                  onValueChange={(v) =>
                    setAudienceFilter(
                      v === "all" ? "all" : (v as AudienceSegment),
                    )
                  }
                >
                  <SelectTrigger
                    id="newsletter-audience"
                    className="w-full"
                    data-ocid="admin.newsletter.select.audience"
                  >
                    <SelectValue placeholder="All segments" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All segments</SelectItem>
                    {AUDIENCE_ORDER.map((s) => (
                      <SelectItem key={s} value={s}>
                        {AUDIENCE_LABELS[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FilterField>
            </FilterBar>

            {filteredCampaigns.length === 0 ? (
              <EmptyState
                icon={Search}
                headline="No campaigns match your filters"
                description="Try adjusting the search or filter criteria."
                actionLabel="Clear filters"
                onAction={clearFilters}
                actionDataOcid="admin.newsletter.empty_filtered_clear_button"
                dataOcid="admin.newsletter.empty_filtered_state"
              />
            ) : (
              <DataTable
                columns={columns}
                rows={filteredCampaigns}
                getRowKey={(c) => c.id.toString()}
                dataOcid="admin.newsletter.table"
                caption="Newsletter campaigns"
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Create campaign dialog
// ---------------------------------------------------------------------------

function CreateCampaignButton() {
  const createCampaign = useCreateCampaign();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [form, setForm] =
    useState<NewsletterCampaignInput>(EMPTY_CAMPAIGN_INPUT);

  function reset() {
    setForm(EMPTY_CAMPAIGN_INPUT);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.title.trim() || !form.subject.trim()) return;
    createCampaign.mutate(form, {
      onSuccess: (created) => {
        setOpen(false);
        reset();
        navigate({
          to: "/admin/newsletter/$id",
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
        <Button type="button" size="sm" data-ocid="admin.newsletter.new_button">
          <Plus className="size-4" aria-hidden />
          New Campaign
        </Button>
      </DialogTrigger>
      <DialogContent data-ocid="admin.newsletter.create_dialog">
        <DialogHeader>
          <DialogTitle>New campaign</DialogTitle>
          <DialogDescription>
            Draft a newsletter campaign. Content and scheduling can be edited on
            the campaign detail page.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit}
          className="space-y-4"
          data-ocid="admin.newsletter.create_form"
        >
          <div className="space-y-1.5">
            <Label htmlFor="new-campaign-title" className="text-xs font-medium">
              Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="new-campaign-title"
              type="text"
              required
              placeholder="e.g. Fall semester planning reminder"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              data-ocid="admin.newsletter.create.input.title"
            />
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="new-campaign-subject"
              className="text-xs font-medium"
            >
              Subject <span className="text-destructive">*</span>
            </Label>
            <Input
              id="new-campaign-subject"
              type="text"
              required
              placeholder="Email subject line"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              data-ocid="admin.newsletter.create.input.subject"
            />
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="new-campaign-preview"
              className="text-xs font-medium"
            >
              Preview text
            </Label>
            <Textarea
              id="new-campaign-preview"
              rows={2}
              placeholder="Short preview shown in the inbox"
              value={form.previewText}
              onChange={(e) =>
                setForm({ ...form, previewText: e.target.value })
              }
              data-ocid="admin.newsletter.create.input.preview"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label
                htmlFor="new-campaign-audience"
                className="text-xs font-medium"
              >
                Audience segment
              </Label>
              <Select
                value={form.audience}
                onValueChange={(v) =>
                  setForm({ ...form, audience: v as AudienceSegment })
                }
              >
                <SelectTrigger
                  id="new-campaign-audience"
                  className="w-full"
                  data-ocid="admin.newsletter.create.select.audience"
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
            <div className="space-y-1.5">
              <Label
                htmlFor="new-campaign-type"
                className="text-xs font-medium"
              >
                Campaign type
              </Label>
              <Select
                value={form.campaignType}
                onValueChange={(v) =>
                  setForm({ ...form, campaignType: v as CampaignType })
                }
              >
                <SelectTrigger
                  id="new-campaign-type"
                  className="w-full"
                  data-ocid="admin.newsletter.create.select.type"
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
            </div>
          </div>
          {createCampaign.isError && (
            <p
              className="text-xs text-destructive"
              data-ocid="admin.newsletter.create.error"
            >
              Could not create campaign. Please try again.
            </p>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOpen(false)}
              data-ocid="admin.newsletter.create.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={
                !form.title.trim() ||
                !form.subject.trim() ||
                createCampaign.isPending
              }
              data-ocid="admin.newsletter.create.submit_button"
            >
              {createCampaign.isPending ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <Plus className="size-4" aria-hidden />
              )}
              Create campaign
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ---------------------------------------------------------------------------
// Default campaign input — Draft status, empty content, zero recipients
// ---------------------------------------------------------------------------

const EMPTY_CAMPAIGN_INPUT: NewsletterCampaignInput = {
  title: "",
  subject: "",
  previewText: "",
  content: "",
  audience: AudienceSegment.ProspectiveClients,
  campaignType: CampaignType.NewVideoExample,
  status: CampaignStatus.Draft,
  recipientCount: 0n,
  externalCampaignId: "",
};

// ---------------------------------------------------------------------------
// Label + tone maps
// ---------------------------------------------------------------------------

const AUDIENCE_ORDER: AudienceSegment[] = [
  AudienceSegment.ProspectiveClients,
  AudienceSegment.CurrentClients,
  AudienceSegment.FormerClients,
  AudienceSegment.ProfessionalNetwork,
  AudienceSegment.MarketingSubscribers,
];

const AUDIENCE_LABELS: Record<AudienceSegment, string> = {
  [AudienceSegment.ProspectiveClients]: "Prospective Clients",
  [AudienceSegment.CurrentClients]: "Current Clients",
  [AudienceSegment.FormerClients]: "Former Clients",
  [AudienceSegment.ProfessionalNetwork]: "Professional Network",
  [AudienceSegment.MarketingSubscribers]: "Marketing Subscribers",
};

const CAMPAIGN_TYPE_ORDER: CampaignType[] = [
  CampaignType.NewVideoExample,
  CampaignType.CaseStudy,
  CampaignType.AccessibilityGuidance,
  CampaignType.ServiceAnnouncement,
  CampaignType.CommunicationPlanningResource,
  CampaignType.AnnualVideoUpdateReminder,
  CampaignType.SemesterPlanningReminder,
];

const CAMPAIGN_TYPE_LABELS: Record<CampaignType, string> = {
  [CampaignType.NewVideoExample]: "New Video Example",
  [CampaignType.CaseStudy]: "Case Study",
  [CampaignType.AccessibilityGuidance]: "Accessibility Guidance",
  [CampaignType.ServiceAnnouncement]: "Service Announcement",
  [CampaignType.CommunicationPlanningResource]:
    "Communication Planning Resource",
  [CampaignType.AnnualVideoUpdateReminder]: "Annual Video Update Reminder",
  [CampaignType.SemesterPlanningReminder]: "Semester Planning Reminder",
};

const CAMPAIGN_STATUS_ORDER: CampaignStatus[] = [
  CampaignStatus.Draft,
  CampaignStatus.Ready,
  CampaignStatus.Scheduled,
  CampaignStatus.Sent,
  CampaignStatus.Archived,
];

const CAMPAIGN_STATUS_LABELS: Record<CampaignStatus, string> = {
  [CampaignStatus.Draft]: "Draft",
  [CampaignStatus.Ready]: "Ready",
  [CampaignStatus.Scheduled]: "Scheduled",
  [CampaignStatus.Sent]: "Sent",
  [CampaignStatus.Archived]: "Archived",
};

const STATUS_TONES: Record<CampaignStatus, BadgeTone> = {
  [CampaignStatus.Draft]: "muted",
  [CampaignStatus.Ready]: "info",
  [CampaignStatus.Scheduled]: "warning",
  [CampaignStatus.Sent]: "success",
  [CampaignStatus.Archived]: "muted",
};
