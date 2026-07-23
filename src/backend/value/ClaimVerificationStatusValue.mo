// OQL converter for the site-content ClaimVerificationStatus variant.
//
// OQL ships no built-in _toRow instance for ClaimVerificationStatus. This
// module supplies one so that CaseStudy.qualifiedResultVerification can ride
// the auto-derive path. The variant tag is projected to its camelCase text
// label inside a single #text Value variant, keeping the field's reported
// schema type stable across rows and queryable. All five verification variants
// are handled.

import OQL "mo:caffeineai-oql";
import Types "../types/site-content";

module {
  public func _toRow(self : Types.ClaimVerificationStatus) : OQL.Value {
    #text(
      switch self {
        case (#Unverified) "unverified";
        case (#ClientReported) "clientReported";
        case (#InternallyVerified) "internallyVerified";
        case (#ClientVerified) "clientVerified";
        case (#ThirdPartyVerified) "thirdPartyVerified";
      }
    );
  };
};
