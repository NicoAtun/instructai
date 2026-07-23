// Migration: introduce stable state for the crm-projects domain.
//
// OldActor matches the NewActor of the preceding migration
// (20260722_223000.mo) exactly — the previously deployed stable signature.
// NewActor adds the crm-projects stable fields: institutions, nextInstitutionId,
// contacts, nextContactId, projects, nextProjectId, communications,
// nextCommunicationId, emailSettings, emailProviderConfig, hubSpotConfig,
// campaigns, and nextCampaignId.
//
// All existing state (accessControlState, settings, leads, nextLeadId,
// caseStudies) is preserved unchanged. The new collections are seeded empty,
// the new id counters start at 1, and the new config wrappers are seeded with
// sensible empty defaults (email not configured, HubSpot disabled).
//
// Self-contained: only mo:core imports, both actor record types inlined.

import List "mo:core/List";
import Map "mo:core/Map";

module {
  // Previous deployed signature — matches the NewActor of 20260722_223000.mo.
  type OldUserRole = { #admin; #user; #guest };

  type OldAccessControlState = {
    var adminAssigned : Bool;
    userRoles : Map.Map<Principal, OldUserRole>;
  };

  type OldSiteSettings = { schedulingUrl : Text };

  type OldLeadStatus = {
    #NewInquiry;
    #InitialReview;
    #DiscoveryScheduled;
    #QualifiedOpportunity;
    #ProposalInDevelopment;
    #ProposalSent;
    #DecisionPending;
    #ActiveClient;
    #ClosedWon;
    #ClosedNotPursued;
    #Archived;
  };

  type OldLeadNote = {
    text : Text;
    author : Text;
    timestamp : Nat;
  };

  type OldLead = {
    id : Nat;
    firstName : Text;
    lastName : Text;
    workEmail : Text;
    phone : Text;
    institution : Text;
    department : Text;
    roleOrTitle : Text;
    communicationChallenge : Text;
    processOrTopic : Text;
    intendedStudentAudience : Text;
    currentCommunicationMethod : Text;
    approximateVideoCount : Text;
    desiredCompletionDate : Text;
    accessibilityRequirements : Text;
    languageNeeds : Text;
    sourceMaterialLink : Text;
    budgetRange : Text;
    procurementRequirements : Text;
    additionalDetails : Text;
    referralSource : Text;
    marketingConsent : Bool;
    privacyAcknowledgement : Bool;
    submittedAt : Nat;
    status : OldLeadStatus;
    assignee : ?Text;
    notes : [OldLeadNote];
    followUpDate : ?Int;
    referenceNumber : Text;
    archived : Bool;
    convertedToProject : Bool;
  };

  type OldCaseStudy = {
    id : Nat;
    client : Text;
    department : Text;
    communicationChallenge : Text;
    videoPurpose : Text;
    deploymentLocation : Text;
    intendedAudience : Text;
    videoUrl : Text;
    thumbnailUrl : Text;
    transcript : Text;
    publicationPermission : Text;
    description : Text;
    qualifiedResult : ?Text;
    sortOrder : Nat;
  };

  type OldActor = {
    var accessControlState : OldAccessControlState;
    var settings : { var value : OldSiteSettings };
    var leads : List.List<OldLead>;
    var nextLeadId : { var value : Nat };
    var caseStudies : List.List<OldCaseStudy>;
  };

  // New types — inlined to match types/crm-projects.mo and main.mo exactly.
  type NewUserRole = { #admin; #user; #guest };

  type NewAccessControlState = {
    var adminAssigned : Bool;
    userRoles : Map.Map<Principal, NewUserRole>;
  };

  type NewSiteSettings = { schedulingUrl : Text };

  type NewLeadStatus = {
    #NewInquiry;
    #InitialReview;
    #DiscoveryScheduled;
    #QualifiedOpportunity;
    #ProposalInDevelopment;
    #ProposalSent;
    #DecisionPending;
    #ActiveClient;
    #ClosedWon;
    #ClosedNotPursued;
    #Archived;
  };

  type NewLeadNote = {
    text : Text;
    author : Text;
    timestamp : Nat;
  };

  type NewLead = {
    id : Nat;
    firstName : Text;
    lastName : Text;
    workEmail : Text;
    phone : Text;
    institution : Text;
    department : Text;
    roleOrTitle : Text;
    communicationChallenge : Text;
    processOrTopic : Text;
    intendedStudentAudience : Text;
    currentCommunicationMethod : Text;
    approximateVideoCount : Text;
    desiredCompletionDate : Text;
    accessibilityRequirements : Text;
    languageNeeds : Text;
    sourceMaterialLink : Text;
    budgetRange : Text;
    procurementRequirements : Text;
    additionalDetails : Text;
    referralSource : Text;
    marketingConsent : Bool;
    privacyAcknowledgement : Bool;
    submittedAt : Nat;
    status : NewLeadStatus;
    assignee : ?Text;
    notes : [NewLeadNote];
    followUpDate : ?Int;
    referenceNumber : Text;
    archived : Bool;
    convertedToProject : Bool;
  };

  type NewCaseStudy = {
    id : Nat;
    client : Text;
    department : Text;
    communicationChallenge : Text;
    videoPurpose : Text;
    deploymentLocation : Text;
    intendedAudience : Text;
    videoUrl : Text;
    thumbnailUrl : Text;
    transcript : Text;
    publicationPermission : Text;
    description : Text;
    qualifiedResult : ?Text;
    sortOrder : Nat;
  };

  // crm-projects types — inlined to match types/crm-projects.mo exactly.
  type InstitutionType = {
    #University;
    #College;
    #CommunityCollege;
    #ResearchInstitute;
    #GovernmentAgency;
    #Nonprofit;
    #K12;
    #Other;
  };

  type Institution = {
    id : Nat;
    name : Text;
    website : Text;
    institutionType : InstitutionType;
    location : Text;
    notes : Text;
    activeClient : Bool;
    hubspotId : ?Text;
    currentProjectIds : [Nat];
    completedProjectIds : [Nat];
  };

  type CommunicationPreference = {
    #Email;
    #Phone;
    #VideoMeeting;
    #InPerson;
    #NoPreference;
  };

  type Contact = {
    id : Nat;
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
    hubspotId : ?Text;
  };

  type ProjectStage = {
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

  type ApprovalStatus = {
    #Pending;
    #InReview;
    #Approved;
    #ChangesRequested;
  };

  type PermissionStatus = {
    #NotRequested;
    #Requested;
    #Granted;
    #Denied;
  };

  type AssetStatus = {
    #NotRequested;
    #Requested;
    #Received;
    #NotRequired;
  };

  type ScriptStatus = {
    #NotStarted;
    #Drafting;
    #InClientReview;
    #Approved;
    #NotRequired;
  };

  type ProductionStatus = {
    #NotStarted;
    #InProduction;
    #InClientReview;
    #Revising;
    #Finalized;
  };

  type Project = {
    id : Nat;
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
    hubspotDealId : ?Text;
  };

  type CommunicationChannel = {
    #Email;
    #Phone;
    #VideoMeeting;
    #InPersonMeeting;
    #Proposal;
    #Other;
  };

  type CommunicationRecord = {
    id : Nat;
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

  type EmailSettings = {
    primaryEmail : Text;
    generalInquiryEmail : Text;
    projectEmail : Text;
    proposalEmail : Text;
    senderDisplayName : Text;
    replyToAddress : Text;
  };

  type EmailProviderConfig = {
    provider : Text;
    apiKey : Text;
    fromDomain : Text;
    configured : Bool;
  };

  type HubSpotConfig = {
    enabled : Bool;
    apiKey : Text;
    portalId : Text;
    lastSyncAt : ?Int;
  };

  type AudienceSegment = {
    #ProspectiveClients;
    #CurrentClients;
    #FormerClients;
    #ProfessionalNetwork;
    #MarketingSubscribers;
  };

  type CampaignType = {
    #CaseStudy;
    #NewVideoExample;
    #CommunicationPlanningResource;
    #AccessibilityGuidance;
    #ServiceAnnouncement;
    #SemesterPlanningReminder;
    #AnnualVideoUpdateReminder;
  };

  type CampaignStatus = {
    #Draft;
    #Ready;
    #Scheduled;
    #Sent;
    #Archived;
  };

  type NewsletterCampaign = {
    id : Nat;
    title : Text;
    subject : Text;
    previewText : Text;
    content : Text;
    audience : AudienceSegment;
    campaignType : CampaignType;
    status : CampaignStatus;
    scheduledDate : ?Int;
    sentDate : ?Int;
    recipientCount : Nat;
    externalCampaignId : Text;
  };

  // New stable signature. Field names, types, and mutability must match
  // main.mo exactly. Each new field gets its initial value from the migration
  // body below.
  type NewActor = {
    var accessControlState : NewAccessControlState;
    var settings : { var value : NewSiteSettings };
    var leads : List.List<NewLead>;
    var nextLeadId : { var value : Nat };
    var caseStudies : List.List<NewCaseStudy>;
    var institutions : List.List<Institution>;
    var nextInstitutionId : { var value : Nat };
    var contacts : List.List<Contact>;
    var nextContactId : { var value : Nat };
    var projects : List.List<Project>;
    var nextProjectId : { var value : Nat };
    var communications : List.List<CommunicationRecord>;
    var nextCommunicationId : { var value : Nat };
    var emailSettings : { var value : EmailSettings };
    var emailProviderConfig : { var value : EmailProviderConfig };
    var hubSpotConfig : { var value : HubSpotConfig };
    var campaigns : List.List<NewsletterCampaign>;
    var nextCampaignId : { var value : Nat };
  };

  public func migration(old : OldActor) : NewActor {
    // Seed the suggested business email addresses per the spec.
    let emailSettings : EmailSettings = {
      primaryEmail = "rich@instructai.org";
      generalInquiryEmail = "hello@instructai.org";
      projectEmail = "projects@instructai.org";
      proposalEmail = "proposals@instructai.org";
      senderDisplayName = "InstructAI";
      replyToAddress = "hello@instructai.org";
    };

    // Email provider not configured until an admin sets it up.
    let emailProviderConfig : EmailProviderConfig = {
      provider = "";
      apiKey = "";
      fromDomain = "";
      configured = false;
    };

    // HubSpot disabled until an admin enables it.
    let hubSpotConfig : HubSpotConfig = {
      enabled = false;
      apiKey = "";
      portalId = "";
      lastSyncAt = null;
    };

    {
      var accessControlState = old.accessControlState;
      var settings = old.settings;
      var leads = old.leads;
      var nextLeadId = old.nextLeadId;
      var caseStudies = old.caseStudies;
      var institutions = List.empty();
      var nextInstitutionId = { var value = 1 };
      var contacts = List.empty();
      var nextContactId = { var value = 1 };
      var projects = List.empty();
      var nextProjectId = { var value = 1 };
      var communications = List.empty();
      var nextCommunicationId = { var value = 1 };
      var emailSettings = { var value = emailSettings };
      var emailProviderConfig = { var value = emailProviderConfig };
      var hubSpotConfig = { var value = hubSpotConfig };
      var campaigns = List.empty();
      var nextCampaignId = { var value = 1 };
    };
  };
};
