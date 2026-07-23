// OQL converter for ?Text fields.
//
// OQL ships no built-in _toRow instance for ?Text. This module supplies one so
// that Lead.assignee and CaseStudy.qualifiedResult can ride the auto-derive
// path. Null collapses to the sentinel #text("") so the field's reported schema
// type stays stable across rows (a _toRow that sometimes returns #null_ would
// make the schema type flip-flop by row order). The sentinel keeps the field
// queryable: `eq value ""` matches the nulls.

import OQL "mo:caffeineai-oql";

module {
  public func _toRow(self : ?Text) : OQL.Value {
    switch self {
      case null { #text("") };
      case (?t) { #text(t) };
    };
  };
};
