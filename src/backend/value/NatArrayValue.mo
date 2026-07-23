// OQL converter for [Nat] fields.
//
// OQL ships no built-in _toRow instance for arrays. This module supplies one
// so that Institution.currentProjectIds, Institution.completedProjectIds, and
// Project.additionalReviewerIds can ride the auto-derive path. The array is
// projected to its count inside a single #nat Value variant, keeping the
// field's reported schema type stable across rows and queryable
// (`gt value 0` matches records that have at least one entry).

import OQL "mo:caffeineai-oql";

module {
  public func _toRow(self : [Nat]) : OQL.Value {
    #nat(self.size());
  };
};
