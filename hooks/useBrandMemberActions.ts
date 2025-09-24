export const useBrandMemberActions = () => {
  return {
    updateMemberMutation: {
      mutate: (params: any, options?: any) => {},
      isPending: false,
    },
    removeMemberMutation: {
      mutate: (params: any, options?: any) => {},
      isPending: false,
    },
    handleAction: () => {},
    loading: false,
  };
};
