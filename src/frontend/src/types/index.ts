// Shared frontend types for InstructAI.
//
// These mirror the regenerated backend bindings (backend.d.ts) and are the
// canonical UI-facing shapes used by hooks and pages. The generated bindings
// remain the source of truth for Candid serialization; these types keep the
// UI layer decoupled from the generated module path and provide a stable
// import surface (`@/types`) for pages and components.

export interface SiteSettings {
  schedulingUrl: string;
  businessEmail: string;
  businessPhone: string;
}

// ---------------------------------------------------------------------------
// Lead
// ---------------------------------------------------------------------------
//
// The Lead record mirrors the backend `Lead` type. It includes the 21 inquiry
// fields captured by the public contact form plus the management fields used
// by the admin dashboard (status, assignee, notes, followUpDate,
// referenceNumber, archived, convertedToProject).

export interface Lead {
  id: bigint;
  // Inquiry fields (21) — captured by the public contact form
  firstName: string;
  lastName: string;
  workEmail: string;
  phone: string;
  institution: string;
  department: string;
  roleOrTitle: string;
  communicationChallenge: string;
  processOrTopic: string;
  intendedStudentAudience: string;
  currentCommunicationMethod: string;
  approximateVideoCount: string;
  desiredCompletionDate: string;
  accessibilityRequirements: string;
  languageNeeds: string;
  sourceMaterialLink: string;
  budgetRange: string;
  procurementRequirements: string;
  additionalDetails: string;
  referralSource: string;
  marketingConsent: boolean;
  privacyAcknowledgement: boolean;
  // Management fields — set by the backend / admin dashboard
  submittedAt: bigint;
  status: LeadStatus;
  assignee?: string;
  notes: LeadNote[];
  followUpDate?: bigint;
  referenceNumber: string;
  archived: boolean;
  convertedToProject: boolean;
}

// LeadInput is the public submission payload — the 21 inquiry fields without
// id, submittedAt, status, assignee, notes, followUpDate, referenceNumber,
// archived, or convertedToProject (all set by the backend).
export interface LeadInput {
  firstName: string;
  lastName: string;
  workEmail: string;
  phone: string;
  institution: string;
  department: string;
  roleOrTitle: string;
  communicationChallenge: string;
  processOrTopic: string;
  intendedStudentAudience: string;
  currentCommunicationMethod: string;
  approximateVideoCount: string;
  desiredCompletionDate: string;
  accessibilityRequirements: string;
  languageNeeds: string;
  sourceMaterialLink: string;
  budgetRange: string;
  procurementRequirements: string;
  additionalDetails: string;
  referralSource: string;
  marketingConsent: boolean;
  privacyAcknowledgement: boolean;
}

// LeadStatus mirrors the backend variant enum. The 11 variants track the
// inquiry through the sales pipeline from initial submission to closed/won or
// archived.
export enum LeadStatus {
  NewInquiry = "NewInquiry",
  InitialReview = "InitialReview",
  DiscoveryScheduled = "DiscoveryScheduled",
  QualifiedOpportunity = "QualifiedOpportunity",
  ProposalInDevelopment = "ProposalInDevelopment",
  ProposalSent = "ProposalSent",
  DecisionPending = "DecisionPending",
  ActiveClient = "ActiveClient",
  ClosedWon = "ClosedWon",
  ClosedNotPursued = "ClosedNotPursued",
  Archived = "Archived",
}

// LeadNote is an internal admin note attached to a lead. The backend assigns
// the author and timestamp; the UI only supplies the text via addLeadNote.
export interface LeadNote {
  text: string;
  author: string;
  timestamp: bigint;
}

// ---------------------------------------------------------------------------
// Case studies
// ---------------------------------------------------------------------------

export interface CaseStudy {
  id: bigint;
  client: string;
  department: string;
  communicationChallenge: string;
  videoPurpose: string;
  intendedAudience: string;
  description: string;
  qualifiedResult?: string;
  qualifiedResultVerification: ClaimVerificationStatus;
  videoUrl: string;
  thumbnailUrl: string;
  deploymentLocation: string;
  publicationPermission: PermissionStatus;
  transcript: string;
  sortOrder: bigint;
}

// ClaimVerificationStatus mirrors the backend variant enum. The 5 variants
// describe how a case study's qualified result was verified, from unverified
// through third-party verification.
export enum ClaimVerificationStatus {
  Unverified = "Unverified",
  ClientReported = "ClientReported",
  InternallyVerified = "InternallyVerified",
  ClientVerified = "ClientVerified",
  ThirdPartyVerified = "ThirdPartyVerified",
}

// ---------------------------------------------------------------------------
// Institutions
// ---------------------------------------------------------------------------

export enum InstitutionType {
  K12 = "K12",
  University = "University",
  ResearchInstitute = "ResearchInstitute",
  Nonprofit = "Nonprofit",
  College = "College",
  Other = "Other",
  GovernmentAgency = "GovernmentAgency",
  CommunityCollege = "CommunityCollege",
}

export interface Institution {
  id: bigint;
  name: string;
  institutionType: InstitutionType;
  location: string;
  website: string;
  activeClient: boolean;
  notes: string;
  hubspotId?: string;
  currentProjectIds: bigint[];
  completedProjectIds: bigint[];
}

export interface InstitutionInput {
  name: string;
  institutionType: InstitutionType;
  location: string;
  website: string;
  activeClient: boolean;
  notes: string;
}

// ---------------------------------------------------------------------------
// Contacts
// ---------------------------------------------------------------------------

export enum CommunicationPreference {
  Email = "Email",
  Phone = "Phone",
  NoPreference = "NoPreference",
  VideoMeeting = "VideoMeeting",
  InPerson = "InPerson",
}

export interface Contact {
  id: bigint;
  name: string;
  email: string;
  phone: string;
  title: string;
  department: string;
  institutionId: bigint;
  communicationPreference: CommunicationPreference;
  marketingConsent: boolean;
  unsubscribed: boolean;
  notes: string;
  lastContact?: bigint;
  nextFollowUp?: bigint;
  hubspotId?: string;
}

export interface ContactInput {
  name: string;
  email: string;
  phone: string;
  title: string;
  department: string;
  institutionId: bigint;
  communicationPreference: CommunicationPreference;
  marketingConsent: boolean;
  unsubscribed: boolean;
  notes: string;
  lastContact?: bigint;
  nextFollowUp?: bigint;
}

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

export enum ProjectStage {
  Intake = "Intake",
  SourceMaterialsRequested = "SourceMaterialsRequested",
  SourceMaterialsReceived = "SourceMaterialsReceived",
  ScriptDevelopment = "ScriptDevelopment",
  ClientScriptReview = "ClientScriptReview",
  Production = "Production",
  ClientVideoReview = "ClientVideoReview",
  Revision = "Revision",
  FinalApproval = "FinalApproval",
  Delivered = "Delivered",
  Published = "Published",
  UpdateOrRenewalDue = "UpdateOrRenewalDue",
  Archived = "Archived",
}

export enum ApprovalStatus {
  Pending = "Pending",
  InReview = "InReview",
  Approved = "Approved",
  ChangesRequested = "ChangesRequested",
}

// PermissionStatus mirrors the backend variant enum. The 6 variants track the
// publication-permission lifecycle for a case study (or project asset) from
// not-requested through approved, expired, and revoked.
export enum PermissionStatus {
  NotRequested = "NotRequested",
  Requested = "Requested",
  Approved = "Approved",
  ApprovedWithConditions = "ApprovedWithConditions",
  Expired = "Expired",
  Revoked = "Revoked",
}

export enum AssetStatus {
  NotRequested = "NotRequested",
  NotRequired = "NotRequired",
  Requested = "Requested",
  Received = "Received",
}

export enum ScriptStatus {
  NotStarted = "NotStarted",
  NotRequired = "NotRequired",
  Drafting = "Drafting",
  InClientReview = "InClientReview",
  Approved = "Approved",
}

export enum ProductionStatus {
  NotStarted = "NotStarted",
  InProduction = "InProduction",
  InClientReview = "InClientReview",
  Revising = "Revising",
  Finalized = "Finalized",
}

export interface Project {
  id: bigint;
  title: string;
  institutionId: bigint;
  department: string;
  videoTopic: string;
  communicationObjective: string;
  intendedAudience: string;
  requiredStudentAction: string;
  stage: ProjectStage;
  approvalStatus: ApprovalStatus;
  permissionStatus: PermissionStatus;
  brandAssetsStatus: AssetStatus;
  scriptStatus: ScriptStatus;
  productionStatus: ProductionStatus;
  sourceMaterialLinks: string[];
  finalVideoLink: string;
  publicationLocation: string;
  primaryContactId?: bigint;
  additionalReviewerIds: bigint[];
  revisionRound: bigint;
  internalNotes: string;
  reviewDeadline?: bigint;
  deliveryDeadline?: bigint;
  renewalDate?: bigint;
  hubspotDealId?: string;
}

export interface ProjectInput {
  title: string;
  institutionId: bigint;
  department: string;
  videoTopic: string;
  communicationObjective: string;
  intendedAudience: string;
  requiredStudentAction: string;
  stage: ProjectStage;
  approvalStatus: ApprovalStatus;
  permissionStatus: PermissionStatus;
  brandAssetsStatus: AssetStatus;
  scriptStatus: ScriptStatus;
  productionStatus: ProductionStatus;
  sourceMaterialLinks: string[];
  finalVideoLink: string;
  publicationLocation: string;
  primaryContactId?: bigint;
  additionalReviewerIds: bigint[];
  revisionRound: bigint;
  internalNotes: string;
  reviewDeadline?: bigint;
  deliveryDeadline?: bigint;
  renewalDate?: bigint;
}

// ---------------------------------------------------------------------------
// Communications
// ---------------------------------------------------------------------------

export enum CommunicationChannel {
  Email = "Email",
  Phone = "Phone",
  VideoMeeting = "VideoMeeting",
  InPersonMeeting = "InPersonMeeting",
  Proposal = "Proposal",
  Other = "Other",
}

export interface CommunicationRecord {
  id: bigint;
  date: bigint;
  channel: CommunicationChannel;
  subject: string;
  summary: string;
  followUpRequired: boolean;
  followUpDate?: bigint;
  contactId?: bigint;
  institutionId?: bigint;
  relatedLeadId?: bigint;
  relatedProjectId?: bigint;
}

export interface CommunicationInput {
  date: bigint;
  channel: CommunicationChannel;
  subject: string;
  summary: string;
  followUpRequired: boolean;
  followUpDate?: bigint;
  contactId?: bigint;
  institutionId?: bigint;
  relatedLeadId?: bigint;
  relatedProjectId?: bigint;
}

// ---------------------------------------------------------------------------
// Email
// ---------------------------------------------------------------------------

export interface EmailSettings {
  senderDisplayName: string;
  primaryEmail: string;
  generalInquiryEmail: string;
  proposalEmail: string;
  projectEmail: string;
  replyToAddress: string;
}

export interface EmailProviderConfig {
  provider: string;
  fromDomain: string;
  apiKey: string;
  configured: boolean;
}

export enum EmailFunction {
  VisitorInquiryConfirmation = "VisitorInquiryConfirmation",
  ProjectIntakeConfirmation = "ProjectIntakeConfirmation",
  ProjectStatusNotification = "ProjectStatusNotification",
  InternalNewLeadNotification = "InternalNewLeadNotification",
  NewsletterConfirmation = "NewsletterConfirmation",
  TestEmail = "TestEmail",
}

export interface EmailDispatchResult {
  configured: boolean;
  delivered: boolean;
  message: string;
}

// ---------------------------------------------------------------------------
// HubSpot
// ---------------------------------------------------------------------------

export interface HubSpotConfig {
  enabled: boolean;
  apiKey: string;
  portalId: string;
  lastSyncAt?: bigint;
}

export interface HubSpotSyncResult {
  success: boolean;
  message: string;
  recordId?: string;
}

// ---------------------------------------------------------------------------
// Newsletter campaigns
// ---------------------------------------------------------------------------

export enum AudienceSegment {
  ProfessionalNetwork = "ProfessionalNetwork",
  ProspectiveClients = "ProspectiveClients",
  CurrentClients = "CurrentClients",
  FormerClients = "FormerClients",
  MarketingSubscribers = "MarketingSubscribers",
}

export enum CampaignType {
  NewVideoExample = "NewVideoExample",
  CaseStudy = "CaseStudy",
  AccessibilityGuidance = "AccessibilityGuidance",
  ServiceAnnouncement = "ServiceAnnouncement",
  CommunicationPlanningResource = "CommunicationPlanningResource",
  AnnualVideoUpdateReminder = "AnnualVideoUpdateReminder",
  SemesterPlanningReminder = "SemesterPlanningReminder",
}

export enum CampaignStatus {
  Draft = "Draft",
  Ready = "Ready",
  Scheduled = "Scheduled",
  Sent = "Sent",
  Archived = "Archived",
}

export interface NewsletterCampaign {
  id: bigint;
  title: string;
  subject: string;
  previewText: string;
  content: string;
  audience: AudienceSegment;
  campaignType: CampaignType;
  status: CampaignStatus;
  recipientCount: bigint;
  scheduledDate?: bigint;
  sentDate?: bigint;
  externalCampaignId: string;
}

export interface NewsletterCampaignInput {
  title: string;
  subject: string;
  previewText: string;
  content: string;
  audience: AudienceSegment;
  campaignType: CampaignType;
  status: CampaignStatus;
  recipientCount: bigint;
  scheduledDate?: bigint;
  externalCampaignId: string;
}

// ---------------------------------------------------------------------------
// Audience export
// ---------------------------------------------------------------------------

export interface AudienceExportRow {
  contactId: bigint;
  name: string;
  email: string;
  institutionName: string;
  segment: AudienceSegment;
}

export interface AudienceExportResult {
  excluded: bigint;
  rows: AudienceExportRow[];
}
