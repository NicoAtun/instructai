// OQL converter for ScriptStatus.
//
// OQL ships no built-in _toRow instance for the ScriptStatus variant. This
// module supplies one so that Project.scriptStatus can ride the auto-derive
// path. The variant tag is projected to its camelCase text label inside a
// single #text Value variant, keeping the field's reported schema type stable
// across rows and queryable.

import OQL "mo:caffeineai-oql";
import Types "../types/crm-projects";

module {
  public func _toRow(self : Types.ScriptStatus) : OQL.Value {
    #text(
      switch self {
        case (#NotStarted) "notStarted";
        case (#Drafting) "drafting";
        case (#InClientReview) "inClientReview";
        case (#Approved) "approved";
        case (#NotRequired) "notRequired";
      }
    );
  };
};
