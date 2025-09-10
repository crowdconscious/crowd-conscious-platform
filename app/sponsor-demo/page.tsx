'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, Heart, Users, MapPin, Calendar, DollarSign, Loader2 } from 'lucide-react';
import Link from 'next/link';
import SponsorshipPayment from '@/components/shared/sponsorship-payment';
import { Badge } from '@/components/ui/badge';
import { createClient } from '@/lib/supabase/client';

interface CommunityNeed {
  id: string;
  title: string;
  description: string;
  target_amount: number;
  current_funding: number;
  deadline: string;
  community_id: string;
  community_name: string;
  community_location: string;
  core_values: string[];
  impact_metrics: {
    beneficiaries: number;
    timeline: string;
    outcomes: string[];
  };
  urgency: 'critical' | 'high' | 'medium';
}

export default function SponsorDemoPage() {
  const [selectedNeed, setSelectedNeed] = useState<CommunityNeed | null>(null);
  const [sponsorshipAmount, setSponsorshipAmount] = useState<number>(100);
  const [showPayment, setShowPayment] = useState(false);
  const [communityNeeds, setCommunityNeeds] = useState<CommunityNeed[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  // Fetch real community needs from Supabase
  useEffect(() => {
    async function fetchCommunityNeeds() {
      try {
        const supabase = createClient();
        
        // First try to get needs from existing communities via API
        let needs = null
        let needsError = null

        try {
          // Get communities first
          const { data: communities, error: communitiesError } = await supabase
            .from('communities')
            .select('id, name, description, core_values')
            .eq('is_active', true)
            .limit(5)

          if (!communitiesError && communities && communities.length > 0) {
            // Try to fetch needs for each community via the API route
            const allNeeds = []
            
            for (const community of communities) {
              try {
                const response = await fetch(`/api/communities/${community.id}/needs`)
                if (response.ok) {
                  const data = await response.json()
                  if (data.needs && data.needs.length > 0) {
                    // Transform API response to match our interface
                    const transformedNeeds = data.needs.map((need: any) => ({
                      id: need.id,
                      title: need.title,
                      description: need.description || '',
                      target_amount: Number(need.funding_goal) || 0,
                      current_funding: Number(need.current_funding) || 0,
                      deadline: need.deadline || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
                      community_id: community.id,
                      community_name: community.name,
                      community_location: 'Community Location',
                      core_values: community.core_values || [],
                      impact_metrics: need.impact_metrics || {
                        beneficiaries: 100,
                        timeline: "3 months",
                        outcomes: ["Positive community impact"]
                      },
                      urgency: need.urgency_level === 5 ? 'critical' : 
                               need.urgency_level >= 3 ? 'high' : 'medium'
                    }))
                    allNeeds.push(...transformedNeeds)
                  }
                }
              } catch (err) {
                console.warn(`Failed to fetch needs for community ${community.id}:`, err)
              }
            }

            if (allNeeds.length > 0) {
              needs = allNeeds
            }
          }
        } catch (err) {
          console.error('Error fetching via API:', err)
        }

        // Fallback: Try direct database query
        if (!needs || needs.length === 0) {
          const { data: dbNeeds, error: dbError } = await supabase
            .from('community_needs')
            .select(`
              id,
              title,
              description,
              funding_goal,
              current_funding,
              deadline,
              urgency_level,
              impact_metrics,
              community_id,
              communities (
                id,
                name,
                description,
                core_values
              )
            `)
            .not('status', 'eq', 'completed')
            .gt('funding_goal', 'current_funding')
            .order('urgency_level', { ascending: false })
            .order('created_at', { ascending: false })
            .limit(20)

          needs = dbNeeds
          needsError = dbError
        }

        if (needsError) {
          console.error('Error fetching needs:', needsError);
          setError('Failed to load community needs');
          // Fallback to mock data if database query fails
          const mockData = await getMockData()
          setCommunityNeeds(mockData);
        } else if (needs && needs.length > 0) {
          // Transform the data to match our interface
          const transformedNeeds: CommunityNeed[] = needs
            .filter(need => need.communities) // Ensure community data exists
            .map(need => ({
              id: need.id,
              title: need.title,
              description: need.description || '',
              target_amount: Number(need.funding_goal) || 0,
              current_funding: Number(need.current_funding) || 0,
              deadline: need.deadline || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
              community_id: need.community_id,
              community_name: (need.communities as any).name,
              community_location: 'Community Location', // Default since location not in communities table
              core_values: (need.communities as any).core_values || [],
              impact_metrics: need.impact_metrics || {
                beneficiaries: 100,
                timeline: "3 months",
                outcomes: ["Positive community impact"]
              },
              urgency: need.urgency_level === 5 ? 'critical' : 
                       need.urgency_level >= 3 ? 'high' : 'medium'
            }));
          
          setCommunityNeeds(transformedNeeds);
        } else {
          // If no real data found, use mock data
          const mockData = await getMockData()
          setCommunityNeeds(mockData);
        }
      } catch (err) {
        console.error('Error fetching community needs:', err);
        setError('Failed to load community needs');
        // Fallback to mock data
        const mockData = await getMockData()
        setCommunityNeeds(mockData);
      } finally {
        setLoading(false);
      }
    }

    fetchCommunityNeeds();
  }, []);

  // Enhanced mock data function that uses real community data when available
  async function getMockData(): Promise<CommunityNeed[]> {
    try {
      // Get real communities for more realistic demo data
      const supabase = createClient();
      const { data: realCommunities } = await supabase
        .from('communities')
        .select('id, name, description, core_values')
        .eq('is_active', true)
        .limit(5)

      const needsTemplates = [
        {
          title: "Clean Water Access Project",
          description: "Install water filtration systems in 50 households lacking access to clean drinking water. This initiative will provide safe, reliable water sources and reduce waterborne diseases in our community.",
          target_amount: 15000,
          current_funding: 4500,
          urgency: "critical" as const,
          impact_metrics: {
            beneficiaries: 200,
            timeline: "3 months",
            outcomes: ["50 households with clean water access", "80% reduction in waterborne illness", "Community health education program"]
          }
        },
        {
          title: "Community Garden & Composting Hub", 
          description: "Create a community garden with integrated composting system to promote local food production, reduce waste, and strengthen community bonds through shared growing spaces.",
          target_amount: 8500,
          current_funding: 2100,
          urgency: "high" as const,
          impact_metrics: {
            beneficiaries: 150,
            timeline: "6 months", 
            outcomes: ["30 family garden plots", "500 lbs/month food production", "90% waste diversion rate"]
          }
        },
        {
          title: "Solar-Powered Community Center",
          description: "Install solar panels and energy storage system for the community center, reducing carbon footprint and providing emergency power during outages.",
          target_amount: 25000,
          current_funding: 8750,
          urgency: "high" as const,
          impact_metrics: {
            beneficiaries: 500,
            timeline: "4 months",
            outcomes: ["80% energy cost reduction", "15 tons CO2 saved annually", "Emergency power for 200 households"]
          }
        },
        {
          title: "Youth Skills Development Program",
          description: "Establish a vocational training center offering digital literacy, entrepreneurship, and technical skills to empower local youth with employment opportunities.",
          target_amount: 12000,
          current_funding: 3600,
          urgency: "high" as const,
          impact_metrics: {
            beneficiaries: 75,
            timeline: "8 months",
            outcomes: ["75 youth trained in digital skills", "60% job placement rate", "10 new local brandes launched"]
          }
        },
        {
          title: "Safe Streets Initiative",
          description: "Improve community safety through better lighting, pedestrian infrastructure, and neighborhood watch programs to create safer public spaces for all residents.",
          target_amount: 18500,
          current_funding: 5550,
          urgency: "medium" as const,
          impact_metrics: {
            beneficiaries: 800,
            timeline: "5 months",
            outcomes: ["50% reduction in safety incidents", "20 new street lights installed", "Community watch network established"]
          }
        }
      ]

      // Create mock needs using real community data when available
      const mockNeeds: CommunityNeed[] = needsTemplates.map((template, index) => {
        const community = realCommunities && realCommunities[index] 
          ? realCommunities[index] 
          : {
              id: `mock-community-${index + 1}`,
              name: `Demo Community ${index + 1}`,
              core_values: ["clean_air", "safe_cities"]
            }

        return {
          id: `demo-need-${Date.now()}-${index}`,
          title: template.title,
          description: template.description,
          target_amount: template.target_amount,
          current_funding: template.current_funding,
          deadline: new Date(Date.now() + (30 + index * 15) * 24 * 60 * 60 * 1000).toISOString(),
          community_id: community.id,
          community_name: community.name,
          community_location: "Community Location",
          core_values: community.core_values || ["clean_air", "safe_cities"],
          impact_metrics: template.impact_metrics,
          urgency: template.urgency
        }
      })

      return mockNeeds
    } catch (error) {
      console.error('Error creating enhanced mock data:', error)
      
      // Fallback to simple mock data
      return [
        {
          id: "demo-need-fallback-1",
          title: "Clean Water Access Project",
          description: "Install water filtration systems in 50 households lacking access to clean drinking water.",
          target_amount: 15000,
          current_funding: 4500,
          deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          community_id: "demo-community-1",
          community_name: "Demo Community",
          community_location: "Demo Location",
          core_values: ["clean_water", "safe_cities"],
          impact_metrics: {
            beneficiaries: 200,
            timeline: "3 months",
            outcomes: ["50 households with clean water access", "Community health education program"]
          },
          urgency: "critical"
        }
      ]
    }
  }

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300';
      case 'high': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300';
      default: return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:bg-gray-900/20 dark:text-gray-200';
    }
  };

  const formatCoreValue = (value: string) => {
    return value.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  if (showPayment && selectedNeed) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto p-4 md:p-8">
          <button
            onClick={() => setShowPayment(false)}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Sponsorship Details
          </button>
          
          <SponsorshipPayment
            need={{
              id: selectedNeed.id,
              title: selectedNeed.title,
              description: selectedNeed.description,
              target_amount: selectedNeed.target_amount,
              current_funding: selectedNeed.current_funding,
              community_id: selectedNeed.community_id,
              community_name: selectedNeed.community_name,
              core_values: selectedNeed.core_values
            }}
            amount={sponsorshipAmount}
            onSuccess={(sponsorshipId) => {
              alert(`🎉 Payment Successful!\n\nSponsorship ID: ${sponsorshipId}\n\nThank you for supporting ${selectedNeed.community_name}!`);
              setShowPayment(false);
              setSelectedNeed(null);
            }}
            onCancel={() => {
              setShowPayment(false);
            }}
          />
        </div>
      </div>
    );
  }

  if (selectedNeed) {
    const fundingPercentage = (selectedNeed.current_funding / selectedNeed.target_amount) * 100;
    const remainingAmount = selectedNeed.target_amount - selectedNeed.current_funding;

    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto p-4 md:p-8">
          <button
            onClick={() => setSelectedNeed(null)}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Community Needs
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Need Details */}
            <div className="lg:col-span-2 space-y-6">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getUrgencyColor(selectedNeed.urgency)}`}>
                    {selectedNeed.urgency.toUpperCase()} PRIORITY
                  </span>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span className="text-sm">Due: {new Date(selectedNeed.deadline).toLocaleDateString()}</span>
                  </div>
                </div>
                
                <h1 className="text-3xl font-bold text-foreground mb-4">{selectedNeed.title}</h1>
                
                <div className="flex items-center gap-4 text-muted-foreground mb-6">
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    <span>{selectedNeed.community_name}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    <span>{selectedNeed.community_location}</span>
                  </div>
                </div>

                <p className="text-muted-foreground leading-relaxed mb-6">
                  {selectedNeed.description}
                </p>

                <div className="flex gap-2 flex-wrap mb-6">
                  {selectedNeed.core_values.map((value) => (
                    <Badge key={value} className={`badge-${value.replace('_', '-')}`}>
                      {formatCoreValue(value)}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Impact Metrics */}
              <div className="bg-muted p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-4">Expected Impact</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{selectedNeed.impact_metrics.beneficiaries}</div>
                    <div className="text-sm text-muted-foreground">People Benefited</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{selectedNeed.impact_metrics.timeline}</div>
                    <div className="text-sm text-muted-foreground">Timeline</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{selectedNeed.impact_metrics.outcomes.length}</div>
                    <div className="text-sm text-muted-foreground">Key Outcomes</div>
                  </div>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium">Measurable Outcomes:</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                    {selectedNeed.impact_metrics.outcomes.map((outcome, index) => (
                      <li key={index}>{outcome}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Sponsorship Panel */}
            <div className="lg:col-span-1">
              <div className="bg-card border rounded-lg p-6 sticky top-4">
                <h3 className="text-lg font-semibold mb-4">Sponsor This Need</h3>
                
                {/* Funding Progress */}
                <div className="mb-6">
                  <div className="flex justify-between text-sm mb-2">
                    <span>Funding Progress</span>
                    <span>{Math.round(fundingPercentage)}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2 mb-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(fundingPercentage, 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>${selectedNeed.current_funding.toLocaleString()} raised</span>
                    <span>${selectedNeed.target_amount.toLocaleString()} goal</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    ${remainingAmount.toLocaleString()} remaining to reach goal
                  </p>
                </div>

                {/* Sponsorship Amount Input */}
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-2">Sponsorship Amount</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                      type="number"
                      value={sponsorshipAmount}
                      onChange={(e) => setSponsorshipAmount(Math.max(1, parseInt(e.target.value) || 0))}
                      min="1"
                      max={remainingAmount}
                      className="w-full pl-10 pr-4 py-2 border border-border rounded-md bg-background focus:ring-2 focus:ring-primary focus:border-transparent"
                      placeholder="Enter amount"
                    />
                  </div>
                  <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                    <div>Platform fee (15%): ${(sponsorshipAmount * 0.15).toFixed(2)}</div>
                    <div className="font-medium">Total: ${(sponsorshipAmount * 1.15).toFixed(2)}</div>
                  </div>
                </div>

                {/* Quick Amount Buttons */}
                <div className="grid grid-cols-3 gap-2 mb-6">
                  {[100, 250, 500].map((amount) => (
                    <button
                      key={amount}
                      onClick={() => setSponsorshipAmount(amount)}
                      className={`py-2 px-3 text-sm rounded-md border transition-colors ${
                        sponsorshipAmount === amount 
                          ? 'bg-primary text-primary-foreground border-primary' 
                          : 'bg-background border-border hover:bg-muted'
                      }`}
                    >
                      ${amount}
                    </button>
                  ))}
                </div>

                {/* Sponsor Button */}
                <button
                  onClick={() => setShowPayment(true)}
                  disabled={sponsorshipAmount < 1 || sponsorshipAmount > remainingAmount}
                  className="w-full bg-primary text-primary-foreground py-3 px-4 rounded-md font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Heart className="inline-block w-4 h-4 mr-2" />
                  Sponsor with Stripe
                </button>

                <p className="text-xs text-muted-foreground mt-3 text-center">
                  Secure payment processing by Stripe. You'll receive a receipt and impact report.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Main listing page
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto p-4 md:p-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
          </div>
          <h1 className="text-3xl font-bold text-high-contrast mb-2">Community Sponsorship Opportunities</h1>
          <p className="text-medium-contrast">
            Discover impactful community needs and sponsor positive change with transparent impact tracking.
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
              <p className="text-muted-foreground">Loading community needs...</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="text-center py-12">
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-red-800 dark:text-red-200 mb-2">
                Error Loading Community Needs
              </h3>
              <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
              <p className="text-sm text-red-500 dark:text-red-300">
                Showing demonstration data instead. Please check your database connection.
              </p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && communityNeeds.length === 0 && (
          <div className="text-center py-12">
            <div className="bg-muted rounded-lg p-8">
              <h3 className="text-lg font-semibold text-foreground mb-2">
                No Community Needs Found
              </h3>
              <p className="text-muted-foreground mb-4">
                There are currently no community needs available for sponsorship. This usually means your database doesn't have any validated community needs yet.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button 
                  onClick={async () => {
                    setLoading(true)
                    const mockData = await getMockData()
                    setCommunityNeeds(mockData)
                    setLoading(false)
                  }}
                  className="btn btn-primary"
                >
                  Load Demo Data
                </button>
                <Link href="/communities" className="btn btn-outline">
                  Explore Communities
                </Link>
              </div>
              <p className="text-xs text-muted-foreground mt-4">
                Click "Load Demo Data" to see example community needs for testing the sponsorship flow.
              </p>
            </div>
          </div>
        )}

        {/* Community Needs Grid */}
        {!loading && communityNeeds.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {communityNeeds.map((need) => {
            const fundingPercentage = (need.current_funding / need.target_amount) * 100;
            
            return (
              <div 
                key={need.id}
                className="bg-card border rounded-lg p-6 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setSelectedNeed(need)}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getUrgencyColor(need.urgency)}`}>
                    {need.urgency.toUpperCase()}
                  </span>
                  <div className="flex items-center gap-1 text-muted-foreground text-sm">
                    <Calendar className="h-3 w-3" />
                    <span>{new Date(need.deadline).toLocaleDateString()}</span>
                  </div>
                </div>

                <h3 className="text-lg font-semibold text-foreground mb-2 line-clamp-2">
                  {need.title}
                </h3>

                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                  <Users className="h-3 w-3" />
                  <span>{need.community_name}</span>
                  <MapPin className="h-3 w-3 ml-1" />
                  <span>{need.community_location}</span>
                </div>

                <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                  {need.description}
                </p>

                <div className="flex gap-1 flex-wrap mb-4">
                  {need.core_values.slice(0, 2).map((value) => (
                    <Badge key={value} variant="outline" className="text-xs">
                      {formatCoreValue(value)}
                    </Badge>
                  ))}
                  {need.core_values.length > 2 && (
                    <Badge variant="outline" className="text-xs">
                      +{need.core_values.length - 2}
                    </Badge>
                  )}
                </div>

                {/* Funding Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">{Math.round(fundingPercentage)}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(fundingPercentage, 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>${need.current_funding.toLocaleString()}</span>
                    <span>${need.target_amount.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        )}

        {/* Call to Action */}
        <div className="mt-12 text-center bg-muted p-8 rounded-lg">
          <h2 className="text-2xl font-bold mb-4">Ready to Make an Impact?</h2>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            Select a community need above to see detailed impact metrics and start your sponsorship journey. 
            Every contribution creates measurable positive change.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/signup?type=brand" className="btn btn-primary">
              Create Brand Account
            </Link>
            <Link href="/communities" className="btn btn-outline">
              Explore Communities
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
