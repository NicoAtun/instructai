// Domain types for crm-projects: institutions, contacts, projects (13-stage
// workflow), communication history, business email settings, HubSpot
// integration config, and newsletter campaigns.
//
// Scope: lightweight institution / contact / project management plus the
// supporting CRM surfaces (communication history, email settings, HubSpot
// integration, newsletter campaigns). Source-material and final-video entries
// store external links only — no video-file upload or hosting. Project stage
// transitions are manual (no automated transitions). No calendar integration
// for follow-ups or deadlines.
//
// All write access is admin-only; reads are admin-only except where noted.
// Marketing consent is enforced at audience-export and send time; unsubscribed
// contacts are excluded from all marketing audiences.

module {
  // ----------------------------------------------------------------------
  // Institutions
  // ----------------------------------------------------------------------

  /// Broad classification of an institution's sector.
  public type InstitutionType = {
    #University;
    #College;
    #CommunityCollege;
    #ResearchInstitute;
    #GovernmentAgency;
    #Nonprofit;
    #K12;
    #Other;
  };

  /// A client or prospective-client institution. Multiple contacts and
  /// projects may reference one institution. `currentProjectIds` and
  /// `completedProjectIds` are derived/maintained by the project layer; they
  /// are stored here for quick dashboard lookups.
  public type Institution = {
    id : Nat;
    name : Text;
    website : Text; // external link, empty string when unknown
    institutionType : InstitutionType;
    location : Text;
    notes : Text;
    activeClient : Bool;
    hubspotId : ?Text; // HubSpot record id, null until synced
    currentProjectIds : [Nat]; // ids of non-archived, non-completed projects
    completedProjectIds : [Nat]; // ids of delivered/archived projects
  };

  /// Input for creating or updating an institution. Excludes system-managed
  /// fields (id, hubspotId, project id lists).
  public type InstitutionInput = {
    name : Text;
    website : Text;
    institutionType : InstitutionType;
    location : Text;
    notes : Text;
    activeClient : Bool;
  };

  // ----------------------------------------------------------------------
  // Contacts
  // ----------------------------------------------------------------------

  /// How a contact prefers to be reached.
  public type CommunicationPreference = {
    #Email;
    #Phone;
    #VideoMeeting;
    #InPerson;
    #NoPreference;
  };

  /// A person associated with an institution. Multiple contacts may belong to
  /// one institution. `marketingConsent` and `unsubscribed` gate marketing
  /// audiences; `lastContact` and `nextFollowUp` are admin-maintained.
  public type Contact = {
    id : Nat;
    institutionId : Nat; // link to Institution.id
    name : Text;
    title : Text;
    department : Text;
    email : Text;
    phone : Text;
    communicationPreference : CommunicationPreference;
    marketingConsent : Bool; // recorded consent to receive marketing email
    unsubscribed : Bool; // true excludes from all marketing audiences
    lastContact : ?Int; // epoch ms, null when never contacted
    nextFollowUp : ?Int; // epoch ms, null when none scheduled
    notes : Text;
    hubspotId : ?Text; // HubSpot record id, null until synced
  };

  /// Input for creating or updating a contact. Excludes system-managed fields
  /// (id, hubspotId).
  public type ContactInput = {
    institutionId : Nat;
    name : Text;
    title : Text;
    department : Text;
    email : Text;
    phone : Text;
    communicationPreference : CommunicationPreference;
    marketingConsent : Bool;
    unsubscribed : Bool;
    lastContact : ?Int;
    nextFollowUp : ?Int;
    notes : Text;
  };

  // ----------------------------------------------------------------------
  // Projects (13-stage workflow)
  // ----------------------------------------------------------------------

  /// The 13 manual project stages. Stage transitions are performed by an
  /// administrator; no automated transitions.
  public type ProjectStage = {
    #Intake;
    #SourceMaterialsRequested;
    #SourceMaterialsReceived;
    #ScriptDevelopment;
    #ClientScriptReview;
    #Production;
    #ClientVideoReview;
    #Revision;
    #FinalApproval;
    #Delivered;
    #Published;
    #UpdateOrRenewalDue;
    #Archived;
  };

  /// Approval state for a project's deliverable.
  public type ApprovalStatus = {
    #Pending;
    #InReview;
    #Approved;
    #ChangesRequested;
  };

  /// Permission state for publishing the final video. The six variants are
  /// shared across the CRM for consistent permission tracking on client logos,
  /// testimonials, case studies, and performance claims.
  public type PermissionStatus = {
    #NotRequested;
    #Requested;
    #Approved;
    #ApprovedWithConditions;
    #Expired;
    #Revoked;
  };

  /// Status of brand-assets collection for a project.
  public type AssetStatus = {
    #NotRequested;
    #Requested;
    #Received;
    #NotRequired;
  };

  /// Status of script development for a project.
  public type ScriptStatus = {
    #NotStarted;
    #Drafting;
    #InClientReview;
    #Approved;
    #NotRequired;
  };

  /// Status of video production for a project.
  public type ProductionStatus = {
    #NotStarted;
    #InProduction;
    #InClientReview;
    #Revising;
    #Finalized;
  };

  /// A client video project. Source-material links and the final video link
  /// are external URLs only — no video-file upload or hosting. Review deadline,
  /// delivery deadline, and renewal date drive dashboard deadline alerts.
  public type Project = {
    id : Nat;
    title : Text;
    institutionId : Nat; // link to Institution.id
    department : Text;
    primaryContactId : ?Nat; // link to Contact.id, null when unassigned
    additionalReviewerIds : [Nat]; // links to Contact.id
    videoTopic : Text;
    intendedAudience : Text;
    requiredStudentAction : Text;
    communicationObjective : Text;
    sourceMaterialLinks : [Text]; // external URLs only
    brandAssetsStatus : AssetStatus;
    scriptStatus : ScriptStatus;
    productionStatus : ProductionStatus;
    stage : ProjectStage;
    reviewDeadline : ?Int; // epoch ms, null when none
    deliveryDeadline : ?Int; // epoch ms, null when none
    revisionRound : Nat; // 0-based counter
    approvalStatus : ApprovalStatus;
    finalVideoLink : Text; // external URL only, empty when not yet delivered
    publicationLocation : Text;
    permissionStatus : PermissionStatus;
    renewalDate : ?Int; // epoch ms, null when not a renewal project
    internalNotes : Text;
    hubspotDealId : ?Text; // HubSpot deal id, null until synced
  };

  /// Input for creating or updating a project. Excludes system-managed fields
  /// (id, hubspotDealId).
  public type ProjectInput = {
    title : Text;
    institutionId : Nat;
    department : Text;
    primaryContactId : ?Nat;
    additionalReviewerIds : [Nat];
    videoTopic : Text;
    intendedAudience : Text;
    requiredStudentAction : Text;
    communicationObjective : Text;
    sourceMaterialLinks : [Text];
    brandAssetsStatus : AssetStatus;
    scriptStatus : ScriptStatus;
    productionStatus : ProductionStatus;
    stage : ProjectStage;
    reviewDeadline : ?Int;
    deliveryDeadline : ?Int;
    revisionRound : Nat;
    approvalStatus : ApprovalStatus;
    finalVideoLink : Text;
    publicationLocation : Text;
    permissionStatus : PermissionStatus;
    renewalDate : ?Int;
    internalNotes : Text;
  };

  // ----------------------------------------------------------------------
  // Communication history
  // ----------------------------------------------------------------------

  /// Channel used for a logged communication.
  public type CommunicationChannel = {
    #Email;
    #Phone;
    #VideoMeeting;
    #InPersonMeeting;
    #Proposal;
    #Other;
  };

  /// A record of a communication with a contact and/or institution, optionally
  /// linked to a lead or project.
  public type CommunicationRecord = {
    id : Nat;
    contactId : ?Nat; // link to Contact.id, null when institution-level only
    institutionId : ?Nat; // link to Institution.id
    relatedLeadId : ?Nat; // link to Lead.id (site-content domain)
    relatedProjectId : ?Nat; // link to Project.id
    channel : CommunicationChannel;
    subject : Text;
    summary : Text;
    date : Int; // epoch ms
    followUpRequired : Bool;
    followUpDate : ?Int; // epoch ms, null when none
  };

  /// Input for creating or updating a communication record. Excludes the
  /// system-managed id.
  public type CommunicationInput = {
    contactId : ?Nat;
    institutionId : ?Nat;
    relatedLeadId : ?Nat;
    relatedProjectId : ?Nat;
    channel : CommunicationChannel;
    subject : Text;
    summary : Text;
    date : Int;
    followUpRequired : Bool;
    followUpDate : ?Int;
  };

  // ----------------------------------------------------------------------
  // Business email settings + transactional provider config
  // ----------------------------------------------------------------------

  /// Editable business email addresses and sender identity. Admin-only.
  public type EmailSettings = {
    primaryEmail : Text;
    generalInquiryEmail : Text;
    projectEmail : Text;
    proposalEmail : Text;
    senderDisplayName : Text;
    replyToAddress : Text;
  };

  /// Configuration for an external transactional email provider (e.g. Resend).
  /// The API key is stored backend-side only and never exposed to the frontend.
  /// When `provider` is empty, email delivery is treated as not configured.
  public type EmailProviderConfig = {
    provider : Text; // e.g. "resend", empty when not configured
    apiKey : Text; // backend-stored, never returned to frontend
    fromDomain : Text; // e.g. "instructai.org"
    configured : Bool; // false when no provider is set up
  };

  /// Email function selector for the transactional email dispatcher.
  public type EmailFunction = {
    #VisitorInquiryConfirmation;
    #InternalNewLeadNotification;
    #ProjectIntakeConfirmation;
    #NewsletterConfirmation;
    #ProjectStatusNotification;
    #TestEmail;
  };

  /// Result of an email dispatch attempt. When email is not configured, the
  /// submission is still stored and `delivered` is false.
  public type EmailDispatchResult = {
    delivered : Bool;
    configured : Bool;
    message : Text;
  };

  // ----------------------------------------------------------------------
  // HubSpot integration (optional)
  // ----------------------------------------------------------------------

  /// Admin-only HubSpot configuration. The API key / private-app token is
  /// stored backend-side only and never exposed to the frontend. The app is
  /// fully usable without HubSpot; `enabled` is false until configured.
  public type HubSpotConfig = {
    enabled : Bool;
    apiKey : Text; // backend-stored, never returned to frontend
    portalId : Text;
    lastSyncAt : ?Int; // epoch ms, null when never synced
  };

  /// Sync status for a HubSpot record mapping.
  public type HubSpotSyncStatus = {
    #NotSynced;
    #Synced;
    #Failed;
    #Pending;
  };

  /// Result of a HubSpot sync attempt.
  public type HubSpotSyncResult = {
    success : Bool;
    recordId : ?Text; // HubSpot record id on success
    message : Text;
  };

  // ----------------------------------------------------------------------
  // Newsletter campaigns
  // ----------------------------------------------------------------------

  /// Audience segment for a newsletter campaign.
  public type AudienceSegment = {
    #ProspectiveClients;
    #CurrentClients;
    #FormerClients;
    #ProfessionalNetwork;
    #MarketingSubscribers;
  };

  /// Campaign type / content category.
  public type CampaignType = {
    #CaseStudy;
    #NewVideoExample;
    #CommunicationPlanningResource;
    #AccessibilityGuidance;
    #ServiceAnnouncement;
    #SemesterPlanningReminder;
    #AnnualVideoUpdateReminder;
  };

  /// Newsletter campaign lifecycle status.
  public type CampaignStatus = {
    #Draft;
    #Ready;
    #Scheduled;
    #Sent;
    #Archived;
  };

  /// A newsletter campaign. When no email-campaign provider is configured,
  /// admins can still create drafts, export the audience, and store an external
  /// campaign link. Marketing email is never sent to contacts without recorded
  /// consent; unsubscribed contacts are excluded from all audiences.
  public type NewsletterCampaign = {
    id : Nat;
    title : Text;
    subject : Text;
    previewText : Text;
    content : Text;
    audience : AudienceSegment;
    campaignType : CampaignType;
    status : CampaignStatus;
    scheduledDate : ?Int; // epoch ms, null when not scheduled
    sentDate : ?Int; // epoch ms, null when not sent
    recipientCount : Nat; // populated at send or audience-export time
    externalCampaignId : Text; // external provider campaign id / link
  };

  /// Input for creating or updating a newsletter campaign. Excludes the
  /// system-managed id, sentDate, and recipientCount.
  public type NewsletterCampaignInput = {
    title : Text;
    subject : Text;
    previewText : Text;
    content : Text;
    audience : AudienceSegment;
    campaignType : CampaignType;
    status : CampaignStatus;
    scheduledDate : ?Int;
    externalCampaignId : Text;
  };

  /// An exported audience row. Marketing consent and unsubscribe status are
  /// enforced at export time — only consenting, non-unsubscribed contacts are
  /// included.
  public type AudienceExportRow = {
    contactId : Nat;
    name : Text;
    email : Text;
    institutionName : Text;
    segment : AudienceSegment;
  };

  /// Result of an audience export. `rows` is the downloadable list; `excluded`
  /// counts contacts filtered out for lack of consent or unsubscribe status.
  public type AudienceExportResult = {
    rows : [AudienceExportRow];
    excluded : Nat;
  };
};
