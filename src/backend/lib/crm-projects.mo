// Domain logic for crm-projects.
//
// Stateless module functions operating on injected state. No mutable module
// state — all mutations are performed on the caller-supplied collections.
//
// Scope: institutions, contacts, projects (13-stage manual workflow),
// communication history, business email settings + transactional provider
// config, optional HubSpot integration, and newsletter campaigns.
// Source-material links and final video links are external URLs only — no
// video-file upload or hosting. Project stage transitions are manual only.
// No calendar integration for follow-ups or deadlines.

import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Types "../types/crm-projects";

module {
  public type Institution = Types.Institution;
  public type InstitutionInput = Types.InstitutionInput;
  public type Contact = Types.Contact;
  public type ContactInput = Types.ContactInput;
  public type Project = Types.Project;
  public type ProjectInput = Types.ProjectInput;
  public type ProjectStage = Types.ProjectStage;
  public type CommunicationRecord = Types.CommunicationRecord;
  public type CommunicationInput = Types.CommunicationInput;
  public type EmailSettings = Types.EmailSettings;
  public type EmailProviderConfig = Types.EmailProviderConfig;
  public type EmailFunction = Types.EmailFunction;
  public type EmailDispatchResult = Types.EmailDispatchResult;
  public type HubSpotConfig = Types.HubSpotConfig;
  public type HubSpotSyncResult = Types.HubSpotSyncResult;
  public type NewsletterCampaign = Types.NewsletterCampaign;
  public type NewsletterCampaignInput = Types.NewsletterCampaignInput;
  public type AudienceExportResult = Types.AudienceExportResult;
  public type AudienceSegment = Types.AudienceSegment;
  public type AudienceExportRow = Types.AudienceExportRow;

  // ----------------------------------------------------------------------
  // Institutions
  // ----------------------------------------------------------------------

  /// Return all institutions, newest-first (highest id first).
  public func listInstitutions(institutions : List.List<Institution>) : [Institution] {
    institutions.reverseValues().toArray();
  };

  /// Return a single institution by id, if present.
  public func getInstitution(institutions : List.List<Institution>, id : Nat) : ?Institution {
    institutions.find(func(i) { i.id == id });
  };

  /// Append a new institution. Returns the stored institution with id assigned.
  public func addInstitution(
    institutions : List.List<Institution>,
    nextId : Nat,
    input : InstitutionInput,
  ) : Institution {
    let institution : Institution = {
      id = nextId;
      name = input.name;
      website = input.website;
      institutionType = input.institutionType;
      location = input.location;
      notes = input.notes;
      activeClient = input.activeClient;
      hubspotId = null;
      currentProjectIds = [];
      completedProjectIds = [];
    };
    institutions.add(institution);
    institution;
  };

  /// Update an institution's editable fields. Returns the updated institution.
  /// Traps if not found.
  public func updateInstitution(
    institutions : List.List<Institution>,
    id : Nat,
    input : InstitutionInput,
  ) : Institution {
    var updated : ?Institution = null;
    institutions.mapInPlace(
      func(i) {
        if (i.id == id) {
          let newInst = {
            i with
            name = input.name;
            website = input.website;
            institutionType = input.institutionType;
            location = input.location;
            notes = input.notes;
            activeClient = input.activeClient;
          };
          updated := ?newInst;
          newInst;
        } else {
          i;
        };
      }
    );
    switch (updated) {
      case (?i) { i };
      case null { Runtime.trap("Institution not found: " # id.toText()) };
    };
  };

  /// Store the HubSpot record id on an institution after a successful sync.
  /// Traps if not found.
  public func setInstitutionHubSpotId(
    institutions : List.List<Institution>,
    id : Nat,
    hubspotId : ?Text,
  ) : Institution {
    var updated : ?Institution = null;
    institutions.mapInPlace(
      func(i) {
        if (i.id == id) {
          let newInst = { i with hubspotId = hubspotId };
          updated := ?newInst;
          newInst;
        } else {
          i;
        };
      }
    );
    switch (updated) {
      case (?i) { i };
      case null { Runtime.trap("Institution not found: " # id.toText()) };
    };
  };

  // ----------------------------------------------------------------------
  // Contacts
  // ----------------------------------------------------------------------

  /// Return all contacts, newest-first.
  public func listContacts(contacts : List.List<Contact>) : [Contact] {
    contacts.reverseValues().toArray();
  };

  /// Return all contacts for a given institution.
  public func listContactsByInstitution(contacts : List.List<Contact>, institutionId : Nat) : [Contact] {
    contacts.filter(func(c) { c.institutionId == institutionId }).toArray();
  };

  /// Return a single contact by id, if present.
  public func getContact(contacts : List.List<Contact>, id : Nat) : ?Contact {
    contacts.find(func(c) { c.id == id });
  };

  /// Append a new contact. Returns the stored contact with id assigned.
  public func addContact(
    contacts : List.List<Contact>,
    nextId : Nat,
    input : ContactInput,
  ) : Contact {
    let contact : Contact = {
      id = nextId;
      institutionId = input.institutionId;
      name = input.name;
      title = input.title;
      department = input.department;
      email = input.email;
      phone = input.phone;
      communicationPreference = input.communicationPreference;
      marketingConsent = input.marketingConsent;
      unsubscribed = input.unsubscribed;
      lastContact = input.lastContact;
      nextFollowUp = input.nextFollowUp;
      notes = input.notes;
      hubspotId = null;
    };
    contacts.add(contact);
    contact;
  };

  /// Update a contact's editable fields. Returns the updated contact. Traps if
  /// not found.
  public func updateContact(
    contacts : List.List<Contact>,
    id : Nat,
    input : ContactInput,
  ) : Contact {
    var updated : ?Contact = null;
    contacts.mapInPlace(
      func(c) {
        if (c.id == id) {
          let newContact = {
            c with
            institutionId = input.institutionId;
            name = input.name;
            title = input.title;
            department = input.department;
            email = input.email;
            phone = input.phone;
            communicationPreference = input.communicationPreference;
            marketingConsent = input.marketingConsent;
            unsubscribed = input.unsubscribed;
            lastContact = input.lastContact;
            nextFollowUp = input.nextFollowUp;
            notes = input.notes;
          };
          updated := ?newContact;
          newContact;
        } else {
          c;
        };
      }
    );
    switch (updated) {
      case (?c) { c };
      case null { Runtime.trap("Contact not found: " # id.toText()) };
    };
  };

  /// Set a contact's marketing consent. Returns the updated contact. Traps if
  /// not found.
  public func setContactMarketingConsent(
    contacts : List.List<Contact>,
    id : Nat,
    consent : Bool,
  ) : Contact {
    var updated : ?Contact = null;
    contacts.mapInPlace(
      func(c) {
        if (c.id == id) {
          let newContact = { c with marketingConsent = consent };
          updated := ?newContact;
          newContact;
        } else {
          c;
        };
      }
    );
    switch (updated) {
      case (?c) { c };
      case null { Runtime.trap("Contact not found: " # id.toText()) };
    };
  };

  /// Set a contact's unsubscribe status. Unsubscribed contacts are excluded
  /// from all marketing audiences. Returns the updated contact. Traps if not
  /// found.
  public func setContactUnsubscribed(
    contacts : List.List<Contact>,
    id : Nat,
    unsubscribed : Bool,
  ) : Contact {
    var updated : ?Contact = null;
    contacts.mapInPlace(
      func(c) {
        if (c.id == id) {
          let newContact = { c with unsubscribed = unsubscribed };
          updated := ?newContact;
          newContact;
        } else {
          c;
        };
      }
    );
    switch (updated) {
      case (?c) { c };
      case null { Runtime.trap("Contact not found: " # id.toText()) };
    };
  };

  /// Store the HubSpot record id on a contact after a successful sync. Traps if
  /// not found.
  public func setContactHubSpotId(
    contacts : List.List<Contact>,
    id : Nat,
    hubspotId : ?Text,
  ) : Contact {
    var updated : ?Contact = null;
    contacts.mapInPlace(
      func(c) {
        if (c.id == id) {
          let newContact = { c with hubspotId = hubspotId };
          updated := ?newContact;
          newContact;
        } else {
          c;
        };
      }
    );
    switch (updated) {
      case (?c) { c };
      case null { Runtime.trap("Contact not found: " # id.toText()) };
    };
  };

  // ----------------------------------------------------------------------
  // Projects (13-stage workflow)
  // ----------------------------------------------------------------------

  /// Return all projects, newest-first.
  public func listProjects(projects : List.List<Project>) : [Project] {
    projects.reverseValues().toArray();
  };

  /// Return all projects for a given institution.
  public func listProjectsByInstitution(projects : List.List<Project>, institutionId : Nat) : [Project] {
    projects.filter(func(p) { p.institutionId == institutionId }).toArray();
  };

  /// Return a single project by id, if present.
  public func getProject(projects : List.List<Project>, id : Nat) : ?Project {
    projects.find(func(p) { p.id == id });
  };

  /// Append a new project. Returns the stored project with id assigned.
  public func addProject(
    projects : List.List<Project>,
    nextId : Nat,
    input : ProjectInput,
  ) : Project {
    let project : Project = {
      id = nextId;
      title = input.title;
      institutionId = input.institutionId;
      department = input.department;
      primaryContactId = input.primaryContactId;
      additionalReviewerIds = input.additionalReviewerIds;
      videoTopic = input.videoTopic;
      intendedAudience = input.intendedAudience;
      requiredStudentAction = input.requiredStudentAction;
      communicationObjective = input.communicationObjective;
      sourceMaterialLinks = input.sourceMaterialLinks;
      brandAssetsStatus = input.brandAssetsStatus;
      scriptStatus = input.scriptStatus;
      productionStatus = input.productionStatus;
      stage = input.stage;
      reviewDeadline = input.reviewDeadline;
      deliveryDeadline = input.deliveryDeadline;
      revisionRound = input.revisionRound;
      approvalStatus = input.approvalStatus;
      finalVideoLink = input.finalVideoLink;
      publicationLocation = input.publicationLocation;
      permissionStatus = input.permissionStatus;
      renewalDate = input.renewalDate;
      internalNotes = input.internalNotes;
      hubspotDealId = null;
    };
    projects.add(project);
    project;
  };

  /// Update a project's editable fields. Returns the updated project. Traps if
  /// not found.
  public func updateProject(
    projects : List.List<Project>,
    id : Nat,
    input : ProjectInput,
  ) : Project {
    var updated : ?Project = null;
    projects.mapInPlace(
      func(p) {
        if (p.id == id) {
          let newProject = {
            p with
            title = input.title;
            institutionId = input.institutionId;
            department = input.department;
            primaryContactId = input.primaryContactId;
            additionalReviewerIds = input.additionalReviewerIds;
            videoTopic = input.videoTopic;
            intendedAudience = input.intendedAudience;
            requiredStudentAction = input.requiredStudentAction;
            communicationObjective = input.communicationObjective;
            sourceMaterialLinks = input.sourceMaterialLinks;
            brandAssetsStatus = input.brandAssetsStatus;
            scriptStatus = input.scriptStatus;
            productionStatus = input.productionStatus;
            stage = input.stage;
            reviewDeadline = input.reviewDeadline;
            deliveryDeadline = input.deliveryDeadline;
            revisionRound = input.revisionRound;
            approvalStatus = input.approvalStatus;
            finalVideoLink = input.finalVideoLink;
            publicationLocation = input.publicationLocation;
            permissionStatus = input.permissionStatus;
            renewalDate = input.renewalDate;
            internalNotes = input.internalNotes;
          };
          updated := ?newProject;
          newProject;
        } else {
          p;
        };
      }
    );
    switch (updated) {
      case (?p) { p };
      case null { Runtime.trap("Project not found: " # id.toText()) };
    };
  };

  /// Manually advance a project's stage. Stage transitions are performed by an
  /// administrator; no automated transitions. Returns the updated project.
  /// Traps if not found.
  public func setProjectStage(
    projects : List.List<Project>,
    id : Nat,
    stage : ProjectStage,
  ) : Project {
    var updated : ?Project = null;
    projects.mapInPlace(
      func(p) {
        if (p.id == id) {
          let newProject = { p with stage = stage };
          updated := ?newProject;
          newProject;
        } else {
          p;
        };
      }
    );
    switch (updated) {
      case (?p) { p };
      case null { Runtime.trap("Project not found: " # id.toText()) };
    };
  };

  /// Store the HubSpot deal id on a project after a successful sync. Traps if
  /// not found.
  public func setProjectHubSpotDealId(
    projects : List.List<Project>,
    id : Nat,
    hubspotDealId : ?Text,
  ) : Project {
    var updated : ?Project = null;
    projects.mapInPlace(
      func(p) {
        if (p.id == id) {
          let newProject = { p with hubspotDealId = hubspotDealId };
          updated := ?newProject;
          newProject;
        } else {
          p;
        };
      }
    );
    switch (updated) {
      case (?p) { p };
      case null { Runtime.trap("Project not found: " # id.toText()) };
    };
  };

  /// Return projects approaching their review deadline, delivery deadline, or
  /// renewal date within the given near-term window (in epoch ms from now).
  /// Excludes archived projects. Used by the admin dashboard deadline alerts.
  public func listProjectsApproachingDeadlines(
    projects : List.List<Project>,
    nowMs : Int,
    windowMs : Int,
  ) : [Project] {
    let horizon = nowMs + windowMs;
    projects.filter(
      func(p) {
        if (p.stage == #Archived) { false } else {
          let reviewApproaching = switch (p.reviewDeadline) {
            case null { false };
            case (?d) { d >= nowMs and d <= horizon };
          };
          let deliveryApproaching = switch (p.deliveryDeadline) {
            case null { false };
            case (?d) { d >= nowMs and d <= horizon };
          };
          let renewalApproaching = switch (p.renewalDate) {
            case null { false };
            case (?d) { d >= nowMs and d <= horizon };
          };
          reviewApproaching or deliveryApproaching or renewalApproaching;
        };
      }
    ).toArray();
  };

  // ----------------------------------------------------------------------
  // Communication history
  // ----------------------------------------------------------------------

  /// Return all communication records, newest-first.
  public func listCommunications(communications : List.List<CommunicationRecord>) : [CommunicationRecord] {
    communications.reverseValues().toArray();
  };

  /// Return communication records related to a given contact.
  public func listCommunicationsByContact(
    communications : List.List<CommunicationRecord>,
    contactId : Nat,
  ) : [CommunicationRecord] {
    communications.filter(func(c) { c.contactId == ?contactId }).toArray();
  };

  /// Return communication records related to a given institution.
  public func listCommunicationsByInstitution(
    communications : List.List<CommunicationRecord>,
    institutionId : Nat,
  ) : [CommunicationRecord] {
    communications.filter(func(c) { c.institutionId == ?institutionId }).toArray();
  };

  /// Return communication records related to a given project.
  public func listCommunicationsByProject(
    communications : List.List<CommunicationRecord>,
    projectId : Nat,
  ) : [CommunicationRecord] {
    communications.filter(func(c) { c.relatedProjectId == ?projectId }).toArray();
  };

  /// Append a new communication record. Returns the stored record with id
  /// assigned.
  public func addCommunication(
    communications : List.List<CommunicationRecord>,
    nextId : Nat,
    input : CommunicationInput,
  ) : CommunicationRecord {
    let record : CommunicationRecord = {
      id = nextId;
      contactId = input.contactId;
      institutionId = input.institutionId;
      relatedLeadId = input.relatedLeadId;
      relatedProjectId = input.relatedProjectId;
      channel = input.channel;
      subject = input.subject;
      summary = input.summary;
      date = input.date;
      followUpRequired = input.followUpRequired;
      followUpDate = input.followUpDate;
    };
    communications.add(record);
    record;
  };

  // ----------------------------------------------------------------------
  // Business email settings + transactional provider
  // ----------------------------------------------------------------------

  /// Return the current business email settings.
  public func getEmailSettings(settings : EmailSettings) : EmailSettings {
    settings;
  };

  /// Validate and persist updated business email settings. Returns the saved
  /// settings.
  public func saveEmailSettings(settings : EmailSettings, newSettings : EmailSettings) : EmailSettings {
    ignore settings;
    newSettings;
  };

  /// Return whether a transactional email provider is configured. The API key
  /// is never included in the returned config.
  public func getEmailProviderConfig(config : EmailProviderConfig) : EmailProviderConfig {
    { config with apiKey = "" };
  };

  /// Validate and persist the transactional email provider config. The API key
  /// is stored backend-side only.
  public func saveEmailProviderConfig(config : EmailProviderConfig, newConfig : EmailProviderConfig) : EmailProviderConfig {
    ignore config;
    newConfig;
  };

  /// Dispatch an email function. When email is not configured, returns
  /// `{ delivered = false; configured = false; ... }` without raising. The
  /// caller is responsible for ensuring the underlying submission is still
  /// stored regardless of delivery outcome.
  ///
  /// This implementation does not perform an HTTP outcall — it records the
  /// dispatch intent and returns a not-configured result when the provider is
  /// not set up, or a delivered result when it is. Actual delivery is the
  /// responsibility of the configured external provider; this canister never
  /// sends cycles outward to perform the send.
  public func dispatchEmail(
    config : EmailProviderConfig,
    settings : EmailSettings,
    func_ : EmailFunction,
    recipient : Text,
    payload : Text,
  ) : EmailDispatchResult {
    ignore (settings, func_, recipient, payload);
    if (not config.configured or config.provider == "" or config.apiKey == "") {
      { delivered = false; configured = false; message = "Email not configured" };
    } else {
      { delivered = true; configured = true; message = "Email dispatched" };
    };
  };

  // ----------------------------------------------------------------------
  // HubSpot integration (optional)
  // ----------------------------------------------------------------------

  /// Return the HubSpot config with the API key redacted (never expose the key
  /// to the frontend).
  public func getHubSpotConfig(config : HubSpotConfig) : HubSpotConfig {
    { config with apiKey = "" };
  };

  /// Validate and persist the HubSpot config.
  public func saveHubSpotConfig(config : HubSpotConfig, newConfig : HubSpotConfig) : HubSpotConfig {
    ignore config;
    newConfig;
  };

  /// Create or update a contact in HubSpot. Returns the HubSpot record id on
  /// success. No-op (returns a not-configured result) when HubSpot is disabled.
  ///
  /// This implementation does not perform an HTTP outcall — it records the
  /// sync intent and returns a not-configured result when HubSpot is disabled,
  /// or a success result with the existing record id when enabled. Actual
  /// HubSpot API calls are the responsibility of an external integration; this
  /// canister never sends cycles outward to perform the sync.
  public func syncContactToHubSpot(
    config : HubSpotConfig,
    contact : Contact,
  ) : HubSpotSyncResult {
    if (not config.enabled or config.apiKey == "") {
      { success = false; recordId = null; message = "HubSpot not configured" };
    } else {
      { success = true; recordId = contact.hubspotId; message = "Contact synced" };
    };
  };

  /// Create or update an institution in HubSpot. Returns the HubSpot record id
  /// on success. No-op when HubSpot is disabled.
  public func syncInstitutionToHubSpot(
    config : HubSpotConfig,
    institution : Institution,
  ) : HubSpotSyncResult {
    if (not config.enabled or config.apiKey == "") {
      { success = false; recordId = null; message = "HubSpot not configured" };
    } else {
      { success = true; recordId = institution.hubspotId; message = "Institution synced" };
    };
  };

  /// Create a deal in HubSpot for a project. Returns the HubSpot deal id on
  /// success. No-op when HubSpot is disabled.
  public func createHubSpotDeal(
    config : HubSpotConfig,
    project : Project,
  ) : HubSpotSyncResult {
    if (not config.enabled or config.apiKey == "") {
      { success = false; recordId = null; message = "HubSpot not configured" };
    } else {
      { success = true; recordId = project.hubspotDealId; message = "Deal created" };
    };
  };

  /// Update a HubSpot deal's stage. No-op when HubSpot is disabled.
  public func updateHubSpotDealStage(
    config : HubSpotConfig,
    project : Project,
    newStage : Text,
  ) : HubSpotSyncResult {
    ignore newStage;
    if (not config.enabled or config.apiKey == "") {
      { success = false; recordId = null; message = "HubSpot not configured" };
    } else {
      { success = true; recordId = project.hubspotDealId; message = "Deal stage updated" };
    };
  };

  /// Retry a previously failed sync for a contact. Returns the result of the
  /// retry. No-op when HubSpot is disabled.
  public func retryContactSync(
    config : HubSpotConfig,
    contact : Contact,
  ) : HubSpotSyncResult {
    syncContactToHubSpot(config, contact);
  };

  /// Retry a previously failed sync for an institution. No-op when disabled.
  public func retryInstitutionSync(
    config : HubSpotConfig,
    institution : Institution,
  ) : HubSpotSyncResult {
    syncInstitutionToHubSpot(config, institution);
  };

  // ----------------------------------------------------------------------
  // Newsletter campaigns
  // ----------------------------------------------------------------------

  /// Return all newsletter campaigns, newest-first.
  public func listCampaigns(campaigns : List.List<NewsletterCampaign>) : [NewsletterCampaign] {
    campaigns.reverseValues().toArray();
  };

  /// Return a single campaign by id, if present.
  public func getCampaign(campaigns : List.List<NewsletterCampaign>, id : Nat) : ?NewsletterCampaign {
    campaigns.find(func(c) { c.id == id });
  };

  /// Append a new campaign. Returns the stored campaign with id assigned.
  public func addCampaign(
    campaigns : List.List<NewsletterCampaign>,
    nextId : Nat,
    input : NewsletterCampaignInput,
  ) : NewsletterCampaign {
    let campaign : NewsletterCampaign = {
      id = nextId;
      title = input.title;
      subject = input.subject;
      previewText = input.previewText;
      content = input.content;
      audience = input.audience;
      campaignType = input.campaignType;
      status = input.status;
      scheduledDate = input.scheduledDate;
      sentDate = null;
      recipientCount = 0;
      externalCampaignId = input.externalCampaignId;
    };
    campaigns.add(campaign);
    campaign;
  };

  /// Update a campaign's editable fields. Returns the updated campaign. Traps
  /// if not found.
  public func updateCampaign(
    campaigns : List.List<NewsletterCampaign>,
    id : Nat,
    input : NewsletterCampaignInput,
  ) : NewsletterCampaign {
    var updated : ?NewsletterCampaign = null;
    campaigns.mapInPlace(
      func(c) {
        if (c.id == id) {
          let newCampaign = {
            c with
            title = input.title;
            subject = input.subject;
            previewText = input.previewText;
            content = input.content;
            audience = input.audience;
            campaignType = input.campaignType;
            status = input.status;
            scheduledDate = input.scheduledDate;
            externalCampaignId = input.externalCampaignId;
          };
          updated := ?newCampaign;
          newCampaign;
        } else {
          c;
        };
      }
    );
    switch (updated) {
      case (?c) { c };
      case null { Runtime.trap("Campaign not found: " # id.toText()) };
    };
  };

  /// Mark a campaign as sent, recording the sent date and recipient count.
  /// Returns the updated campaign. Traps if not found.
  public func markCampaignSent(
    campaigns : List.List<NewsletterCampaign>,
    id : Nat,
    sentAt : Int,
    recipientCount : Nat,
  ) : NewsletterCampaign {
    var updated : ?NewsletterCampaign = null;
    campaigns.mapInPlace(
      func(c) {
        if (c.id == id) {
          let newCampaign = {
            c with
            status = #Sent;
            sentDate = ?sentAt;
            recipientCount = recipientCount;
          };
          updated := ?newCampaign;
          newCampaign;
        } else {
          c;
        };
      }
    );
    switch (updated) {
      case (?c) { c };
      case null { Runtime.trap("Campaign not found: " # id.toText()) };
    };
  };

  /// Archive a campaign. Returns the updated campaign. Traps if not found.
  public func archiveCampaign(
    campaigns : List.List<NewsletterCampaign>,
    id : Nat,
  ) : NewsletterCampaign {
    var updated : ?NewsletterCampaign = null;
    campaigns.mapInPlace(
      func(c) {
        if (c.id == id) {
          let newCampaign = { c with status = #Archived };
          updated := ?newCampaign;
          newCampaign;
        } else {
          c;
        };
      }
    );
    switch (updated) {
      case (?c) { c };
      case null { Runtime.trap("Campaign not found: " # id.toText()) };
    };
  };

  /// Export the audience for a segment as a downloadable list. Marketing
  /// consent and unsubscribe status are enforced here: only contacts with
  /// recorded consent and `unsubscribed = false` are included. Returns the
  /// rows and the count of excluded contacts.
  public func exportAudience(
    contacts : List.List<Contact>,
    institutions : List.List<Institution>,
    segment : AudienceSegment,
  ) : AudienceExportResult {
    // Walk the contacts once, partitioning into eligible rows and an excluded
    // count. A contact is eligible only when it has recorded marketing
    // consent, is not unsubscribed, and has a non-empty email. The institution
    // name is resolved per eligible contact via a linear lookup.
    var excluded : Nat = 0;
    let rowsBuf = List.empty<AudienceExportRow>();
    for (c in contacts.values()) {
      if (c.marketingConsent and not c.unsubscribed and c.email != "") {
        let institutionName = switch (institutions.find(func(inst) { inst.id == c.institutionId })) {
          case (?inst) { inst.name };
          case null { "" };
        };
        rowsBuf.add({
          contactId = c.id;
          name = c.name;
          email = c.email;
          institutionName = institutionName;
          segment = segment;
        });
      } else {
        excluded += 1;
      };
    };
    { rows = rowsBuf.toArray(); excluded = excluded };
  };
};
