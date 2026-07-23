// OQL converter for [LeadNote].
//
// OQL ships no built-in _toRow instance for arrays of records. This module
// supplies one so that Lead.notes can ride the auto-derive path. The notes
// array is projected to its count inside a single #nat Value variant, keeping
// the field's reported schema type stable across rows and queryable
// (`gt value 0` matches leads that have at least one note). The note contents
// themselves are not surfaced as separate columns — administrators read full
// notes through the admin getLead endpoint, not through OQL.

import OQL "mo:caffeineai-oql";
import Types "../types/site-content";

module {
  public func _toRow(self : [Types.LeadNote]) : OQL.Value {
    #nat(self.size());
  };
};
