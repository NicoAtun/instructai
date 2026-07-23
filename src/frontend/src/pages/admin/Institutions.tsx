import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import {
  FilterBar,
  FilterField,
  SearchFilter,
} from "@/components/admin/FilterBar";
import { StatusBadge } from "@/components/admin/StatusBadge";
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
  useCreateInstitution,
  useInstitutions,
} from "@/hooks/useQueries";
import { InstitutionType } from "@/types";
import type { Institution, InstitutionInput } from "@/types";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  Building2,
  Loader2,
  MapPin,
  Plus,
  Search,
} from "lucide-react";
import { useMemo, useState } from "react";

/**
 * Admin institutions list. Lists every institution with search, type filter,
 * and active-client filter. Each row links to the institution detail page.
 * The "New Institution" button opens a create dialog.
 */
export function Institutions() {
  const { data, isLoading, isError, refetch, isFetching } = useInstitutions();
  const contactsQuery = useContacts();
  const institutions = data ?? [];
  const contacts = contactsQuery.data ?? [];

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<InstitutionType | "all">("all");
  const [activeFilter, setActiveFilter] = useState<
    "all" | "active" | "inactive"
  >("all");

  // Map institution id -> contact count for the table column.
  const contactCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const contact of contacts) {
      const key = contact.institutionId.toString();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  }, [contacts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return institutions.filter((inst) => {
      if (q) {
        const haystack = [inst.name, inst.location, inst.website, inst.notes]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (typeFilter !== "all" && inst.institutionType !== typeFilter)
        return false;
      if (activeFilter === "active" && !inst.activeClient) return false;
      if (activeFilter === "inactive" && inst.activeClient) return false;
      return true;
    });
  }, [institutions, search, typeFilter, activeFilter]);

  const hasFilters =
    search.trim() !== "" || typeFilter !== "all" || activeFilter !== "all";

  function clearFilters() {
    setSearch("");
    setTypeFilter("all");
    setActiveFilter("all");
  }

  const navigate = useNavigate();

  const columns: DataTableColumn<Institution>[] = [
    {
      header: "Institution",
      cell: (row) => (
        <Link
          to="/admin/institutions/$id"
          params={{ id: row.id.toString() }}
          className="font-medium text-foreground transition-smooth hover:text-accent hover:underline"
          data-ocid={`admin.institutions.link.${row.id}`}
          onClick={(e) => e.stopPropagation()}
        >
          {row.name || "Unnamed institution"}
        </Link>
      ),
    },
    {
      header: "Type",
      cell: (row) => (
        <StatusBadge tone="info" dataOcid={`admin.institutions.type.${row.id}`}>
          {INSTITUTION_TYPE_LABELS[row.institutionType] ?? row.institutionType}
        </StatusBadge>
      ),
    },
    {
      header: "Location",
      cell: (row) =>
        row.location ? (
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <MapPin className="size-3.5 text-muted-foreground/70" aria-hidden />
            {row.location}
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      header: "Client status",
      cell: (row) =>
        row.activeClient ? (
          <StatusBadge
            tone="success"
            dataOcid={`admin.institutions.status.${row.id}`}
          >
            Active client
          </StatusBadge>
        ) : (
          <StatusBadge
            tone="muted"
            dataOcid={`admin.institutions.status.${row.id}`}
          >
            Inactive
          </StatusBadge>
        ),
    },
    {
      header: "Contacts",
      numeric: true,
      cell: (row) => (
        <span className="text-tabular text-muted-foreground">
          {contactCounts.get(row.id.toString()) ?? 0}
        </span>
      ),
    },
    {
      header: "Current projects",
      numeric: true,
      cell: (row) => (
        <span className="text-tabular text-muted-foreground">
          {row.currentProjectIds.length}
        </span>
      ),
    },
  ];

  return (
    <section
      className="container py-8 sm:py-10"
      data-ocid="admin.institutions.page"
    >
      <div className="mx-auto max-w-6xl space-y-8">
        <AdminPageHeader
          eyebrow="Administration"
          title="Institutions"
          description="Universities and colleges you work with across InstructAI engagements."
          icon={Building2}
          actions={<CreateInstitutionButton />}
        />

        {isLoading ? (
          <InstitutionsSkeleton />
        ) : isError ? (
          <InstitutionsError
            onRetry={() => refetch()}
            isFetching={isFetching}
          />
        ) : institutions.length === 0 ? (
          <EmptyState
            icon={Building2}
            headline="No institutions yet"
            description="Institutions created from converted leads will appear here."
            dataOcid="admin.institutions.empty_state"
          />
        ) : (
          <div className="space-y-5">
            <FilterBar
              onClear={clearFilters}
              hasFilters={hasFilters}
              dataOcid="admin.institutions.filter_bar"
            >
              <SearchFilter
                id="institution-search"
                label="Search"
                placeholder="Name, location, or website"
                value={search}
                onChange={setSearch}
                dataOcid="admin.institutions.input.search"
              />
              <FilterField id="institution-type" label="Institution type">
                <Select
                  value={typeFilter}
                  onValueChange={(v) =>
                    setTypeFilter(v === "all" ? "all" : (v as InstitutionType))
                  }
                >
                  <SelectTrigger
                    id="institution-type"
                    className="w-full"
                    data-ocid="admin.institutions.select.type"
                  >
                    <SelectValue placeholder="All types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All types</SelectItem>
                    {INSTITUTION_TYPE_ORDER.map((t) => (
                      <SelectItem key={t} value={t}>
                        {INSTITUTION_TYPE_LABELS[t]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FilterField>
              <FilterField id="institution-active" label="Client status">
                <Select
                  value={activeFilter}
                  onValueChange={(v) =>
                    setActiveFilter(
                      v === "active" || v === "inactive" ? v : "all",
                    )
                  }
                >
                  <SelectTrigger
                    id="institution-active"
                    className="w-full"
                    data-ocid="admin.institutions.select.active"
                  >
                    <SelectValue placeholder="All statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    <SelectItem value="active">Active clients</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </FilterField>
            </FilterBar>

            <div
              className="flex items-center justify-between text-sm text-muted-foreground"
              data-ocid="admin.institutions.count"
            >
              <span>
                {filtered.length} of {institutions.length}{" "}
                {institutions.length === 1 ? "institution" : "institutions"}
              </span>
            </div>

            {filtered.length === 0 ? (
              <EmptyState
                icon={Search}
                headline="No institutions match your filters"
                description="Try adjusting the search or filter criteria."
                actionLabel="Clear filters"
                onAction={clearFilters}
                actionDataOcid="admin.institutions.empty_filtered.clear_button"
                dataOcid="admin.institutions.empty_filtered_state"
              />
            ) : (
              <DataTable
                columns={columns}
                rows={filtered}
                getRowKey={(row) => row.id.toString()}
                onRowClick={(row) =>
                  navigate({
                    to: "/admin/institutions/$id",
                    params: { id: row.id.toString() },
                  })
                }
                caption="Institutions"
                dataOcid="admin.institutions.table"
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Create institution dialog
// ---------------------------------------------------------------------------

function CreateInstitutionButton() {
  const createInstitution = useCreateInstitution();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<InstitutionInput>(EMPTY_INSTITUTION_INPUT);

  function reset() {
    setForm(EMPTY_INSTITUTION_INPUT);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.name.trim()) return;
    createInstitution.mutate(form, {
      onSuccess: (created) => {
        setOpen(false);
        reset();
        navigate({
          to: "/admin/institutions/$id",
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
        <Button
          type="button"
          size="sm"
          data-ocid="admin.institutions.new_button"
        >
          <Plus className="size-4" aria-hidden />
          New Institution
        </Button>
      </DialogTrigger>
      <DialogContent data-ocid="admin.institutions.create_dialog">
        <DialogHeader>
          <DialogTitle>New institution</DialogTitle>
          <DialogDescription>
            Add a university or college to your client roster.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit}
          className="space-y-4"
          data-ocid="admin.institutions.create_form"
        >
          <div className="space-y-1.5">
            <Label htmlFor="new-inst-name" className="text-xs font-medium">
              Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="new-inst-name"
              type="text"
              required
              placeholder="e.g. State University"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              data-ocid="admin.institutions.create.input.name"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="new-inst-type" className="text-xs font-medium">
                Institution type
              </Label>
              <Select
                value={form.institutionType}
                onValueChange={(v) =>
                  setForm({ ...form, institutionType: v as InstitutionType })
                }
              >
                <SelectTrigger
                  id="new-inst-type"
                  className="w-full"
                  data-ocid="admin.institutions.create.select.type"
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
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="new-inst-location"
                className="text-xs font-medium"
              >
                Location
              </Label>
              <Input
                id="new-inst-location"
                type="text"
                placeholder="City, State"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                data-ocid="admin.institutions.create.input.location"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="new-inst-website" className="text-xs font-medium">
              Website
            </Label>
            <Input
              id="new-inst-website"
              type="url"
              placeholder="https://"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              data-ocid="admin.institutions.create.input.website"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="new-inst-notes" className="text-xs font-medium">
              Notes
            </Label>
            <Textarea
              id="new-inst-notes"
              rows={3}
              placeholder="Internal context about this institution…"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              data-ocid="admin.institutions.create.input.notes"
            />
          </div>
          <div className="flex items-center gap-2">
            <label
              htmlFor="new-inst-active"
              className="text-xs font-medium text-muted-foreground"
            >
              <input
                id="new-inst-active"
                type="checkbox"
                className="mr-2"
                checked={form.activeClient}
                onChange={(e) =>
                  setForm({ ...form, activeClient: e.target.checked })
                }
                data-ocid="admin.institutions.create.input.active"
              />
              Mark as active client
            </label>
          </div>
          {createInstitution.isError && (
            <p
              className="text-xs text-destructive"
              data-ocid="admin.institutions.create.error"
            >
              Could not create institution. Please try again.
            </p>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOpen(false)}
              data-ocid="admin.institutions.create.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={!form.name.trim() || createInstitution.isPending}
              data-ocid="admin.institutions.create.submit_button"
            >
              {createInstitution.isPending ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <Plus className="size-4" aria-hidden />
              )}
              Create institution
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const EMPTY_INSTITUTION_INPUT: InstitutionInput = {
  name: "",
  institutionType: InstitutionType.University,
  location: "",
  website: "",
  activeClient: false,
  notes: "",
};

const INSTITUTION_TYPE_ORDER: InstitutionType[] = [
  InstitutionType.University,
  InstitutionType.College,
  InstitutionType.CommunityCollege,
  InstitutionType.ResearchInstitute,
  InstitutionType.GovernmentAgency,
  InstitutionType.Nonprofit,
  InstitutionType.K12,
  InstitutionType.Other,
];

const INSTITUTION_TYPE_LABELS: Record<InstitutionType, string> = {
  [InstitutionType.University]: "University",
  [InstitutionType.College]: "College",
  [InstitutionType.CommunityCollege]: "Community College",
  [InstitutionType.ResearchInstitute]: "Research Institute",
  [InstitutionType.GovernmentAgency]: "Government Agency",
  [InstitutionType.Nonprofit]: "Nonprofit",
  [InstitutionType.K12]: "K-12",
  [InstitutionType.Other]: "Other",
};

// ---------------------------------------------------------------------------
// Loading / error states
// ---------------------------------------------------------------------------

function InstitutionsSkeleton() {
  return (
    <div
      className="space-y-3 rounded-lg border border-border p-4"
      data-ocid="admin.institutions.loading_state"
    >
      {Array.from({ length: 5 }).map((_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static loading skeleton
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  );
}

function InstitutionsError({
  onRetry,
  isFetching,
}: {
  onRetry: () => void;
  isFetching: boolean;
}) {
  return (
    <div
      className="flex flex-col items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4"
      data-ocid="admin.institutions.error_state"
      role="alert"
    >
      <div className="flex items-center gap-2 text-destructive">
        <AlertTriangle className="size-4" aria-hidden />
        <p className="text-sm font-medium">Could not load institutions</p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        disabled={isFetching}
        className="text-sm font-medium text-accent transition-smooth hover:underline disabled:opacity-50"
        data-ocid="admin.institutions.retry_button"
      >
        {isFetching ? "Retrying…" : "Retry"}
      </button>
    </div>
  );
}
