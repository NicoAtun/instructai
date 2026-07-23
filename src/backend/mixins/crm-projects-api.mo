// Public API mixin for the crm-projects domain.
//
// Exposes admin-only endpoints for institution, contact, project,
// communication-history, email-settings, HubSpot-integration, and newsletter
// campaign management. All endpoints require an authenticated admin caller,
// enforced on the backend via AccessControl.isAdmin.
//
// Authorization: every read and write in this domain is admin-only. The
// dispatchEmail method returns a not-configured result (without raising) when
// no email provider is set up, so the underlying submission is still stored.
// HubSpot sync methods return a not-configured result when HubSpot is disabled,
// keeping the app fully usable without HubSpot. exportAudience enforces
// marketing consent and unsubscribe status at export time.

import AccessControl "mo:caffeineai-authorization/access-control";
import Int "mo:core/Int";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Types "../types/crm-projects";
import CrmProjects "../lib/crm-projects";

mixin (
  institutions : List.List<Types.Institution>,
  nextInstitutionId : { var value : Nat },
  contacts : List.List<Types.Contact>,
  nextContactId : { var value : Nat },
  projects : List.List<Types.Project>,
  nextProjectId : { var value : Nat },
  communications : List.List<Types.CommunicationRecord>,
  nextCommunicationId : { var value : Nat },
  emailSettings : { var value : Types.EmailSettings },
  emailProviderConfig : { var value : Types.EmailProviderConfig },
  hubSpotConfig : { var value : Types.HubSpotConfig },
  campaigns : List.List<Types.NewsletterCampaign>,
  nextCampaignId : { var value : Nat },
  accessControlState : AccessControl.AccessControlState,
) {
  // ----------------------------------------------------------------------
  // Institutions
  // ----------------------------------------------------------------------

  /// Admin-only query: list all institutions.
  public shared ({ caller }) func listInstitutions() : async [Types.Institution] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.listInstitutions(institutions);
  };

  /// Admin-only query: return a single institution by id.
  public shared ({ caller }) func getInstitution(id : Nat) : async ?Types.Institution {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.getInstitution(institutions, id);
  };

  /// Admin-only update: create a new institution.
  public shared ({ caller }) func addInstitution(input : Types.InstitutionInput) : async Types.Institution {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    let institution = CrmProjects.addInstitution(institutions, nextInstitutionId.value, input);
    nextInstitutionId.value += 1;
    institution;
  };

  /// Admin-only update: update an institution's editable fields.
  public shared ({ caller }) func updateInstitution(id : Nat, input : Types.InstitutionInput) : async Types.Institution {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.updateInstitution(institutions, id, input);
  };

  // ----------------------------------------------------------------------
  // Contacts
  // ----------------------------------------------------------------------

  /// Admin-only query: list all contacts.
  public shared ({ caller }) func listContacts() : async [Types.Contact] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.listContacts(contacts);
  };

  /// Admin-only query: list contacts for a given institution.
  public shared ({ caller }) func listContactsByInstitution(institutionId : Nat) : async [Types.Contact] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.listContactsByInstitution(contacts, institutionId);
  };

  /// Admin-only query: return a single contact by id.
  public shared ({ caller }) func getContact(id : Nat) : async ?Types.Contact {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.getContact(contacts, id);
  };

  /// Admin-only update: create a new contact.
  public shared ({ caller }) func addContact(input : Types.ContactInput) : async Types.Contact {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    let contact = CrmProjects.addContact(contacts, nextContactId.value, input);
    nextContactId.value += 1;
    contact;
  };

  /// Admin-only update: update a contact's editable fields.
  public shared ({ caller }) func updateContact(id : Nat, input : Types.ContactInput) : async Types.Contact {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.updateContact(contacts, id, input);
  };

  /// Admin-only update: set a contact's marketing consent.
  public shared ({ caller }) func setContactMarketingConsent(id : Nat, consent : Bool) : async Types.Contact {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.setContactMarketingConsent(contacts, id, consent);
  };

  /// Admin-only update: set a contact's unsubscribe status.
  public shared ({ caller }) func setContactUnsubscribed(id : Nat, unsubscribed : Bool) : async Types.Contact {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.setContactUnsubscribed(contacts, id, unsubscribed);
  };

  // ----------------------------------------------------------------------
  // Projects (13-stage workflow)
  // ----------------------------------------------------------------------

  /// Admin-only query: list all projects.
  public shared ({ caller }) func listProjects() : async [Types.Project] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.listProjects(projects);
  };

  /// Admin-only query: list projects for a given institution.
  public shared ({ caller }) func listProjectsByInstitution(institutionId : Nat) : async [Types.Project] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.listProjectsByInstitution(projects, institutionId);
  };

  /// Admin-only query: return a single project by id.
  public shared ({ caller }) func getProject(id : Nat) : async ?Types.Project {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.getProject(projects, id);
  };

  /// Admin-only update: create a new project.
  public shared ({ caller }) func addProject(input : Types.ProjectInput) : async Types.Project {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    let project = CrmProjects.addProject(projects, nextProjectId.value, input);
    nextProjectId.value += 1;
    project;
  };

  /// Admin-only update: update a project's editable fields.
  public shared ({ caller }) func updateProject(id : Nat, input : Types.ProjectInput) : async Types.Project {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.updateProject(projects, id, input);
  };

  /// Admin-only update: manually advance a project's stage.
  public shared ({ caller }) func setProjectStage(id : Nat, stage : Types.ProjectStage) : async Types.Project {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.setProjectStage(projects, id, stage);
  };

  /// Admin-only query: return projects approaching their review deadline,
  /// delivery deadline, or renewal date within a configurable near-term window
  /// (in days). Powers the admin dashboard deadline alerts.
  public shared ({ caller }) func listProjectsApproachingDeadlines(windowDays : Nat) : async [Types.Project] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    let nowMs = Time.now() / 1_000_000; // ns -> ms
    let windowMs = Int.abs(windowDays) * 24 * 60 * 60 * 1000; // days -> ms
    CrmProjects.listProjectsApproachingDeadlines(projects, nowMs, windowMs);
  };

  // ----------------------------------------------------------------------
  // Communication history
  // ----------------------------------------------------------------------

  /// Admin-only query: list all communication records.
  public shared ({ caller }) func listCommunications() : async [Types.CommunicationRecord] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.listCommunications(communications);
  };

  /// Admin-only query: list communication records for a contact.
  public shared ({ caller }) func listCommunicationsByContact(contactId : Nat) : async [Types.CommunicationRecord] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.listCommunicationsByContact(communications, contactId);
  };

  /// Admin-only query: list communication records for an institution.
  public shared ({ caller }) func listCommunicationsByInstitution(institutionId : Nat) : async [Types.CommunicationRecord] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.listCommunicationsByInstitution(communications, institutionId);
  };

  /// Admin-only query: list communication records for a project.
  public shared ({ caller }) func listCommunicationsByProject(projectId : Nat) : async [Types.CommunicationRecord] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.listCommunicationsByProject(communications, projectId);
  };

  /// Admin-only update: log a new communication record.
  public shared ({ caller }) func addCommunication(input : Types.CommunicationInput) : async Types.CommunicationRecord {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    let record = CrmProjects.addCommunication(communications, nextCommunicationId.value, input);
    nextCommunicationId.value += 1;
    record;
  };

  // ----------------------------------------------------------------------
  // Business email settings + transactional provider
  // ----------------------------------------------------------------------

  /// Admin-only query: return the current business email settings.
  public shared ({ caller }) func getEmailSettings() : async Types.EmailSettings {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.getEmailSettings(emailSettings.value);
  };

  /// Admin-only update: replace business email settings.
  public shared ({ caller }) func saveEmailSettings(newSettings : Types.EmailSettings) : async Types.EmailSettings {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    emailSettings.value := CrmProjects.saveEmailSettings(emailSettings.value, newSettings);
    emailSettings.value;
  };

  /// Admin-only query: return the transactional email provider config with the
  /// API key redacted.
  public shared ({ caller }) func getEmailProviderConfig() : async Types.EmailProviderConfig {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.getEmailProviderConfig(emailProviderConfig.value);
  };

  /// Admin-only update: replace the transactional email provider config. The
  /// API key is stored backend-side only and never returned to the frontend.
  public shared ({ caller }) func saveEmailProviderConfig(newConfig : Types.EmailProviderConfig) : async Types.EmailProviderConfig {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    emailProviderConfig.value := CrmProjects.saveEmailProviderConfig(emailProviderConfig.value, newConfig);
    CrmProjects.getEmailProviderConfig(emailProviderConfig.value);
  };

  /// Admin-only update: dispatch an email function (e.g. test email). When
  /// email is not configured, returns `{ delivered = false; configured = false;
  /// ... }` without raising.
  public shared ({ caller }) func dispatchEmail(func_ : Types.EmailFunction, recipient : Text, payload : Text) : async Types.EmailDispatchResult {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.dispatchEmail(emailProviderConfig.value, emailSettings.value, func_, recipient, payload);
  };

  // ----------------------------------------------------------------------
  // HubSpot integration (optional)
  // ----------------------------------------------------------------------

  /// Admin-only query: return the HubSpot config with the API key redacted.
  public shared ({ caller }) func getHubSpotConfig() : async Types.HubSpotConfig {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.getHubSpotConfig(hubSpotConfig.value);
  };

  /// Admin-only update: replace the HubSpot config. The API key is stored
  /// backend-side only.
  public shared ({ caller }) func saveHubSpotConfig(newConfig : Types.HubSpotConfig) : async Types.HubSpotConfig {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    hubSpotConfig.value := CrmProjects.saveHubSpotConfig(hubSpotConfig.value, newConfig);
    CrmProjects.getHubSpotConfig(hubSpotConfig.value);
  };

  /// Admin-only update: create or update a contact in HubSpot.
  public shared ({ caller }) func syncContactToHubSpot(contactId : Nat) : async Types.HubSpotSyncResult {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    let contact = switch (CrmProjects.getContact(contacts, contactId)) {
      case (?c) { c };
      case null { Runtime.trap("Contact not found: " # contactId.toText()) };
    };
    let result = CrmProjects.syncContactToHubSpot(hubSpotConfig.value, contact);
    if (result.success) {
      ignore CrmProjects.setContactHubSpotId(contacts, contactId, result.recordId);
    };
    result;
  };

  /// Admin-only update: create or update an institution in HubSpot.
  public shared ({ caller }) func syncInstitutionToHubSpot(institutionId : Nat) : async Types.HubSpotSyncResult {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    let institution = switch (CrmProjects.getInstitution(institutions, institutionId)) {
      case (?i) { i };
      case null { Runtime.trap("Institution not found: " # institutionId.toText()) };
    };
    let result = CrmProjects.syncInstitutionToHubSpot(hubSpotConfig.value, institution);
    if (result.success) {
      ignore CrmProjects.setInstitutionHubSpotId(institutions, institutionId, result.recordId);
    };
    result;
  };

  /// Admin-only update: create a deal in HubSpot for a project.
  public shared ({ caller }) func createHubSpotDeal(projectId : Nat) : async Types.HubSpotSyncResult {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    let project = switch (CrmProjects.getProject(projects, projectId)) {
      case (?p) { p };
      case null { Runtime.trap("Project not found: " # projectId.toText()) };
    };
    let result = CrmProjects.createHubSpotDeal(hubSpotConfig.value, project);
    if (result.success) {
      ignore CrmProjects.setProjectHubSpotDealId(projects, projectId, result.recordId);
    };
    result;
  };

  /// Admin-only update: update a HubSpot deal's stage.
  public shared ({ caller }) func updateHubSpotDealStage(projectId : Nat, newStage : Text) : async Types.HubSpotSyncResult {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    let project = switch (CrmProjects.getProject(projects, projectId)) {
      case (?p) { p };
      case null { Runtime.trap("Project not found: " # projectId.toText()) };
    };
    CrmProjects.updateHubSpotDealStage(hubSpotConfig.value, project, newStage);
  };

  /// Admin-only update: retry a previously failed contact sync.
  public shared ({ caller }) func retryContactSync(contactId : Nat) : async Types.HubSpotSyncResult {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    let contact = switch (CrmProjects.getContact(contacts, contactId)) {
      case (?c) { c };
      case null { Runtime.trap("Contact not found: " # contactId.toText()) };
    };
    let result = CrmProjects.retryContactSync(hubSpotConfig.value, contact);
    if (result.success) {
      ignore CrmProjects.setContactHubSpotId(contacts, contactId, result.recordId);
    };
    result;
  };

  /// Admin-only update: retry a previously failed institution sync.
  public shared ({ caller }) func retryInstitutionSync(institutionId : Nat) : async Types.HubSpotSyncResult {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    let institution = switch (CrmProjects.getInstitution(institutions, institutionId)) {
      case (?i) { i };
      case null { Runtime.trap("Institution not found: " # institutionId.toText()) };
    };
    let result = CrmProjects.retryInstitutionSync(hubSpotConfig.value, institution);
    if (result.success) {
      ignore CrmProjects.setInstitutionHubSpotId(institutions, institutionId, result.recordId);
    };
    result;
  };

  // ----------------------------------------------------------------------
  // Newsletter campaigns
  // ----------------------------------------------------------------------

  /// Admin-only query: list all newsletter campaigns.
  public shared ({ caller }) func listCampaigns() : async [Types.NewsletterCampaign] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.listCampaigns(campaigns);
  };

  /// Admin-only query: return a single campaign by id.
  public shared ({ caller }) func getCampaign(id : Nat) : async ?Types.NewsletterCampaign {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.getCampaign(campaigns, id);
  };

  /// Admin-only update: create a new campaign.
  public shared ({ caller }) func addCampaign(input : Types.NewsletterCampaignInput) : async Types.NewsletterCampaign {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    let campaign = CrmProjects.addCampaign(campaigns, nextCampaignId.value, input);
    nextCampaignId.value += 1;
    campaign;
  };

  /// Admin-only update: update a campaign's editable fields.
  public shared ({ caller }) func updateCampaign(id : Nat, input : Types.NewsletterCampaignInput) : async Types.NewsletterCampaign {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.updateCampaign(campaigns, id, input);
  };

  /// Admin-only update: mark a campaign as sent, recording the sent date and
  /// recipient count.
  public shared ({ caller }) func markCampaignSent(id : Nat, recipientCount : Nat) : async Types.NewsletterCampaign {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    let sentAtMs = Time.now() / 1_000_000; // ns -> ms
    CrmProjects.markCampaignSent(campaigns, id, sentAtMs, recipientCount);
  };

  /// Admin-only update: archive a campaign.
  public shared ({ caller }) func archiveCampaign(id : Nat) : async Types.NewsletterCampaign {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.archiveCampaign(campaigns, id);
  };

  /// Admin-only query: export the audience for a segment as a downloadable
  /// list. Marketing consent and unsubscribe status are enforced — only
  /// consenting, non-unsubscribed contacts are included.
  public shared ({ caller }) func exportAudience(segment : Types.AudienceSegment) : async Types.AudienceExportResult {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: admin only");
    };
    CrmProjects.exportAudience(contacts, institutions, segment);
  };
};
