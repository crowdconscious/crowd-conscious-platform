'use client';

import React, { useState } from 'react';
import SponsorshipModal from '@/components/community/SponsorshipModal';

type CommunityNeed = {
  id: string;
  title: string;
  description: string;
  funding_goal: number;
  current_funding: number;
  currency: string;
  core_values: string[];
  status: string;
  urgency_level: string;
  deadline: string | null;
  location_specific: string | null;
  created_at: string;
  funding_percentage: number;
  created_by_name: string;
  community: {
    id: string;
    name: string;
    description: string;
    member_count: number;
  };
};

interface BrandPortalClientProps {
  initialNeeds: CommunityNeed[];
}

const coreValueNames = {
  clean_air: 'Clean Air',
  clean_water: 'Clean Water', 
  safe_cities: 'Safe Cities',
  zero_waste: 'Zero Waste',
  fair_trade: 'Fair Trade'
};

const urgencyColors = {
  low: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-300',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-300', 
  high: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/20 dark:text-orange-300',
  critical: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-300'
};

export default function BrandPortalClient({ initialNeeds }: BrandPortalClientProps) {
  const [filterCoreValue, setFilterCoreValue] = useState<string>('');
  const [filterUrgency, setFilterUrgency] = useState<string>('');
  const [sortBy, setSortBy] = useState<'newest' | 'urgent' | 'funding'>('newest');
  const [selectedNeed, setSelectedNeed] = useState<CommunityNeed | null>(null);
  const [showSponsorshipModal, setShowSponsorshipModal] = useState(false);

  // Filter and sort needs
  const filteredNeeds = initialNeeds
    .filter(need => {
      if (filterCoreValue && !need.core_values.includes(filterCoreValue)) return false;
      if (filterUrgency && need.urgency_level !== filterUrgency) return false;
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'urgent':
          const urgencyOrder = { critical: 4, high: 3, medium: 2, low: 1 };
          return (urgencyOrder[b.urgency_level as keyof typeof urgencyOrder] || 0) - 
                 (urgencyOrder[a.urgency_level as keyof typeof urgencyOrder] || 0);
        case 'funding':
          return a.funding_percentage - b.funding_percentage; // Show least funded first
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

  return (
    <div className="space-y-8">
      {/* Filters & Controls */}
      <div className="bg-card p-6 rounded-lg border space-y-4 md:space-y-0">
        <div className="flex flex-col md:flex-row md:items-end gap-4">
          <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-high-contrast mb-2">
                Core Value
              </label>
              <select 
                className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                value={filterCoreValue}
                onChange={(e) => setFilterCoreValue(e.target.value)}
              >
                <option value="">All Values</option>
                <option value="clean_air">Clean Air</option>
                <option value="clean_water">Clean Water</option>
                <option value="safe_cities">Safe Cities</option>
                <option value="zero_waste">Zero Waste</option>
                <option value="fair_trade">Fair Trade</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-high-contrast mb-2">
                Urgency
              </label>
              <select 
                className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                value={filterUrgency}
                onChange={(e) => setFilterUrgency(e.target.value)}
              >
                <option value="">All Levels</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-high-contrast mb-2">
                Sort By
              </label>
              <select 
                className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
              >
                <option value="newest">Newest First</option>
                <option value="urgent">Most Urgent</option>
                <option value="funding">Needs Funding</option>
              </select>
            </div>
          </div>

          <div className="md:ml-auto">
            <div className="text-sm text-high-contrast font-medium">
              {filteredNeeds.length} sponsorship opportunities
            </div>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredNeeds.length === 0 ? (
        <div className="text-center py-16 bg-muted rounded-lg">
          <div className="text-xl font-semibold text-high-contrast mb-4">No sponsorship opportunities found</div>
          <p className="text-medium-contrast">
            Try adjusting your filters or check back later for new community needs
          </p>
        </div>
      ) : (
        /* Needs Grid */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {filteredNeeds.map((need) => (
            <div key={need.id} className="bg-card p-6 rounded-lg border hover:shadow-lg transition-all duration-200 space-y-6">
              {/* Need Header */}
              <div className="flex items-start justify-between">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h3 className="text-lg font-semibold text-high-contrast">{need.title}</h3>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full border ${urgencyColors[need.urgency_level as keyof typeof urgencyColors]}`}>
                      {need.urgency_level.toUpperCase()}
                    </span>
                  </div>
                  <div className="text-sm text-medium-contrast">
                    by <strong className="text-high-contrast">{need.community.name}</strong>
                  </div>
                </div>
                <div className="text-right ml-4">
                  <div className="text-2xl font-bold text-primary">
                    {new Intl.NumberFormat('en-US', { 
                      style: 'currency', 
                      currency: need.currency,
                      minimumFractionDigits: 0 
                    }).format(need.funding_goal)}
                  </div>
                  <div className="text-xs text-medium-contrast">funding goal</div>
                </div>
              </div>

              {/* Description */}
              <p className="text-sm text-medium-contrast leading-relaxed">
                {need.description}
              </p>

              {/* Core Values */}
              {need.core_values.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {need.core_values.map((value) => (
                    <span key={value} className={`badge badge-${value.replace('_', '-')} text-xs px-3 py-1`}>
                      {coreValueNames[value as keyof typeof coreValueNames]}
                    </span>
                  ))}
                </div>
              )}

              {/* Funding Progress */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-medium-contrast">
                    <span className="font-medium text-high-contrast">
                      {new Intl.NumberFormat('en-US', { 
                        style: 'currency', 
                        currency: need.currency,
                        minimumFractionDigits: 0 
                      }).format(need.current_funding)}
                    </span> raised
                  </span>
                  <span className="font-semibold text-high-contrast text-lg">{need.funding_percentage}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-3">
                  <div 
                    className="bg-primary h-3 rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${Math.min(need.funding_percentage, 100)}%` }}
                  />
                </div>
              </div>

              {/* Metadata and Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-border">
                <div className="text-xs text-medium-contrast space-y-1">
                  <div>Created {new Date(need.created_at).toLocaleDateString()}</div>
                  {need.deadline && (
                    <div>Due {new Date(need.deadline).toLocaleDateString()}</div>
                  )}
                  {need.location_specific && (
                    <div>{need.location_specific}</div>
                  )}
                </div>
                <button
                  onClick={() => {
                    setSelectedNeed(need);
                    setShowSponsorshipModal(true);
                  }}
                  className="btn btn-primary px-6 py-3 font-semibold"
                >
                  💰 Sponsor Now
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sponsorship Modal */}
      <SponsorshipModal
        open={showSponsorshipModal}
        onClose={() => {
          setShowSponsorshipModal(false);
          setSelectedNeed(null);
        }}
        need={selectedNeed ? {
          id: selectedNeed.id,
          title: selectedNeed.title,
          funding_goal: selectedNeed.funding_goal,
          current_funding: selectedNeed.current_funding,
          currency: selectedNeed.currency,
          funding_percentage: selectedNeed.funding_percentage
        } : null}
        communityId={selectedNeed?.community.id || ''}
      />
    </div>
  );
}
