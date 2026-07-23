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
import {
  useContacts,
  useCreateContact,
  useInstitutions,
} from "@/hooks/useQueries";
import { CommunicationPreference } from "@/types";
import type { Contact, ContactInput } from "@/types";
import { Link, useNavigate } from "@tanstack/react-router";
import { Loader2, Plus, Users } from "lucide-react";
import { useMemo, useState } from "react";

/**
 * Admin contacts list. Shows every contact across client institutions with
 * search, institution filter, marketing-consent and unsubscribe indicators,
 * and a follow-up date column. Each row links to the contact detail page.
 * The "New Contact" button opens a create dialog.
 */
export function Contacts() {
  const { data: contactsData, isLoading } = useContacts();
  const { data: institutionsData } = useInstitutions();
  const contacts = contactsData ?? [];
  const institutions = institutionsData ?? [];

  const [search, setSearch] = useState("");
  const [institutionFilter, setInstitutionFilter] = useState<string>("all");

  const institutionNameById = useMemo(() => {
    const map = new Map<bigint, string>();
    for (const inst of institutions) {
      map.set(inst.id, inst.name);
    }
    return map;
  }, [institutions]);

  const filteredContacts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return contacts.filter((c) => {
      if (q) {
        const haystack = [c.name, c.email].join(" ").toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (institutionFilter !== "all") {
        if (c.institutionId.toString() !== institutionFilter) return false;
      }
      return true;
    });
  }, [contacts, search, institutionFilter]);

  const hasFilters = search.trim() !== "" || institutionFilter !== "all";

  function clearFilters() {
    setSearch("");
    setInstitutionFilter("all");
  }

  const columns: DataTableColumn<Contact>[] = [
    {
      header: "Name",
      width: "w-[18%]",
      cell: (c) => (
        <Link
          to="/admin/contacts/$id"
          params={{ id: c.id.toString() }}
          className="font-medium text-foreground transition-smooth hover:text-accent hover:underline"
          data-ocid={`admin.contacts.link.${c.id}`}
        >
          {c.name || "—"}
        </Link>
      ),
    },
    {
      header: "Title",
      width: "w-[15%]",
      cell: (c) => (
        <span className="text-muted-foreground">{c.title || "—"}</span>
      ),
    },
    {
      header: "Institution",
      width: "w-[20%]",
      cell: (c) => (
        <Link
          to="/admin/institutions/$id"
          params={{ id: c.institutionId.toString() }}
          className="text-muted-foreground transition-smooth hover:text-accent hover:underline"
          data-ocid={`admin.contacts.institution_link.${c.id}`}
        >
          {institutionNameById.get(c.institutionId) ?? "—"}
        </Link>
      ),
    },
    {
      header: "Department",
      width: "w-[14%]",
      cell: (c) => (
        <span className="text-muted-foreground">{c.department || "—"}</span>
      ),
    },
    {
      header: "Email",
      width: "w-[18%]",
      cell: (c) =>
        c.email ? (
          <a
            href={`mailto:${c.email}`}
            className="text-accent transition-smooth hover:underline"
            data-ocid={`admin.contacts.email.${c.id}`}
          >
            {c.email}
          </a>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      header: "Consent",
      width: "w-[8%]",
      cell: (c) => (
        <StatusBadge
          tone={c.marketingConsent ? "success" : "muted"}
          dataOcid={`admin.contacts.consent.${c.id}`}
        >
          {c.marketingConsent ? "Consent" : "No consent"}
        </StatusBadge>
      ),
    },
    {
      header: "Status",
      width: "w-[10%]",
      cell: (c) => (
        <StatusBadge
          tone={c.unsubscribed ? "danger" : "neutral"}
          dataOcid={`admin.contacts.unsubscribed.${c.id}`}
        >
          {c.unsubscribed ? "Unsubscribed" : "Subscribed"}
        </StatusBadge>
      ),
    },
    {
      header: "Next follow-up",
      width: "w-[12%]",
      numeric: true,
      cell: (c) =>
        c.nextFollowUp ? (
          <time
            dateTime={new Date(Number(c.nextFollowUp)).toISOString()}
            className="text-muted-foreground"
          >
            {new Date(Number(c.nextFollowUp)).toLocaleDateString(undefined, {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </time>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
  ];

  return (
    <section
      className="container py-8 sm:py-10"
      data-ocid="admin.contacts.page"
    >
      <div className="mx-auto max-w-7xl space-y-8">
        <AdminPageHeader
          eyebrow="Administration"
          title="Contacts"
          description="People at your client institutions, including marketing-consent and subscription status."
          icon={Users}
          actions={<CreateContactButton institutions={institutions} />}
        />

        {isLoading ? (
          <div
            className="rounded-lg border border-border bg-secondary/30 p-12 text-center text-sm text-muted-foreground"
            data-ocid="admin.contacts.loading_state"
          >
            Loading contacts…
          </div>
        ) : contacts.length === 0 ? (
          <EmptyState
            icon={Users}
            headline="No contacts yet"
            description="Contacts added to institutions will appear here."
            dataOcid="admin.contacts.empty_state"
          />
        ) : (
          <div className="space-y-5">
            <FilterBar
              hasFilters={hasFilters}
              onClear={clearFilters}
              dataOcid="admin.contacts.filter_bar"
            >
              <SearchFilter
                id="contacts-search"
                label="Search name or email"
                placeholder="Name or email…"
                value={search}
                onChange={setSearch}
                dataOcid="admin.contacts.input.search"
              />
              <FilterField id="contacts-institution" label="Institution">
                <Select
                  value={institutionFilter}
                  onValueChange={setInstitutionFilter}
                >
                  <SelectTrigger
                    id="contacts-institution"
                    className="w-full"
                    data-ocid="admin.contacts.select.institution"
                  >
                    <SelectValue placeholder="All institutions" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All institutions</SelectItem>
                    {institutions.map((inst) => (
                      <SelectItem key={inst.id} value={inst.id.toString()}>
                        {inst.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FilterField>
            </FilterBar>

            {filteredContacts.length === 0 ? (
              <EmptyState
                icon={Users}
                headline="No contacts match your filters"
                description="Try adjusting the search or institution filter."
                actionLabel="Clear filters"
                onAction={clearFilters}
                actionDataOcid="admin.contacts.empty_filtered_clear_button"
                dataOcid="admin.contacts.empty_filtered_state"
              />
            ) : (
              <DataTable
                columns={columns}
                rows={filteredContacts}
                getRowKey={(c) => c.id.toString()}
                dataOcid="admin.contacts.table"
                caption="Contacts across client institutions"
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Create contact dialog
// ---------------------------------------------------------------------------

function CreateContactButton({
  institutions,
}: {
  institutions: { id: bigint; name: string }[];
}) {
  const createContact = useCreateContact();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<ContactInput>(EMPTY_CONTACT_INPUT);

  function reset() {
    setForm(EMPTY_CONTACT_INPUT);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.name.trim() || !form.institutionId) return;
    createContact.mutate(form, {
      onSuccess: (created) => {
        setOpen(false);
        reset();
        navigate({
          to: "/admin/contacts/$id",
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
        <Button type="button" size="sm" data-ocid="admin.contacts.new_button">
          <Plus className="size-4" aria-hidden />
          New Contact
        </Button>
      </DialogTrigger>
      <DialogContent data-ocid="admin.contacts.create_dialog">
        <DialogHeader>
          <DialogTitle>New contact</DialogTitle>
          <DialogDescription>
            Add a person at one of your client institutions.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit}
          className="space-y-4"
          data-ocid="admin.contacts.create_form"
        >
          <div className="space-y-1.5">
            <Label htmlFor="new-contact-name" className="text-xs font-medium">
              Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="new-contact-name"
              type="text"
              required
              placeholder="e.g. Dr. Jane Smith"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              data-ocid="admin.contacts.create.input.name"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label
                htmlFor="new-contact-email"
                className="text-xs font-medium"
              >
                Email
              </Label>
              <Input
                id="new-contact-email"
                type="email"
                placeholder="name@institution.edu"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                data-ocid="admin.contacts.create.input.email"
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="new-contact-phone"
                className="text-xs font-medium"
              >
                Phone
              </Label>
              <Input
                id="new-contact-phone"
                type="tel"
                placeholder="+1 (555) 555-5555"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                data-ocid="admin.contacts.create.input.phone"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label
                htmlFor="new-contact-title"
                className="text-xs font-medium"
              >
                Title
              </Label>
              <Input
                id="new-contact-title"
                type="text"
                placeholder="e.g. Director of Communications"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                data-ocid="admin.contacts.create.input.title"
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="new-contact-department"
                className="text-xs font-medium"
              >
                Department
              </Label>
              <Input
                id="new-contact-department"
                type="text"
                placeholder="e.g. Office of Communications"
                value={form.department}
                onChange={(e) =>
                  setForm({ ...form, department: e.target.value })
                }
                data-ocid="admin.contacts.create.input.department"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label
                htmlFor="new-contact-institution"
                className="text-xs font-medium"
              >
                Institution <span className="text-destructive">*</span>
              </Label>
              <Select
                value={form.institutionId?.toString() ?? ""}
                onValueChange={(v) =>
                  setForm({ ...form, institutionId: BigInt(v) })
                }
              >
                <SelectTrigger
                  id="new-contact-institution"
                  className="w-full"
                  data-ocid="admin.contacts.create.select.institution"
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
                htmlFor="new-contact-preference"
                className="text-xs font-medium"
              >
                Communication preference
              </Label>
              <Select
                value={form.communicationPreference}
                onValueChange={(v) =>
                  setForm({
                    ...form,
                    communicationPreference: v as CommunicationPreference,
                  })
                }
              >
                <SelectTrigger
                  id="new-contact-preference"
                  className="w-full"
                  data-ocid="admin.contacts.create.select.preference"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {COMMUNICATION_PREFERENCE_ORDER.map((p) => (
                    <SelectItem key={p} value={p}>
                      {COMMUNICATION_PREFERENCE_LABELS[p]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <label
              htmlFor="new-contact-consent"
              className="text-xs font-medium text-muted-foreground"
            >
              <input
                id="new-contact-consent"
                type="checkbox"
                className="mr-2"
                checked={form.marketingConsent}
                onChange={(e) =>
                  setForm({ ...form, marketingConsent: e.target.checked })
                }
                data-ocid="admin.contacts.create.input.consent"
              />
              Marketing consent granted
            </label>
          </div>
          {createContact.isError && (
            <p
              className="text-xs text-destructive"
              data-ocid="admin.contacts.create.error"
            >
              Could not create contact. Please try again.
            </p>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOpen(false)}
              data-ocid="admin.contacts.create.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={
                !form.name.trim() ||
                !form.institutionId ||
                createContact.isPending
              }
              data-ocid="admin.contacts.create.submit_button"
            >
              {createContact.isPending ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <Plus className="size-4" aria-hidden />
              )}
              Create contact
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

const EMPTY_CONTACT_INPUT: ContactInput = {
  name: "",
  email: "",
  phone: "",
  title: "",
  department: "",
  institutionId: 0n,
  communicationPreference: CommunicationPreference.Email,
  marketingConsent: false,
  unsubscribed: false,
  notes: "",
};

const COMMUNICATION_PREFERENCE_ORDER: CommunicationPreference[] = [
  CommunicationPreference.Email,
  CommunicationPreference.Phone,
  CommunicationPreference.VideoMeeting,
  CommunicationPreference.InPerson,
  CommunicationPreference.NoPreference,
];

const COMMUNICATION_PREFERENCE_LABELS: Record<CommunicationPreference, string> =
  {
    [CommunicationPreference.Email]: "Email",
    [CommunicationPreference.Phone]: "Phone",
    [CommunicationPreference.VideoMeeting]: "Video meeting",
    [CommunicationPreference.InPerson]: "In person",
    [CommunicationPreference.NoPreference]: "No preference",
  };
