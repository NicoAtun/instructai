import { Layout } from "@/components/Layout";
import { About } from "@/pages/About";
import { Admin } from "@/pages/Admin";
import { Contact } from "@/pages/Contact";
import { Home } from "@/pages/Home";
import { Accessibility } from "@/pages/Legal";
import { CompanyInfo } from "@/pages/Legal";
import { Privacy } from "@/pages/Legal";
import { Terms } from "@/pages/Legal";
import { NotFound } from "@/pages/NotFound";
import { Solutions } from "@/pages/Solutions";
import { Work } from "@/pages/Work";
import { CaseStudies } from "@/pages/admin/CaseStudies";
import { Communications } from "@/pages/admin/Communications";
import { ContactDetail } from "@/pages/admin/ContactDetail";
import { Contacts } from "@/pages/admin/Contacts";
import { Dashboard } from "@/pages/admin/Dashboard";
import { EmailSettings } from "@/pages/admin/EmailSettings";
import { HubSpot } from "@/pages/admin/HubSpot";
import { InstitutionDetail } from "@/pages/admin/InstitutionDetail";
import { Institutions } from "@/pages/admin/Institutions";
import { Leads } from "@/pages/admin/Leads";
import { Newsletter } from "@/pages/admin/Newsletter";
import { NewsletterDetail } from "@/pages/admin/NewsletterDetail";
import { ProjectDetail } from "@/pages/admin/ProjectDetail";
import { Projects } from "@/pages/admin/Projects";
import { SiteSettings } from "@/pages/admin/SiteSettings";
import { lazyRouteComponent } from "@tanstack/react-router";
import {
  Outlet,
  ScrollRestoration,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from "@tanstack/react-router";

const rootRoute = createRootRoute({
  component: () => (
    <>
      <Layout>
        <Outlet />
      </Layout>
      <ScrollRestoration />
    </>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: Home,
});

const workRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/work",
  component: Work,
});

// Individual case study detail — lazy-loaded. The page component
// (src/frontend/src/pages/CaseStudyDetail.tsx) is built in a later wave;
// the route is registered now so navigation links can target it. The
// dynamic import is resolved at runtime, so the route registration
// compiles even though the page module does not exist yet.
const workDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/work/$id",
  component: lazyRouteComponent(
    () => import("@/pages/CaseStudyDetail"),
  ) as never,
});

const solutionsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/solutions",
  component: Solutions,
});

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/about",
  component: About,
});

const contactRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/contact",
  component: Contact,
});

const privacyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/privacy",
  component: Privacy,
});

const termsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/terms",
  component: Terms,
});

const accessibilityRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/accessibility",
  component: Accessibility,
});

const companyInfoRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/company-info",
  component: CompanyInfo,
});

// Admin parent route — renders the Admin layout (sidebar + Outlet).
const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: Admin,
});

// Admin index — redirect to the dashboard.
const adminIndexRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "/",
  beforeLoad: () => {
    throw redirect({ to: "/admin/dashboard" });
  },
  component: () => null,
});

const adminDashboardRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "dashboard",
  component: Dashboard,
});

const adminLeadsRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "leads",
  component: Leads,
});

const adminInstitutionsRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "institutions",
  component: Institutions,
});

const adminInstitutionDetailRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "institutions/$id",
  component: InstitutionDetail,
});

const adminContactsRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "contacts",
  component: Contacts,
});

const adminContactDetailRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "contacts/$id",
  component: ContactDetail,
});

const adminProjectsRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "projects",
  component: Projects,
});

const adminProjectDetailRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "projects/$id",
  component: ProjectDetail,
});

const adminCommunicationsRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "communications",
  component: Communications,
});

const adminCaseStudiesRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "case-studies",
  component: CaseStudies,
});

const adminEmailSettingsRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "email-settings",
  component: EmailSettings,
});

const adminHubSpotRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "hubspot",
  component: HubSpot,
});

const adminNewsletterRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "newsletter",
  component: Newsletter,
});

const adminNewsletterDetailRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "newsletter/$id",
  component: NewsletterDetail,
});

const adminSiteSettingsRoute = createRoute({
  getParentRoute: () => adminRoute,
  path: "site-settings",
  component: SiteSettings,
});

const notFoundRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "*",
  component: NotFound,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  workRoute,
  workDetailRoute,
  solutionsRoute,
  aboutRoute,
  contactRoute,
  privacyRoute,
  termsRoute,
  accessibilityRoute,
  companyInfoRoute,
  adminRoute.addChildren([
    adminIndexRoute,
    adminDashboardRoute,
    adminLeadsRoute,
    adminInstitutionsRoute,
    adminInstitutionDetailRoute,
    adminContactsRoute,
    adminContactDetailRoute,
    adminProjectsRoute,
    adminProjectDetailRoute,
    adminCaseStudiesRoute,
    adminCommunicationsRoute,
    adminEmailSettingsRoute,
    adminHubSpotRoute,
    adminNewsletterRoute,
    adminNewsletterDetailRoute,
    adminSiteSettingsRoute,
  ]),
  notFoundRoute,
]);

export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <Outlet />;
}
