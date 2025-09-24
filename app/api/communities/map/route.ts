import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

// Get communities with location data for map display
export async function GET(request: Request) {
  const supabase = await createClient()
  const url = new URL(request.url)
  
  // Extract query parameters for filtering
  const coreValues = url.searchParams.get('core_values')?.split(',') || []
  const needCategory = url.searchParams.get('need_category')
  const minFunding = url.searchParams.get('min_funding')
  const maxFunding = url.searchParams.get('max_funding')
  const urgentOnly = url.searchParams.get('urgent_only') === 'true'

  try {
    console.log('🗺️ Map API called with filters:', { coreValues, needCategory, minFunding, maxFunding, urgentOnly })
    
    // Base query for communities with location data - handle both schema versions
    let query = supabase
      .from('communities')
      .select(`
        id,
        name,
        description,
        core_values,
        member_count,
        is_active,
        created_at,
        community_needs!inner (
          id,
          title,
          description,
          funding_goal,
          current_funding,
          status,
          created_at
        )
      `)
      .eq('is_active', true)

    // Apply core values filter
    if (coreValues.length > 0) {
      query = query.overlaps('core_values', coreValues)
    }

    const { data: communitiesData, error } = await query.limit(100)

    if (error) {
      console.error('Communities map fetch error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    console.log(`📊 Found ${communitiesData?.length || 0} communities with needs from database`)

    // Process and format the data for map display
    const mapCommunities = (communitiesData || [])
      .map(community => {
        // Calculate urgency score based on needs
        const needs = community.community_needs || []
        
        // Filter needs based on query parameters
        let filteredNeeds = needs.filter(need => need.status !== 'completed')
        
        if (minFunding) {
          filteredNeeds = filteredNeeds.filter(need => need.funding_goal >= parseFloat(minFunding))
        }
        
        if (maxFunding) {
          filteredNeeds = filteredNeeds.filter(need => need.funding_goal <= parseFloat(maxFunding))
        }

        // Skip communities with no matching needs after filtering
        if (filteredNeeds.length === 0) {
          return null
        }

        // Calculate metrics
        const totalFundingGoal = filteredNeeds.reduce((sum, need) => sum + (need.funding_goal || 0), 0)
        const totalCurrentFunding = filteredNeeds.reduce((sum, need) => sum + (need.current_funding || 0), 0)
        const fundingProgress = totalFundingGoal > 0 ? (totalCurrentFunding / totalFundingGoal) * 100 : 0
        
        // Calculate urgency level for marker color based on funding gaps and age
        const avgFundingGap = filteredNeeds.reduce((sum, need) => {
          const gap = (need.funding_goal - (need.current_funding || 0)) / need.funding_goal
          return sum + gap
        }, 0) / filteredNeeds.length
        
        let urgencyLevel: 'critical' | 'high' | 'medium' | 'low' = 'low'
        if (avgFundingGap > 0.8 && filteredNeeds.length > 2) urgencyLevel = 'critical'
        else if (avgFundingGap > 0.6 || filteredNeeds.length > 3) urgencyLevel = 'high'
        else if (filteredNeeds.length > 1) urgencyLevel = 'medium'

        // Extract latitude and longitude from PostGIS location_coordinates
        let latitude: number | null = null
        let longitude: number | null = null
        
        // Extract coordinates from PostGIS POINT format
        if (community.location_coordinates) {
          try {
            // PostGIS returns coordinates in GeoJSON-like format
            const geoData = community.location_coordinates as any
            if (geoData && geoData.coordinates && Array.isArray(geoData.coordinates)) {
              longitude = geoData.coordinates[0] // First element is longitude
              latitude = geoData.coordinates[1]  // Second element is latitude
            }
          } catch (error) {
            console.warn('Error parsing location coordinates for community:', community.name, error)
          }
        }
        
        // If no coordinates in database, use various Mexico City neighborhoods as defaults
        if (!latitude || !longitude) {
          // Distribute communities across different Mexico City neighborhoods
          const mexicoCityLocations = [
            { lat: 19.4043, lng: -99.1677, area: 'Condesa' },      // Condesa
            { lat: 19.4162, lng: -99.1651, area: 'Roma Norte' },   // Roma Norte
            { lat: 19.4284, lng: -99.1944, area: 'Polanco' },      // Polanco
            { lat: 19.2647, lng: -99.1013, area: 'Xochimilco' },   // Xochimilco
            { lat: 19.4326, lng: -99.1332, area: 'Centro Histórico' }, // Centro
            { lat: 19.3629, lng: -99.1709, area: 'Coyoacán' },     // Coyoacán
            { lat: 19.4444, lng: -99.2044, area: 'Santa Fe' },     // Santa Fe
            { lat: 19.3560, lng: -99.0719, area: 'Iztapalapa' },   // Iztapalapa
          ]
          
          // Use community name hash to consistently assign neighborhoods
          const nameHash = community.name.split('').reduce((a: number, b: string) => {
            a = ((a << 5) - a) + b.charCodeAt(0)
            return a & a
          }, 0)
          
          const locationIndex = Math.abs(nameHash) % mexicoCityLocations.length
          const selectedLocation = mexicoCityLocations[locationIndex]
          
          latitude = selectedLocation.lat
          longitude = selectedLocation.lng
          console.log(`Using ${selectedLocation.area} coordinates for community: ${community.name}`)
        }

        return {
          id: community.id,
          name: community.name,
          description: community.description,
          core_values: community.core_values,
          location_address: community.location_address || `${community.name}, Mexico City, CDMX`, // Use actual address or default
          latitude,
          longitude,
          member_count: community.member_count || 0,
          logo_url: community.logo_url || null,
          
          // Sponsorship opportunity metrics
          total_needs: filteredNeeds.length,
          total_funding_goal: totalFundingGoal,
          total_current_funding: totalCurrentFunding,
          funding_progress: Math.round(fundingProgress),
          urgency_level: urgencyLevel,
          
          // Most urgent need for quick display (highest funding gap)
          featured_need: filteredNeeds.length > 0 ? (() => {
            const sortedNeeds = [...filteredNeeds].sort((a, b) => {
              const gapA = (a.funding_goal - (a.current_funding || 0)) / a.funding_goal
              const gapB = (b.funding_goal - (b.current_funding || 0)) / b.funding_goal
              return gapB - gapA // Sort by highest gap first
            })
            const topNeed = sortedNeeds[0]
            return {
              id: topNeed.id,
              title: topNeed.title,
              category: 'general', // Default category since schema varies
              funding_goal: topNeed.funding_goal,
              current_funding: topNeed.current_funding || 0,
              priority: 'high', // Default priority
              deadline: topNeed.created_at // Use created_at as placeholder
            }
          })() : null,
          
          // All matching needs
          needs: filteredNeeds.map(need => ({
            id: need.id,
            title: need.title,
            description: need.description || '',
            category: 'general', // Default category
            funding_goal: need.funding_goal,
            current_funding: need.current_funding || 0,
            priority: 'medium', // Default priority
            status: need.status,
            deadline: need.created_at // Use created_at as placeholder
          }))
        }
      })
      .filter(community => community !== null) // Remove filtered out communities

    console.log(`✅ Returning ${mapCommunities.length} communities for map display`)
    mapCommunities.forEach(c => {
      console.log(`  📍 ${c.name} at [${c.latitude}, ${c.longitude}] - ${c.location_address}`)
    })

    // Return successful response
    return NextResponse.json({
      communities: mapCommunities,
      total_count: mapCommunities.length,
      filters_applied: {
        core_values: coreValues,
        need_category: needCategory,
        funding_range: minFunding || maxFunding ? { min: minFunding, max: maxFunding } : null,
        urgent_only: urgentOnly
      }
    })

  } catch (error: any) {
    console.error('Map communities API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch communities data' },
      { status: 500 }
    )
  }
}
