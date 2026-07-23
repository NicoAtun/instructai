import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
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
import { Skeleton } from "@/components/ui/skeleton";
import { useSiteSettings, useUpdateSiteSettings } from "@/hooks/useQueries";
import type { SiteSettings as SiteSettingsType } from "@/types";
import {
  CheckCircle2,
  Link2,
  Loader2,
  Mail,
  Phone,
  Save,
  Settings,
  TriangleAlert,
} from "lucide-react";
import { useEffect, useState } from "react";

/**
 * Admin site settings page. Manages the public scheduling URL used by the
 * homepage "Schedule a Meeting" button. Extracted verbatim from the prior
 * monolithic Admin.tsx SiteSettingsPanel.
 */
export function SiteSettings() {
  return (
    <section
      className="container py-8 sm:py-10"
      data-ocid="admin.site_settings.page"
    >
      <div className="mx-auto max-w-4xl space-y-8">
        <AdminPageHeader
          eyebrow="Administration"
          title="Site settings"
          description="Manage global site configuration. Changes appear on the public site immediately after saving."
          icon={Settings}
        />
        <SiteSettingsPanel />
      </div>
    </section>
  );
}

function SiteSettingsPanel() {
  const { data, isLoading } = useSiteSettings();
  const updateSettings = useUpdateSiteSettings();

  const [schedulingUrl, setSchedulingUrl] = useState("");
  const [businessEmail, setBusinessEmail] = useState("");
  const [businessPhone, setBusinessPhone] = useState("");
  const [savedAt, setSavedAt] = useState<number | null>(null);

  // Sync the form fields once the backend values arrive.
  useEffect(() => {
    if (data) {
      setSchedulingUrl(data.schedulingUrl ?? "");
      setBusinessEmail(data.businessEmail ?? "");
      setBusinessPhone(data.businessPhone ?? "");
    }
  }, [data]);

  const isDirty =
    schedulingUrl !== (data?.schedulingUrl ?? "") ||
    businessEmail !== (data?.businessEmail ?? "") ||
    businessPhone !== (data?.businessPhone ?? "");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isDirty) return;
    const payload: SiteSettingsType = {
      schedulingUrl: schedulingUrl.trim(),
      businessEmail: businessEmail.trim(),
      businessPhone: businessPhone.trim(),
    };
    updateSettings.mutate(payload, {
      onSuccess: () => setSavedAt(Date.now()),
    });
  }

  return (
    <div className="space-y-8">
      <Card data-ocid="admin.settings.panel">
        <CardHeader>
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-md bg-secondary text-foreground">
              <Link2 className="size-4" aria-hidden />
            </span>
            <div>
              <CardTitle className="font-display text-lg">
                Scheduling URL
              </CardTitle>
              <CardDescription>
                The scheduling URL is used by the homepage “Schedule a Meeting”
                button. Changes appear on the public site immediately after
                saving.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <SettingsSkeleton />
          ) : (
            <form
              onSubmit={handleSubmit}
              className="space-y-4"
              data-ocid="admin.settings.form"
            >
              <div className="space-y-2">
                <Label htmlFor="scheduling-url" className="text-sm font-medium">
                  Scheduling URL
                </Label>
                <Input
                  id="scheduling-url"
                  name="scheduling-url"
                  type="url"
                  inputMode="url"
                  autoComplete="url"
                  placeholder="https://calendly.com/your-handle/30min"
                  value={schedulingUrl}
                  onChange={(e) => setSchedulingUrl(e.target.value)}
                  data-ocid="admin.settings.input.scheduling_url"
                  aria-describedby="scheduling-url-help"
                />
                <p
                  id="scheduling-url-help"
                  className="text-xs text-muted-foreground"
                >
                  Paste a Calendly, Cal.com, or other public scheduling link.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="submit"
                  disabled={!isDirty || updateSettings.isPending}
                  data-ocid="admin.settings.save_button"
                >
                  {updateSettings.isPending ? (
                    <>
                      <Loader2 className="size-4 animate-spin" aria-hidden />
                      Saving…
                    </>
                  ) : (
                    <>
                      <Save className="size-4" aria-hidden />
                      Save changes
                    </>
                  )}
                </Button>

                {updateSettings.isError && (
                  <Alert
                    variant="destructive"
                    className="flex-1"
                    data-ocid="admin.settings.error_state"
                  >
                    <TriangleAlert className="size-4" aria-hidden />
                    <AlertTitle>Could not save settings</AlertTitle>
                    <AlertDescription>
                      Please try again. If the problem persists, verify your
                      administrator session is still active.
                    </AlertDescription>
                  </Alert>
                )}

                {updateSettings.isSuccess &&
                  savedAt &&
                  !updateSettings.isError && (
                    <Alert
                      className="flex-1 border-success/30 bg-success/10 text-foreground"
                      data-ocid="admin.settings.success_state"
                    >
                      <CheckCircle2
                        className="size-4 text-success"
                        aria-hidden
                      />
                      <AlertTitle>Settings saved</AlertTitle>
                      <AlertDescription>
                        Site settings have been updated on the public site.
                      </AlertDescription>
                    </Alert>
                  )}
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      <Card data-ocid="admin.settings.business.panel">
        <CardHeader>
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-md bg-secondary text-foreground">
              <Mail className="size-4" aria-hidden />
            </span>
            <div>
              <CardTitle className="font-display text-lg">
                Business Contact
              </CardTitle>
              <CardDescription>
                The business email and phone number shown on the public Contact
                page. Defaults are used until you change them.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <BusinessSkeleton />
          ) : (
            <form
              onSubmit={handleSubmit}
              className="space-y-4"
              data-ocid="admin.settings.business.form"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label
                    htmlFor="business-email"
                    className="text-sm font-medium"
                  >
                    Business email
                  </Label>
                  <Input
                    id="business-email"
                    name="business-email"
                    type="email"
                    autoComplete="email"
                    placeholder="instructai.org@gmail.com"
                    value={businessEmail}
                    onChange={(e) => setBusinessEmail(e.target.value)}
                    data-ocid="admin.settings.input.business_email"
                    aria-describedby="business-email-help"
                  />
                  <p
                    id="business-email-help"
                    className="text-xs text-muted-foreground"
                  >
                    Shown as a mailto link on the Contact page sidebar.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="business-phone"
                    className="text-sm font-medium"
                  >
                    Business phone
                  </Label>
                  <div className="relative">
                    <Phone
                      className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden
                    />
                    <Input
                      id="business-phone"
                      name="business-phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="515-229-1666"
                      value={businessPhone}
                      onChange={(e) => setBusinessPhone(e.target.value)}
                      className="pl-9"
                      data-ocid="admin.settings.input.business_phone"
                      aria-describedby="business-phone-help"
                    />
                  </div>
                  <p
                    id="business-phone-help"
                    className="text-xs text-muted-foreground"
                  >
                    Shown as a clickable tel: link on the Contact page sidebar.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="submit"
                  disabled={!isDirty || updateSettings.isPending}
                  data-ocid="admin.settings.business.save_button"
                >
                  {updateSettings.isPending ? (
                    <>
                      <Loader2 className="size-4 animate-spin" aria-hidden />
                      Saving…
                    </>
                  ) : (
                    <>
                      <Save className="size-4" aria-hidden />
                      Save changes
                    </>
                  )}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function SettingsSkeleton() {
  return (
    <div className="space-y-4" data-ocid="admin.settings.loading_state">
      <div className="space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-3 w-72" />
      </div>
      <Skeleton className="h-9 w-32" />
    </div>
  );
}

function BusinessSkeleton() {
  return (
    <div
      className="space-y-4"
      data-ocid="admin.settings.business.loading_state"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholders have no stable identity
          <div key={i} className="space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-3 w-40" />
          </div>
        ))}
      </div>
      <Skeleton className="h-9 w-32" />
    </div>
  );
}
