// OQL converter for the site-content PermissionStatus variant.
//
// OQL ships no built-in _toRow instance for the site-content PermissionStatus
// (distinct from the crm-projects PermissionStatus, which has its own converter
// in PermissionStatusValue.mo). This module supplies one so that
// CaseStudy.publicationPermission can ride the auto-derive path. The variant
// tag is projected to its camelCase text label inside a single #text Value
// variant, keeping the field's reported schema type stable across rows and
// queryable. All six site-content permission variants are handled.

import OQL "mo:caffeineai-oql";
import Types "../types/site-content";

module {
  public func _toRow(self : Types.PermissionStatus) : OQL.Value {
    #text(
      switch self {
        case (#NotRequested) "notRequested";
        case (#Requested) "requested";
        case (#Approved) "approved";
        case (#ApprovedWithConditions) "approvedWithConditions";
        case (#Expired) "expired";
        case (#Revoked) "revoked";
      }
    );
  };
};
