
import { useOrganizationData } from './organization/useOrganizationData';
import { useOrganizationPermissions } from './organization/useOrganizationPermissions';
import { useOrganizationMemberMutations } from './organization/useOrganizationMemberMutations';

export const useOrganizationManagement = () => {
  const { userOrganization, isLoadingOrg } = useOrganizationData();
  const { canManageOrganization } = useOrganizationPermissions();
  const { inviteMemberMutation, updateMemberRoleMutation, removeMemberMutation } = useOrganizationMemberMutations(userOrganization);

  return {
    userOrganization,
    isLoadingOrg,
    canManageOrganization,
    inviteMemberMutation,
    updateMemberRoleMutation,
    removeMemberMutation,
  };
};
