// OQL converter for ?Int fields.
//
// OQL ships no built-in _toRow instance for ?Int. This module supplies one so
// that Lead.followUpDate can ride the auto-derive path. Null collapses to the
// sentinel #int(0) so the field's reported schema type stays stable across rows
// (a _toRow that sometimes returns #null_ would make the schema type flip-flop
// by row order). The sentinel keeps the field queryable: `eq value 0` matches
// the nulls.

import OQL "mo:caffeineai-oql";

module {
  public func _toRow(self : ?Int) : OQL.Value {
    switch self {
      case null { #int(0) };
      case (?n) { #int(n) };
    };
  };
};
