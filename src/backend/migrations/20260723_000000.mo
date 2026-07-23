// Migration: set video URLs on the two seeded UMBC case studies and seed two
// new case studies (The WellBEING Partnership and I Love Black People).
//
// OldActor matches the NewActor of the preceding migration
// (20260722_225000.mo) exactly — the previously deployed stable signature.
// No stable field types change; only the contents of the caseStudies list are
// updated in place (video URLs on ids 1 and 2) and two new case study records
// (ids 3 and 4) are appended. All other stable fields — including the entire
// crm-projects domain — are preserved unchanged.
//
// New case studies default to #NotRequested publicationPermission (not
// publicly displayed until an admin explicitly approves them) and
// #Unverified qualifiedResultVerification (no fabricated outcomes). No
// statistics or outcomes are invented.
//
// Self-contained: only mo:core imports, both actor record types inlined.

import List "mo:core/List";
import Map "mo:core/Map";

module {
  // Previous deployed signature — matches the NewActor of 20260722_225000.mo.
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
  // (the NewActor of 20260722_225000.mo) exactly. None of these change in this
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

  // New stable signature — identical to OldActor. No field types change in
  // this migration; only the contents of caseStudies are updated. The type is
  // re-declared for clarity and to keep the migration self-contained.
  type NewActor = {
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

  // Update an existing case study's videoUrl in place when its id matches.
  // Id 1 (UMBC Student Disability Services) and id 2 (UMBC Retriever
  // Integrated Health) get their video URLs set; every other field is
  // preserved unchanged.
  func migrateExistingCaseStudy(cs : OldCaseStudy) : OldCaseStudy {
    if (cs.id == 1) {
      { cs with videoUrl = "https://youtu.be/ymI7fxjqloE" };
    } else if (cs.id == 2) {
      { cs with videoUrl = "https://youtu.be/d56yugKxMIs" };
    } else {
      cs;
    };
  };

  public func migration(old : OldActor) : NewActor {
    let newCaseStudies = List.empty<OldCaseStudy>();
    for (cs in old.caseStudies.values()) {
      newCaseStudies.add(migrateExistingCaseStudy(cs));
    };

    // (3) The WellBEING Partnership — a higher-education related project.
    // Defaults to #NotRequested publicationPermission (not publicly displayed
    // until an admin approves it) and #Unverified qualifiedResultVerification
    // (no fabricated outcomes). thumbnailUrl left empty.
    newCaseStudies.add({
      id = 3;
      client = "The WellBEING Partnership";
      department = "Higher Education Wellness Programming";
      communicationChallenge = "Higher-education communities need a clearer, more welcoming way to introduce students, faculty, and staff to wellbeing resources and how to engage with them.";
      videoPurpose = "Introduce The WellBEING Partnership and help higher-education audiences understand the wellbeing resources available to them and how to take part.";
      deploymentLocation = "Program outreach and partner channels";
      intendedAudience = "Higher-education students, faculty, and staff seeking wellbeing resources";
      videoUrl = "https://youtu.be/h0wgokJf9rc";
      thumbnailUrl = "";
      transcript = "";
      publicationPermission = #NotRequested;
      description = "The WellBEING Partnership is a higher-education related project that uses an InstructAI explainer video to introduce its wellbeing programming and help campus audiences understand the resources available to them and how to engage. Permission to publish this case study has not yet been requested.";
      qualifiedResult = null;
      qualifiedResultVerification = #Unverified;
      sortOrder = 3;
    });

    // (4) I Love Black People — an example of InstructAI serving a student
    // affinity group that helps African Americans navigate safe spaces. Two
    // promo versions were produced (one animated, one live shot); only the
    // primary link is stored in the single videoUrl field. The alternate
    // version can be added later via admin (noted in the description). Defaults
    // to #NotRequested publicationPermission and #Unverified
    // qualifiedResultVerification (no fabricated outcomes). thumbnailUrl left
    // empty.
    newCaseStudies.add({
      id = 4;
      client = "I Love Black People";
      department = "Student Affinity Group — Safe Spaces Navigation";
      communicationChallenge = "African American students need a clearer, more welcoming way to find and navigate safe spaces on campus and in their communities.";
      videoPurpose = "Help the I Love Black People affinity group introduce its mission and help African American students navigate safe spaces.";
      deploymentLocation = "Affinity group outreach and partner channels";
      intendedAudience = "African American students seeking safe spaces and community support";
      videoUrl = "https://youtu.be/6dC-ma9Zvko";
      thumbnailUrl = "";
      transcript = "";
      publicationPermission = #NotRequested;
      description = "I Love Black People is a student affinity group that helps African Americans navigate safe spaces. InstructAI produced two promo versions for the group — one animated and one live shot. This case study stores the primary promo link; the second version can be added later via the admin surface (the case study schema keeps a single videoUrl field, so the alternate link is noted here rather than stored separately). Permission to publish this case study has not yet been requested.";
      qualifiedResult = null;
      qualifiedResultVerification = #Unverified;
      sortOrder = 4;
    });

    {
      var accessControlState = old.accessControlState;
      var settings = old.settings;
      var leads = old.leads;
      var nextLeadId = old.nextLeadId;
      var caseStudies = newCaseStudies;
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
