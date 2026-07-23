// OQL converter for ProductionStatus.
//
// OQL ships no built-in _toRow instance for the ProductionStatus variant.
// This module supplies one so that Project.productionStatus can ride the
// auto-derive path. The variant tag is projected to its camelCase text label
// inside a single #text Value variant, keeping the field's reported schema
// type stable across rows and queryable.

import OQL "mo:caffeineai-oql";
import Types "../types/crm-projects";

module {
  public func _toRow(self : Types.ProductionStatus) : OQL.Value {
    #text(
      switch self {
        case (#NotStarted) "notStarted";
        case (#InProduction) "inProduction";
        case (#InClientReview) "inClientReview";
        case (#Revising) "revising";
        case (#Finalized) "finalized";
      }
    );
  };
};
