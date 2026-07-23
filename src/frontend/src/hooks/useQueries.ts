import { createActor } from "@/backend";
import type {
  ApprovalStatus,
  AssetStatus,
  AudienceExportResult,
  AudienceSegment,
  CampaignStatus,
  CampaignType,
  CaseStudy,
  ClaimVerificationStatus,
  CommunicationChannel,
  CommunicationInput,
  CommunicationPreference,
  CommunicationRecord,
  Contact,
  ContactInput,
  EmailDispatchResult,
  EmailFunction,
  EmailProviderConfig,
  EmailSettings,
  HubSpotConfig,
  HubSpotSyncResult,
  Institution,
  InstitutionInput,
  InstitutionType,
  Lead,
  LeadInput,
  LeadStatus,
  NewsletterCampaign,
  NewsletterCampaignInput,
  PermissionStatus,
  ProductionStatus,
  Project,
  ProjectInput,
  ProjectStage,
  ScriptStatus,
  SiteSettings,
} from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// ---------------------------------------------------------------------------
// Backend wrapper
// ---------------------------------------------------------------------------
//
// The generated `Backend` actor (backend.ts) exposes the full site-content +
// lead-management + case-study + CRM surface after `pnpm bindgen` ran against
// the updated backend canister. We cast the actor to a local interface that
// lists the methods the UI actually calls so hooks stay typed against
// `@/types` (which decouples pages from the generated module path).

interface SiteContentActor {
  // Site settings
  getSiteSettings(): Promise<SiteSettings>;
  saveSiteSettings(newSettings: SiteSettings): Promise<SiteSettings>;
  // Leads — read
  listLeads(): Promise<Lead[]>;
  getLead(leadId: bigint): Promise<Lead | null>;
  // Leads — submit (public)
  submitLead(input: LeadInput): Promise<Lead>;
  // Leads — manage (admin)
  updateLeadStatus(leadId: bigint, status: LeadStatus): Promise<Lead>;
  assignLead(leadId: bigint, assignee: string | null): Promise<Lead>;
  addLeadNote(leadId: bigint, noteText: string): Promise<Lead>;
  setLeadFollowUpDate(
    leadId: bigint,
    followUpDate: bigint | null,
  ): Promise<Lead>;
  archiveLead(leadId: bigint): Promise<Lead>;
  convertLeadToProject(leadId: bigint): Promise<Lead>;
  // Case studies — public (filtered to Approved / ApprovedWithConditions)
  listCaseStudies(): Promise<CaseStudy[]>;
  // Case studies — single record (public, filtered to Approved /
  // ApprovedWithConditions); returns null when not found or not published.
  getCaseStudy(caseStudyId: bigint): Promise<CaseStudy | null>;
  // Case studies — admin (all, regardless of publication permission)
  listCaseStudiesAdmin(): Promise<CaseStudy[]>;
  // Case studies — single record (admin, any publication permission);
  // returns null when not found.
  getCaseStudyAdmin(caseStudyId: bigint): Promise<CaseStudy | null>;
  // Case studies — manage (admin)
  setCaseStudyPublicationPermission(
    caseStudyId: bigint,
    permission: PermissionStatus,
  ): Promise<CaseStudy>;
  setCaseStudyQualifiedResultVerification(
    caseStudyId: bigint,
    verification: ClaimVerificationStatus,
  ): Promise<CaseStudy>;
  // Institutions
  listInstitutions(): Promise<Institution[]>;
  getInstitution(id: bigint): Promise<Institution | null>;
  addInstitution(input: InstitutionInput): Promise<Institution>;
  updateInstitution(id: bigint, input: InstitutionInput): Promise<Institution>;
  // Contacts
  listContacts(): Promise<Contact[]>;
  listContactsByInstitution(institutionId: bigint): Promise<Contact[]>;
  getContact(id: bigint): Promise<Contact | null>;
  addContact(input: ContactInput): Promise<Contact>;
  updateContact(id: bigint, input: ContactInput): Promise<Contact>;
  setContactMarketingConsent(id: bigint, consent: boolean): Promise<Contact>;
  setContactUnsubscribed(id: bigint, unsubscribed: boolean): Promise<Contact>;
  // Projects
  listProjects(): Promise<Project[]>;
  listProjectsByInstitution(institutionId: bigint): Promise<Project[]>;
  getProject(id: bigint): Promise<Project | null>;
  addProject(input: ProjectInput): Promise<Project>;
  updateProject(id: bigint, input: ProjectInput): Promise<Project>;
  setProjectStage(id: bigint, stage: ProjectStage): Promise<Project>;
  listProjectsApproachingDeadlines(windowDays: bigint): Promise<Project[]>;
  // Communications
  listCommunications(): Promise<CommunicationRecord[]>;
  listCommunicationsByContact(
    contactId: bigint,
  ): Promise<CommunicationRecord[]>;
  listCommunicationsByInstitution(
    institutionId: bigint,
  ): Promise<CommunicationRecord[]>;
  listCommunicationsByProject(
    projectId: bigint,
  ): Promise<CommunicationRecord[]>;
  addCommunication(input: CommunicationInput): Promise<CommunicationRecord>;
  // Email
  getEmailSettings(): Promise<EmailSettings>;
  saveEmailSettings(newSettings: EmailSettings): Promise<EmailSettings>;
  getEmailProviderConfig(): Promise<EmailProviderConfig>;
  saveEmailProviderConfig(
    newConfig: EmailProviderConfig,
  ): Promise<EmailProviderConfig>;
  dispatchEmail(
    func: EmailFunction,
    recipient: string,
    payload: string,
  ): Promise<EmailDispatchResult>;
  // HubSpot
  getHubSpotConfig(): Promise<HubSpotConfig>;
  saveHubSpotConfig(newConfig: HubSpotConfig): Promise<HubSpotConfig>;
  syncContactToHubSpot(contactId: bigint): Promise<HubSpotSyncResult>;
  syncInstitutionToHubSpot(institutionId: bigint): Promise<HubSpotSyncResult>;
  createHubSpotDeal(projectId: bigint): Promise<HubSpotSyncResult>;
  updateHubSpotDealStage(
    projectId: bigint,
    newStage: string,
  ): Promise<HubSpotSyncResult>;
  retryContactSync(contactId: bigint): Promise<HubSpotSyncResult>;
  retryInstitutionSync(institutionId: bigint): Promise<HubSpotSyncResult>;
  // Newsletter campaigns
  listCampaigns(): Promise<NewsletterCampaign[]>;
  getCampaign(id: bigint): Promise<NewsletterCampaign | null>;
  addCampaign(input: NewsletterCampaignInput): Promise<NewsletterCampaign>;
  updateCampaign(
    id: bigint,
    input: NewsletterCampaignInput,
  ): Promise<NewsletterCampaign>;
  markCampaignSent(
    id: bigint,
    recipientCount: bigint,
  ): Promise<NewsletterCampaign>;
  archiveCampaign(id: bigint): Promise<NewsletterCampaign>;
  exportAudience(segment: AudienceSegment): Promise<AudienceExportResult>;
}

const DEFAULT_SETTINGS: SiteSettings = {
  schedulingUrl: "",
  businessEmail: "instructai.org@gmail.com",
  businessPhone: "515-229-1666",
};

const DEFAULT_EMAIL_SETTINGS: EmailSettings = {
  senderDisplayName: "InstructAI",
  primaryEmail: "instructai.org@gmail.com",
  generalInquiryEmail: "instructai.org@gmail.com",
  proposalEmail: "proposals@instructai.studio",
  projectEmail: "projects@instructai.studio",
  replyToAddress: "instructai.org@gmail.com",
};

const DEFAULT_EMAIL_PROVIDER_CONFIG: EmailProviderConfig = {
  provider: "",
  fromDomain: "",
  apiKey: "",
  configured: false,
};

const DEFAULT_HUBSPOT_CONFIG: HubSpotConfig = {
  enabled: false,
  apiKey: "",
  portalId: "",
};

function castActor(actor: unknown): SiteContentActor {
  return actor as unknown as SiteContentActor;
}

// ---------------------------------------------------------------------------
// Site settings
// ---------------------------------------------------------------------------

export function useSiteSettings() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["site-settings"],
    queryFn: async () => {
      if (!actor) return DEFAULT_SETTINGS;
      try {
        return await castActor(actor).getSiteSettings();
      } catch {
        return DEFAULT_SETTINGS;
      }
    },
    enabled: !isFetching,
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateSiteSettings() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (settings: SiteSettings) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).saveSiteSettings(settings);
    },
    onSuccess: (settings) => {
      queryClient.setQueryData(["site-settings"], settings);
    },
  });
}

// ---------------------------------------------------------------------------
// Leads — read
// ---------------------------------------------------------------------------

export function useLeads() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["leads"],
    queryFn: async () => {
      if (!actor) return [] as Lead[];
      try {
        return await castActor(actor).listLeads();
      } catch {
        return [] as Lead[];
      }
    },
    enabled: !isFetching,
  });
}

export function useLead(leadId: bigint | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["leads", leadId?.toString() ?? "null"],
    queryFn: async () => {
      if (!actor || leadId === null) return null;
      try {
        return await castActor(actor).getLead(leadId);
      } catch {
        return null;
      }
    },
    enabled: !isFetching && leadId !== null,
  });
}

// ---------------------------------------------------------------------------
// Leads — submit (public contact form)
// ---------------------------------------------------------------------------

export function useSubmitLead() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: LeadInput) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).submitLead(input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
  });
}

// ---------------------------------------------------------------------------
// Leads — manage (admin)
// ---------------------------------------------------------------------------

export function useUpdateLeadStatus() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      leadId,
      status,
    }: {
      leadId: bigint;
      status: LeadStatus;
    }) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).updateLeadStatus(leadId, status);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
  });
}

export function useAssignLead() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      leadId,
      assignee,
    }: {
      leadId: bigint;
      assignee: string | null;
    }) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).assignLead(leadId, assignee);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
  });
}

export function useAddLeadNote() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      leadId,
      noteText,
    }: {
      leadId: bigint;
      noteText: string;
    }) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).addLeadNote(leadId, noteText);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
  });
}

export function useSetLeadFollowUpDate() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      leadId,
      followUpDate,
    }: {
      leadId: bigint;
      followUpDate: bigint | null;
    }) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).setLeadFollowUpDate(leadId, followUpDate);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
  });
}

export function useArchiveLead() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (leadId: bigint) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).archiveLead(leadId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
  });
}

export function useConvertLeadToProject() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (leadId: bigint) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).convertLeadToProject(leadId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["leads"] });
      void queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}

// ---------------------------------------------------------------------------
// Case studies — public
// ---------------------------------------------------------------------------

export function useCaseStudies() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["case-studies"],
    queryFn: async () => {
      if (!actor) return [] as CaseStudy[];
      try {
        return await castActor(actor).listCaseStudies();
      } catch {
        return [] as CaseStudy[];
      }
    },
    enabled: !isFetching,
    staleTime: 5 * 60 * 1000,
  });
}

// ---------------------------------------------------------------------------
// Case studies — single record (public)
// ---------------------------------------------------------------------------

export function useCaseStudy(id: bigint | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["case-studies", id?.toString() ?? "null"],
    queryFn: async () => {
      if (!actor || id === null) return null;
      try {
        return await castActor(actor).getCaseStudy(id);
      } catch {
        return null;
      }
    },
    enabled: !isFetching && id !== null,
    staleTime: 5 * 60 * 1000,
  });
}

// ---------------------------------------------------------------------------
// Case studies — admin (all case studies, regardless of publication permission)
// ---------------------------------------------------------------------------

export function useCaseStudiesAdmin() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["case-studies", "admin"],
    queryFn: async () => {
      if (!actor) return [] as CaseStudy[];
      try {
        return await castActor(actor).listCaseStudiesAdmin();
      } catch {
        return [] as CaseStudy[];
      }
    },
    enabled: !isFetching,
    staleTime: 60 * 1000,
  });
}

// ---------------------------------------------------------------------------
// Case studies — single record (admin)
// ---------------------------------------------------------------------------

export function useCaseStudyAdmin(id: bigint | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["case-studies", "admin", id?.toString() ?? "null"],
    queryFn: async () => {
      if (!actor || id === null) return null;
      try {
        return await castActor(actor).getCaseStudyAdmin(id);
      } catch {
        return null;
      }
    },
    enabled: !isFetching && id !== null,
    staleTime: 60 * 1000,
  });
}

// ---------------------------------------------------------------------------
// Case studies — manage (admin)
// ---------------------------------------------------------------------------

export function useSetCaseStudyPublicationPermission() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      caseStudyId,
      permission,
    }: {
      caseStudyId: bigint;
      permission: PermissionStatus;
    }) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).setCaseStudyPublicationPermission(
        caseStudyId,
        permission,
      );
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["case-studies"] });
    },
  });
}

export function useSetCaseStudyQualifiedResultVerification() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      caseStudyId,
      verification,
    }: {
      caseStudyId: bigint;
      verification: ClaimVerificationStatus;
    }) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).setCaseStudyQualifiedResultVerification(
        caseStudyId,
        verification,
      );
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["case-studies"] });
    },
  });
}

// ---------------------------------------------------------------------------
// Institutions
// ---------------------------------------------------------------------------

export function useInstitutions() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["institutions"],
    queryFn: async () => {
      if (!actor) return [] as Institution[];
      try {
        return await castActor(actor).listInstitutions();
      } catch {
        return [] as Institution[];
      }
    },
    enabled: !isFetching,
  });
}

export function useInstitution(id: bigint | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["institutions", id?.toString() ?? "null"],
    queryFn: async () => {
      if (!actor || id === null) return null;
      try {
        return await castActor(actor).getInstitution(id);
      } catch {
        return null;
      }
    },
    enabled: !isFetching && id !== null,
  });
}

export function useCreateInstitution() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: InstitutionInput) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).addInstitution(input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["institutions"] });
    },
  });
}

export function useUpdateInstitution() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      input,
    }: {
      id: bigint;
      input: InstitutionInput;
    }) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).updateInstitution(id, input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["institutions"] });
    },
  });
}

// ---------------------------------------------------------------------------
// Contacts
// ---------------------------------------------------------------------------

export function useContacts() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["contacts"],
    queryFn: async () => {
      if (!actor) return [] as Contact[];
      try {
        return await castActor(actor).listContacts();
      } catch {
        return [] as Contact[];
      }
    },
    enabled: !isFetching,
  });
}

export function useContactsByInstitution(institutionId: bigint | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: [
      "contacts",
      "by-institution",
      institutionId?.toString() ?? "null",
    ],
    queryFn: async () => {
      if (!actor || institutionId === null) return [] as Contact[];
      try {
        return await castActor(actor).listContactsByInstitution(institutionId);
      } catch {
        return [] as Contact[];
      }
    },
    enabled: !isFetching && institutionId !== null,
  });
}

export function useContact(id: bigint | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["contacts", id?.toString() ?? "null"],
    queryFn: async () => {
      if (!actor || id === null) return null;
      try {
        return await castActor(actor).getContact(id);
      } catch {
        return null;
      }
    },
    enabled: !isFetching && id !== null,
  });
}

export function useCreateContact() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: ContactInput) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).addContact(input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["contacts"] });
    },
  });
}

export function useUpdateContact() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      input,
    }: {
      id: bigint;
      input: ContactInput;
    }) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).updateContact(id, input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["contacts"] });
    },
  });
}

export function useSetContactMarketingConsent() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      consent,
    }: {
      id: bigint;
      consent: boolean;
    }) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).setContactMarketingConsent(id, consent);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["contacts"] });
    },
  });
}

export function useSetContactUnsubscribed() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      unsubscribed,
    }: {
      id: bigint;
      unsubscribed: boolean;
    }) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).setContactUnsubscribed(id, unsubscribed);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["contacts"] });
    },
  });
}

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

export function useProjects() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["projects"],
    queryFn: async () => {
      if (!actor) return [] as Project[];
      try {
        return await castActor(actor).listProjects();
      } catch {
        return [] as Project[];
      }
    },
    enabled: !isFetching,
  });
}

export function useProjectsByInstitution(institutionId: bigint | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: [
      "projects",
      "by-institution",
      institutionId?.toString() ?? "null",
    ],
    queryFn: async () => {
      if (!actor || institutionId === null) return [] as Project[];
      try {
        return await castActor(actor).listProjectsByInstitution(institutionId);
      } catch {
        return [] as Project[];
      }
    },
    enabled: !isFetching && institutionId !== null,
  });
}

export function useProject(id: bigint | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["projects", id?.toString() ?? "null"],
    queryFn: async () => {
      if (!actor || id === null) return null;
      try {
        return await castActor(actor).getProject(id);
      } catch {
        return null;
      }
    },
    enabled: !isFetching && id !== null,
  });
}

export function useCreateProject() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: ProjectInput) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).addProject(input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}

export function useUpdateProject() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      input,
    }: {
      id: bigint;
      input: ProjectInput;
    }) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).updateProject(id, input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}

export function useSetProjectStage() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      stage,
    }: {
      id: bigint;
      stage: ProjectStage;
    }) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).setProjectStage(id, stage);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}

export function useProjectsApproachingDeadlines(windowDays: bigint) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["projects", "approaching-deadlines", windowDays.toString()],
    queryFn: async () => {
      if (!actor) return [] as Project[];
      try {
        return await castActor(actor).listProjectsApproachingDeadlines(
          windowDays,
        );
      } catch {
        return [] as Project[];
      }
    },
    enabled: !isFetching,
  });
}

// ---------------------------------------------------------------------------
// Communications
// ---------------------------------------------------------------------------

export function useCommunications() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["communications"],
    queryFn: async () => {
      if (!actor) return [] as CommunicationRecord[];
      try {
        return await castActor(actor).listCommunications();
      } catch {
        return [] as CommunicationRecord[];
      }
    },
    enabled: !isFetching,
  });
}

export function useCommunicationsByContact(contactId: bigint | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["communications", "by-contact", contactId?.toString() ?? "null"],
    queryFn: async () => {
      if (!actor || contactId === null) return [] as CommunicationRecord[];
      try {
        return await castActor(actor).listCommunicationsByContact(contactId);
      } catch {
        return [] as CommunicationRecord[];
      }
    },
    enabled: !isFetching && contactId !== null,
  });
}

export function useCommunicationsByInstitution(institutionId: bigint | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: [
      "communications",
      "by-institution",
      institutionId?.toString() ?? "null",
    ],
    queryFn: async () => {
      if (!actor || institutionId === null) return [] as CommunicationRecord[];
      try {
        return await castActor(actor).listCommunicationsByInstitution(
          institutionId,
        );
      } catch {
        return [] as CommunicationRecord[];
      }
    },
    enabled: !isFetching && institutionId !== null,
  });
}

export function useCommunicationsByProject(projectId: bigint | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["communications", "by-project", projectId?.toString() ?? "null"],
    queryFn: async () => {
      if (!actor || projectId === null) return [] as CommunicationRecord[];
      try {
        return await castActor(actor).listCommunicationsByProject(projectId);
      } catch {
        return [] as CommunicationRecord[];
      }
    },
    enabled: !isFetching && projectId !== null,
  });
}

export function useCreateCommunication() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CommunicationInput) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).addCommunication(input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["communications"] });
    },
  });
}

// ---------------------------------------------------------------------------
// Email
// ---------------------------------------------------------------------------

export function useEmailSettings() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["email-settings"],
    queryFn: async () => {
      if (!actor) return DEFAULT_EMAIL_SETTINGS;
      try {
        return await castActor(actor).getEmailSettings();
      } catch {
        return DEFAULT_EMAIL_SETTINGS;
      }
    },
    enabled: !isFetching,
    staleTime: 5 * 60 * 1000,
  });
}

export function useSaveEmailSettings() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: EmailSettings) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).saveEmailSettings(input);
    },
    onSuccess: (settings) => {
      queryClient.setQueryData(["email-settings"], settings);
    },
  });
}

export function useEmailProviderConfig() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["email-provider-config"],
    queryFn: async () => {
      if (!actor) return DEFAULT_EMAIL_PROVIDER_CONFIG;
      try {
        return await castActor(actor).getEmailProviderConfig();
      } catch {
        return DEFAULT_EMAIL_PROVIDER_CONFIG;
      }
    },
    enabled: !isFetching,
    staleTime: 5 * 60 * 1000,
  });
}

export function useSaveEmailProviderConfig() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: EmailProviderConfig) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).saveEmailProviderConfig(input);
    },
    onSuccess: (config) => {
      queryClient.setQueryData(["email-provider-config"], config);
    },
  });
}

export function useDispatchEmail() {
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async ({
      func,
      recipient,
      payload,
    }: {
      func: EmailFunction;
      recipient: string;
      payload: string;
    }) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).dispatchEmail(func, recipient, payload);
    },
  });
}

// ---------------------------------------------------------------------------
// HubSpot
// ---------------------------------------------------------------------------

export function useHubSpotConfig() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["hubspot-config"],
    queryFn: async () => {
      if (!actor) return DEFAULT_HUBSPOT_CONFIG;
      try {
        return await castActor(actor).getHubSpotConfig();
      } catch {
        return DEFAULT_HUBSPOT_CONFIG;
      }
    },
    enabled: !isFetching,
    staleTime: 5 * 60 * 1000,
  });
}

export function useSaveHubSpotConfig() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: HubSpotConfig) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).saveHubSpotConfig(input);
    },
    onSuccess: (config) => {
      queryClient.setQueryData(["hubspot-config"], config);
    },
  });
}

export function useSyncHubSpotContact() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ contactId }: { contactId: bigint }) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).syncContactToHubSpot(contactId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["contacts"] });
    },
  });
}

export function useSyncHubSpotInstitution() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ institutionId }: { institutionId: bigint }) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).syncInstitutionToHubSpot(institutionId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["institutions"] });
    },
  });
}

export function useCreateHubSpotDeal() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ projectId }: { projectId: bigint }) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).createHubSpotDeal(projectId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}

export function useUpdateHubSpotDealStage() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      projectId,
      newStage,
    }: {
      projectId: bigint;
      newStage: string;
    }) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).updateHubSpotDealStage(projectId, newStage);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}

export function useRetryHubSpotSync() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      kind,
      id,
    }: {
      kind: "contact" | "institution";
      id: bigint;
    }) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return kind === "contact"
        ? await castActor(actor).retryContactSync(id)
        : await castActor(actor).retryInstitutionSync(id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["contacts"] });
      void queryClient.invalidateQueries({ queryKey: ["institutions"] });
    },
  });
}

// ---------------------------------------------------------------------------
// Newsletter campaigns
// ---------------------------------------------------------------------------

export function useCampaigns() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["campaigns"],
    queryFn: async () => {
      if (!actor) return [] as NewsletterCampaign[];
      try {
        return await castActor(actor).listCampaigns();
      } catch {
        return [] as NewsletterCampaign[];
      }
    },
    enabled: !isFetching,
  });
}

export function useCampaign(id: bigint | null) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["campaigns", id?.toString() ?? "null"],
    queryFn: async () => {
      if (!actor || id === null) return null;
      try {
        return await castActor(actor).getCampaign(id);
      } catch {
        return null;
      }
    },
    enabled: !isFetching && id !== null,
  });
}

export function useCreateCampaign() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: NewsletterCampaignInput) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).addCampaign(input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["campaigns"] });
    },
  });
}

export function useUpdateCampaign() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      input,
    }: {
      id: bigint;
      input: NewsletterCampaignInput;
    }) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).updateCampaign(id, input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["campaigns"] });
    },
  });
}

export function useMarkCampaignSent() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      recipientCount,
    }: {
      id: bigint;
      recipientCount: bigint;
    }) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).markCampaignSent(id, recipientCount);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["campaigns"] });
    },
  });
}

export function useArchiveCampaign() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).archiveCampaign(id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["campaigns"] });
    },
  });
}

export function useExportAudience() {
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async ({ segment }: { segment: AudienceSegment }) => {
      if (!actor) throw new Error("Backend actor is not ready.");
      return await castActor(actor).exportAudience(segment);
    },
  });
}

// ---------------------------------------------------------------------------
// Re-export enum values used as runtime values by pages
// ---------------------------------------------------------------------------

export type {
  ApprovalStatus,
  AssetStatus,
  CampaignStatus,
  CampaignType,
  ClaimVerificationStatus,
  CommunicationChannel,
  CommunicationPreference,
  InstitutionType,
  PermissionStatus,
  ProductionStatus,
  ProjectStage,
  ScriptStatus,
};
