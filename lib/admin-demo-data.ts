// Demo data for admin dashboard - replace with real API calls

export const generateDemoUsers = () => [
  {
    id: '1',
    name: 'Sarah Johnson',
    email: 'sarah@email.com',
    role: 'user' as const,
    status: 'active' as const,
    joinDate: '2024-01-15',
    lastActive: '2 hours ago',
    communities: 3,
    certifications: 1
  },
  {
    id: '2',
    name: 'GreenLeaf Café',
    email: 'contact@greenleaf.com',
    role: 'business' as const,
    status: 'active' as const,
    joinDate: '2024-02-20',
    lastActive: '1 day ago',
    communities: 2,
    certifications: 3
  },
  {
    id: '3',
    name: 'John Admin',
    email: 'admin@crowdconscious.com',
    role: 'admin' as const,
    status: 'active' as const,
    joinDate: '2023-12-01',
    lastActive: '5 minutes ago',
    communities: 0,
    certifications: 0
  },
  {
    id: '4',
    name: 'Eco Solutions Inc',
    email: 'info@ecosolutions.com',
    role: 'business' as const,
    status: 'pending' as const,
    joinDate: '2024-08-28',
    lastActive: '3 hours ago',
    communities: 1,
    certifications: 0
  },
  {
    id: '5',
    name: 'Mike Wilson',
    email: 'mike@email.com',
    role: 'user' as const,
    status: 'suspended' as const,
    joinDate: '2024-03-10',
    lastActive: '1 week ago',
    communities: 1,
    certifications: 0
  }
];

export const generateDemoBusinesses = () => [
  {
    id: '1',
    name: 'GreenLeaf Café',
    email: 'contact@greenleaf.com',
    category: 'Food & Beverage',
    location: 'San Francisco, CA',
    status: 'verified' as const,
    certifications: 3,
    revenue: 15420,
    joinDate: '2024-02-20',
    lastActivity: '1 day ago',
    description: 'Organic coffee shop with sustainable practices'
  },
  {
    id: '2',
    name: 'EcoTech Solutions',
    email: 'info@ecotech.com',
    category: 'Technology',
    location: 'Austin, TX',
    status: 'pending' as const,
    certifications: 1,
    revenue: 28500,
    joinDate: '2024-08-15',
    lastActivity: '3 hours ago',
    description: 'Clean energy technology company'
  },
  {
    id: '3',
    name: 'Sustainable Goods Co.',
    email: 'hello@sustainablegoods.com',
    category: 'Retail',
    location: 'Portland, OR',
    status: 'under_review' as const,
    certifications: 2,
    revenue: 8750,
    joinDate: '2024-08-25',
    lastActivity: '2 days ago',
    description: 'Eco-friendly retail products'
  }
];

export const generateDemoAnalytics = () => ({
  overview: {
    totalUsers: 2847,
    totalBusinesses: 456,
    totalRevenue: 247500,
    activeCommunities: 89,
    userGrowth: 12.5,
    businessGrowth: 8.3,
    revenueGrowth: 15.2,
    communityGrowth: 18.7
  },
  userActivity: [
    { date: '2024-08-01', newUsers: 45, activeUsers: 892, engagementRate: 67 },
    { date: '2024-08-08', newUsers: 52, activeUsers: 945, engagementRate: 72 },
    { date: '2024-08-15', newUsers: 38, activeUsers: 889, engagementRate: 65 },
    { date: '2024-08-22', newUsers: 61, activeUsers: 1024, engagementRate: 78 },
    { date: '2024-08-29', newUsers: 47, activeUsers: 967, engagementRate: 71 }
  ],
  businessMetrics: [
    { category: 'Food & Beverage', count: 124, revenue: 67500 },
    { category: 'Technology', count: 89, revenue: 89200 },
    { category: 'Retail', count: 78, revenue: 45600 },
    { category: 'Energy', count: 56, revenue: 32100 }
  ],
  topCommunities: [
    { name: 'Sustainable Living', members: 1456, engagement: 89 },
    { name: 'Green Energy', members: 1234, engagement: 76 },
    { name: 'Eco-Friendly Products', members: 987, engagement: 82 }
  ]
});

export const generateDemoFlaggedContent = () => [
  {
    id: '1',
    type: 'post' as const,
    title: 'Questionable sustainability claims',
    content: 'Our new product is 100% eco-friendly and will save the planet! Buy now for unlimited benefits!',
    author: 'GreenWash Corp',
    authorEmail: 'marketing@greenwash.com',
    reportedBy: ['user1@email.com', 'user2@email.com'],
    reportCount: 2,
    reason: 'Misleading environmental claims',
    status: 'pending' as const,
    createdAt: '2024-08-28',
    reportedAt: '2024-08-29',
    severity: 'high' as const,
    community: 'Sustainable Living'
  },
  {
    id: '2',
    type: 'comment' as const,
    title: 'Inappropriate language in comment',
    content: 'This is complete nonsense and anyone who believes this is an idiot...',
    author: 'AnonymousUser',
    authorEmail: 'anon@email.com',
    reportedBy: ['user3@email.com'],
    reportCount: 1,
    reason: 'Harassment and inappropriate language',
    status: 'under_review' as const,
    createdAt: '2024-08-29',
    reportedAt: '2024-08-29',
    severity: 'medium' as const,
    community: 'Green Energy'
  }
];
