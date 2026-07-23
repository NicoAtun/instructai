// OQL converter for PermissionStatus.
//
// OQL ships no built-in _toRow instance for the PermissionStatus variant. This
// module supplies one so that Project.permissionStatus can ride the
// auto-derive path. The variant tag is projected to its camelCase text label
// inside a single #text Value variant, keeping the field's reported schema
// type stable across rows and queryable. All six CRM-wide permission variants
// are handled.

import OQL "mo:caffeineai-oql";
import Types "../types/crm-projects";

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
