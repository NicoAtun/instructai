// OQL identity converter for OQL.Value -> OQL.Value.
//
// The OQL `.payload(name, extract : T -> V, _toRow : implicit V -> Value)`
// method needs an implicit `_toRow` in scope for whatever type V the extract
// closure returns. The custom converter modules in this directory
// (SitePermissionStatusValue, PermissionStatusValue, ClaimVerificationStatusValue,
// OptTextValue, OptNatValue, OptIntValue, NatArrayValue, TextArrayValue,
// ProjectStageValue, ApprovalStatusValue, AssetStatusValue, ScriptStatusValue,
// ProductionStatusValue) all return OQL.Value — which is the same type as the
// internal Types.Value (lib.mo re-exports it). So a .payload() call whose
// extract closure routes through one of those converters has V = OQL.Value and
// needs an implicit `_toRow : OQL.Value -> Value`. This module supplies the
// identity instance so those .payload() calls resolve.
//
// Importing this module top-level in main.mo (the file that declares the
// entities) puts the implicit in scope for the OQL resolver.

import OQL "mo:caffeineai-oql";

module {
  public func _toRow(self : OQL.Value) : OQL.Value = self;
};
