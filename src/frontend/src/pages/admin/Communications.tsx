import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { FilterBar } from "@/components/admin/FilterBar";
import { type BadgeTone, StatusBadge } from "@/components/admin/StatusBadge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
  useCommunications,
  useContacts,
  useCreateCommunication,
  useInstitutions,
  useProjects,
} from "@/hooks/useQueries";
import type {
  CommunicationChannel,
  CommunicationInput,
  CommunicationRecord,
  Contact,
  Institution,
  Project,
} from "@/types";
import { CommunicationChannel as CommunicationChannelEnum } from "@/types";
import { Link } from "@tanstack/react-router";
import {
  CalendarClock,
  CheckCircle2,
  Filter,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Plus,
  Search,
  TriangleAlert,
  Users,
  Video,
} from "lucide-react";
import { useMemo, useState } from "react";

/**
 * Admin communication history. Lists every logged email, call, meeting, and
 * proposal touchpoint with client contacts. Supports search, channel and
 * follow-up filters, and a "Log communication" dialog form that saves new
 * records through useCreateCommunication.
 */
export function Communications() {
  const communications = useCommunications();
  const contacts = useContacts();
  const institutions = useInstitutions();
  const projects = useProjects();

  const records = communications.data ?? [];
  const contactList = contacts.data ?? [];
  const institutionList = institutions.data ?? [];
  const projectList = projects.data ?? [];

  const [search, setSearch] = useState("");
  const [channelFilter, setChannelFilter] = useState<
    CommunicationChannel | "all"
  >("all");
  const [followUpFilter, setFollowUpFilter] = useState<
    "all" | "required" | "completed"
  >("all");
  const [logOpen, setLogOpen] = useState(false);

  const contactById = useMemo(() => {
    const map = new Map<bigint, Contact>();
    for (const c of contactList) map.set(c.id, c);
    return map;
  }, [contactList]);

  const institutionById = useMemo(() => {
    const map = new Map<bigint, Institution>();
    for (const i of institutionList) map.set(i.id, i);
    return map;
  }, [institutionList]);

  const projectById = useMemo(() => {
    const map = new Map<bigint, Project>();
    for (const p of projectList) map.set(p.id, p);
    return map;
  }, [projectList]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((rec) => {
      if (q) {
        const haystack = [rec.subject, rec.summary].join(" ").toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (channelFilter !== "all" && rec.channel !== channelFilter)
        return false;
      if (followUpFilter === "required" && !rec.followUpRequired) return false;
      if (followUpFilter === "completed" && rec.followUpRequired) return false;
      return true;
    });
  }, [records, search, channelFilter, followUpFilter]);

  // Most recent first — backend list order is not guaranteed.
  const sorted = useMemo(
    () => [...filtered].sort((a, b) => Number(b.date) - Number(a.date)),
    [filtered],
  );

  const hasFilters =
    search.trim() !== "" || channelFilter !== "all" || followUpFilter !== "all";

  function clearFilters() {
    setSearch("");
    setChannelFilter("all");
    setFollowUpFilter("all");
  }

  const isLoading =
    communications.isLoading ||
    contacts.isLoading ||
    institutions.isLoading ||
    projects.isLoading;
  const isError =
    communications.isError ||
    contacts.isError ||
    institutions.isError ||
    projects.isError;

  return (
    <section
      className="container py-8 sm:py-10"
      data-ocid="admin.communications.page"
    >
      <div className="mx-auto max-w-7xl space-y-8">
        <AdminPageHeader
          eyebrow="Administration"
          title="Communication History"
          description="Logged emails, calls, meetings, and proposals with client contacts."
          icon={MessageSquare}
          actions={
            <Dialog open={logOpen} onOpenChange={setLogOpen}>
              <DialogTrigger asChild>
                <Button
                  type="button"
                  size="sm"
                  data-ocid="admin.communications.log_button"
                >
                  <Plus className="size-4" aria-hidden />
                  Log Communication
                </Button>
              </DialogTrigger>
              <LogCommunicationDialog
                contacts={contactList}
                institutions={institutionList}
                projects={projectList}
                onClose={() => setLogOpen(false)}
              />
            </Dialog>
          }
        />

        {isLoading ? (
          <CommunicationsSkeleton />
        ) : isError ? (
          <Alert
            variant="destructive"
            data-ocid="admin.communications.error_state"
          >
            <TriangleAlert className="size-4" aria-hidden />
            <AlertTitle>Could not load communications</AlertTitle>
            <AlertDescription className="flex items-center gap-3">
              <span>Something went wrong while fetching the history.</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  void communications.refetch();
                  void contacts.refetch();
                  void institutions.refetch();
                  void projects.refetch();
                }}
                disabled={
                  communications.isFetching ||
                  contacts.isFetching ||
                  institutions.isFetching ||
                  projects.isFetching
                }
                data-ocid="admin.communications.retry_button"
              >
                {communications.isFetching ? "Retrying…" : "Retry"}
              </Button>
            </AlertDescription>
          </Alert>
        ) : records.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            headline="No communications logged"
            description="Logged emails, calls, and meetings with client contacts will appear here."
            actionLabel="Log communication"
            onAction={() => setLogOpen(true)}
            actionDataOcid="admin.communications.empty_log_button"
            dataOcid="admin.communications.empty_state"
          />
        ) : (
          <div className="space-y-5">
            <FilterBar
              onClear={clearFilters}
              hasFilters={hasFilters}
              dataOcid="admin.communications.filters"
            >
              <div className="space-y-1.5">
                <Label
                  htmlFor="comm-search"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Search subject
                </Label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden
                  />
                  <Input
                    id="comm-search"
                    type="search"
                    placeholder="Search subject or summary…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-8"
                    data-ocid="admin.communications.input.search"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="comm-channel"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Channel
                </Label>
                <Select
                  value={channelFilter}
                  onValueChange={(v) =>
                    setChannelFilter(
                      v === "all" ? "all" : (v as CommunicationChannel),
                    )
                  }
                >
                  <SelectTrigger
                    id="comm-channel"
                    className="w-full"
                    data-ocid="admin.communications.select.channel"
                  >
                    <SelectValue placeholder="All channels" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All channels</SelectItem>
                    {CHANNEL_ORDER.map((c) => (
                      <SelectItem key={c} value={c}>
                        {CHANNEL_LABELS[c]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="comm-followup"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Follow-up
                </Label>
                <Select
                  value={followUpFilter}
                  onValueChange={(v) =>
                    setFollowUpFilter(
                      v === "all" || v === "required" || v === "completed"
                        ? v
                        : "all",
                    )
                  }
                >
                  <SelectTrigger
                    id="comm-followup"
                    className="w-full"
                    data-ocid="admin.communications.select.followup"
                  >
                    <SelectValue placeholder="All follow-ups" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="required">Follow-up required</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end gap-2 text-xs text-muted-foreground">
                <Filter className="size-4" aria-hidden />
                <span>
                  {sorted.length} of {records.length}{" "}
                  {records.length === 1 ? "entry" : "entries"}
                </span>
              </div>
            </FilterBar>

            {sorted.length === 0 ? (
              <EmptyState
                icon={Search}
                headline="No communications match your filters"
                description="Try adjusting the search or filter criteria."
                actionLabel="Clear filters"
                onAction={clearFilters}
                actionDataOcid="admin.communications.empty_filtered_clear_button"
                dataOcid="admin.communications.empty_filtered_state"
              />
            ) : (
              <CommunicationsTable
                records={sorted}
                contactById={contactById}
                institutionById={institutionById}
                projectById={projectById}
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Table
// ---------------------------------------------------------------------------

const CHANNEL_ORDER: CommunicationChannel[] = [
  CommunicationChannelEnum.Email,
  CommunicationChannelEnum.Phone,
  CommunicationChannelEnum.VideoMeeting,
  CommunicationChannelEnum.InPersonMeeting,
  CommunicationChannelEnum.Proposal,
  CommunicationChannelEnum.Other,
];

const CHANNEL_LABELS: Record<CommunicationChannel, string> = {
  [CommunicationChannelEnum.Email]: "Email",
  [CommunicationChannelEnum.Phone]: "Phone",
  [CommunicationChannelEnum.VideoMeeting]: "Video Meeting",
  [CommunicationChannelEnum.InPersonMeeting]: "In-Person Meeting",
  [CommunicationChannelEnum.Proposal]: "Proposal",
  [CommunicationChannelEnum.Other]: "Other",
};

const CHANNEL_TONES: Record<CommunicationChannel, BadgeTone> = {
  [CommunicationChannelEnum.Email]: "info",
  [CommunicationChannelEnum.Phone]: "neutral",
  [CommunicationChannelEnum.VideoMeeting]: "success",
  [CommunicationChannelEnum.InPersonMeeting]: "success",
  [CommunicationChannelEnum.Proposal]: "warning",
  [CommunicationChannelEnum.Other]: "muted",
};

const CHANNEL_ICONS: Record<CommunicationChannel, typeof Mail> = {
  [CommunicationChannelEnum.Email]: Mail,
  [CommunicationChannelEnum.Phone]: Phone,
  [CommunicationChannelEnum.VideoMeeting]: Video,
  [CommunicationChannelEnum.InPersonMeeting]: Users,
  [CommunicationChannelEnum.Proposal]: MessageSquare,
  [CommunicationChannelEnum.Other]: MessageSquare,
};

interface CommunicationsTableProps {
  records: CommunicationRecord[];
  contactById: Map<bigint, Contact>;
  institutionById: Map<bigint, Institution>;
  projectById: Map<bigint, Project>;
}

function CommunicationsTable({
  records,
  contactById,
  institutionById,
  projectById,
}: CommunicationsTableProps) {
  return (
    <DataTable
      dataOcid="admin.communications.table"
      caption="Logged communications with client contacts"
      rows={records}
      getRowKey={(rec, index) => rec.id?.toString() ?? String(index)}
      columns={[
        {
          header: "Date",
          width: "w-40",
          cell: (rec) => {
            const ms = Number(rec.date);
            if (!ms || Number.isNaN(ms)) {
              return <span className="text-muted-foreground">—</span>;
            }
            const date = new Date(ms);
            return (
              <time
                dateTime={date.toISOString()}
                className="text-tabular text-foreground"
              >
                {date.toLocaleString(undefined, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </time>
            );
          },
        },
        {
          header: "Channel",
          width: "w-36",
          cell: (rec) => {
            const Icon = CHANNEL_ICONS[rec.channel];
            return (
              <StatusBadge
                tone={CHANNEL_TONES[rec.channel]}
                dataOcid={`admin.communications.channel.${rec.channel.toLowerCase()}`}
              >
                <Icon className="size-3.5" aria-hidden />
                {CHANNEL_LABELS[rec.channel]}
              </StatusBadge>
            );
          },
        },
        {
          header: "Subject",
          cell: (rec) => (
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground">
                {rec.subject || "—"}
              </p>
              {rec.summary && (
                <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                  {rec.summary}
                </p>
              )}
            </div>
          ),
        },
        {
          header: "Contact",
          width: "w-44",
          cell: (rec) => {
            if (rec.contactId === undefined || rec.contactId === null) {
              return <span className="text-muted-foreground">—</span>;
            }
            const contact = contactById.get(rec.contactId);
            if (!contact) {
              return (
                <span className="text-muted-foreground">Unknown contact</span>
              );
            }
            return (
              <Link
                to="/admin/contacts/$id"
                params={{ id: rec.contactId.toString() }}
                className="inline-flex min-w-0 items-center gap-1.5 text-accent transition-smooth hover:underline"
                data-ocid="admin.communications.contact_link"
              >
                <span className="truncate">{contact.name || "Unnamed"}</span>
              </Link>
            );
          },
        },
        {
          header: "Institution",
          width: "w-44",
          cell: (rec) => {
            const instId =
              rec.institutionId ??
              (rec.contactId !== undefined && rec.contactId !== null
                ? contactById.get(rec.contactId)?.institutionId
                : undefined);
            if (instId === undefined || instId === null) {
              return <span className="text-muted-foreground">—</span>;
            }
            const institution = institutionById.get(instId);
            if (!institution) {
              return (
                <span className="text-muted-foreground">
                  Unknown institution
                </span>
              );
            }
            return (
              <Link
                to="/admin/institutions/$id"
                params={{ id: instId.toString() }}
                className="inline-flex min-w-0 items-center gap-1.5 text-accent transition-smooth hover:underline"
                data-ocid="admin.communications.institution_link"
              >
                <span className="truncate">{institution.name || "—"}</span>
              </Link>
            );
          },
        },
        {
          header: "Project",
          width: "w-44",
          cell: (rec) => {
            if (
              rec.relatedProjectId === undefined ||
              rec.relatedProjectId === null
            ) {
              return <span className="text-muted-foreground">—</span>;
            }
            const project = projectById.get(rec.relatedProjectId);
            if (!project) {
              return (
                <span className="text-muted-foreground">Unknown project</span>
              );
            }
            return (
              <Link
                to="/admin/projects/$id"
                params={{ id: rec.relatedProjectId.toString() }}
                className="inline-flex min-w-0 items-center gap-1.5 text-accent transition-smooth hover:underline"
                data-ocid="admin.communications.project_link"
              >
                <span className="truncate">{project.title || "—"}</span>
              </Link>
            );
          },
        },
        {
          header: "Follow-up",
          width: "w-40",
          cell: (rec) => <FollowUpIndicator rec={rec} />,
        },
      ]}
    />
  );
}

function FollowUpIndicator({ rec }: { rec: CommunicationRecord }) {
  if (!rec.followUpRequired) {
    return (
      <StatusBadge
        tone="success"
        dataOcid="admin.communications.followup.completed"
      >
        <CheckCircle2 className="size-3.5" aria-hidden />
        Completed
      </StatusBadge>
    );
  }
  const now = Date.now();
  const dueMs = rec.followUpDate ? Number(rec.followUpDate) : null;
  const approaching =
    dueMs !== null && !Number.isNaN(dueMs) && dueMs <= now + 7 * 86_400_000;
  return (
    <StatusBadge
      tone={approaching ? "warning" : "neutral"}
      dataOcid={
        approaching
          ? "admin.communications.followup.due_soon"
          : "admin.communications.followup.required"
      }
    >
      <CalendarClock className="size-3.5" aria-hidden />
      {approaching ? "Due soon" : "Required"}
    </StatusBadge>
  );
}

// ---------------------------------------------------------------------------
// Log communication dialog
// ---------------------------------------------------------------------------

interface LogCommunicationDialogProps {
  contacts: Contact[];
  institutions: Institution[];
  projects: Project[];
  onClose: () => void;
}

function LogCommunicationDialog({
  contacts,
  institutions,
  projects,
  onClose,
}: LogCommunicationDialogProps) {
  const createCommunication = useCreateCommunication();

  const today = new Date().toISOString().slice(0, 10);

  const [contactId, setContactId] = useState<string>("");
  const [institutionId, setInstitutionId] = useState<string>("");
  const [relatedLeadId, setRelatedLeadId] = useState<string>("");
  const [relatedProjectId, setRelatedProjectId] = useState<string>("");
  const [channel, setChannel] = useState<CommunicationChannel>(
    CommunicationChannelEnum.Email,
  );
  const [subject, setSubject] = useState("");
  const [summary, setSummary] = useState("");
  const [date, setDate] = useState(today);
  const [followUpRequired, setFollowUpRequired] = useState(false);
  const [followUpDate, setFollowUpDate] = useState("");

  // Auto-fill institution from the selected contact.
  const selectedContact = contactId
    ? contacts.find((c) => c.id.toString() === contactId)
    : undefined;
  const effectiveInstitutionId =
    institutionId ||
    (selectedContact ? selectedContact.institutionId.toString() : "");

  const sortedContacts = useMemo(
    () => [...contacts].sort((a, b) => a.name.localeCompare(b.name)),
    [contacts],
  );
  const sortedInstitutions = useMemo(
    () => [...institutions].sort((a, b) => a.name.localeCompare(b.name)),
    [institutions],
  );
  const sortedProjects = useMemo(
    () => [...projects].sort((a, b) => a.title.localeCompare(b.title)),
    [projects],
  );

  const canSubmit =
    subject.trim() !== "" &&
    date !== "" &&
    (!followUpRequired || followUpDate !== "") &&
    !createCommunication.isPending;

  function resetForm() {
    setContactId("");
    setInstitutionId("");
    setRelatedLeadId("");
    setRelatedProjectId("");
    setChannel(CommunicationChannelEnum.Email);
    setSubject("");
    setSummary("");
    setDate(today);
    setFollowUpRequired(false);
    setFollowUpDate("");
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canSubmit) return;

    const dateMs = Date.parse(date);
    if (Number.isNaN(dateMs)) return;

    const followUpMs =
      followUpRequired && followUpDate ? Date.parse(followUpDate) : null;

    const input: CommunicationInput = {
      date: BigInt(dateMs),
      channel,
      subject: subject.trim(),
      summary: summary.trim(),
      followUpRequired,
      followUpDate:
        followUpRequired && followUpMs !== null && !Number.isNaN(followUpMs)
          ? BigInt(followUpMs)
          : undefined,
      contactId: contactId ? BigInt(contactId) : undefined,
      institutionId: effectiveInstitutionId
        ? BigInt(effectiveInstitutionId)
        : undefined,
      relatedLeadId: relatedLeadId.trim()
        ? BigInt(relatedLeadId.trim())
        : undefined,
      relatedProjectId: relatedProjectId ? BigInt(relatedProjectId) : undefined,
    };

    createCommunication.mutate(input, {
      onSuccess: () => {
        resetForm();
        onClose();
      },
    });
  }

  return (
    <DialogContent
      className="sm:max-w-2xl"
      data-ocid="admin.communications.log_dialog"
    >
      <DialogHeader>
        <DialogTitle>Log communication</DialogTitle>
        <DialogDescription>
          Record an email, call, meeting, or proposal touchpoint with a client
          contact.
        </DialogDescription>
      </DialogHeader>

      <form
        onSubmit={handleSubmit}
        className="space-y-4"
        data-ocid="admin.communications.log_form"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label
              htmlFor="comm-log-contact"
              className="text-xs font-medium text-muted-foreground"
            >
              Contact
            </Label>
            <Select
              value={contactId}
              onValueChange={(v) => {
                setContactId(v === "__none" ? "" : v);
                // Reset explicit institution override when contact changes so
                // the auto-fill from the contact takes effect again.
                setInstitutionId("");
              }}
            >
              <SelectTrigger
                id="comm-log-contact"
                className="w-full"
                data-ocid="admin.communications.log.select.contact"
              >
                <SelectValue placeholder="Select contact" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none">No contact</SelectItem>
                {sortedContacts.map((c) => (
                  <SelectItem key={c.id.toString()} value={c.id.toString()}>
                    {c.name || "Unnamed"}
                    {c.email ? ` · ${c.email}` : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="comm-log-institution"
              className="text-xs font-medium text-muted-foreground"
            >
              Institution
              {selectedContact && !institutionId && (
                <span className="ml-1 text-muted-foreground/70">
                  (auto-filled from contact)
                </span>
              )}
            </Label>
            <Select
              value={effectiveInstitutionId}
              onValueChange={(v) => setInstitutionId(v === "__none" ? "" : v)}
            >
              <SelectTrigger
                id="comm-log-institution"
                className="w-full"
                data-ocid="admin.communications.log.select.institution"
              >
                <SelectValue placeholder="Select institution" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none">No institution</SelectItem>
                {sortedInstitutions.map((i) => (
                  <SelectItem key={i.id.toString()} value={i.id.toString()}>
                    {i.name || "Unnamed"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="comm-log-lead"
              className="text-xs font-medium text-muted-foreground"
            >
              Related lead (optional)
            </Label>
            <Input
              id="comm-log-lead"
              type="number"
              inputMode="numeric"
              placeholder="Lead ID"
              value={relatedLeadId}
              onChange={(e) => setRelatedLeadId(e.target.value)}
              data-ocid="admin.communications.log.input.lead"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="comm-log-project"
              className="text-xs font-medium text-muted-foreground"
            >
              Related project (optional)
            </Label>
            <Select
              value={relatedProjectId}
              onValueChange={(v) =>
                setRelatedProjectId(v === "__none" ? "" : v)
              }
            >
              <SelectTrigger
                id="comm-log-project"
                className="w-full"
                data-ocid="admin.communications.log.select.project"
              >
                <SelectValue placeholder="Select project" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none">No project</SelectItem>
                {sortedProjects.map((p) => (
                  <SelectItem key={p.id.toString()} value={p.id.toString()}>
                    {p.title || "Untitled"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="comm-log-channel"
              className="text-xs font-medium text-muted-foreground"
            >
              Channel
            </Label>
            <Select
              value={channel}
              onValueChange={(v) => setChannel(v as CommunicationChannel)}
            >
              <SelectTrigger
                id="comm-log-channel"
                className="w-full"
                data-ocid="admin.communications.log.select.channel"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CHANNEL_ORDER.map((c) => (
                  <SelectItem key={c} value={c}>
                    {CHANNEL_LABELS[c]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="comm-log-date"
              className="text-xs font-medium text-muted-foreground"
            >
              Date
            </Label>
            <Input
              id="comm-log-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              data-ocid="admin.communications.log.input.date"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="comm-log-subject"
            className="text-xs font-medium text-muted-foreground"
          >
            Subject
          </Label>
          <Input
            id="comm-log-subject"
            type="text"
            placeholder="Brief subject line"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
            data-ocid="admin.communications.log.input.subject"
          />
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="comm-log-summary"
            className="text-xs font-medium text-muted-foreground"
          >
            Summary
          </Label>
          <Textarea
            id="comm-log-summary"
            placeholder="What was discussed, decided, or sent…"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            rows={4}
            data-ocid="admin.communications.log.input.summary"
          />
        </div>

        <div className="space-y-3 rounded-md border border-border bg-secondary/30 p-3">
          <div className="flex items-center gap-2">
            <Checkbox
              id="comm-log-followup"
              checked={followUpRequired}
              onCheckedChange={(v) => setFollowUpRequired(v === true)}
              data-ocid="admin.communications.log.checkbox.followup"
            />
            <Label
              htmlFor="comm-log-followup"
              className="text-sm font-medium text-foreground"
            >
              Follow-up required
            </Label>
          </div>
          {followUpRequired && (
            <div className="space-y-1.5 pl-6">
              <Label
                htmlFor="comm-log-followup-date"
                className="text-xs font-medium text-muted-foreground"
              >
                Follow-up date
              </Label>
              <Input
                id="comm-log-followup-date"
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                required={followUpRequired}
                data-ocid="admin.communications.log.input.followup_date"
              />
            </div>
          )}
        </div>

        {createCommunication.isError && (
          <Alert
            variant="destructive"
            data-ocid="admin.communications.log.error"
          >
            <TriangleAlert className="size-4" aria-hidden />
            <AlertDescription>Could not save communication.</AlertDescription>
          </Alert>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              resetForm();
              onClose();
            }}
            disabled={createCommunication.isPending}
            data-ocid="admin.communications.log.cancel_button"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={!canSubmit}
            data-ocid="admin.communications.log.submit_button"
          >
            {createCommunication.isPending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <Plus className="size-4" aria-hidden />
            )}
            Save communication
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

// ---------------------------------------------------------------------------
// Loading state
// ---------------------------------------------------------------------------

function CommunicationsSkeleton() {
  return (
    <div
      className="space-y-3 rounded-lg border border-border p-4"
      data-ocid="admin.communications.loading_state"
    >
      {Array.from({ length: 5 }).map((_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static loading skeleton, order never changes
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  );
}
