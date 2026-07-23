// Migration: convert CaseStudy.publicationPermission from free Text to a
// structured PermissionStatus enum, and add the new
// CaseStudy.qualifiedResultVerification field (ClaimVerificationStatus,
// defaulting to #Unverified).
//
// OldActor matches the NewActor of the preceding migration
// (20260722_224000.mo) exactly — the previously deployed stable signature.
// OldCaseStudy.publicationPermission is Text and OldCaseStudy has no
// qualifiedResultVerification field. NewCaseStudy.publicationPermission is a
// 6-variant PermissionStatus enum and NewCaseStudy adds
// qualifiedResultVerification : ClaimVerificationStatus.
//
// Migration body maps each old case study: the old publicationPermission Text
// is converted to #Approved when it equals "Granted"/"granted" (the value the
// 20260722_223000.mo seed used) and to #NotRequested otherwise;
// qualifiedResultVerification is set to #Unverified for every case study
// (no prior verification status existed). All other stable fields — including
// the entire crm-projects domain — are preserved unchanged.
//
// Self-contained: only mo:core imports, both actor record types inlined.

import List "mo:core/List";
import Map "mo:core/Map";
import Text "mo:core/Text";

module {
  // Previous deployed signature — matches the NewActor of 20260722_224000.mo.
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

  // crm-projects types — the previously deployed signature (matches the
  // NewActor of 20260722_224000.mo) used a 4-variant CrmPermissionStatus. The
  // new signature (types/crm-projects.mo) extends PermissionStatus to 6
  // variants, so the old and new Project types cannot share a single type.
  // OldCrmPermissionStatus / OldProject describe the previously deployed shape;
  // NewCrmPermissionStatus / NewProject describe the new shape and a
  // migrateProject helper bridges them below.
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

  // Previously deployed CRM permission status — 4 variants. The new
  // types/crm-projects.mo PermissionStatus extends this to 6 variants, so the
  // old and new project shapes are kept distinct and bridged by
  // migrateCrmPermission below.
  type OldCrmPermissionStatus = {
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

  // Previously deployed Project shape — uses the 4-variant
  // OldCrmPermissionStatus. The new Project shape (NewProject below) uses the
  // 6-variant NewCrmPermissionStatus.
  type OldProject = {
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
    permissionStatus : OldCrmPermissionStatus;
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
    var projects : List.List<OldProject>;
    var nextProjectId : { var value : Nat };
    var communications : List.List<CommunicationRecord>;
    var nextCommunicationId : { var value : Nat };
    var emailSettings : { var value : EmailSettings };
    var emailProviderConfig : { var value : EmailProviderConfig };
    var hubSpotConfig : { var value : HubSpotConfig };
    var campaigns : List.List<NewsletterCampaign>;
    var nextCampaignId : { var value : Nat };
  };

  // New types — inlined to match types/site-content.mo and main.mo exactly.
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

  // New site-content PermissionStatus — 6 variants per the Part 8 spec.
  type SitePermissionStatus = {
    #NotRequested;
    #Requested;
    #Approved;
    #ApprovedWithConditions;
    #Expired;
    #Revoked;
  };

  // New ClaimVerificationStatus — 5 variants per the Part 8 spec.
  type ClaimVerificationStatus = {
    #Unverified;
    #ClientReported;
    #InternallyVerified;
    #ClientVerified;
    #ThirdPartyVerified;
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
    publicationPermission : SitePermissionStatus;
    description : Text;
    qualifiedResult : ?Text;
    qualifiedResultVerification : ClaimVerificationStatus;
    sortOrder : Nat;
  };

  // New CRM permission status — 6 variants per the Part 8 spec, matching
  // types/crm-projects.mo PermissionStatus exactly.
  type NewCrmPermissionStatus = {
    #NotRequested;
    #Requested;
    #Approved;
    #ApprovedWithConditions;
    #Expired;
    #Revoked;
  };

  // New Project shape — uses the 6-variant NewCrmPermissionStatus. All other
  // fields match OldProject; only permissionStatus changes variant set.
  type NewProject = {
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
    permissionStatus : NewCrmPermissionStatus;
    renewalDate : ?Int;
    internalNotes : Text;
    hubspotDealId : ?Text;
  };

  // New stable signature. Field names, types, and mutability must match
  // main.mo exactly. Each field gets its value from the migration body below.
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
    var projects : List.List<NewProject>;
    var nextProjectId : { var value : Nat };
    var communications : List.List<CommunicationRecord>;
    var nextCommunicationId : { var value : Nat };
    var emailSettings : { var value : EmailSettings };
    var emailProviderConfig : { var value : EmailProviderConfig };
    var hubSpotConfig : { var value : HubSpotConfig };
    var campaigns : List.List<NewsletterCampaign>;
    var nextCampaignId : { var value : Nat };
  };

  // Convert an old case study's free-text publicationPermission to the new
  // structured PermissionStatus enum. The 20260722_223000.mo seed used
  // "Granted" for both UMBC case studies; map that to #Approved. Any other
  // value (including the empty string) maps to #NotRequested so the case
  // study is not publicly displayed until an admin explicitly approves it.
  func migratePermission(old : Text) : SitePermissionStatus {
    let normalized = old.toLower();
    if (normalized == "granted") { #Approved } else { #NotRequested };
  };

  // Map an old case study to the new shape. All existing fields are preserved
  // unchanged; publicationPermission is converted to the structured enum and
  // qualifiedResultVerification defaults to #Unverified (no prior verification
  // status existed).
  func migrateCaseStudy(old : OldCaseStudy) : NewCaseStudy {
    {
      id = old.id;
      client = old.client;
      department = old.department;
      communicationChallenge = old.communicationChallenge;
      videoPurpose = old.videoPurpose;
      deploymentLocation = old.deploymentLocation;
      intendedAudience = old.intendedAudience;
      videoUrl = old.videoUrl;
      thumbnailUrl = old.thumbnailUrl;
      transcript = old.transcript;
      publicationPermission = migratePermission(old.publicationPermission);
      description = old.description;
      qualifiedResult = old.qualifiedResult;
      qualifiedResultVerification = #Unverified;
      sortOrder = old.sortOrder;
    };
  };

  // Convert an old 4-variant CrmPermissionStatus to the new 6-variant
  // NewCrmPermissionStatus. #Granted maps to #Approved (the closest new
  // variant for an explicitly granted permission); #Denied maps to #Revoked
  // (the new variant for a withdrawn permission); #NotRequested and
  // #Requested map to their same-named new variants. No old project could be
  // in #ApprovedWithConditions or #Expired, so those new variants are never
  // produced by migration.
  func migrateCrmPermission(old : OldCrmPermissionStatus) : NewCrmPermissionStatus {
    switch old {
      case (#NotRequested) #NotRequested;
      case (#Requested) #Requested;
      case (#Granted) #Approved;
      case (#Denied) #Revoked;
    };
  };

  // Map an old project to the new shape. All fields are preserved unchanged
  // except permissionStatus, which is converted from the 4-variant
  // OldCrmPermissionStatus to the 6-variant NewCrmPermissionStatus.
  func migrateProject(old : OldProject) : NewProject {
    {
      id = old.id;
      title = old.title;
      institutionId = old.institutionId;
      department = old.department;
      primaryContactId = old.primaryContactId;
      additionalReviewerIds = old.additionalReviewerIds;
      videoTopic = old.videoTopic;
      intendedAudience = old.intendedAudience;
      requiredStudentAction = old.requiredStudentAction;
      communicationObjective = old.communicationObjective;
      sourceMaterialLinks = old.sourceMaterialLinks;
      brandAssetsStatus = old.brandAssetsStatus;
      scriptStatus = old.scriptStatus;
      productionStatus = old.productionStatus;
      stage = old.stage;
      reviewDeadline = old.reviewDeadline;
      deliveryDeadline = old.deliveryDeadline;
      revisionRound = old.revisionRound;
      approvalStatus = old.approvalStatus;
      finalVideoLink = old.finalVideoLink;
      publicationLocation = old.publicationLocation;
      permissionStatus = migrateCrmPermission(old.permissionStatus);
      renewalDate = old.renewalDate;
      internalNotes = old.internalNotes;
      hubspotDealId = old.hubspotDealId;
    };
  };

  public func migration(old : OldActor) : NewActor {
    let newCaseStudies = List.empty<NewCaseStudy>();
    for (oldCs in old.caseStudies.values()) {
      newCaseStudies.add(migrateCaseStudy(oldCs));
    };

    let newProjects = List.empty<NewProject>();
    for (oldProject in old.projects.values()) {
      newProjects.add(migrateProject(oldProject));
    };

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
      var projects = newProjects;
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
