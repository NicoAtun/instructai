// OQL converter for InstitutionType.
//
// OQL ships no built-in _toRow instance for the InstitutionType variant. This
// module supplies one so that Institution.institutionType can ride the
// auto-derive path. The variant tag is projected to its lowercase text label
// inside a single #text Value variant, keeping the field's reported schema
// type stable across rows and queryable (`eq value "university"` matches the
// corresponding type).

import OQL "mo:caffeineai-oql";
import Types "../types/crm-projects";

module {
  public func _toRow(self : Types.InstitutionType) : OQL.Value {
    #text(
      switch self {
        case (#University) "university";
        case (#College) "college";
        case (#CommunityCollege) "communityCollege";
        case (#ResearchInstitute) "researchInstitute";
        case (#GovernmentAgency) "governmentAgency";
        case (#Nonprofit) "nonprofit";
        case (#K12) "k12";
        case (#Other) "other";
      }
    );
  };
};
