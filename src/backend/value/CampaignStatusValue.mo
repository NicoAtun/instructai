// OQL converter for CampaignStatus.
//
// OQL ships no built-in _toRow instance for the CampaignStatus variant. This
// module supplies one so that NewsletterCampaign.status can ride the
// auto-derive path. The variant tag is projected to its lowercase text label
// inside a single #text Value variant, keeping the field's reported schema
// type stable across rows and queryable.

import OQL "mo:caffeineai-oql";
import Types "../types/crm-projects";

module {
  public func _toRow(self : Types.CampaignStatus) : OQL.Value {
    #text(
      switch self {
        case (#Draft) "draft";
        case (#Ready) "ready";
        case (#Scheduled) "scheduled";
        case (#Sent) "sent";
        case (#Archived) "archived";
      }
    );
  };
};
