// Migration: expand the Lead type with the full 21 inquiry fields and
// lead-management fields, and introduce the caseStudies collection seeded
// with two featured client case studies.
//
// OldActor matches the NewActor of the preceding migration
// (20260722_222000.mo) exactly — the previously deployed stable signature.
// NewActor adds the caseStudies stable field and widens the Lead type.
//
// Existing leads are preserved by mapping the old fields (name -> firstName,
// keeping institution/role/email/message) and defaulting the new inquiry and
// management fields. The two CaseStudy records are seeded with the provided
// descriptions and qualified result text.
//
// Self-contained: only mo:core imports, both actor record types inlined.

import List "mo:core/List";
import Map "mo:core/Map";

module {
  // Previous deployed signature — matches the NewActor of 20260722_222000.mo.
  type OldUserRole = { #admin; #user; #guest };

  type OldAccessControlState = {
    var adminAssigned : Bool;
    userRoles : Map.Map<Principal, OldUserRole>;
  };

  type OldSiteSettings = { schedulingUrl : Text };

  type OldLead = {
    id : Nat;
    name : Text;
    institution : Text;
    role : Text;
    email : Text;
    message : Text;
    submittedAt : Nat;
  };

  type OldActor = {
    var accessControlState : OldAccessControlState;
    var settings : { var value : OldSiteSettings };
    var leads : List.List<OldLead>;
    var nextLeadId : { var value : Nat };
  };

  // New types — inlined to match types/site-content.mo exactly.
  type NewUserRole = { #admin; #user; #guest };

  type NewAccessControlState = {
    var adminAssigned : Bool;
    userRoles : Map.Map<Principal, NewUserRole>;
  };

  type NewSiteSettings = { schedulingUrl : Text };

  type LeadStatus = {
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

  type LeadNote = {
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
    status : LeadStatus;
    assignee : ?Text;
    notes : [LeadNote];
    followUpDate : ?Int;
    referenceNumber : Text;
    archived : Bool;
    convertedToProject : Bool;
  };

  type CaseStudy = {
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

  // New stable signature. Field names, types, and mutability must match
  // main.mo exactly. Each field gets its value from the migration body below.
  type NewActor = {
    var accessControlState : NewAccessControlState;
    var settings : { var value : NewSiteSettings };
    var leads : List.List<NewLead>;
    var nextLeadId : { var value : Nat };
    var caseStudies : List.List<CaseStudy>;
  };

  // Map an old lead to the new expanded lead shape. The old `name` becomes
  // `firstName`; `lastName` is empty (the old form had a single name field).
  // `institution`, `role`, `email`, and `message` are preserved in their
  // closest new homes; remaining inquiry fields default to empty strings, and
  // management fields default to NewInquiry / empty / false.
  func migrateLead(old : OldLead) : NewLead {
    {
      id = old.id;
      firstName = old.name;
      lastName = "";
      workEmail = old.email;
      phone = "";
      institution = old.institution;
      department = "";
      roleOrTitle = old.role;
      communicationChallenge = "";
      processOrTopic = "";
      intendedStudentAudience = "";
      currentCommunicationMethod = "";
      approximateVideoCount = "";
      desiredCompletionDate = "";
      accessibilityRequirements = "";
      languageNeeds = "";
      sourceMaterialLink = "";
      budgetRange = "";
      procurementRequirements = "";
      additionalDetails = old.message;
      referralSource = "";
      marketingConsent = false;
      privacyAcknowledgement = false;
      submittedAt = old.submittedAt;
      status = #NewInquiry;
      assignee = null;
      notes = [];
      followUpDate = null;
      referenceNumber = "";
      archived = false;
      convertedToProject = false;
    };
  };

  public func migration(old : OldActor) : NewActor {
    let newLeads = List.empty<NewLead>();
    for (oldLead in old.leads.values()) {
      newLeads.add(migrateLead(oldLead));
    };

    let caseStudies = List.empty<CaseStudy>();
    // (1) UMBC Student Disability Services
    caseStudies.add({
      id = 1;
      client = "UMBC";
      department = "Student Disability Services";
      communicationChallenge = "Students need a clearer starting point for navigating disability services and accommodations.";
      videoPurpose = "Introduce students to disability services and provide a clearer starting point for navigating support and accommodations.";
      deploymentLocation = "Public landing page";
      intendedAudience = "Students seeking disability services and accommodations";
      videoUrl = "";
      thumbnailUrl = "";
      transcript = "";
      publicationPermission = "Granted";
      description = "UMBC Student Disability Services uses an InstructAI explainer video on its public landing page to introduce students to disability services and provide a clearer starting point for navigating support and accommodations.";
      qualifiedResult = null;
      sortOrder = 1;
    });
    // (2) UMBC Retriever Integrated Health
    caseStudies.add({
      id = 2;
      client = "UMBC";
      department = "Retriever Integrated Health";
      communicationChallenge = "Students need help navigating the Aetna student health insurance plan.";
      videoPurpose = "Help students navigate the Aetna student health insurance plan.";
      deploymentLocation = "Student health resources";
      intendedAudience = "Students enrolled in the Aetna student health insurance plan";
      videoUrl = "";
      thumbnailUrl = "";
      transcript = "";
      publicationPermission = "Granted";
      description = "UMBC Retriever Integrated Health uses an InstructAI explainer video to help students navigate the Aetna student health insurance plan.";
      qualifiedResult = ?"Client-reported outcome: fewer routine student calls related to navigating the Aetna student health insurance plan.";
      sortOrder = 2;
    });

    {
      var accessControlState = old.accessControlState;
      var settings = old.settings;
      var leads = newLeads;
      var nextLeadId = old.nextLeadId;
      var caseStudies = caseStudies;
    };
  };
};
