import type { Principal } from "@icp-sdk/core/principal";
import {
  ApprovalStatus,
  AssetStatus,
  AudienceSegment,
  CampaignStatus,
  CampaignType,
  CaseStudy,
  ClaimVerificationStatus,
  CommunicationChannel,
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
  LeadNote,
  LeadStatus,
  NewsletterCampaign,
  NewsletterCampaignInput,
  PermissionStatus,
  ProductionStatus,
  Project,
  ProjectInput,
  ProjectStage,
  Result,
  Result__1,
  ScriptStatus,
  SiteSettings,
  UserRole,
  type AudienceExportResult,
  type CommunicationInput,
  type backendInterface,
} from "../backend";

// ---------------------------------------------------------------------------
// Sample data
// ---------------------------------------------------------------------------

const DAY_MS = 86_400_000;
const now = Date.now();
const inDays = (n: number): bigint => BigInt(now + n * DAY_MS);

const sampleLead: Lead = {
  id: BigInt(1),
  firstName: "Jordan",
  lastName: "Rivera",
  workEmail: "jrivera@umbc.edu",
  phone: "(410) 455-1000",
  institution: "UMBC",
  department: "Student Disability Services",
  roleOrTitle: "Director of Student Disability Services",
  communicationChallenge:
    "Students with cognitive disabilities struggle to navigate the accommodation request process.",
  processOrTopic: "Accommodation request workflow",
  intendedStudentAudience:
    "Undergraduate students registered with Disability Services",
  currentCommunicationMethod: "PDF forms emailed to staff",
  approximateVideoCount: "3–5",
  desiredCompletionDate: "2025-09-01",
  accessibilityRequirements:
    "Open captions, audio description, transcript, plain-language narration",
  languageNeeds: "English",
  sourceMaterialLink: "",
  budgetRange: "$15,000–$25,000",
  procurementRequirements: "PO required; vendor W-9 on file",
  additionalDetails:
    "We'd like to produce a series of explainer videos for our accommodation request process.",
  referralSource: "Conference — AHEAD",
  marketingConsent: true,
  privacyAcknowledgement: true,
  submittedAt: BigInt(1717200000000),
  status: LeadStatus.NewInquiry,
  assignee: undefined,
  notes: [],
  followUpDate: undefined,
  referenceNumber: "IA-2025-0001",
  archived: false,
  convertedToProject: false,
};

const sampleSettings: SiteSettings = {
  schedulingUrl: "https://cal.com/instructai/intro",
  businessEmail: "instructai.org@gmail.com",
  businessPhone: "515-229-1666",
};

const sampleCaseStudies: CaseStudy[] = [
  {
    id: BigInt(1),
    client: "UMBC",
    department: "Student Disability Services",
    communicationChallenge:
      "Students needed a clearer starting point for navigating support and accommodations.",
    videoPurpose:
      "Introduce students to disability services and provide a clearer starting point for navigating support and accommodations.",
    intendedAudience: "Current and prospective UMBC students",
    description:
      "UMBC Student Disability Services uses an InstructAI explainer video on its public landing page to introduce students to disability services and provide a clearer starting point for navigating support and accommodations.",
    qualifiedResult: undefined,
    qualifiedResultVerification: ClaimVerificationStatus.ClientReported,
    videoUrl: "https://youtu.be/ymI7fxjqloE",
    thumbnailUrl: "",
    deploymentLocation: "Public landing page for Student Disability Services",
    publicationPermission: PermissionStatus.Approved,
    transcript: "",
    sortOrder: BigInt(1),
  },
  {
    id: BigInt(2),
    client: "UMBC",
    department: "Retriever Integrated Health",
    communicationChallenge:
      "Students struggled to navigate the Aetna student health insurance plan.",
    videoPurpose:
      "Help students navigate the Aetna student health insurance plan.",
    intendedAudience: "UMBC students enrolled in the Aetna student health plan",
    description:
      "UMBC Retriever Integrated Health uses an InstructAI explainer video to help students navigate the Aetna student health insurance plan.",
    qualifiedResult:
      "Client-reported outcome: fewer routine student calls related to navigating the Aetna student health insurance plan.",
    qualifiedResultVerification: ClaimVerificationStatus.Unverified,
    videoUrl: "https://youtu.be/d56yugKxMIs",
    thumbnailUrl: "",
    deploymentLocation: "Retriever Integrated Health website",
    publicationPermission: PermissionStatus.Approved,
    transcript: "",
    sortOrder: BigInt(2),
  },
  {
    id: BigInt(3),
    client: "The WellBEING Partnership",
    department: "Higher Education Wellness Programming",
    communicationChallenge:
      "Higher-education communities need a clearer, more welcoming way to introduce students, faculty, and staff to wellbeing resources and how to engage with them.",
    videoPurpose:
      "Introduce The WellBEING Partnership and help higher-education audiences understand the wellbeing resources available to them and how to take part.",
    intendedAudience:
      "Higher-education students, faculty, and staff seeking wellbeing resources",
    description:
      "The WellBEING Partnership is a higher-education related project that uses an InstructAI explainer video to introduce its wellbeing programming and help campus audiences understand the resources available to them and how to engage. Permission to publish this case study has not yet been requested.",
    qualifiedResult: undefined,
    qualifiedResultVerification: ClaimVerificationStatus.Unverified,
    videoUrl: "https://youtu.be/h0wgokJf9rc",
    thumbnailUrl: "",
    deploymentLocation: "Program outreach and partner channels",
    publicationPermission: PermissionStatus.NotRequested,
    transcript: "",
    sortOrder: BigInt(3),
  },
  {
    id: BigInt(4),
    client: "I Love Black People",
    department: "Student Affinity Group — Safe Spaces Navigation",
    communicationChallenge:
      "African American students need a clearer, more welcoming way to find and navigate safe spaces on campus and in their communities.",
    videoPurpose:
      "Help the I Love Black People affinity group introduce its mission and help African American students navigate safe spaces.",
    intendedAudience:
      "African American students seeking safe spaces and community support",
    description:
      "I Love Black People is a student affinity group that helps African Americans navigate safe spaces. InstructAI produced two promo versions for the group — one animated and one live shot. This case study stores the primary promo link; the second version can be added later via the admin surface (the case study schema keeps a single videoUrl field, so the alternate link is noted here rather than stored separately). Permission to publish this case study has not yet been requested.",
    qualifiedResult: undefined,
    qualifiedResultVerification: ClaimVerificationStatus.Unverified,
    videoUrl: "https://youtu.be/6dC-ma9Zvko",
    thumbnailUrl: "",
    deploymentLocation: "Affinity group outreach and partner channels",
    publicationPermission: PermissionStatus.NotRequested,
    transcript: "",
    sortOrder: BigInt(4),
  },
];

// --- Institutions -----------------------------------------------------------

const sampleInstitutions: Institution[] = [
  {
    id: BigInt(1),
    name: "UMBC",
    institutionType: InstitutionType.University,
    location: "Baltimore, MD",
    website: "https://umbc.edu",
    activeClient: true,
    notes:
      "Active client. Two explainer videos delivered; renewal conversation in progress for a third video on financial aid appeals.",
    hubspotId: undefined,
    currentProjectIds: [BigInt(1)],
    completedProjectIds: [BigInt(2)],
  },
  {
    id: BigInt(2),
    name: "Catonsville Community College",
    institutionType: InstitutionType.CommunityCollege,
    location: "Catonsville, MD",
    website: "https://ccbcmd.edu",
    activeClient: false,
    notes:
      "Prospective client. Initial discovery call held; awaiting decision on accessibility explainer series for the advising office.",
    hubspotId: undefined,
    currentProjectIds: [],
    completedProjectIds: [],
  },
];

// --- Contacts ---------------------------------------------------------------

const sampleContacts: Contact[] = [
  {
    id: BigInt(1),
    name: "Jordan Rivera",
    email: "jrivera@umbc.edu",
    phone: "(410) 455-1000",
    title: "Director of Student Disability Services",
    department: "Student Disability Services",
    institutionId: BigInt(1),
    communicationPreference: CommunicationPreference.Email,
    marketingConsent: true,
    unsubscribed: false,
    notes:
      "Primary contact for the UMBC accommodation-request video project. Prefers email; responds within 1–2 business days.",
    lastContact: BigInt(now - 12 * DAY_MS),
    nextFollowUp: inDays(4),
    hubspotId: undefined,
  },
  {
    id: BigInt(2),
    name: "Priya Natarajan",
    email: "pnatarajan@umbc.edu",
    phone: "(410) 455-1840",
    title: "Associate Director, Retriever Integrated Health",
    department: "Retriever Integrated Health",
    institutionId: BigInt(1),
    communicationPreference: CommunicationPreference.VideoMeeting,
    marketingConsent: true,
    unsubscribed: false,
    notes:
      "Sponsor of the Aetna student health insurance explainer. Open to a renewal video for the next plan year.",
    lastContact: BigInt(now - 30 * DAY_MS),
    nextFollowUp: undefined,
    hubspotId: undefined,
  },
  {
    id: BigInt(3),
    name: "Marcus Holloway",
    email: "mholloway@ccbcmd.edu",
    phone: "(443) 840-2000",
    title: "Dean of Advising",
    department: "Advising & Student Success",
    institutionId: BigInt(2),
    communicationPreference: CommunicationPreference.Phone,
    marketingConsent: false,
    unsubscribed: false,
    notes:
      "Prospective contact at Catonsville Community College. Has not granted marketing consent; outreach limited to project-related communication only.",
    lastContact: BigInt(now - 45 * DAY_MS),
    nextFollowUp: undefined,
    hubspotId: undefined,
  },
  {
    id: BigInt(4),
    name: "Dana Whitfield",
    email: "dwhitfield@umbc.edu",
    phone: "(410) 455-2333",
    title: "Communications Manager",
    department: "University Communications",
    institutionId: BigInt(1),
    communicationPreference: CommunicationPreference.Email,
    marketingConsent: true,
    unsubscribed: true,
    notes:
      "Previously subscribed to the newsletter but has since unsubscribed. Do not send marketing email; project-related email remains permitted.",
    lastContact: BigInt(now - 60 * DAY_MS),
    nextFollowUp: undefined,
    hubspotId: undefined,
  },
];

// --- Projects ---------------------------------------------------------------

const sampleProjects: Project[] = [
  {
    id: BigInt(1),
    title: "Accommodation request workflow explainer",
    institutionId: BigInt(1),
    department: "Student Disability Services",
    videoTopic: "How to request an accommodation",
    communicationObjective:
      "Walk students through the accommodation request process step by step.",
    intendedAudience:
      "Undergraduate students registered with Disability Services",
    requiredStudentAction: "Submit an accommodation request online",
    stage: ProjectStage.ClientScriptReview,
    approvalStatus: ApprovalStatus.InReview,
    permissionStatus: PermissionStatus.Approved,
    brandAssetsStatus: AssetStatus.Received,
    scriptStatus: ScriptStatus.InClientReview,
    productionStatus: ProductionStatus.NotStarted,
    sourceMaterialLinks: [],
    finalVideoLink: "",
    publicationLocation: "Student Disability Services landing page",
    primaryContactId: BigInt(1),
    additionalReviewerIds: [BigInt(2)],
    revisionRound: BigInt(0),
    internalNotes:
      "Script in client review. Review deadline approaching; follow up with Jordan Rivera.",
    reviewDeadline: inDays(8),
    deliveryDeadline: inDays(40),
    renewalDate: undefined,
    hubspotDealId: undefined,
  },
  {
    id: BigInt(2),
    title: "Aetna student health insurance navigation",
    institutionId: BigInt(1),
    department: "Retriever Integrated Health",
    videoTopic: "Navigating the Aetna student health insurance plan",
    communicationObjective:
      "Help students understand and use their Aetna student health insurance benefits.",
    intendedAudience: "UMBC students enrolled in the Aetna student health plan",
    requiredStudentAction: "Find an in-network provider or file a claim",
    stage: ProjectStage.Production,
    approvalStatus: ApprovalStatus.Approved,
    permissionStatus: PermissionStatus.Approved,
    brandAssetsStatus: AssetStatus.Received,
    scriptStatus: ScriptStatus.Approved,
    productionStatus: ProductionStatus.InProduction,
    sourceMaterialLinks: [],
    finalVideoLink: "",
    publicationLocation: "Retriever Integrated Health website",
    primaryContactId: BigInt(2),
    additionalReviewerIds: [],
    revisionRound: BigInt(0),
    internalNotes: "In production. Voiceover recorded; assembly in progress.",
    reviewDeadline: undefined,
    deliveryDeadline: inDays(35),
    renewalDate: undefined,
    hubspotDealId: undefined,
  },
  {
    id: BigInt(3),
    title: "Disability services overview (delivered)",
    institutionId: BigInt(1),
    department: "Student Disability Services",
    videoTopic: "Introduction to disability services",
    communicationObjective:
      "Introduce students to disability services and provide a clearer starting point for navigating support and accommodations.",
    intendedAudience: "Current and prospective UMBC students",
    requiredStudentAction: "Contact Disability Services for support",
    stage: ProjectStage.Delivered,
    approvalStatus: ApprovalStatus.Approved,
    permissionStatus: PermissionStatus.Approved,
    brandAssetsStatus: AssetStatus.Received,
    scriptStatus: ScriptStatus.Approved,
    productionStatus: ProductionStatus.Finalized,
    sourceMaterialLinks: [],
    finalVideoLink: "",
    publicationLocation: "Public landing page for Student Disability Services",
    primaryContactId: BigInt(1),
    additionalReviewerIds: [],
    revisionRound: BigInt(0),
    internalNotes: "Delivered and published. Renewal conversation pending.",
    reviewDeadline: undefined,
    deliveryDeadline: undefined,
    renewalDate: inDays(22),
    hubspotDealId: undefined,
  },
];

// --- Communications ---------------------------------------------------------

const sampleCommunications: CommunicationRecord[] = [
  {
    id: BigInt(1),
    date: BigInt(now - 7 * DAY_MS),
    channel: CommunicationChannel.Email,
    subject: "Script review reminder — accommodation request explainer",
    summary:
      "Sent a reminder to Jordan Rivera that the script review deadline is approaching. Awaiting feedback on the latest draft.",
    followUpRequired: true,
    followUpDate: inDays(2),
    contactId: BigInt(1),
    institutionId: BigInt(1),
    relatedLeadId: undefined,
    relatedProjectId: BigInt(1),
  },
  {
    id: BigInt(2),
    date: BigInt(now - 21 * DAY_MS),
    channel: CommunicationChannel.VideoMeeting,
    subject: "Discovery call — Catonsville Community College",
    summary:
      "Introductory discovery call with the Dean of Advising. Reviewed the accessibility explainer concept and next steps. No follow-up required at this time.",
    followUpRequired: false,
    followUpDate: undefined,
    contactId: BigInt(3),
    institutionId: BigInt(2),
    relatedLeadId: undefined,
    relatedProjectId: undefined,
  },
];

// --- Email settings & provider config ---------------------------------------

const sampleEmailSettings: EmailSettings = {
  senderDisplayName: "InstructAI",
  primaryEmail: "instructai.org@gmail.com",
  generalInquiryEmail: "instructai.org@gmail.com",
  projectEmail: "projects@instructai.org",
  proposalEmail: "proposals@instructai.org",
  replyToAddress: "instructai.org@gmail.com",
};

const sampleEmailProviderConfig: EmailProviderConfig = {
  provider: "",
  fromDomain: "",
  apiKey: "",
  configured: false,
};

// --- HubSpot config ---------------------------------------------------------

const sampleHubSpotConfig: HubSpotConfig = {
  enabled: false,
  apiKey: "",
  portalId: "",
  lastSyncAt: undefined,
};

// --- Newsletter campaigns ----------------------------------------------------

const sampleCampaigns: NewsletterCampaign[] = [
  {
    id: BigInt(1),
    title: "Fall semester accessibility planning reminder",
    subject: "Plan your accessible student communications this fall",
    previewText:
      "A short note on getting accessibility explainer videos ready before the semester starts.",
    content:
      "Hi {{first_name}},\n\nAs the fall semester approaches, now is a good time to plan accessible student communications. InstructAI can help you produce captioned, audio-described explainer videos that meet your accessibility requirements.\n\nReply to this email or schedule a brief call to discuss your fall plans.\n\n— The InstructAI team",
    audience: AudienceSegment.ProspectiveClients,
    campaignType: CampaignType.SemesterPlanningReminder,
    status: CampaignStatus.Draft,
    recipientCount: BigInt(0),
    scheduledDate: undefined,
    sentDate: undefined,
    externalCampaignId: "",
  },
  {
    id: BigInt(2),
    title: "New video example: navigating student health insurance",
    subject: "See how UMBC helps students navigate their health plan",
    previewText:
      "A new explainer video example from a recent InstructAI engagement.",
    content:
      "Hi {{first_name}},\n\nWe recently helped UMBC's Retriever Integrated Health produce an explainer video that walks students through the Aetna student health insurance plan. The video is captioned, audio-described, and written in plain language.\n\nIf a similar video would help your students, we'd love to talk.\n\n— The InstructAI team",
    audience: AudienceSegment.MarketingSubscribers,
    campaignType: CampaignType.NewVideoExample,
    status: CampaignStatus.Ready,
    recipientCount: BigInt(0),
    scheduledDate: undefined,
    sentDate: undefined,
    externalCampaignId: "",
  },
];

// ---------------------------------------------------------------------------
// Mock backend
// ---------------------------------------------------------------------------

let nextLeadId = BigInt(2);
let nextReferenceNumber = 2;
let nextInstitutionId = BigInt(3);
let nextContactId = BigInt(5);
let nextProjectId = BigInt(4);
let nextCommunicationId = BigInt(3);
let nextCampaignId = BigInt(3);

function makeReferenceNumber(): string {
  const year = new Date().getFullYear();
  const num = String(nextReferenceNumber).padStart(4, "0");
  nextReferenceNumber += 1;
  return `IA-${year}-${num}`;
}

export const mockBackend: backendInterface = {
  _initialize_access_control: async (): Promise<void> => undefined,
  _internet_identity_sign_in_finish: async (): Promise<Result__1> => ({
    __kind__: "ok",
    ok: null,
  }),
  _internet_identity_sign_in_start: async (): Promise<Uint8Array> =>
    new Uint8Array(),
  assignCallerUserRole: async (_user: Principal, _role: UserRole) => undefined,
  execute: async (_qJson: string): Promise<Result> => ({
    hasMore: false,
    rows: [],
  }),
  getCallerUserRole: async (): Promise<UserRole> => UserRole.guest,
  getSiteSettings: async (): Promise<SiteSettings> => sampleSettings,
  isCallerAdmin: async (): Promise<boolean> => false,
  saveSiteSettings: async (newSettings: SiteSettings): Promise<SiteSettings> =>
    newSettings,
  schema: async (): Promise<string> =>
    JSON.stringify({
      entities: [
        {
          name: "lead",
          fields: [
            { name: "id", type: "nat" },
            { name: "firstName", type: "text" },
            { name: "lastName", type: "text" },
            { name: "workEmail", type: "text" },
            { name: "phone", type: "text" },
            { name: "institution", type: "text" },
            { name: "department", type: "text" },
            { name: "roleOrTitle", type: "text" },
            { name: "communicationChallenge", type: "text" },
            { name: "processOrTopic", type: "text" },
            { name: "intendedStudentAudience", type: "text" },
            { name: "currentCommunicationMethod", type: "text" },
            { name: "approximateVideoCount", type: "text" },
            { name: "desiredCompletionDate", type: "text" },
            { name: "accessibilityRequirements", type: "text" },
            { name: "languageNeeds", type: "text" },
            { name: "sourceMaterialLink", type: "text" },
            { name: "budgetRange", type: "text" },
            { name: "procurementRequirements", type: "text" },
            { name: "additionalDetails", type: "text" },
            { name: "referralSource", type: "text" },
            { name: "marketingConsent", type: "bool" },
            { name: "privacyAcknowledgement", type: "bool" },
            { name: "submittedAt", type: "nat" },
            { name: "status", type: "text" },
            { name: "assignee", type: "text" },
            { name: "notes", type: "vec record { text; text; nat }" },
            { name: "followUpDate", type: "nat" },
            { name: "referenceNumber", type: "text" },
            { name: "archived", type: "bool" },
            { name: "convertedToProject", type: "bool" },
          ],
        },
        {
          name: "caseStudy",
          fields: [
            { name: "id", type: "nat" },
            { name: "client", type: "text" },
            { name: "department", type: "text" },
            { name: "communicationChallenge", type: "text" },
            { name: "videoPurpose", type: "text" },
            { name: "intendedAudience", type: "text" },
            { name: "description", type: "text" },
            { name: "qualifiedResult", type: "text" },
            { name: "videoUrl", type: "text" },
            { name: "thumbnailUrl", type: "text" },
            { name: "deploymentLocation", type: "text" },
            { name: "publicationPermission", type: "text" },
            { name: "transcript", type: "text" },
            { name: "sortOrder", type: "nat" },
          ],
        },
        {
          name: "siteSettings",
          fields: [
            { name: "schedulingUrl", type: "text" },
            { name: "businessEmail", type: "text" },
            { name: "businessPhone", type: "text" },
          ],
        },
      ],
    }),

  // Leads — read
  listLeads: async (): Promise<Lead[]> => [sampleLead],
  getLead: async (leadId: bigint): Promise<Lead | null> => {
    if (leadId === sampleLead.id) return sampleLead;
    return null;
  },

  // Leads — submit (public)
  submitLead: async (input: LeadInput): Promise<Lead> => {
    const id = nextLeadId;
    nextLeadId += BigInt(1);
    const lead: Lead = {
      id,
      firstName: input.firstName,
      lastName: input.lastName,
      workEmail: input.workEmail,
      phone: input.phone,
      institution: input.institution,
      department: input.department,
      roleOrTitle: input.roleOrTitle,
      communicationChallenge: input.communicationChallenge,
      processOrTopic: input.processOrTopic,
      intendedStudentAudience: input.intendedStudentAudience,
      currentCommunicationMethod: input.currentCommunicationMethod,
      approximateVideoCount: input.approximateVideoCount,
      desiredCompletionDate: input.desiredCompletionDate,
      accessibilityRequirements: input.accessibilityRequirements,
      languageNeeds: input.languageNeeds,
      sourceMaterialLink: input.sourceMaterialLink,
      budgetRange: input.budgetRange,
      procurementRequirements: input.procurementRequirements,
      additionalDetails: input.additionalDetails,
      referralSource: input.referralSource,
      marketingConsent: input.marketingConsent,
      privacyAcknowledgement: input.privacyAcknowledgement,
      submittedAt: BigInt(Date.now()),
      status: LeadStatus.NewInquiry,
      assignee: undefined,
      notes: [],
      followUpDate: undefined,
      referenceNumber: makeReferenceNumber(),
      archived: false,
      convertedToProject: false,
    };
    return lead;
  },

  // Leads — manage (admin)
  updateLeadStatus: async (leadId: bigint, status: LeadStatus): Promise<Lead> => {
    if (leadId !== sampleLead.id) {
      throw new Error(`Mock: lead ${leadId} not found`);
    }
    return { ...sampleLead, status };
  },
  assignLead: async (
    leadId: bigint,
    assignee: string | null,
  ): Promise<Lead> => {
    if (leadId !== sampleLead.id) {
      throw new Error(`Mock: lead ${leadId} not found`);
    }
    return { ...sampleLead, assignee: assignee ?? undefined };
  },
  addLeadNote: async (leadId: bigint, noteText: string): Promise<Lead> => {
    if (leadId !== sampleLead.id) {
      throw new Error(`Mock: lead ${leadId} not found`);
    }
    const note: LeadNote = {
      text: noteText,
      author: "admin@instructai.studio",
      timestamp: BigInt(Date.now()),
    };
    return { ...sampleLead, notes: [...sampleLead.notes, note] };
  },
  setLeadFollowUpDate: async (
    leadId: bigint,
    followUpDate: bigint | null,
  ): Promise<Lead> => {
    if (leadId !== sampleLead.id) {
      throw new Error(`Mock: lead ${leadId} not found`);
    }
    return { ...sampleLead, followUpDate: followUpDate ?? undefined };
  },
  archiveLead: async (leadId: bigint): Promise<Lead> => {
    if (leadId !== sampleLead.id) {
      throw new Error(`Mock: lead ${leadId} not found`);
    }
    return { ...sampleLead, archived: true, status: LeadStatus.Archived };
  },
  convertLeadToProject: async (leadId: bigint): Promise<Lead> => {
    if (leadId !== sampleLead.id) {
      throw new Error(`Mock: lead ${leadId} not found`);
    }
    return {
      ...sampleLead,
      convertedToProject: true,
      status: LeadStatus.ActiveClient,
    };
  },

  // Case studies — public (filtered to Approved / ApprovedWithConditions)
  listCaseStudies: async (): Promise<CaseStudy[]> =>
    sampleCaseStudies.filter(
      (s) =>
        s.publicationPermission === PermissionStatus.Approved ||
        s.publicationPermission === PermissionStatus.ApprovedWithConditions,
    ),

  // Case studies — single record (public, filtered to Approved /
  // ApprovedWithConditions); returns null when not found or not published.
  getCaseStudy: async (caseStudyId: bigint): Promise<CaseStudy | null> => {
    const existing = sampleCaseStudies.find((s) => s.id === caseStudyId);
    if (!existing) return null;
    if (
      existing.publicationPermission !== PermissionStatus.Approved &&
      existing.publicationPermission !== PermissionStatus.ApprovedWithConditions
    ) {
      return null;
    }
    return existing;
  },

  // Case studies — admin (all)
  listCaseStudiesAdmin: async (): Promise<CaseStudy[]> => sampleCaseStudies,

  // Case studies — single record (admin, any publication permission);
  // returns null when not found.
  getCaseStudyAdmin: async (caseStudyId: bigint): Promise<CaseStudy | null> =>
    sampleCaseStudies.find((s) => s.id === caseStudyId) ?? null,

  // Case studies — manage (admin)
  setCaseStudyPublicationPermission: async (
    caseStudyId: bigint,
    permission: PermissionStatus,
  ): Promise<CaseStudy> => {
    const existing = sampleCaseStudies.find((s) => s.id === caseStudyId);
    if (!existing) throw new Error(`Mock: case study ${caseStudyId} not found`);
    return { ...existing, publicationPermission: permission };
  },
  setCaseStudyQualifiedResultVerification: async (
    caseStudyId: bigint,
    verification: ClaimVerificationStatus,
  ): Promise<CaseStudy> => {
    const existing = sampleCaseStudies.find((s) => s.id === caseStudyId);
    if (!existing) throw new Error(`Mock: case study ${caseStudyId} not found`);
    return { ...existing, qualifiedResultVerification: verification };
  },

  // Institutions — read
  listInstitutions: async (): Promise<Institution[]> => sampleInstitutions,
  getInstitution: async (id: bigint): Promise<Institution | null> =>
    sampleInstitutions.find((i) => i.id === id) ?? null,

  // Institutions — manage
  addInstitution: async (input: InstitutionInput): Promise<Institution> => {
    const id = nextInstitutionId;
    nextInstitutionId += BigInt(1);
    return {
      id,
      name: input.name,
      institutionType: input.institutionType,
      location: input.location,
      website: input.website,
      activeClient: input.activeClient,
      notes: input.notes,
      hubspotId: undefined,
      currentProjectIds: [],
      completedProjectIds: [],
    };
  },
  updateInstitution: async (
    id: bigint,
    input: InstitutionInput,
  ): Promise<Institution> => {
    const existing = sampleInstitutions.find((i) => i.id === id);
    if (!existing) throw new Error(`Mock: institution ${id} not found`);
    return {
      ...existing,
      name: input.name,
      institutionType: input.institutionType,
      location: input.location,
      website: input.website,
      activeClient: input.activeClient,
      notes: input.notes,
    };
  },

  // Contacts — read
  listContacts: async (): Promise<Contact[]> => sampleContacts,
  listContactsByInstitution: async (
    institutionId: bigint,
  ): Promise<Contact[]> =>
    sampleContacts.filter((c) => c.institutionId === institutionId),
  getContact: async (id: bigint): Promise<Contact | null> =>
    sampleContacts.find((c) => c.id === id) ?? null,

  // Contacts — manage
  addContact: async (input: ContactInput): Promise<Contact> => {
    const id = nextContactId;
    nextContactId += BigInt(1);
    return {
      id,
      name: input.name,
      email: input.email,
      phone: input.phone,
      title: input.title,
      department: input.department,
      institutionId: input.institutionId,
      communicationPreference: input.communicationPreference,
      marketingConsent: input.marketingConsent,
      unsubscribed: input.unsubscribed,
      notes: input.notes,
      lastContact: input.lastContact,
      nextFollowUp: input.nextFollowUp,
      hubspotId: undefined,
    };
  },
  updateContact: async (id: bigint, input: ContactInput): Promise<Contact> => {
    const existing = sampleContacts.find((c) => c.id === id);
    if (!existing) throw new Error(`Mock: contact ${id} not found`);
    return {
      ...existing,
      name: input.name,
      email: input.email,
      phone: input.phone,
      title: input.title,
      department: input.department,
      institutionId: input.institutionId,
      communicationPreference: input.communicationPreference,
      marketingConsent: input.marketingConsent,
      unsubscribed: input.unsubscribed,
      notes: input.notes,
      lastContact: input.lastContact,
      nextFollowUp: input.nextFollowUp,
    };
  },
  setContactMarketingConsent: async (
    id: bigint,
    consent: boolean,
  ): Promise<Contact> => {
    const existing = sampleContacts.find((c) => c.id === id);
    if (!existing) throw new Error(`Mock: contact ${id} not found`);
    return { ...existing, marketingConsent: consent };
  },
  setContactUnsubscribed: async (
    id: bigint,
    unsubscribed: boolean,
  ): Promise<Contact> => {
    const existing = sampleContacts.find((c) => c.id === id);
    if (!existing) throw new Error(`Mock: contact ${id} not found`);
    return { ...existing, unsubscribed };
  },

  // Projects — read
  listProjects: async (): Promise<Project[]> => sampleProjects,
  listProjectsByInstitution: async (
    institutionId: bigint,
  ): Promise<Project[]> =>
    sampleProjects.filter((p) => p.institutionId === institutionId),
  getProject: async (id: bigint): Promise<Project | null> =>
    sampleProjects.find((p) => p.id === id) ?? null,
  listProjectsApproachingDeadlines: async (
    windowDays: bigint,
  ): Promise<Project[]> => {
    const windowMs = Number(windowDays) * DAY_MS;
    const horizon = now + windowMs;
    return sampleProjects.filter((p) => {
      const deadlines = [p.reviewDeadline, p.deliveryDeadline, p.renewalDate]
        .filter((d): d is bigint => d !== undefined)
        .map(Number);
      return deadlines.some((d) => d >= now && d <= horizon);
    });
  },

  // Projects — manage
  addProject: async (input: ProjectInput): Promise<Project> => {
    const id = nextProjectId;
    nextProjectId += BigInt(1);
    return {
      id,
      title: input.title,
      institutionId: input.institutionId,
      department: input.department,
      videoTopic: input.videoTopic,
      communicationObjective: input.communicationObjective,
      intendedAudience: input.intendedAudience,
      requiredStudentAction: input.requiredStudentAction,
      stage: input.stage,
      approvalStatus: input.approvalStatus,
      permissionStatus: input.permissionStatus,
      brandAssetsStatus: input.brandAssetsStatus,
      scriptStatus: input.scriptStatus,
      productionStatus: input.productionStatus,
      sourceMaterialLinks: input.sourceMaterialLinks,
      finalVideoLink: input.finalVideoLink,
      publicationLocation: input.publicationLocation,
      primaryContactId: input.primaryContactId,
      additionalReviewerIds: input.additionalReviewerIds,
      revisionRound: input.revisionRound,
      internalNotes: input.internalNotes,
      reviewDeadline: input.reviewDeadline,
      deliveryDeadline: input.deliveryDeadline,
      renewalDate: input.renewalDate,
      hubspotDealId: undefined,
    };
  },
  updateProject: async (id: bigint, input: ProjectInput): Promise<Project> => {
    const existing = sampleProjects.find((p) => p.id === id);
    if (!existing) throw new Error(`Mock: project ${id} not found`);
    return {
      ...existing,
      title: input.title,
      institutionId: input.institutionId,
      department: input.department,
      videoTopic: input.videoTopic,
      communicationObjective: input.communicationObjective,
      intendedAudience: input.intendedAudience,
      requiredStudentAction: input.requiredStudentAction,
      stage: input.stage,
      approvalStatus: input.approvalStatus,
      permissionStatus: input.permissionStatus,
      brandAssetsStatus: input.brandAssetsStatus,
      scriptStatus: input.scriptStatus,
      productionStatus: input.productionStatus,
      sourceMaterialLinks: input.sourceMaterialLinks,
      finalVideoLink: input.finalVideoLink,
      publicationLocation: input.publicationLocation,
      primaryContactId: input.primaryContactId,
      additionalReviewerIds: input.additionalReviewerIds,
      revisionRound: input.revisionRound,
      internalNotes: input.internalNotes,
      reviewDeadline: input.reviewDeadline,
      deliveryDeadline: input.deliveryDeadline,
      renewalDate: input.renewalDate,
    };
  },
  setProjectStage: async (id: bigint, stage: ProjectStage): Promise<Project> => {
    const existing = sampleProjects.find((p) => p.id === id);
    if (!existing) throw new Error(`Mock: project ${id} not found`);
    return { ...existing, stage };
  },

  // Communications — read
  listCommunications: async (): Promise<CommunicationRecord[]> =>
    sampleCommunications,
  listCommunicationsByContact: async (
    contactId: bigint,
  ): Promise<CommunicationRecord[]> =>
    sampleCommunications.filter((c) => c.contactId === contactId),
  listCommunicationsByInstitution: async (
    institutionId: bigint,
  ): Promise<CommunicationRecord[]> =>
    sampleCommunications.filter((c) => c.institutionId === institutionId),
  listCommunicationsByProject: async (
    projectId: bigint,
  ): Promise<CommunicationRecord[]> =>
    sampleCommunications.filter((c) => c.relatedProjectId === projectId),

  // Communications — manage
  addCommunication: async (
    input: CommunicationInput,
  ): Promise<CommunicationRecord> => {
    const id = nextCommunicationId;
    nextCommunicationId += BigInt(1);
    return {
      id,
      date: input.date,
      channel: input.channel,
      subject: input.subject,
      summary: input.summary,
      followUpRequired: input.followUpRequired,
      followUpDate: input.followUpDate,
      contactId: input.contactId,
      institutionId: input.institutionId,
      relatedLeadId: input.relatedLeadId,
      relatedProjectId: input.relatedProjectId,
    };
  },

  // Email
  getEmailSettings: async (): Promise<EmailSettings> => sampleEmailSettings,
  saveEmailSettings: async (
    newSettings: EmailSettings,
  ): Promise<EmailSettings> => newSettings,
  getEmailProviderConfig: async (): Promise<EmailProviderConfig> =>
    sampleEmailProviderConfig,
  saveEmailProviderConfig: async (
    newConfig: EmailProviderConfig,
  ): Promise<EmailProviderConfig> => newConfig,
  dispatchEmail: async (
    _func: EmailFunction,
    _recipient: string,
    _payload: string,
  ): Promise<EmailDispatchResult> => ({
    configured: false,
    delivered: false,
    message:
      "Email provider is not configured. Set up a provider in Email Settings before dispatching.",
  }),

  // HubSpot
  getHubSpotConfig: async (): Promise<HubSpotConfig> => sampleHubSpotConfig,
  saveHubSpotConfig: async (
    newConfig: HubSpotConfig,
  ): Promise<HubSpotConfig> => newConfig,
  syncContactToHubSpot: async (_contactId: bigint): Promise<HubSpotSyncResult> => ({
    success: false,
    message: "HubSpot integration is not enabled.",
  }),
  syncInstitutionToHubSpot: async (
    _institutionId: bigint,
  ): Promise<HubSpotSyncResult> => ({
    success: false,
    message: "HubSpot integration is not enabled.",
  }),
  createHubSpotDeal: async (_projectId: bigint): Promise<HubSpotSyncResult> => ({
    success: false,
    message: "HubSpot integration is not enabled.",
  }),
  updateHubSpotDealStage: async (
    _projectId: bigint,
    _newStage: string,
  ): Promise<HubSpotSyncResult> => ({
    success: false,
    message: "HubSpot integration is not enabled.",
  }),
  retryContactSync: async (_contactId: bigint): Promise<HubSpotSyncResult> => ({
    success: false,
    message: "HubSpot integration is not enabled.",
  }),
  retryInstitutionSync: async (
    _institutionId: bigint,
  ): Promise<HubSpotSyncResult> => ({
    success: false,
    message: "HubSpot integration is not enabled.",
  }),

  // Newsletter campaigns
  listCampaigns: async (): Promise<NewsletterCampaign[]> => sampleCampaigns,
  getCampaign: async (id: bigint): Promise<NewsletterCampaign | null> =>
    sampleCampaigns.find((c) => c.id === id) ?? null,
  addCampaign: async (
    input: NewsletterCampaignInput,
  ): Promise<NewsletterCampaign> => {
    const id = nextCampaignId;
    nextCampaignId += BigInt(1);
    return {
      id,
      title: input.title,
      subject: input.subject,
      previewText: input.previewText,
      content: input.content,
      audience: input.audience,
      campaignType: input.campaignType,
      status: input.status,
      recipientCount: BigInt(0),
      scheduledDate: input.scheduledDate,
      sentDate: undefined,
      externalCampaignId: input.externalCampaignId,
    };
  },
  updateCampaign: async (
    id: bigint,
    input: NewsletterCampaignInput,
  ): Promise<NewsletterCampaign> => {
    const existing = sampleCampaigns.find((c) => c.id === id);
    if (!existing) throw new Error(`Mock: campaign ${id} not found`);
    return {
      ...existing,
      title: input.title,
      subject: input.subject,
      previewText: input.previewText,
      content: input.content,
      audience: input.audience,
      campaignType: input.campaignType,
      status: input.status,
      scheduledDate: input.scheduledDate,
      externalCampaignId: input.externalCampaignId,
    };
  },
  markCampaignSent: async (
    id: bigint,
    recipientCount: bigint,
  ): Promise<NewsletterCampaign> => {
    const existing = sampleCampaigns.find((c) => c.id === id);
    if (!existing) throw new Error(`Mock: campaign ${id} not found`);
    return {
      ...existing,
      status: CampaignStatus.Sent,
      recipientCount,
      sentDate: BigInt(Date.now()),
    };
  },
  archiveCampaign: async (id: bigint): Promise<NewsletterCampaign> => {
    const existing = sampleCampaigns.find((c) => c.id === id);
    if (!existing) throw new Error(`Mock: campaign ${id} not found`);
    return { ...existing, status: CampaignStatus.Archived };
  },
  exportAudience: async (
    _segment: AudienceSegment,
  ): Promise<AudienceExportResult> => ({
    excluded: BigInt(0),
    rows: [],
  }),
};
