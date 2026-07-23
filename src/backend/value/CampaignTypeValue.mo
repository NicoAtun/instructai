// OQL converter for CampaignType.
//
// OQL ships no built-in _toRow instance for the CampaignType variant. This
// module supplies one so that NewsletterCampaign.campaignType can ride the
// auto-derive path. The variant tag is projected to its camelCase text label
// inside a single #text Value variant, keeping the field's reported schema
// type stable across rows and queryable.

import OQL "mo:caffeineai-oql";
import Types "../types/crm-projects";

module {
  public func _toRow(self : Types.CampaignType) : OQL.Value {
    #text(
      switch self {
        case (#CaseStudy) "caseStudy";
        case (#NewVideoExample) "newVideoExample";
        case (#CommunicationPlanningResource) "communicationPlanningResource";
        case (#AccessibilityGuidance) "accessibilityGuidance";
        case (#ServiceAnnouncement) "serviceAnnouncement";
        case (#SemesterPlanningReminder) "semesterPlanningReminder";
        case (#AnnualVideoUpdateReminder) "annualVideoUpdateReminder";
      }
    );
  };
};
