// OQL converter for AudienceSegment.
//
// OQL ships no built-in _toRow instance for the AudienceSegment variant. This
// module supplies one so that NewsletterCampaign.audience and
// AudienceExportRow.segment can ride the auto-derive path. The variant tag is
// projected to its camelCase text label inside a single #text Value variant,
// keeping the field's reported schema type stable across rows and queryable.

import OQL "mo:caffeineai-oql";
import Types "../types/crm-projects";

module {
  public func _toRow(self : Types.AudienceSegment) : OQL.Value {
    #text(
      switch self {
        case (#ProspectiveClients) "prospectiveClients";
        case (#CurrentClients) "currentClients";
        case (#FormerClients) "formerClients";
        case (#ProfessionalNetwork) "professionalNetwork";
        case (#MarketingSubscribers) "marketingSubscribers";
      }
    );
  };
};
