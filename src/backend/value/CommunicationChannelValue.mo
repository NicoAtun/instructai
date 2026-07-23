// OQL converter for CommunicationChannel.
//
// OQL ships no built-in _toRow instance for the CommunicationChannel variant.
// This module supplies one so that CommunicationRecord.channel can ride the
// auto-derive path. The variant tag is projected to its camelCase text label
// inside a single #text Value variant, keeping the field's reported schema
// type stable across rows and queryable.

import OQL "mo:caffeineai-oql";
import Types "../types/crm-projects";

module {
  public func _toRow(self : Types.CommunicationChannel) : OQL.Value {
    #text(
      switch self {
        case (#Email) "email";
        case (#Phone) "phone";
        case (#VideoMeeting) "videoMeeting";
        case (#InPersonMeeting) "inPersonMeeting";
        case (#Proposal) "proposal";
        case (#Other) "other";
      }
    );
  };
};
