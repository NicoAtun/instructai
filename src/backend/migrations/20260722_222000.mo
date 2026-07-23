// Migration: introduce initial stable state for the backend.
//
// OldActor is empty (the deployed baseline had no stable fields). NewActor
// enumerates every stable field declared in main.mo and supplies its initial
// value. The chain replays this on fresh install; on upgrade from the previous
// (empty) baseline it runs once to seed the new fields.
//
// `settings` is wrapped in a { var value } record because Motoko mixin var
// parameters are passed by value — a bare `var settings` would not propagate
// mutations from the SiteContentApi mixin back to the actor. The wrapper
// record is shared by reference, so `settings.value := ...` in the mixin
// persists. `nextLeadId` is wrapped the same way for the same reason.
//
// Self-contained: only mo:core imports, both actor record types inlined.

import List "mo:core/List";
import Map "mo:core/Map";

module {
  // Previous deployed signature — empty actor.
  type OldActor = {};

  // Inlined UserRole variant — must match AccessControl.UserRole exactly.
  type UserRole = { #admin; #user; #guest };

  // Inlined AccessControlState — must match AccessControl.AccessControlState.
  // userRoles is a Map.Map<Principal, UserRole>, initialized empty here.
  type AccessControlState = {
    var adminAssigned : Bool;
    userRoles : Map.Map<Principal, UserRole>;
  };

  type SiteSettings = { schedulingUrl : Text };
  type Lead = {
    id : Nat;
    name : Text;
    institution : Text;
    role : Text;
    email : Text;
    message : Text;
    submittedAt : Nat;
  };

  // New stable signature. Field names, types, and mutability must match
  // main.mo exactly. Each field gets its initial value from the migration
  // body below — the actor body declares types only (no initializers).
  // `settings` and `nextLeadId` are wrapped in { var value } so the
  // SiteContentApi mixin can mutate them by reference.
  type NewActor = {
    var accessControlState : AccessControlState;
    var settings : { var value : SiteSettings };
    var leads : List.List<Lead>;
    var nextLeadId : { var value : Nat };
  };

  public func migration(_old : OldActor) : NewActor {
    {
      var accessControlState = {
        var adminAssigned = false;
        userRoles = Map.empty();
      };
      var settings = { var value = { schedulingUrl = "https://calendly.com/instructai/30min" } };
      var leads = List.empty();
      var nextLeadId = { var value = 1 };
    };
  };
};
