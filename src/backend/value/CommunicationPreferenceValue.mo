// OQL converter for CommunicationPreference.
//
// OQL ships no built-in _toRow instance for the CommunicationPreference
// variant. This module supplies one so that Contact.communicationPreference
// can ride the auto-derive path. The variant tag is projected to its lowercase
// text label inside a single #text Value variant, keeping the field's reported
// schema type stable across rows and queryable.

import OQL "mo:caffeineai-oql";
import Types "../types/crm-projects";

module {
  public func _toRow(self : Types.CommunicationPreference) : OQL.Value {
    #text(
      switch self {
        case (#Email) "email";
        case (#Phone) "phone";
        case (#VideoMeeting) "videoMeeting";
        case (#InPerson) "inPerson";
        case (#NoPreference) "noPreference";
      }
    );
  };
};
