export const useBrandMembers = () => {
  return {
    data: {
      brand: {
        id: 'brand-1',
        name: 'Sample Brand',
      },
      membership: {
        role: 'member',
      },
    },
    members: [],
    isLoading: false,
    error: null,
  };
};
