// Composition root for the InstructAI backend.
//
// Stable fields are declared with types only — no inline initializers. The
// migration chain in src/backend/migrations/ supplies initial values on
// fresh install and on upgrade from the previous baseline.
//
// Mixins:
//   - MixinAuthorization: Internet Identity sign-in + role assignment.
//   - SiteContentApi:     public site settings + lead capture + lead
//                         management + case studies + admin reads.
//   - CrmProjectsApi:     admin-only institution, contact, project,
//                         communication-history, email-settings, HubSpot,
//                         and newsletter-campaign management.
//   - Expose (OQL):       makes the leads, caseStudies, siteSettings, and all
//                         crm-projects collections queryable by the Caffeine
//                         Data Intelligence agent (controllerOnly for all).

import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import Iter "mo:core/Iter";
import List "mo:core/List";
import Expose "mo:caffeineai-oql/Expose";
import OQL "mo:caffeineai-oql";
// Side-effect import: pulls the ListEntity module into scope so the OQL
// `.toEntity` extension method on List.List<T> resolves (M0072 otherwise).
import _OQL "mo:caffeineai-oql";
// Side-effect import: pulls the ListEntity submodule into scope so the OQL
// `.toEntity` extension method on List.List<T> resolves (M0155 otherwise).
import _ListEntity "mo:caffeineai-oql/ListEntity";
// Side-effect import: pulls the RecordValue submodule into scope so the OQL
// resolver can derive the implicit _toRow : Lead -> OQL.Entity.Row instance
// used by .sample() auto-derive on the leads entity (M0230 otherwise).
import _RecordValue "mo:caffeineai-oql/RecordValue";
// Side-effect import: pulls the Entity submodule into scope so the OQL
// `.sample(...)` extension method on the entity Builder resolves as a
// function (M0234 otherwise).
import _Entity "mo:caffeineai-oql/Entity";
// Side-effect imports: pull the primitive Value converter submodules into
// scope so the OQL auto-derive path can resolve the implicit
// `_toRow : T -> Value` instances for the primitive fields (Text, Bool, Nat)
// used by .sample() across the leads, institutions, contacts, communications,
// and campaigns entities (M0230 otherwise). The compiler hints name these
// modules directly; they are not speculative.
import _TextValue "mo:caffeineai-oql/TextValue";
import _BoolValue "mo:caffeineai-oql/BoolValue";
import _IntValue "mo:caffeineai-oql/IntValue";
import SiteContentTypes "types/site-content";
import CrmProjectsTypes "types/crm-projects";
import SiteContentApi "mixins/site-content-api";
import CrmProjectsApi "mixins/crm-projects-api";
// OQL converters for non-primitive fields. The OQL resolver does not walk
// submodules, so these must be imported top-level here (the file that declares
// the entities) for the auto-derive path to pick up the _toRow instances.
// site-content converters:
import OptTextValue "value/OptTextValue";
import OptIntValue "value/OptIntValue";
import _LeadStatusValue "value/LeadStatusValue";
import _LeadNotesValue "value/LeadNotesValue";
// Identity converter: supplies the implicit _toRow : OQL.Value -> Value needed
// by .payload() calls whose extract closure routes through the custom
// converter modules above (all of which return OQL.Value). Side-effect import.
import _IdentityValue "value/IdentityValue";
// crm-projects converters:
import OptNatValue "value/OptNatValue";
import NatArrayValue "value/NatArrayValue";
import TextArrayValue "value/TextArrayValue";
import _InstitutionTypeValue "value/InstitutionTypeValue";
import _CommunicationPreferenceValue "value/CommunicationPreferenceValue";
import ProjectStageValue "value/ProjectStageValue";
import ApprovalStatusValue "value/ApprovalStatusValue";
import PermissionStatusValue "value/PermissionStatusValue";
import SitePermissionStatusValue "value/SitePermissionStatusValue";
import ClaimVerificationStatusValue "value/ClaimVerificationStatusValue";
import AssetStatusValue "value/AssetStatusValue";
import ScriptStatusValue "value/ScriptStatusValue";
import ProductionStatusValue "value/ProductionStatusValue";
import _CommunicationChannelValue "value/CommunicationChannelValue";
import _AudienceSegmentValue "value/AudienceSegmentValue";
import _CampaignTypeValue "value/CampaignTypeValue";
import _CampaignStatusValue "value/CampaignStatusValue";

actor {
  // Stable state — types only; initial values come from the migration chain.
  let accessControlState : AccessControl.AccessControlState;
  // settings is wrapped in a { var value } record because Motoko mixin var
  // parameters are passed by value — a bare `var settings` would not propagate
  // mutations from the mixin back to the actor. The wrapper record is shared
  // by reference, so `settings.value := ...` in the mixin persists.
  let settings : { var value : SiteContentTypes.SiteSettings };
  let leads : List.List<SiteContentTypes.Lead>;
  let nextLeadId : { var value : Nat };
  let caseStudies : List.List<SiteContentTypes.CaseStudy>;

  // crm-projects stable state — types only; initial values come from the
  // migration chain. Each mutable scalar is wrapped in a { var value } record
  // so the CrmProjectsApi mixin can mutate it by reference.
  let institutions : List.List<CrmProjectsTypes.Institution>;
  let nextInstitutionId : { var value : Nat };
  let contacts : List.List<CrmProjectsTypes.Contact>;
  let nextContactId : { var value : Nat };
  let projects : List.List<CrmProjectsTypes.Project>;
  let nextProjectId : { var value : Nat };
  let communications : List.List<CrmProjectsTypes.CommunicationRecord>;
  let nextCommunicationId : { var value : Nat };
  let emailSettings : { var value : CrmProjectsTypes.EmailSettings };
  let emailProviderConfig : { var value : CrmProjectsTypes.EmailProviderConfig };
  let hubSpotConfig : { var value : CrmProjectsTypes.HubSpotConfig };
  let campaigns : List.List<CrmProjectsTypes.NewsletterCampaign>;
  let nextCampaignId : { var value : Nat };

  // Authorization: Internet Identity sign-in, role assignment, admin checks.
  include MixinAuthorization(accessControlState, null);

  // Site-content domain: public settings read, admin settings write,
  // public lead submission, admin lead management, public case studies.
  include SiteContentApi(settings, leads, nextLeadId, caseStudies, accessControlState);

  // crm-projects domain: admin-only institution, contact, project,
  // communication-history, email-settings, HubSpot, and newsletter-campaign
  // management.
  include CrmProjectsApi(
    institutions,
    nextInstitutionId,
    contacts,
    nextContactId,
    projects,
    nextProjectId,
    communications,
    nextCommunicationId,
    emailSettings,
    emailProviderConfig,
    hubSpotConfig,
    campaigns,
    nextCampaignId,
    accessControlState,
  );

  // OQL — expose the leads, caseStudies, siteSettings, and all crm-projects
  // collections to the Data Intelligence agent. controllerOnly (the default)
  // keeps every entity private to users while the agent (calling as
  // controller) can answer aggregate questions.
  //
  // `settings`, `emailSettings`, `emailProviderConfig`, and `hubSpotConfig`
  // are single records (not collections), so they are exposed via manual mode
  // with an iterator that yields the one record. A synthetic primary key
  // identifies the single row. The API-key fields on the provider and HubSpot
  // configs are redacted by the lib getters before they ever reach the
  // frontend, but OQL reads the live stable value — so those fields are
  // omitted from the entity payloads to avoid leaking them through the query
  // layer as well.
  include Expose({
    entities = [
      leads.toEntity("lead", "Lead", "id")
        .sample({
          id = 0;
          firstName = "";
          lastName = "";
          workEmail = "";
          phone = "";
          institution = "";
          department = "";
          roleOrTitle = "";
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
          additionalDetails = "";
          referralSource = "";
          marketingConsent = false;
          privacyAcknowledgement = false;
          submittedAt = 0;
          status = #NewInquiry;
          assignee = null;
          notes = [];
          followUpDate = null;
          referenceNumber = "";
          archived = false;
          convertedToProject = false;
        })
        .controllerOnly()
        .build(),
      // caseStudies uses OQL.Entity.manual with explicit .payload() for every
      // field because publicationPermission (site-content PermissionStatus)
      // and qualifiedResultVerification (ClaimVerificationStatus) have
      // ambiguous _toRow instances — the site-content and crm-projects
      // PermissionStatus variants share identical 6-variant structure, so
      // .sample() auto-derive fails before .payload() overrides can apply.
      OQL.Entity.manual<SiteContentTypes.CaseStudy>(
        "caseStudy",
        func() = caseStudies.values(),
        "CaseStudy",
        "id",
      )
        .payload("id", func(cs) = cs.id)
        .payload("client", func(cs) = cs.client)
        .payload("department", func(cs) = cs.department)
        .payload("communicationChallenge", func(cs) = cs.communicationChallenge)
        .payload("videoPurpose", func(cs) = cs.videoPurpose)
        .payload("deploymentLocation", func(cs) = cs.deploymentLocation)
        .payload("intendedAudience", func(cs) = cs.intendedAudience)
        .payload("videoUrl", func(cs) = cs.videoUrl)
        .payload("thumbnailUrl", func(cs) = cs.thumbnailUrl)
        .payload("transcript", func(cs) = cs.transcript)
        .payload("publicationPermission", func(cs) = SitePermissionStatusValue._toRow(cs.publicationPermission))
        .payload("description", func(cs) = cs.description)
        .payload("qualifiedResult", func(cs) = cs.qualifiedResult._toRow())
        .payload("qualifiedResultVerification", func(cs) = cs.qualifiedResultVerification._toRow())
        .payload("sortOrder", func(cs) = cs.sortOrder)
        .controllerOnly()
        .build(),
      OQL.Entity.manual<SiteContentTypes.SiteSettings>(
        "siteSettings",
        func() = Iter.singleton(settings.value),
        "SiteSettings",
        "schedulingUrl",
      )
        .payload("schedulingUrl", func(s) = s.schedulingUrl)
        .payload("businessEmail", func(s) = s.businessEmail)
        .payload("businessPhone", func(s) = s.businessPhone)
        .controllerOnly()
        .build(),
      institutions.toEntity("institution", "Institution", "id")
        .sample({
          id = 0;
          name = "";
          website = "";
          institutionType = #University;
          location = "";
          notes = "";
          activeClient = false;
          hubspotId = null;
          currentProjectIds = [];
          completedProjectIds = [];
        })
        .controllerOnly()
        .build(),
      contacts.toEntity("contact", "Contact", "id")
        .sample({
          id = 0;
          institutionId = 0;
          name = "";
          title = "";
          department = "";
          email = "";
          phone = "";
          communicationPreference = #Email;
          marketingConsent = false;
          unsubscribed = false;
          lastContact = null;
          nextFollowUp = null;
          notes = "";
          hubspotId = null;
        })
        .controllerOnly()
        .build(),
      // projects uses OQL.Entity.manual with explicit .payload() for every
      // field because permissionStatus (crm-projects PermissionStatus) has an
      // ambiguous _toRow instance — the site-content and crm-projects
      // PermissionStatus variants share identical 6-variant structure, so
      // .sample() auto-derive fails before .payload() overrides can apply.
      OQL.Entity.manual<CrmProjectsTypes.Project>(
        "project",
        func() = projects.values(),
        "Project",
        "id",
      )
        .payload("id", func(p) = p.id)
        .payload("title", func(p) = p.title)
        .payload("institutionId", func(p) = p.institutionId)
        .payload("department", func(p) = p.department)
        .payload("primaryContactId", func(p) = p.primaryContactId._toRow())
        .payload("additionalReviewerIds", func(p) = p.additionalReviewerIds._toRow())
        .payload("videoTopic", func(p) = p.videoTopic)
        .payload("intendedAudience", func(p) = p.intendedAudience)
        .payload("requiredStudentAction", func(p) = p.requiredStudentAction)
        .payload("communicationObjective", func(p) = p.communicationObjective)
        .payload("sourceMaterialLinks", func(p) = p.sourceMaterialLinks._toRow())
        .payload("brandAssetsStatus", func(p) = p.brandAssetsStatus._toRow())
        .payload("scriptStatus", func(p) = p.scriptStatus._toRow())
        .payload("productionStatus", func(p) = p.productionStatus._toRow())
        .payload("stage", func(p) = p.stage._toRow())
        .payload("reviewDeadline", func(p) = p.reviewDeadline._toRow())
        .payload("deliveryDeadline", func(p) = p.deliveryDeadline._toRow())
        .payload("revisionRound", func(p) = p.revisionRound)
        .payload("approvalStatus", func(p) = p.approvalStatus._toRow())
        .payload("finalVideoLink", func(p) = p.finalVideoLink)
        .payload("publicationLocation", func(p) = p.publicationLocation)
        .payload("permissionStatus", func(p) = PermissionStatusValue._toRow(p.permissionStatus))
        .payload("renewalDate", func(p) = p.renewalDate._toRow())
        .payload("internalNotes", func(p) = p.internalNotes)
        .payload("hubspotDealId", func(p) = p.hubspotDealId._toRow())
        .controllerOnly()
        .build(),
      communications.toEntity("communication", "CommunicationRecord", "id")
        .sample({
          id = 0;
          contactId = null;
          institutionId = null;
          relatedLeadId = null;
          relatedProjectId = null;
          channel = #Email;
          subject = "";
          summary = "";
          date = 0;
          followUpRequired = false;
          followUpDate = null;
        })
        .controllerOnly()
        .build(),
      OQL.Entity.manual<CrmProjectsTypes.EmailSettings>(
        "emailSettings",
        func() = Iter.singleton(emailSettings.value),
        "EmailSettings",
        "primaryEmail",
      )
        .payload("primaryEmail", func(s) = s.primaryEmail)
        .payload("generalInquiryEmail", func(s) = s.generalInquiryEmail)
        .payload("projectEmail", func(s) = s.projectEmail)
        .payload("proposalEmail", func(s) = s.proposalEmail)
        .payload("senderDisplayName", func(s) = s.senderDisplayName)
        .payload("replyToAddress", func(s) = s.replyToAddress)
        .controllerOnly()
        .build(),
      OQL.Entity.manual<CrmProjectsTypes.EmailProviderConfig>(
        "emailProviderConfig",
        func() = Iter.singleton(emailProviderConfig.value),
        "EmailProviderConfig",
        "provider",
      )
        .payload("provider", func(c) = c.provider)
        .payload("fromDomain", func(c) = c.fromDomain)
        .payload("configured", func(c) = c.configured)
        // apiKey intentionally omitted — never expose to the query layer.
        .controllerOnly()
        .build(),
      OQL.Entity.manual<CrmProjectsTypes.HubSpotConfig>(
        "hubSpotConfig",
        func() = Iter.singleton(hubSpotConfig.value),
        "HubSpotConfig",
        "enabled",
      )
        .payload("enabled", func(c) = c.enabled)
        .payload("portalId", func(c) = c.portalId)
        .payload("lastSyncAt", func(c) = c.lastSyncAt)
        // apiKey intentionally omitted — never expose to the query layer.
        .controllerOnly()
        .build(),
      campaigns.toEntity("campaign", "NewsletterCampaign", "id")
        .sample({
          id = 0;
          title = "";
          subject = "";
          previewText = "";
          content = "";
          audience = #ProspectiveClients;
          campaignType = #CaseStudy;
          status = #Draft;
          scheduledDate = null;
          sentDate = null;
          recipientCount = 0;
          externalCampaignId = "";
        })
        .controllerOnly()
        .build(),
    ];
  });
};
