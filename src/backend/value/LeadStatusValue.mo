// OQL converter for LeadStatus.
//
// OQL ships no built-in _toRow instance for the LeadStatus variant. This module
// supplies one so that Lead.status can ride the auto-derive path. The variant
// tag is projected to its lowercase text label inside a single #text Value
// variant, keeping the field's reported schema type stable across rows and
// queryable (`eq value "newInquiry"` matches the corresponding status).

import OQL "mo:caffeineai-oql";
import Types "../types/site-content";

module {
  public func _toRow(self : Types.LeadStatus) : OQL.Value {
    #text(
      switch self {
        case (#NewInquiry) "newInquiry";
        case (#InitialReview) "initialReview";
        case (#DiscoveryScheduled) "discoveryScheduled";
        case (#QualifiedOpportunity) "qualifiedOpportunity";
        case (#ProposalInDevelopment) "proposalInDevelopment";
        case (#ProposalSent) "proposalSent";
        case (#DecisionPending) "decisionPending";
        case (#ActiveClient) "activeClient";
        case (#ClosedWon) "closedWon";
        case (#ClosedNotPursued) "closedNotPursued";
        case (#Archived) "archived";
      }
    );
  };
};
