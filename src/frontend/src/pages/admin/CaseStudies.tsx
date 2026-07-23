import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import {
  FilterBar,
  FilterField,
  SearchFilter,
} from "@/components/admin/FilterBar";
import { type BadgeTone, StatusBadge } from "@/components/admin/StatusBadge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useCaseStudiesAdmin,
  useSetCaseStudyPublicationPermission,
  useSetCaseStudyQualifiedResultVerification,
} from "@/hooks/useQueries";
import type {
  CaseStudy,
  ClaimVerificationStatus,
  PermissionStatus,
} from "@/types";
import {
  ClaimVerificationStatus as ClaimVerificationStatusEnum,
  PermissionStatus as PermissionStatusEnum,
} from "@/types";
import { BookOpen, Loader2, Search, TriangleAlert } from "lucide-react";
import { useMemo, useState } from "react";

/**
 * Admin case studies management surface. Lists every case study returned by
 * the admin endpoint (regardless of publication-permission status), shows a
 * distinct text-labelled badge for each of the 6 PermissionStatus variants
 * and each of the 5 ClaimVerificationStatus variants, and provides a Select
 * control per case study to update either status inline.
 */
export function CaseStudies() {
  const caseStudiesQuery = useCaseStudiesAdmin();
  const caseStudies = caseStudiesQuery.data ?? [];

  const [search, setSearch] = useState("");
  const [permissionFilter, setPermissionFilter] = useState<
    PermissionStatus | "all"
  >("all");
  const [verificationFilter, setVerificationFilter] = useState<
    ClaimVerificationStatus | "all"
  >("all");

  const sorted = useMemo(() => {
    return [...caseStudies].sort((a, b) => {
      const sa = Number(a.sortOrder);
      const sb = Number(b.sortOrder);
      if (sa !== sb) return sa - sb;
      return Number(a.id) - Number(b.id);
    });
  }, [caseStudies]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sorted.filter((cs) => {
      if (
        q &&
        !cs.client.toLowerCase().includes(q) &&
        !cs.department.toLowerCase().includes(q) &&
        !cs.description.toLowerCase().includes(q)
      )
        return false;
      if (
        permissionFilter !== "all" &&
        cs.publicationPermission !== permissionFilter
      )
        return false;
      if (
        verificationFilter !== "all" &&
        cs.qualifiedResultVerification !== verificationFilter
      )
        return false;
      return true;
    });
  }, [sorted, search, permissionFilter, verificationFilter]);

  const hasFilters =
    search.trim() !== "" ||
    permissionFilter !== "all" ||
    verificationFilter !== "all";

  function clearFilters() {
    setSearch("");
    setPermissionFilter("all");
    setVerificationFilter("all");
  }

  const isLoading = caseStudiesQuery.isLoading;
  const isError = caseStudiesQuery.isError;

  return (
    <section
      className="container py-8 sm:py-10"
      data-ocid="admin.case_studies.page"
    >
      <div className="mx-auto max-w-7xl space-y-8">
        <AdminPageHeader
          eyebrow="Administration"
          title="Case studies"
          description="Manage publication permission and qualified-result verification for every case study, regardless of publication status."
          icon={BookOpen}
        />

        {isLoading ? (
          <CaseStudiesSkeleton />
        ) : isError ? (
          <Alert
            variant="destructive"
            data-ocid="admin.case_studies.error_state"
          >
            <TriangleAlert className="size-4" aria-hidden />
            <AlertTitle>Could not load case studies</AlertTitle>
            <AlertDescription className="flex items-center gap-3">
              <span>Something went wrong while fetching case studies.</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => caseStudiesQuery.refetch()}
                disabled={caseStudiesQuery.isFetching}
                data-ocid="admin.case_studies.retry_button"
              >
                {caseStudiesQuery.isFetching ? "Retrying…" : "Retry"}
              </Button>
            </AlertDescription>
          </Alert>
        ) : caseStudies.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            headline="No case studies yet"
            description="Case studies created from completed projects will appear here."
            dataOcid="admin.case_studies.empty_state"
          />
        ) : (
          <div className="space-y-5">
            <FilterBar
              onClear={clearFilters}
              hasFilters={hasFilters}
              dataOcid="admin.case_studies.filter_bar"
            >
              <SearchFilter
                id="case-studies-search"
                label="Search by client, department, or description"
                placeholder="Client, department, description…"
                value={search}
                onChange={setSearch}
                dataOcid="admin.case_studies.input.search"
              />
              <FilterField
                id="case-studies-permission"
                label="Permission status"
              >
                <Select
                  value={permissionFilter}
                  onValueChange={(v) =>
                    setPermissionFilter(
                      v === "all" ? "all" : (v as PermissionStatus),
                    )
                  }
                >
                  <SelectTrigger
                    id="case-studies-permission"
                    className="w-full"
                    data-ocid="admin.case_studies.select.permission_filter"
                  >
                    <SelectValue placeholder="All permission statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All permission statuses</SelectItem>
                    {PERMISSION_ORDER.map((s) => (
                      <SelectItem key={s} value={s}>
                        {PERMISSION_LABELS[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FilterField>
              <FilterField
                id="case-studies-verification"
                label="Verification status"
              >
                <Select
                  value={verificationFilter}
                  onValueChange={(v) =>
                    setVerificationFilter(
                      v === "all" ? "all" : (v as ClaimVerificationStatus),
                    )
                  }
                >
                  <SelectTrigger
                    id="case-studies-verification"
                    className="w-full"
                    data-ocid="admin.case_studies.select.verification_filter"
                  >
                    <SelectValue placeholder="All verification statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">
                      All verification statuses
                    </SelectItem>
                    {VERIFICATION_ORDER.map((s) => (
                      <SelectItem key={s} value={s}>
                        {VERIFICATION_LABELS[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FilterField>
            </FilterBar>

            {filtered.length === 0 ? (
              <EmptyState
                icon={Search}
                headline="No case studies match your filters"
                description="Try adjusting the search or filter criteria."
                actionLabel="Clear filters"
                onAction={clearFilters}
                actionDataOcid="admin.case_studies.empty_filtered_clear_button"
                dataOcid="admin.case_studies.empty_filtered_state"
              />
            ) : (
              <DataTable
                columns={columns()}
                rows={filtered}
                getRowKey={(cs) => cs.id.toString()}
                dataOcid="admin.case_studies.table"
                caption="Case studies with publication permission, verification status, and inline management controls"
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Inline management controls
// ---------------------------------------------------------------------------

function PermissionSelect({
  caseStudy,
  index,
}: {
  caseStudy: CaseStudy;
  index: number;
}) {
  const mutation = useSetCaseStudyPublicationPermission();
  const id = `permission-${caseStudy.id.toString()}`;
  return (
    <div className="flex flex-col gap-1.5">
      <Label
        htmlFor={id}
        className="text-[0.7rem] font-semibold uppercase tracking-wider text-muted-foreground"
      >
        Publication permission
      </Label>
      <Select
        value={caseStudy.publicationPermission}
        onValueChange={(v) =>
          mutation.mutate({
            caseStudyId: caseStudy.id,
            permission: v as PermissionStatus,
          })
        }
        disabled={
          mutation.isPending && mutation.variables?.caseStudyId === caseStudy.id
        }
      >
        <SelectTrigger
          id={id}
          className="h-8 w-full text-xs"
          data-ocid={`admin.case_studies.select.permission.${index + 1}`}
          aria-label={`Change publication permission for ${caseStudy.client} — ${caseStudy.department}`}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {PERMISSION_ORDER.map((s) => (
            <SelectItem key={s} value={s}>
              {PERMISSION_LABELS[s]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {mutation.isError && mutation.variables?.caseStudyId === caseStudy.id && (
        <p
          className="text-[0.7rem] text-destructive"
          data-ocid={`admin.case_studies.permission_error.${index + 1}`}
        >
          Could not update permission.
        </p>
      )}
    </div>
  );
}

function VerificationSelect({
  caseStudy,
  index,
}: {
  caseStudy: CaseStudy;
  index: number;
}) {
  const mutation = useSetCaseStudyQualifiedResultVerification();
  const id = `verification-${caseStudy.id.toString()}`;
  return (
    <div className="flex flex-col gap-1.5">
      <Label
        htmlFor={id}
        className="text-[0.7rem] font-semibold uppercase tracking-wider text-muted-foreground"
      >
        Result verification
      </Label>
      <Select
        value={caseStudy.qualifiedResultVerification}
        onValueChange={(v) =>
          mutation.mutate({
            caseStudyId: caseStudy.id,
            verification: v as ClaimVerificationStatus,
          })
        }
        disabled={
          mutation.isPending && mutation.variables?.caseStudyId === caseStudy.id
        }
      >
        <SelectTrigger
          id={id}
          className="h-8 w-full text-xs"
          data-ocid={`admin.case_studies.select.verification.${index + 1}`}
          aria-label={`Change qualified-result verification for ${caseStudy.client} — ${caseStudy.department}`}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {VERIFICATION_ORDER.map((s) => (
            <SelectItem key={s} value={s}>
              {VERIFICATION_LABELS[s]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {mutation.isError && mutation.variables?.caseStudyId === caseStudy.id && (
        <p
          className="text-[0.7rem] text-destructive"
          data-ocid={`admin.case_studies.verification_error.${index + 1}`}
        >
          Could not update verification.
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Table columns
// ---------------------------------------------------------------------------

function columns(): DataTableColumn<CaseStudy>[] {
  return [
    {
      header: "Client",
      cell: (cs, i) => (
        <div
          className="flex flex-col gap-0.5"
          data-ocid={`admin.case_studies.client.${i + 1}`}
        >
          <span className="font-medium text-foreground">{cs.client}</span>
          <span className="text-xs text-muted-foreground">{cs.department}</span>
        </div>
      ),
      width: "min-w-[14rem]",
    },
    {
      header: "Description",
      cell: (cs, i) => (
        <p
          className="max-w-md text-sm leading-relaxed text-muted-foreground"
          data-ocid={`admin.case_studies.description.${i + 1}`}
        >
          {cs.description}
        </p>
      ),
      width: "min-w-[18rem]",
    },
    {
      header: "Qualified result",
      cell: (cs, i) =>
        cs.qualifiedResult ? (
          <p
            className="max-w-xs border-l-2 border-accent/40 pl-2 text-xs italic leading-relaxed text-muted-foreground"
            data-ocid={`admin.case_studies.qualified_result.${i + 1}`}
          >
            {cs.qualifiedResult}
          </p>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
      width: "min-w-[14rem]",
    },
    {
      header: "Permission",
      cell: (cs, i) => (
        <StatusBadge
          tone={PERMISSION_TONES[cs.publicationPermission]}
          dataOcid={`admin.case_studies.permission_badge.${i + 1}`}
        >
          {PERMISSION_LABELS[cs.publicationPermission]}
        </StatusBadge>
      ),
      width: "min-w-[11rem]",
    },
    {
      header: "Verification",
      cell: (cs, i) => (
        <StatusBadge
          tone={VERIFICATION_TONES[cs.qualifiedResultVerification]}
          dataOcid={`admin.case_studies.verification_badge.${i + 1}`}
        >
          {VERIFICATION_LABELS[cs.qualifiedResultVerification]}
        </StatusBadge>
      ),
      width: "min-w-[11rem]",
    },
    {
      header: "Update permission",
      cell: (cs, i) => <PermissionSelect caseStudy={cs} index={i} />,
      width: "min-w-[14rem]",
    },
    {
      header: "Update verification",
      cell: (cs, i) => <VerificationSelect caseStudy={cs} index={i} />,
      width: "min-w-[14rem]",
    },
  ];
}

// ---------------------------------------------------------------------------
// Permission status metadata — 6 variants, distinct text labels + tones
// ---------------------------------------------------------------------------

const PERMISSION_ORDER: PermissionStatus[] = [
  PermissionStatusEnum.NotRequested,
  PermissionStatusEnum.Requested,
  PermissionStatusEnum.Approved,
  PermissionStatusEnum.ApprovedWithConditions,
  PermissionStatusEnum.Expired,
  PermissionStatusEnum.Revoked,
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
  [PermissionStatusEnum.ApprovedWithConditions]: "success",
  [PermissionStatusEnum.Expired]: "warning",
  [PermissionStatusEnum.Revoked]: "danger",
};

// ---------------------------------------------------------------------------
// Verification status metadata — 5 variants, distinct text labels + tones
// ---------------------------------------------------------------------------

const VERIFICATION_ORDER: ClaimVerificationStatus[] = [
  ClaimVerificationStatusEnum.Unverified,
  ClaimVerificationStatusEnum.ClientReported,
  ClaimVerificationStatusEnum.InternallyVerified,
  ClaimVerificationStatusEnum.ClientVerified,
  ClaimVerificationStatusEnum.ThirdPartyVerified,
];

const VERIFICATION_LABELS: Record<ClaimVerificationStatus, string> = {
  [ClaimVerificationStatusEnum.Unverified]: "Unverified",
  [ClaimVerificationStatusEnum.ClientReported]: "Client-reported",
  [ClaimVerificationStatusEnum.InternallyVerified]: "Internally verified",
  [ClaimVerificationStatusEnum.ClientVerified]: "Client-verified",
  [ClaimVerificationStatusEnum.ThirdPartyVerified]: "Third-party verified",
};

const VERIFICATION_TONES: Record<ClaimVerificationStatus, BadgeTone> = {
  [ClaimVerificationStatusEnum.Unverified]: "muted",
  [ClaimVerificationStatusEnum.ClientReported]: "neutral",
  [ClaimVerificationStatusEnum.InternallyVerified]: "info",
  [ClaimVerificationStatusEnum.ClientVerified]: "success",
  [ClaimVerificationStatusEnum.ThirdPartyVerified]: "success",
};

// ---------------------------------------------------------------------------
// Loading skeleton
// ---------------------------------------------------------------------------

function CaseStudiesSkeleton() {
  return (
    <div
      className="space-y-3 rounded-lg border border-border p-4"
      data-ocid="admin.case_studies.loading_state"
    >
      {Array.from({ length: 5 }).map((_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static loading skeleton
        <Skeleton key={i} className="h-16 w-full" />
      ))}
    </div>
  );
}
