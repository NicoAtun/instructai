// OQL converter for ProjectStage.
//
// OQL ships no built-in _toRow instance for the ProjectStage variant. This
// module supplies one so that Project.stage can ride the auto-derive path.
// The variant tag is projected to its camelCase text label inside a single
// #text Value variant, keeping the field's reported schema type stable across
// rows and queryable.

import OQL "mo:caffeineai-oql";
import Types "../types/crm-projects";

module {
  public func _toRow(self : Types.ProjectStage) : OQL.Value {
    #text(
      switch self {
        case (#Intake) "intake";
        case (#SourceMaterialsRequested) "sourceMaterialsRequested";
        case (#SourceMaterialsReceived) "sourceMaterialsReceived";
        case (#ScriptDevelopment) "scriptDevelopment";
        case (#ClientScriptReview) "clientScriptReview";
        case (#Production) "production";
        case (#ClientVideoReview) "clientVideoReview";
        case (#Revision) "revision";
        case (#FinalApproval) "finalApproval";
        case (#Delivered) "delivered";
        case (#Published) "published";
        case (#UpdateOrRenewalDue) "updateOrRenewalDue";
        case (#Archived) "archived";
      }
    );
  };
};
