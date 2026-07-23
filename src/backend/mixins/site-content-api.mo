// Public API mixin for the site-content domain.
//
// Exposes:
//   - Public query: getSiteSettings() — scheduling URL for the homepage CTA.
//   - Admin update: saveSiteSettings(...) — admin-only write to settings.
//   - Public update: submitLead(...) — public visitors submit the inquiry form.
//   - Admin query: listLeads() — admin-only read of submitted leads.
//   - Admin query: getLead(...) — admin-only read of a single lead.
//   - Admin update: updateLeadStatus(...) — advance a lead through the pipeline.
//   - Admin update: assignLead(...) — assign or clear a lead's assignee.
//   - Admin update: addLeadNote(...) — append a note to a lead.
//   - Admin update: setLeadFollowUpDate(...) — set or clear a follow-up date.
//   - Admin update: archiveLead(...) — archive a lead.
//   - Admin update: convertLeadToProject(...) — convert a lead into a client.
//   - Public query: listCaseStudies() — featured client work for the homepage
//     and /work page. Filters to #Approved and #ApprovedWithConditions for
//     public (non-admin) callers.
//   - Admin query: listCaseStudiesAdmin() — admin-only view returning all case
//     studies regardless of permission status.
//   - Admin update: setCaseStudyPublicationPermission(...) — set/update the
//     publicationPermission of a case study.
//   - Admin update: setCaseStudyQualifiedResultVerification(...) — set/update
//     the qualifiedResultVerification of a case study.
//
// Authorization: admin-only writes to settings, admin-only lead management,
// and admin-only reads of submitted leads are enforced on the backend via
// AccessControl.isAdmin. Public visitors may read site settings and the
// permission-filtered case studies and submit leads without authentication.

import AccessControl "mo:caffeineai-authorization/access-control";
import Debug "mo:core/Debug";
import Int "mo:core/Int";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Types "../types/site-content";
import SiteContent "../lib/site-content";

mixin (
  settings : { var value : Types.SiteSettings },
  leads : List.List<Types.Lead>,
  nextLeadId : { var value : Nat },
  caseStudies : List.List<Types.CaseStudy>,
  accessControlState : AccessControl.AccessControlState,
) {
  /// Public query: return the current site settings so the homepage can render
  /// the "Schedule a Meeting" button without authentication.
  public query func getSiteSettings() : async Types.SiteSettings {
    settings.value;
  };

  /// Admin-only update: replace site settings (e.g. scheduling URL).
  public shared ({ caller }) func saveSiteSettings(newSettings : Types.SiteSettings) : async Types.SiteSettings {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    settings.value := newSettings;
    settings.value;
  };

  /// Public update: a visitor submits the inquiry form. Generates a reference
  /// number (IA-00001) and defaults the status to NewInquiry. No sign-in.
  public shared ({ caller }) func submitLead(input : Types.LeadInput) : async Types.Lead {
    ignore caller;
    let lead = SiteContent.addLead(leads, nextLeadId.value, input, Int.abs(Time.now()));
    nextLeadId.value += 1;
    lead;
  };

  /// Admin-only query: list all submitted contact leads, newest-first.
  public shared ({ caller }) func listLeads() : async [Types.Lead] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    SiteContent.listLeads(leads);
  };

  /// Admin-only query: return a single lead by id.
  public shared ({ caller }) func getLead(leadId : Nat) : async ?Types.Lead {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    SiteContent.getLead(leads, leadId);
  };

  /// Admin-only update: advance a lead's status through the pipeline.
  public shared ({ caller }) func updateLeadStatus(leadId : Nat, status : Types.LeadStatus) : async Types.Lead {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    SiteContent.updateLeadStatus(leads, leadId, status);
  };

  /// Admin-only update: assign a lead to an administrator, or clear with null.
  public shared ({ caller }) func assignLead(leadId : Nat, assignee : ?Text) : async Types.Lead {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    SiteContent.assignLead(leads, leadId, assignee);
  };

  /// Admin-only update: append a note to a lead. The author and timestamp are
  /// derived from the caller and current time.
  public shared ({ caller }) func addLeadNote(leadId : Nat, noteText : Text) : async Types.Lead {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    let note : Types.LeadNote = {
      text = noteText;
      author = caller.toText();
      timestamp = Int.abs(Time.now());
    };
    SiteContent.addLeadNote(leads, leadId, note);
  };

  /// Admin-only update: set or clear a lead's follow-up date.
  public shared ({ caller }) func setLeadFollowUpDate(leadId : Nat, followUpDate : ?Int) : async Types.Lead {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    SiteContent.setLeadFollowUpDate(leads, leadId, followUpDate);
  };

  /// Admin-only update: archive a lead.
  public shared ({ caller }) func archiveLead(leadId : Nat) : async Types.Lead {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    SiteContent.archiveLead(leads, leadId);
  };

  /// Admin-only update: convert a lead into a client project. Sets status to
  /// ActiveClient and convertedToProject to true.
  public shared ({ caller }) func convertLeadToProject(leadId : Nat) : async Types.Lead {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    SiteContent.convertLeadToProject(leads, leadId);
  };

  /// Public query: return featured case studies for public (non-admin) callers.
  /// Filters to #Approved and #ApprovedWithConditions publicationPermission,
  /// sorted by sortOrder ascending.
  public query func listCaseStudies() : async [Types.CaseStudy] {
    SiteContent.listCaseStudiesPublic(caseStudies);
  };

  /// Public query: return a single case study by id, respecting publication
  /// permission. Returns the case study only if publicationPermission is
  /// #Approved or #ApprovedWithConditions; returns null otherwise (and when
  /// the id is not found), so the public detail page can show a not-available
  /// state.
  public query func getCaseStudy(caseStudyId : Nat) : async ?Types.CaseStudy {
    SiteContent.getCaseStudyPublic(caseStudies, caseStudyId);
  };

  /// Admin-only query: return a single case study by id, regardless of
  /// publication permission status. Returns null when the id is not found.
  public shared ({ caller }) func getCaseStudyAdmin(caseStudyId : Nat) : async ?Types.CaseStudy {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    SiteContent.getCaseStudyAdmin(caseStudies, caseStudyId);
  };

  /// Admin-only query: return all case studies regardless of permission
  /// status, sorted by sortOrder ascending. Each case study carries its
  /// publicationPermission and qualifiedResultVerification so the admin
  /// surface can render a visible status badge.
  public shared ({ caller }) func listCaseStudiesAdmin() : async [Types.CaseStudy] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    SiteContent.listCaseStudiesAdmin(caseStudies);
  };

  /// Admin-only update: set or update the publicationPermission of a case
  /// study. Returns the updated case study. Traps if not found.
  public shared ({ caller }) func setCaseStudyPublicationPermission(
    caseStudyId : Nat,
    permission : Types.PermissionStatus,
  ) : async Types.CaseStudy {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    SiteContent.setCaseStudyPublicationPermission(caseStudies, caseStudyId, permission);
  };

  /// Admin-only update: set or update the qualifiedResultVerification of a
  /// case study. Returns the updated case study. Traps if not found.
  public shared ({ caller }) func setCaseStudyQualifiedResultVerification(
    caseStudyId : Nat,
    verification : Types.ClaimVerificationStatus,
  ) : async Types.CaseStudy {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    SiteContent.setCaseStudyQualifiedResultVerification(caseStudies, caseStudyId, verification);
  };
};
