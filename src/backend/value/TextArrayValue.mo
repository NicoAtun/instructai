// OQL converter for [Text] fields.
//
// OQL ships no built-in _toRow instance for arrays. This module supplies one
// so that Project.sourceMaterialLinks can ride the auto-derive path. The array
// is projected to its count inside a single #nat Value variant, keeping the
// field's reported schema type stable across rows and queryable
// (`gt value 0` matches projects that have at least one source-material link).

import OQL "mo:caffeineai-oql";

module {
  public func _toRow(self : [Text]) : OQL.Value {
    #nat(self.size());
  };
};
