// OQL converter for ?Nat fields.
//
// OQL ships no built-in _toRow instance for ?Nat. This module supplies one so
// that Project.primaryContactId and CommunicationRecord.contactId /
// institutionId / relatedLeadId / relatedProjectId can ride the auto-derive
// path. Null collapses to the sentinel #nat(0) so the field's reported schema
// type stays stable across rows (a _toRow that sometimes returns #null_ would
// make the schema type flip-flop by row order). The sentinel keeps the field
// queryable: `eq value 0` matches the nulls.

import OQL "mo:caffeineai-oql";

module {
  public func _toRow(self : ?Nat) : OQL.Value {
    switch self {
      case null { #nat(0) };
      case (?n) { #nat(n) };
    };
  };
};
