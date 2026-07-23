import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface NewsletterCampaign {
    id: bigint;
    status: CampaignStatus;
    sentDate?: bigint;
    title: string;
    content: string;
    subject: string;
    scheduledDate?: bigint;
    audience: AudienceSegment;
    previewText: string;
    recipientCount: bigint;
    campaignType: CampaignType;
    externalCampaignId: string;
}
export type Result__1 = {
    __kind__: "ok";
    ok: null;
} | {
    __kind__: "err";
    err: Error_;
};
export interface LeadInput {
    intendedStudentAudience: string;
    additionalDetails: string;
    workEmail: string;
    currentCommunicationMethod: string;
    procurementRequirements: string;
    institution: string;
    privacyAcknowledgement: boolean;
    approximateVideoCount: string;
    communicationChallenge: string;
    roleOrTitle: string;
    referralSource: string;
    languageNeeds: string;
    desiredCompletionDate: string;
    accessibilityRequirements: string;
    phone: string;
    department: string;
    lastName: string;
    marketingConsent: boolean;
    sourceMaterialLink: string;
    budgetRange: string;
    processOrTopic: string;
    firstName: string;
}
export interface Lead {
    id: bigint;
    intendedStudentAudience: string;
    status: LeadStatus;
    assignee?: string;
    additionalDetails: string;
    referenceNumber: string;
    workEmail: string;
    currentCommunicationMethod: string;
    procurementRequirements: string;
    institution: string;
    privacyAcknowledgement: boolean;
    approximateVideoCount: string;
    communicationChallenge: string;
    submittedAt: bigint;
    roleOrTitle: string;
    referralSource: string;
    languageNeeds: string;
    desiredCompletionDate: string;
    convertedToProject: boolean;
    accessibilityRequirements: string;
    notes: Array<LeadNote>;
    phone: string;
    department: string;
    lastName: string;
    marketingConsent: boolean;
    sourceMaterialLink: string;
    budgetRange: string;
    archived: boolean;
    processOrTopic: string;
    followUpDate?: bigint;
    firstName: string;
}
export interface ProjectInput {
    revisionRound: bigint;
    publicationLocation: string;
    deliveryDeadline?: bigint;
    additionalReviewerIds: Array<bigint>;
    title: string;
    brandAssetsStatus: AssetStatus;
    communicationObjective: string;
    finalVideoLink: string;
    institutionId: bigint;
    approvalStatus: ApprovalStatus;
    stage: ProjectStage;
    intendedAudience: string;
    reviewDeadline?: bigint;
    productionStatus: ProductionStatus;
    primaryContactId?: bigint;
    scriptStatus: ScriptStatus;
    sourceMaterialLinks: Array<string>;
    requiredStudentAction: string;
    internalNotes: string;
    department: string;
    renewalDate?: bigint;
    videoTopic: string;
    permissionStatus: PermissionStatus;
}
export interface InstitutionInput {
    institutionType: InstitutionType;
    name: string;
    activeClient: boolean;
    website: string;
    notes: string;
    location: string;
}
export interface Cell {
    value: Value;
    name: string;
}
export interface AudienceExportRow {
    institutionName: string;
    name: string;
    email: string;
    segment: AudienceSegment;
    contactId: bigint;
}
export type Value = {
    __kind__: "int";
    int: bigint;
} | {
    __kind__: "nat";
    nat: bigint;
} | {
    __kind__: "float";
    float: number;
} | {
    __kind__: "bool";
    bool: boolean;
} | {
    __kind__: "null";
    null: null;
} | {
    __kind__: "text";
    text: string;
};
export interface ContactInput {
    title: string;
    nextFollowUp?: bigint;
    unsubscribed: boolean;
    name: string;
    email: string;
    institutionId: bigint;
    communicationPreference: CommunicationPreference;
    notes: string;
    phone: string;
    department: string;
    lastContact?: bigint;
    marketingConsent: boolean;
}
export interface EmailSettings {
    senderDisplayName: string;
    primaryEmail: string;
    generalInquiryEmail: string;
    replyToAddress: string;
    proposalEmail: string;
    projectEmail: string;
}
export interface HubSpotConfig {
    enabled: boolean;
    apiKey: string;
    portalId: string;
    lastSyncAt?: bigint;
}
export interface Contact {
    id: bigint;
    title: string;
    nextFollowUp?: bigint;
    unsubscribed: boolean;
    name: string;
    email: string;
    institutionId: bigint;
    communicationPreference: CommunicationPreference;
    hubspotId?: string;
    notes: string;
    phone: string;
    department: string;
    lastContact?: bigint;
    marketingConsent: boolean;
}
export interface CaseStudy {
    id: bigint;
    videoPurpose: string;
    deploymentLocation: string;
    client: string;
    publicationPermission: PermissionStatus;
    thumbnailUrl: string;
    sortOrder: bigint;
    communicationChallenge: string;
    description: string;
    qualifiedResultVerification: ClaimVerificationStatus;
    intendedAudience: string;
    department: string;
    videoUrl: string;
    transcript: string;
    qualifiedResult?: string;
}
export interface NewsletterCampaignInput {
    status: CampaignStatus;
    title: string;
    content: string;
    subject: string;
    scheduledDate?: bigint;
    audience: AudienceSegment;
    previewText: string;
    campaignType: CampaignType;
    externalCampaignId: string;
}
export type Error_ = {
    __kind__: "FrontendOriginsNotConfigured";
    FrontendOriginsNotConfigured: null;
} | {
    __kind__: "MixedSsoSources";
    MixedSsoSources: {
        otherKeys: Array<string>;
        ssoKeys: Array<string>;
    };
} | {
    __kind__: "Stale";
    Stale: {
        ageNs: bigint;
    };
} | {
    __kind__: "MalformedCandid";
    MalformedCandid: null;
} | {
    __kind__: "AmbiguousAttribute";
    AmbiguousAttribute: {
        field: string;
        sources: Array<string>;
    };
} | {
    __kind__: "NoAttributes";
    NoAttributes: null;
} | {
    __kind__: "UnknownNonce";
    UnknownNonce: null;
} | {
    __kind__: "UntrustedSsoSource";
    UntrustedSsoSource: {
        domain: string;
    };
} | {
    __kind__: "MissingField";
    MissingField: string;
} | {
    __kind__: "FrontendOriginMismatch";
    FrontendOriginMismatch: {
        got: string;
        expected: Array<string>;
    };
};
export interface EmailProviderConfig {
    provider: string;
    fromDomain: string;
    apiKey: string;
    configured: boolean;
}
export interface SiteSettings {
    businessEmail: string;
    schedulingUrl: string;
    businessPhone: string;
}
export interface Result {
    hasMore: boolean;
    rows: Array<Array<Cell>>;
}
export interface HubSpotSyncResult {
    message: string;
    recordId?: string;
    success: boolean;
}
export interface CommunicationInput {
    relatedProjectId?: bigint;
    subject: string;
    date: bigint;
    relatedLeadId?: bigint;
    institutionId?: bigint;
    summary: string;
    followUpRequired: boolean;
    contactId?: bigint;
    channel: CommunicationChannel;
    followUpDate?: bigint;
}
export interface Institution {
    id: bigint;
    completedProjectIds: Array<bigint>;
    institutionType: InstitutionType;
    name: string;
    activeClient: boolean;
    website: string;
    hubspotId?: string;
    currentProjectIds: Array<bigint>;
    notes: string;
    location: string;
}
export interface EmailDispatchResult {
    configured: boolean;
    message: string;
    delivered: boolean;
}
export interface CommunicationRecord {
    id: bigint;
    relatedProjectId?: bigint;
    subject: string;
    date: bigint;
    relatedLeadId?: bigint;
    institutionId?: bigint;
    summary: string;
    followUpRequired: boolean;
    contactId?: bigint;
    channel: CommunicationChannel;
    followUpDate?: bigint;
}
export interface Project {
    id: bigint;
    revisionRound: bigint;
    publicationLocation: string;
    deliveryDeadline?: bigint;
    additionalReviewerIds: Array<bigint>;
    title: string;
    brandAssetsStatus: AssetStatus;
    communicationObjective: string;
    finalVideoLink: string;
    institutionId: bigint;
    approvalStatus: ApprovalStatus;
    stage: ProjectStage;
    intendedAudience: string;
    reviewDeadline?: bigint;
    productionStatus: ProductionStatus;
    primaryContactId?: bigint;
    scriptStatus: ScriptStatus;
    hubspotDealId?: string;
    sourceMaterialLinks: Array<string>;
    requiredStudentAction: string;
    internalNotes: string;
    department: string;
    renewalDate?: bigint;
    videoTopic: string;
    permissionStatus: PermissionStatus;
}
export interface AudienceExportResult {
    excluded: bigint;
    rows: Array<AudienceExportRow>;
}
export interface LeadNote {
    text: string;
    author: string;
    timestamp: bigint;
}
export enum ApprovalStatus {
    Approved = "Approved",
    InReview = "InReview",
    ChangesRequested = "ChangesRequested",
    Pending = "Pending"
}
export enum AssetStatus {
    Requested = "Requested",
    Received = "Received",
    NotRequested = "NotRequested",
    NotRequired = "NotRequired"
}
export enum AudienceSegment {
    ProfessionalNetwork = "ProfessionalNetwork",
    ProspectiveClients = "ProspectiveClients",
    FormerClients = "FormerClients",
    MarketingSubscribers = "MarketingSubscribers",
    CurrentClients = "CurrentClients"
}
export enum CampaignStatus {
    Sent = "Sent",
    Draft = "Draft",
    Ready = "Ready",
    Scheduled = "Scheduled",
    Archived = "Archived"
}
export enum CampaignType {
    NewVideoExample = "NewVideoExample",
    CaseStudy = "CaseStudy",
    AccessibilityGuidance = "AccessibilityGuidance",
    ServiceAnnouncement = "ServiceAnnouncement",
    CommunicationPlanningResource = "CommunicationPlanningResource",
    AnnualVideoUpdateReminder = "AnnualVideoUpdateReminder",
    SemesterPlanningReminder = "SemesterPlanningReminder"
}
export enum ClaimVerificationStatus {
    ClientReported = "ClientReported",
    ThirdPartyVerified = "ThirdPartyVerified",
    InternallyVerified = "InternallyVerified",
    ClientVerified = "ClientVerified",
    Unverified = "Unverified"
}
export enum CommunicationChannel {
    Email = "Email",
    InPersonMeeting = "InPersonMeeting",
    Phone = "Phone",
    VideoMeeting = "VideoMeeting",
    Proposal = "Proposal",
    Other = "Other"
}
export enum CommunicationPreference {
    Email = "Email",
    Phone = "Phone",
    NoPreference = "NoPreference",
    VideoMeeting = "VideoMeeting",
    InPerson = "InPerson"
}
export enum EmailFunction {
    ProjectIntakeConfirmation = "ProjectIntakeConfirmation",
    VisitorInquiryConfirmation = "VisitorInquiryConfirmation",
    ProjectStatusNotification = "ProjectStatusNotification",
    InternalNewLeadNotification = "InternalNewLeadNotification",
    NewsletterConfirmation = "NewsletterConfirmation",
    TestEmail = "TestEmail"
}
export enum InstitutionType {
    K12 = "K12",
    University = "University",
    ResearchInstitute = "ResearchInstitute",
    Nonprofit = "Nonprofit",
    College = "College",
    Other = "Other",
    GovernmentAgency = "GovernmentAgency",
    CommunityCollege = "CommunityCollege"
}
export enum LeadStatus {
    DecisionPending = "DecisionPending",
    InitialReview = "InitialReview",
    DiscoveryScheduled = "DiscoveryScheduled",
    ActiveClient = "ActiveClient",
    ProposalSent = "ProposalSent",
    QualifiedOpportunity = "QualifiedOpportunity",
    NewInquiry = "NewInquiry",
    ClosedNotPursued = "ClosedNotPursued",
    ClosedWon = "ClosedWon",
    Archived = "Archived",
    ProposalInDevelopment = "ProposalInDevelopment"
}
export enum PermissionStatus {
    Approved = "Approved",
    Requested = "Requested",
    NotRequested = "NotRequested",
    ApprovedWithConditions = "ApprovedWithConditions",
    Revoked = "Revoked",
    Expired = "Expired"
}
export enum ProductionStatus {
    Finalized = "Finalized",
    InProduction = "InProduction",
    Revising = "Revising",
    InClientReview = "InClientReview",
    NotStarted = "NotStarted"
}
export enum ProjectStage {
    Production = "Production",
    ClientScriptReview = "ClientScriptReview",
    SourceMaterialsRequested = "SourceMaterialsRequested",
    Delivered = "Delivered",
    SourceMaterialsReceived = "SourceMaterialsReceived",
    ClientVideoReview = "ClientVideoReview",
    UpdateOrRenewalDue = "UpdateOrRenewalDue",
    ScriptDevelopment = "ScriptDevelopment",
    Revision = "Revision",
    FinalApproval = "FinalApproval",
    Archived = "Archived",
    Intake = "Intake",
    Published = "Published"
}
export enum ScriptStatus {
    Approved = "Approved",
    Drafting = "Drafting",
    NotRequired = "NotRequired",
    InClientReview = "InClientReview",
    NotStarted = "NotStarted"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addCampaign(input: NewsletterCampaignInput): Promise<NewsletterCampaign>;
    addCommunication(input: CommunicationInput): Promise<CommunicationRecord>;
    addContact(input: ContactInput): Promise<Contact>;
    addInstitution(input: InstitutionInput): Promise<Institution>;
    addLeadNote(leadId: bigint, noteText: string): Promise<Lead>;
    addProject(input: ProjectInput): Promise<Project>;
    archiveCampaign(id: bigint): Promise<NewsletterCampaign>;
    archiveLead(leadId: bigint): Promise<Lead>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    assignLead(leadId: bigint, assignee: string | null): Promise<Lead>;
    convertLeadToProject(leadId: bigint): Promise<Lead>;
    createHubSpotDeal(projectId: bigint): Promise<HubSpotSyncResult>;
    dispatchEmail(func: EmailFunction, recipient: string, payload: string): Promise<EmailDispatchResult>;
    execute(qJson: string): Promise<Result>;
    exportAudience(segment: AudienceSegment): Promise<AudienceExportResult>;
    getCallerUserRole(): Promise<UserRole>;
    getCampaign(id: bigint): Promise<NewsletterCampaign | null>;
    getCaseStudy(caseStudyId: bigint): Promise<CaseStudy | null>;
    getCaseStudyAdmin(caseStudyId: bigint): Promise<CaseStudy | null>;
    getContact(id: bigint): Promise<Contact | null>;
    getEmailProviderConfig(): Promise<EmailProviderConfig>;
    getEmailSettings(): Promise<EmailSettings>;
    getHubSpotConfig(): Promise<HubSpotConfig>;
    getInstitution(id: bigint): Promise<Institution | null>;
    getLead(leadId: bigint): Promise<Lead | null>;
    getProject(id: bigint): Promise<Project | null>;
    getSiteSettings(): Promise<SiteSettings>;
    isCallerAdmin(): Promise<boolean>;
    listCampaigns(): Promise<Array<NewsletterCampaign>>;
    listCaseStudies(): Promise<Array<CaseStudy>>;
    listCaseStudiesAdmin(): Promise<Array<CaseStudy>>;
    listCommunications(): Promise<Array<CommunicationRecord>>;
    listCommunicationsByContact(contactId: bigint): Promise<Array<CommunicationRecord>>;
    listCommunicationsByInstitution(institutionId: bigint): Promise<Array<CommunicationRecord>>;
    listCommunicationsByProject(projectId: bigint): Promise<Array<CommunicationRecord>>;
    listContacts(): Promise<Array<Contact>>;
    listContactsByInstitution(institutionId: bigint): Promise<Array<Contact>>;
    listInstitutions(): Promise<Array<Institution>>;
    listLeads(): Promise<Array<Lead>>;
    listProjects(): Promise<Array<Project>>;
    listProjectsApproachingDeadlines(windowDays: bigint): Promise<Array<Project>>;
    listProjectsByInstitution(institutionId: bigint): Promise<Array<Project>>;
    markCampaignSent(id: bigint, recipientCount: bigint): Promise<NewsletterCampaign>;
    retryContactSync(contactId: bigint): Promise<HubSpotSyncResult>;
    retryInstitutionSync(institutionId: bigint): Promise<HubSpotSyncResult>;
    saveEmailProviderConfig(newConfig: EmailProviderConfig): Promise<EmailProviderConfig>;
    saveEmailSettings(newSettings: EmailSettings): Promise<EmailSettings>;
    saveHubSpotConfig(newConfig: HubSpotConfig): Promise<HubSpotConfig>;
    saveSiteSettings(newSettings: SiteSettings): Promise<SiteSettings>;
    schema(): Promise<string>;
    setCaseStudyPublicationPermission(caseStudyId: bigint, permission: PermissionStatus): Promise<CaseStudy>;
    setCaseStudyQualifiedResultVerification(caseStudyId: bigint, verification: ClaimVerificationStatus): Promise<CaseStudy>;
    setContactMarketingConsent(id: bigint, consent: boolean): Promise<Contact>;
    setContactUnsubscribed(id: bigint, unsubscribed: boolean): Promise<Contact>;
    setLeadFollowUpDate(leadId: bigint, followUpDate: bigint | null): Promise<Lead>;
    setProjectStage(id: bigint, stage: ProjectStage): Promise<Project>;
    submitLead(input: LeadInput): Promise<Lead>;
    syncContactToHubSpot(contactId: bigint): Promise<HubSpotSyncResult>;
    syncInstitutionToHubSpot(institutionId: bigint): Promise<HubSpotSyncResult>;
    updateCampaign(id: bigint, input: NewsletterCampaignInput): Promise<NewsletterCampaign>;
    updateContact(id: bigint, input: ContactInput): Promise<Contact>;
    updateHubSpotDealStage(projectId: bigint, newStage: string): Promise<HubSpotSyncResult>;
    updateInstitution(id: bigint, input: InstitutionInput): Promise<Institution>;
    updateLeadStatus(leadId: bigint, status: LeadStatus): Promise<Lead>;
    updateProject(id: bigint, input: ProjectInput): Promise<Project>;
}
