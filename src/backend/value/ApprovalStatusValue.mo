// OQL converter for ApprovalStatus.
//
// OQL ships no built-in _toRow instance for the ApprovalStatus variant. This
// module supplies one so that Project.approvalStatus can ride the auto-derive
// path. The variant tag is projected to its camelCase text label inside a
// single #text Value variant, keeping the field's reported schema type stable
// across rows and queryable.

import OQL "mo:caffeineai-oql";
import Types "../types/crm-projects";

module {
  public func _toRow(self : Types.ApprovalStatus) : OQL.Value {
    #text(
      switch self {
        case (#Pending) "pending";
        case (#InReview) "inReview";
        case (#Approved) "approved";
        case (#ChangesRequested) "changesRequested";
      }
    );
  };
};
