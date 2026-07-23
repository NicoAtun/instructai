// Domain logic for site-content.
//
// Stateless module functions operating on injected state. No mutable module
// state — all mutations are performed on the caller-supplied collections.
//
// Part 8 additions:
//   - listCaseStudiesPublic: returns only #Approved and #ApprovedWithConditions
//     case studies, sorted by sortOrder ascending.
//   - listCaseStudiesAdmin: returns all case studies regardless of permission
//     status, sorted by sortOrder ascending.
//   - setCaseStudyPublicationPermission: admin sets/updates the
//     publicationPermission of a case study.
//   - setCaseStudyQualifiedResultVerification: admin sets/updates the
//     qualifiedResultVerification of a case study.

import Array "mo:core/Array";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";
import Text "mo:core/Text";
import Types "../types/site-content";

module {
  public type SiteSettings = Types.SiteSettings;
  public type Lead = Types.Lead;
  public type LeadStatus = Types.LeadStatus;
  public type LeadNote = Types.LeadNote;
  public type LeadInput = Types.LeadInput;
  public type CaseStudy = Types.CaseStudy;
  public type PermissionStatus = Types.PermissionStatus;
  public type ClaimVerificationStatus = Types.ClaimVerificationStatus;

  /// Return the current site settings (scheduling URL, etc.).
  public func getSettings(settings : SiteSettings) : SiteSettings {
    settings;
  };

  /// Validate and persist updated site settings. Returns the saved settings.
  public func saveSettings(settings : SiteSettings, newSettings : SiteSettings) : SiteSettings {
    ignore settings;
    newSettings;
  };

  /// Generate the next reference number in the format IA-00001 (zero-padded
  /// sequential number). The number is derived from nextId.
  public func generateReferenceNumber(nextId : Nat) : Text {
    // Zero-pad to 5 digits. For very large ids the natural width exceeds 5,
    // so we only pad when the digit count is below 5.
    let numText = nextId.toText();
    let padded = if (numText.size() >= 5) {
      numText;
    } else {
      // Build the leading zeros by repeating "0" (5 - size) times via
      // concatenation. Avoids Text buffer APIs that are not in mo:core/Text.
      var zeros = "";
      var i = 0;
      let zerosNeeded = if (5 >= numText.size()) { 5 - numText.size() } else { 0 };
      while (i < zerosNeeded) {
        zeros #= "0";
        i += 1;
      };
      zeros # numText;
    };
    "IA-" # padded;
  };

  /// Append a new contact lead to the leads list. The lead's id, submittedAt,
  /// status, referenceNumber, and default management fields are assigned from
  /// the caller-supplied nextId and the input. Returns the lead as stored.
  public func addLead(
    leads : List.List<Lead>,
    nextId : Nat,
    input : LeadInput,
    submittedAt : Nat,
  ) : Lead {
    let lead : Lead = {
      id = nextId;
      firstName = input.firstName;
      lastName = input.lastName;
      workEmail = input.workEmail;
      phone = input.phone;
      institution = input.institution;
      department = input.department;
      roleOrTitle = input.roleOrTitle;
      communicationChallenge = input.communicationChallenge;
      processOrTopic = input.processOrTopic;
      intendedStudentAudience = input.intendedStudentAudience;
      currentCommunicationMethod = input.currentCommunicationMethod;
      approximateVideoCount = input.approximateVideoCount;
      desiredCompletionDate = input.desiredCompletionDate;
      accessibilityRequirements = input.accessibilityRequirements;
      languageNeeds = input.languageNeeds;
      sourceMaterialLink = input.sourceMaterialLink;
      budgetRange = input.budgetRange;
      procurementRequirements = input.procurementRequirements;
      additionalDetails = input.additionalDetails;
      referralSource = input.referralSource;
      marketingConsent = input.marketingConsent;
      privacyAcknowledgement = input.privacyAcknowledgement;
      submittedAt = submittedAt;
      status = #NewInquiry;
      assignee = null;
      notes = [];
      followUpDate = null;
      referenceNumber = generateReferenceNumber(nextId);
      archived = false;
      convertedToProject = false;
    };
    leads.add(lead);
    lead;
  };

  /// Return all submitted contact leads, newest-first (highest id first).
  public func listLeads(leads : List.List<Lead>) : [Lead] {
    leads.reverseValues().toArray();
  };

  /// Return a specific lead by id, if present.
  public func getLead(leads : List.List<Lead>, leadId : Nat) : ?Lead {
    leads.find(func(l) { l.id == leadId });
  };

  /// Update a lead's status. Returns the updated lead. Traps if the lead is
  /// not found.
  public func updateLeadStatus(
    leads : List.List<Lead>,
    leadId : Nat,
    status : LeadStatus,
  ) : Lead {
    var updated : ?Lead = null;
    leads.mapInPlace(
      func(l) {
        if (l.id == leadId) {
          let newLead = { l with status = status };
          updated := ?newLead;
          newLead;
        } else {
          l;
        };
      }
    );
    switch (updated) {
      case (?l) { l };
      case null { Runtime.trap("Lead not found: " # leadId.toText()) };
    };
  };

  /// Assign a lead to an administrator (or clear assignment with null).
  /// Returns the updated lead. Traps if the lead is not found.
  public func assignLead(
    leads : List.List<Lead>,
    leadId : Nat,
    assignee : ?Text,
  ) : Lead {
    var updated : ?Lead = null;
    leads.mapInPlace(
      func(l) {
        if (l.id == leadId) {
          let newLead = { l with assignee = assignee };
          updated := ?newLead;
          newLead;
        } else {
          l;
        };
      }
    );
    switch (updated) {
      case (?l) { l };
      case null { Runtime.trap("Lead not found: " # leadId.toText()) };
    };
  };

  /// Append a note to a lead. Returns the updated lead. Traps if the lead is
  /// not found.
  public func addLeadNote(
    leads : List.List<Lead>,
    leadId : Nat,
    note : LeadNote,
  ) : Lead {
    var updated : ?Lead = null;
    leads.mapInPlace(
      func(l) {
        if (l.id == leadId) {
          let newLead = { l with notes = l.notes.concat([note]) };
          updated := ?newLead;
          newLead;
        } else {
          l;
        };
      }
    );
    switch (updated) {
      case (?l) { l };
      case null { Runtime.trap("Lead not found: " # leadId.toText()) };
    };
  };

  /// Set or clear a lead's follow-up date. Returns the updated lead. Traps if
  /// the lead is not found.
  public func setLeadFollowUpDate(
    leads : List.List<Lead>,
    leadId : Nat,
    followUpDate : ?Int,
  ) : Lead {
    var updated : ?Lead = null;
    leads.mapInPlace(
      func(l) {
        if (l.id == leadId) {
          let newLead = { l with followUpDate = followUpDate };
          updated := ?newLead;
          newLead;
        } else {
          l;
        };
      }
    );
    switch (updated) {
      case (?l) { l };
      case null { Runtime.trap("Lead not found: " # leadId.toText()) };
    };
  };

  /// Archive a lead (set archived = true). Returns the updated lead. Traps if
  /// the lead is not found.
  public func archiveLead(leads : List.List<Lead>, leadId : Nat) : Lead {
    var updated : ?Lead = null;
    leads.mapInPlace(
      func(l) {
        if (l.id == leadId) {
          let newLead = { l with archived = true; status = #Archived };
          updated := ?newLead;
          newLead;
        } else {
          l;
        };
      }
    );
    switch (updated) {
      case (?l) { l };
      case null { Runtime.trap("Lead not found: " # leadId.toText()) };
    };
  };

  /// Convert a lead into a client project: set status to ActiveClient and
  /// convertedToProject to true. Returns the updated lead. Traps if the lead
  /// is not found.
  public func convertLeadToProject(leads : List.List<Lead>, leadId : Nat) : Lead {
    var updated : ?Lead = null;
    leads.mapInPlace(
      func(l) {
        if (l.id == leadId) {
          let newLead = { l with status = #ActiveClient; convertedToProject = true };
          updated := ?newLead;
          newLead;
        } else {
          l;
        };
      }
    );
    switch (updated) {
      case (?l) { l };
      case null { Runtime.trap("Lead not found: " # leadId.toText()) };
    };
  };

  /// Return all case studies sorted by sortOrder ascending. Admin view: returns
  /// every case study regardless of publicationPermission status.
  public func listCaseStudiesAdmin(caseStudies : List.List<CaseStudy>) : [CaseStudy] {
    caseStudies.toArray().sort(func(a, b) { Nat.compare(a.sortOrder, b.sortOrder) });
  };

  /// Return only case studies whose publicationPermission is #Approved or
  /// #ApprovedWithConditions, sorted by sortOrder ascending. Public view.
  public func listCaseStudiesPublic(caseStudies : List.List<CaseStudy>) : [CaseStudy] {
    caseStudies
      .filter(func(cs) {
        switch (cs.publicationPermission) {
          case (#Approved) true;
          case (#ApprovedWithConditions) true;
          case (_) false;
        };
      })
      .toArray()
      .sort(func(a, b) { Nat.compare(a.sortOrder, b.sortOrder) });
  };

  /// Return a single case study by id, respecting publication permission.
  /// Returns the case study only if publicationPermission is #Approved or
  /// #ApprovedWithConditions; returns null otherwise (and when the id is not
  /// found). Public view.
  public func getCaseStudyPublic(caseStudies : List.List<CaseStudy>, caseStudyId : Nat) : ?CaseStudy {
    switch (caseStudies.find(func(cs) { cs.id == caseStudyId })) {
      case (?cs) {
        switch (cs.publicationPermission) {
          case (#Approved) ?cs;
          case (#ApprovedWithConditions) ?cs;
          case (_) null;
        };
      };
      case null null;
    };
  };

  /// Return a single case study by id, regardless of publication permission
  /// status. Admin view. Returns null when the id is not found.
  public func getCaseStudyAdmin(caseStudies : List.List<CaseStudy>, caseStudyId : Nat) : ?CaseStudy {
    caseStudies.find(func(cs) { cs.id == caseStudyId });
  };

  /// Set or update the publicationPermission of a case study. Returns the
  /// updated case study. Traps if the case study is not found.
  public func setCaseStudyPublicationPermission(
    caseStudies : List.List<CaseStudy>,
    caseStudyId : Nat,
    permission : PermissionStatus,
  ) : CaseStudy {
    var updated : ?CaseStudy = null;
    caseStudies.mapInPlace(
      func(cs) {
        if (cs.id == caseStudyId) {
          let newCs = { cs with publicationPermission = permission };
          updated := ?newCs;
          newCs;
        } else {
          cs;
        };
      }
    );
    switch (updated) {
      case (?cs) { cs };
      case null { Runtime.trap("Case study not found: " # caseStudyId.toText()) };
    };
  };

  /// Set or update the qualifiedResultVerification of a case study. Returns
  /// the updated case study. Traps if the case study is not found.
  public func setCaseStudyQualifiedResultVerification(
    caseStudies : List.List<CaseStudy>,
    caseStudyId : Nat,
    verification : ClaimVerificationStatus,
  ) : CaseStudy {
    var updated : ?CaseStudy = null;
    caseStudies.mapInPlace(
      func(cs) {
        if (cs.id == caseStudyId) {
          let newCs = { cs with qualifiedResultVerification = verification };
          updated := ?newCs;
          newCs;
        } else {
          cs;
        };
      }
    );
    switch (updated) {
      case (?cs) { cs };
      case null { Runtime.trap("Case study not found: " # caseStudyId.toText()) };
    };
  };
};
