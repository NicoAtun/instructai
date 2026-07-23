// OQL converter for AssetStatus.
//
// OQL ships no built-in _toRow instance for the AssetStatus variant. This
// module supplies one so that Project.brandAssetsStatus can ride the
// auto-derive path. The variant tag is projected to its camelCase text label
// inside a single #text Value variant, keeping the field's reported schema
// type stable across rows and queryable.

import OQL "mo:caffeineai-oql";
import Types "../types/crm-projects";

module {
  public func _toRow(self : Types.AssetStatus) : OQL.Value {
    #text(
      switch self {
        case (#NotRequested) "notRequested";
        case (#Requested) "requested";
        case (#Received) "received";
        case (#NotRequired) "notRequired";
      }
    );
  };
};
