import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Filter, X } from "lucide-react";
import type { ReactNode } from "react";

interface FilterBarProps {
  children: ReactNode;
  onClear?: () => void;
  hasFilters?: boolean;
  dataOcid?: string;
}

/**
 * Inline filter bar rendered above admin tables. Provides a consistent
 * container, label, and clear action; individual filter controls are passed
 * as children.
 */
export function FilterBar({
  children,
  onClear,
  hasFilters,
  dataOcid = "admin.filter_bar",
}: FilterBarProps) {
  return (
    <div
      className="rounded-lg border border-border bg-secondary/30 p-4"
      data-ocid={dataOcid}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <Filter className="size-4 text-muted-foreground" aria-hidden />
          Filters
        </div>
        {onClear && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClear}
            disabled={!hasFilters}
            data-ocid={`${dataOcid}.clear`}
          >
            <X className="size-4" aria-hidden />
            Clear
          </Button>
        )}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {children}
      </div>
    </div>
  );
}

interface FilterFieldProps {
  id: string;
  label: string;
  children: ReactNode;
}

export function FilterField({ id, label, children }: FilterFieldProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs font-medium text-muted-foreground">
        {label}
      </Label>
      {children}
    </div>
  );
}

interface SearchFilterProps {
  id: string;
  label?: string;
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
  dataOcid?: string;
}

export function SearchFilter({
  id,
  label = "Search",
  placeholder = "Search…",
  value,
  onChange,
  dataOcid,
}: SearchFilterProps) {
  return (
    <FilterField id={id} label={label}>
      <Input
        id={id}
        type="search"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        data-ocid={dataOcid ?? `${id}.input`}
      />
    </FilterField>
  );
}
