// Migration: extend SiteSettings with businessEmail and businessPhone fields.
//
// OldActor matches the NewActor of the preceding migration
// (20260723_000000.mo) exactly — the previously deployed stable signature.
// The only change is the shape of the SiteSettings record stored in
// `settings.value`: two new required Text fields (businessEmail and
// businessPhone) are added with sensible defaults
// (instructai.org@gmail.com and 515-229-1666). The existing schedulingUrl
// value is preserved unchanged. All other stable fields — including the
// entire crm-projects domain — are preserved unchanged.
//
// Self-contained: only mo:core imports, both actor record types inlined.

import List "mo:core/List";
import Map "mo:core/Map";

module {
  // Previous deployed signature — matches the NewActor of 20260723_000000.mo.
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

  type SitePermissionStatus = {
    #NotRequested;
    #Requested;
    #Approved;
    #ApprovedWithConditions;
    #Expired;
    #Revoked;
  };

  type ClaimVerificationStatus = {
    #Unverified;
    #ClientReported;
    #InternallyVerified;
    #ClientVerified;
    #ThirdPartyVerified;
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
    publicationPermission : SitePermissionStatus;
    description : Text;
    qualifiedResult : ?Text;
    qualifiedResultVerification : ClaimVerificationStatus;
    sortOrder : Nat;
  };

  // crm-projects types — inlined to match the previously deployed signature
  // (the NewActor of 20260723_000000.mo) exactly. None of these change in this
  // migration; they are listed so OldActor matches the prior signature.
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

  type CrmPermissionStatus = {
    #NotRequested;
    #Requested;
    #Approved;
    #ApprovedWithConditions;
    #Expired;
    #Revoked;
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
    permissionStatus : CrmPermissionStatus;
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

  type OldActor = {
    var accessControlState : OldAccessControlState;
    var settings : { var value : OldSiteSettings };
    var leads : List.List<OldLead>;
    var nextLeadId : { var value : Nat };
    var caseStudies : List.List<OldCaseStudy>;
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

  // New SiteSettings adds businessEmail and businessPhone. All other stable
  // field types are unchanged from OldActor.
  type NewSiteSettings = {
    schedulingUrl : Text;
    businessEmail : Text;
    businessPhone : Text;
  };

  type NewActor = {
    var accessControlState : OldAccessControlState;
    var settings : { var value : NewSiteSettings };
    var leads : List.List<OldLead>;
    var nextLeadId : { var value : Nat };
    var caseStudies : List.List<OldCaseStudy>;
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
    // Preserve the existing schedulingUrl and add the two new business contact
    // fields with sensible defaults: the Gmail business contact email and the
    // Google Voice business contact phone number.
    let newSettings : NewSiteSettings = {
      schedulingUrl = old.settings.value.schedulingUrl;
      businessEmail = "instructai.org@gmail.com";
      businessPhone = "515-229-1666";
    };

    {
      var accessControlState = old.accessControlState;
      var settings = { var value = newSettings };
      var leads = old.leads;
      var nextLeadId = old.nextLeadId;
      var caseStudies = old.caseStudies;
      var institutions = old.institutions;
      var nextInstitutionId = old.nextInstitutionId;
      var contacts = old.contacts;
      var nextContactId = old.nextContactId;
      var projects = old.projects;
      var nextProjectId = old.nextProjectId;
      var communications = old.communications;
      var nextCommunicationId = old.nextCommunicationId;
      var emailSettings = old.emailSettings;
      var emailProviderConfig = old.emailProviderConfig;
      var hubSpotConfig = old.hubSpotConfig;
      var campaigns = old.campaigns;
      var nextCampaignId = old.nextCampaignId;
    };
  };
};
