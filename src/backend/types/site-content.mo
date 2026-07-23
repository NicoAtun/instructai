// Domain types for site-content: editable site settings, contact leads, and
// featured client case studies.
//
// Scope: site settings storage (scheduling URL), lead capture (contact form
// submissions with full inquiry fields + lead management), and case studies
// (featured client work shown on the homepage and /work page).
//
// Public read access to site settings and case studies; admin-only write to
// settings, admin-only lead management, and admin-only read of submitted leads.
//
// Permission + claim verification (Part 8):
//   - CaseStudy.publicationPermission is a structured PermissionStatus enum
//     (not free text). Public listCaseStudies returns only #Approved and
//     #ApprovedWithConditions case studies; admin views return all.
//   - CaseStudy.qualifiedResultVerification is a ClaimVerificationStatus enum
//     defaulting to #Unverified. Unverified metrics are never published.

module {
  /// Editable site settings surfaced on the public website.
  /// The scheduling URL powers the homepage "Schedule a Meeting" button.
  /// businessEmail and businessPhone are the public business contact details
  /// (instructai.org@gmail.com and the Google Voice number 515-229-1666).
  public type SiteSettings = {
    schedulingUrl : Text;
    businessEmail : Text;
    businessPhone : Text;
  };

  /// Lead lifecycle status. Administrators advance a lead through the pipeline.
  public type LeadStatus = {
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

  /// A note attached to a lead by an administrator during review.
  public type LeadNote = {
    text : Text;
    author : Text;
    timestamp : Nat; // nanoseconds since epoch (Time.now())
  };

  /// A contact-form lead submitted by a public visitor, with the full inquiry
  /// fields plus administrative lead-management fields.
  public type Lead = {
    id : Nat;
    // Inquiry fields (21 total)
    firstName : Text;
    lastName : Text;
    workEmail : Text;
    phone : Text; // optional in the form, empty string when omitted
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
    sourceMaterialLink : Text; // optional, empty string when omitted
    budgetRange : Text; // optional, empty string when omitted
    procurementRequirements : Text; // optional, empty string when omitted
    additionalDetails : Text; // optional, empty string when omitted
    referralSource : Text;
    marketingConsent : Bool;
    privacyAcknowledgement : Bool;
    // System fields
    submittedAt : Nat; // nanoseconds since epoch (Time.now())
    // Lead management fields
    status : LeadStatus;
    assignee : ?Text; // optional assignee principal as Text
    notes : [LeadNote]; // notes appended by administrators
    followUpDate : ?Int; // optional follow-up date (epoch ms)
    referenceNumber : Text; // format: IA-00001
    archived : Bool;
    convertedToProject : Bool;
  };

  /// Public inquiry form input — the 21 inquiry fields without system or
  /// lead-management fields. Used by the public submitLead endpoint.
  public type LeadInput = {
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
  };

  /// Permission status for publishing client content (logos, testimonials,
  /// case studies, performance claims). Six variants per the Part 8 spec.
  /// Public display is allowed only for #Approved and #ApprovedWithConditions.
  public type PermissionStatus = {
    #NotRequested;
    #Requested;
    #Approved;
    #ApprovedWithConditions;
    #Expired;
    #Revoked;
  };

  /// Verification status for a client-reported metric or claim. Five variants
  /// per the Part 8 spec. Unverified metrics are never published.
  public type ClaimVerificationStatus = {
    #Unverified;
    #ClientReported;
    #InternallyVerified;
    #ClientVerified;
    #ThirdPartyVerified;
  };

  /// A featured client case study shown on the homepage and /work page.
  ///
  /// publicationPermission is a structured PermissionStatus enum (not free
  /// text). Public listCaseStudies returns only #Approved and
  /// #ApprovedWithConditions case studies.
  ///
  /// qualifiedResultVerification is a ClaimVerificationStatus enum defaulting
  /// to #Unverified. Unverified metrics are never published.
  public type CaseStudy = {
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
    publicationPermission : PermissionStatus;
    description : Text;
    qualifiedResult : ?Text; // optional client-reported outcome
    qualifiedResultVerification : ClaimVerificationStatus;
    sortOrder : Nat;
  };
};
