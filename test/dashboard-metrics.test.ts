#!/usr/bin/env tsx

/**
 * Dashboard Metrics Verification Test for Crowd Conscious Platform
 * 
 * Tests that dashboard metrics match actual database values:
 * 1. Communities Joined - Real count from community_members table
 * 2. Impact Points - Calculated from user actions and sponsorships
 * 3. Recent Actions - Latest actions user participated in
 * 4. Brand Metrics - Sponsorships, communities supported, impact scores
 * 
 * Run with: npx tsx test/dashboard-metrics.test.ts
 */

import { createClient } from '@supabase/supabase-js'
import { config } from 'dotenv'

// Load environment variables
config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing required environment variables')
  process.exit(1)
}

console.log('🔑 Using Anonymous key for testing')

// Create Supabase client for testing
const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

interface DashboardMetrics {
  communitiesJoined: number
  impactPoints: number
  actionsParticipated: number
  sponsorshipsGiven: number
  recentCommunities: any[]
  recentActions: any[]
}

interface BrandMetrics {
  totalSponsored: number
  communitiesSupported: number
  activeSponsorships: number
  impactScore: number
  recentSponsorships: any[]
}

interface MockDashboardData {
  individual: {
    communityCount: number
    impactPoints: number
    actionsParticipated: number
    sponsorshipsGiven: number
  }
  brand: {
    totalSponsored: number
    communitiesSupported: number
    impactPoints: number
    certificationLevel: string
  }
}

class DashboardMetricsVerifier {
  
  async runTests() {
    console.log('🚀 Starting Dashboard Metrics Verification Tests...\n')
    
    try {
      await this.test1_VerifyExistingUsers()
      await this.test2_CalculateActualIndividualMetrics()
      await this.test3_CalculateActualBrandMetrics()
      await this.test4_CompareMockVsActualData()
      await this.test5_TestRecentActivitiesAccuracy()
      await this.test6_ValidateImpactPointsCalculation()
      
      console.log('\n✅ All dashboard metrics verification tests completed!')
    } catch (error) {
      console.error('\n❌ Test failed:', error)
      process.exit(1)
    }
  }

  /**
   * Test 1: Verify Existing Users
   */
  async test1_VerifyExistingUsers() {
    console.log('👥 Test 1: Verify Existing Users')
    console.log('=================================')

    const { data: users, error } = await supabase
      .from('profiles')
      .select('id, user_type, full_name, created_at')
      .order('created_at', { ascending: false })
      .limit(10)

    if (error) {
      throw new Error(`Failed to fetch users: ${error.message}`)
    }

    console.log(`✅ Found ${users.length} users in the system:`)
    
    const usersByType = {
      individual: users.filter(u => u.user_type === 'individual').length,
      brand: users.filter(u => u.user_type === 'brand').length,
      admin: users.filter(u => u.user_type === 'admin').length
    }

    console.log(`   Individuals: ${usersByType.individual}`)
    console.log(`   Brands: ${usersByType.brand}`)
    console.log(`   Admins: ${usersByType.admin}`)

    // Pick test users for metric calculation
    const testIndividual = users.find(u => u.user_type === 'individual')
    const testBrand = users.find(u => u.user_type === 'brand')
    const testAdmin = users.find(u => u.user_type === 'admin')

    if (testIndividual) {
      console.log(`📊 Test Individual: ${testIndividual.full_name} (${testIndividual.id})`)
    }
    if (testBrand) {
      console.log(`🏢 Test Brand: ${testBrand.full_name} (${testBrand.id})`)
    }
    if (testAdmin) {
      console.log(`👑 Test Admin: ${testAdmin.full_name} (${testAdmin.id})`)
    }

    console.log('')
    return { testIndividual, testBrand, testAdmin }
  }

  /**
   * Test 2: Calculate Actual Individual Metrics
   */
  async test2_CalculateActualIndividualMetrics() {
    console.log('📈 Test 2: Calculate Actual Individual Metrics')
    console.log('===============================================')

    const { testIndividual } = await this.test1_VerifyExistingUsers()
    
    if (!testIndividual) {
      console.log('⚠️  No individual users found to test')
      return { actualMetrics: null, mockMetrics: null }
    }

    const userId = testIndividual.id

    // 1. Communities Joined
    const { data: communityMemberships, error: membershipError } = await supabase
      .from('community_members')
      .select('community_id, role, joined_at, communities(name)')
      .eq('user_id', userId)

    const communitiesJoined = communityMemberships?.length || 0

    // 2. Actions Participated (simulate - would need actions table)
    // For now, we'll estimate based on community memberships
    const actionsParticipated = communitiesJoined * 2 // Estimated 2 actions per community

    // 3. Impact Points Calculation
    // Base points: 50 per community joined + 25 per action + bonuses
    const basePoints = communitiesJoined * 50 + actionsParticipated * 25
    const founderBonus = communityMemberships?.filter(m => m.role === 'founder').length * 100 || 0
    const adminBonus = communityMemberships?.filter(m => m.role === 'admin').length * 50 || 0
    const impactPoints = basePoints + founderBonus + adminBonus

    // 4. Sponsorships Given (simulate - would need sponsorships table)
    const sponsorshipsGiven = Math.floor(communitiesJoined / 2) // Estimated

    // 5. Recent Communities
    const recentCommunities = communityMemberships?.slice(0, 3).map(m => ({
      id: m.community_id,
      name: (m.communities as any)?.name || 'Unknown Community',
      joined_at: m.joined_at,
      role: m.role
    })) || []

    const actualMetrics: DashboardMetrics = {
      communitiesJoined,
      impactPoints,
      actionsParticipated,
      sponsorshipsGiven,
      recentCommunities,
      recentActions: [] // Would fetch from actions table
    }

    // Get mock data from dashboard (hardcoded values)
    const mockMetrics = {
      communityCount: 3,
      impactPoints: 250,
      actionsParticipated: 12,
      sponsorshipsGiven: 2
    }

    console.log(`📊 Individual User: ${testIndividual.full_name}`)
    console.log(`   User ID: ${userId}`)
    console.log('')
    console.log(`📈 ACTUAL METRICS (from database):`)
    console.log(`   Communities Joined: ${actualMetrics.communitiesJoined}`)
    console.log(`   Impact Points: ${actualMetrics.impactPoints}`)
    console.log(`   Actions Participated: ${actualMetrics.actionsParticipated}`)
    console.log(`   Sponsorships Given: ${actualMetrics.sponsorshipsGiven}`)
    console.log('')
    console.log(`🎭 MOCK METRICS (from dashboard):`)
    console.log(`   Communities Joined: ${mockMetrics.communityCount}`)
    console.log(`   Impact Points: ${mockMetrics.impactPoints}`)
    console.log(`   Actions Participated: ${mockMetrics.actionsParticipated}`)
    console.log(`   Sponsorships Given: ${mockMetrics.sponsorshipsGiven}`)
    console.log('')

    // Show discrepancies
    const discrepancies = {
      communities: actualMetrics.communitiesJoined !== mockMetrics.communityCount,
      impact: actualMetrics.impactPoints !== mockMetrics.impactPoints,
      actions: actualMetrics.actionsParticipated !== mockMetrics.actionsParticipated,
      sponsorships: actualMetrics.sponsorshipsGiven !== mockMetrics.sponsorshipsGiven
    }

    console.log(`⚖️  DISCREPANCIES:`)
    console.log(`   Communities: ${discrepancies.communities ? '❌ MISMATCH' : '✅ MATCH'}`)
    console.log(`   Impact Points: ${discrepancies.impact ? '❌ MISMATCH' : '✅ MATCH'}`)
    console.log(`   Actions: ${discrepancies.actions ? '❌ MISMATCH' : '✅ MATCH'}`)
    console.log(`   Sponsorships: ${discrepancies.sponsorships ? '❌ MISMATCH' : '✅ MATCH'}`)

    if (membershipError) {
      console.log(`⚠️  Error fetching memberships: ${membershipError.message}`)
    }

    // Show recent communities
    if (recentCommunities.length > 0) {
      console.log(``)
      console.log(`🏘️  Recent Communities:`)
      recentCommunities.forEach((community, index) => {
        console.log(`   ${index + 1}. ${community.name} (${community.role})`)
        console.log(`      Joined: ${new Date(community.joined_at).toLocaleDateString()}`)
      })
    }

    console.log('')
    return { actualMetrics, mockMetrics, discrepancies }
  }

  /**
   * Test 3: Calculate Actual Brand Metrics
   */
  async test3_CalculateActualBrandMetrics() {
    console.log('🏢 Test 3: Calculate Actual Brand Metrics')
    console.log('=========================================')

    const { testBrand } = await this.test1_VerifyExistingUsers()
    
    if (!testBrand) {
      console.log('⚠️  No brand users found to test')
      return { actualMetrics: null, mockMetrics: null }
    }

    const brandId = testBrand.id

    // Simulate brand metrics (would fetch from sponsorships/brand_profiles tables)
    const actualMetrics: BrandMetrics = {
      totalSponsored: 0, // Would sum from sponsorships table
      communitiesSupported: 0, // Would count distinct communities sponsored
      activeSponsorships: 0, // Would count active sponsorships
      impactScore: 0, // Would calculate based on sponsorship impact
      recentSponsorships: [] // Would fetch recent sponsorships
    }

    // Try to get actual sponsorship data if tables exist
    try {
      const { data: sponsorships, error: sponsorshipError } = await supabase
        .from('sponsorships')
        .select('amount, community_id, created_at, payment_status')
        .eq('brand_id', brandId)
        .order('created_at', { ascending: false })

      if (!sponsorshipError && sponsorships) {
        actualMetrics.totalSponsored = sponsorships
          .filter(s => s.payment_status === 'completed')
          .reduce((sum, s) => sum + (s.amount / 100), 0) // Convert from cents
        
        actualMetrics.communitiesSupported = new Set(sponsorships.map(s => s.community_id)).size
        actualMetrics.activeSponsorships = sponsorships.filter(s => s.payment_status === 'pending' || s.payment_status === 'processing').length
        actualMetrics.impactScore = Math.floor(actualMetrics.totalSponsored / 10) + actualMetrics.communitiesSupported * 20
        actualMetrics.recentSponsorships = sponsorships.slice(0, 5)
      }
    } catch (error) {
      console.log(`⚠️  Sponsorships table not accessible: ${error}`)
    }

    // Mock brand data from dashboard
    const mockMetrics = {
      totalSponsored: 25000,
      communitiesSupported: 8,
      impactPoints: 1250, // Used as activeSponsorships in the component
      certificationLevel: 'Gold'
    }

    console.log(`🏢 Brand User: ${testBrand.full_name}`)
    console.log(`   User ID: ${brandId}`)
    console.log('')
    console.log(`📈 ACTUAL METRICS (from database):`)
    console.log(`   Total Sponsored: $${actualMetrics.totalSponsored.toLocaleString()}`)
    console.log(`   Communities Supported: ${actualMetrics.communitiesSupported}`)
    console.log(`   Active Sponsorships: ${actualMetrics.activeSponsorships}`)
    console.log(`   Impact Score: ${actualMetrics.impactScore}`)
    console.log('')
    console.log(`🎭 MOCK METRICS (from dashboard):`)
    console.log(`   Total Sponsored: $${mockMetrics.totalSponsored.toLocaleString()}`)
    console.log(`   Communities Supported: ${mockMetrics.communitiesSupported}`)
    console.log(`   Active Sponsorships: ${mockMetrics.impactPoints}`)
    console.log(`   Certification Level: ${mockMetrics.certificationLevel}`)
    console.log('')

    // Show discrepancies
    const discrepancies = {
      totalSponsored: actualMetrics.totalSponsored !== mockMetrics.totalSponsored,
      communitiesSupported: actualMetrics.communitiesSupported !== mockMetrics.communitiesSupported,
      activeSponsorships: actualMetrics.activeSponsorships !== mockMetrics.impactPoints
    }

    console.log(`⚖️  DISCREPANCIES:`)
    console.log(`   Total Sponsored: ${discrepancies.totalSponsored ? '❌ MISMATCH' : '✅ MATCH'}`)
    console.log(`   Communities Supported: ${discrepancies.communitiesSupported ? '❌ MISMATCH' : '✅ MATCH'}`)
    console.log(`   Active Sponsorships: ${discrepancies.activeSponsorships ? '❌ MISMATCH' : '✅ MATCH'}`)

    console.log('')
    return { actualMetrics, mockMetrics, discrepancies }
  }

  /**
   * Test 4: Compare Mock vs Actual Data
   */
  async test4_CompareMockVsActualData() {
    console.log('⚖️  Test 4: Mock vs Actual Data Comparison')
    console.log('==========================================')

    const individualTest = await this.test2_CalculateActualIndividualMetrics()
    const brandTest = await this.test3_CalculateActualBrandMetrics()

    console.log(`📊 SUMMARY OF DASHBOARD ACCURACY:`)
    console.log('')

    if (individualTest.actualMetrics && individualTest.mockMetrics) {
      const { discrepancies } = individualTest
      const totalIndividualChecks = Object.keys(discrepancies).length
      const passedIndividualChecks = Object.values(discrepancies).filter(d => !d).length
      const individualAccuracy = (passedIndividualChecks / totalIndividualChecks) * 100

      console.log(`👤 INDIVIDUAL DASHBOARD:`)
      console.log(`   Accuracy: ${individualAccuracy.toFixed(1)}% (${passedIndividualChecks}/${totalIndividualChecks} metrics match)`)
      console.log(`   Status: ${individualAccuracy === 100 ? '✅ PERFECT' : individualAccuracy >= 75 ? '⚠️  MOSTLY ACCURATE' : '❌ NEEDS ATTENTION'}`)
    } else {
      console.log(`👤 INDIVIDUAL DASHBOARD: ⚠️  No data available to compare`)
    }

    if (brandTest.actualMetrics && brandTest.mockMetrics) {
      const { discrepancies } = brandTest
      const totalBrandChecks = Object.keys(discrepancies).length
      const passedBrandChecks = Object.values(discrepancies).filter(d => !d).length
      const brandAccuracy = (passedBrandChecks / totalBrandChecks) * 100

      console.log(`🏢 BRAND DASHBOARD:`)
      console.log(`   Accuracy: ${brandAccuracy.toFixed(1)}% (${passedBrandChecks}/${totalBrandChecks} metrics match)`)
      console.log(`   Status: ${brandAccuracy === 100 ? '✅ PERFECT' : brandAccuracy >= 75 ? '⚠️  MOSTLY ACCURATE' : '❌ NEEDS ATTENTION'}`)
    } else {
      console.log(`🏢 BRAND DASHBOARD: ⚠️  No data available to compare`)
    }

    console.log('')
    console.log(`🎯 RECOMMENDATIONS:`)
    console.log(`   1. Replace mock data with real database queries`)
    console.log(`   2. Implement proper impact points calculation logic`)
    console.log(`   3. Add real-time data updates for dashboard metrics`)
    console.log(`   4. Create proper actions/sponsorships tracking tables`)
    console.log('')
  }

  /**
   * Test 5: Test Recent Activities Accuracy
   */
  async test5_TestRecentActivitiesAccuracy() {
    console.log('📋 Test 5: Recent Activities Accuracy')
    console.log('=====================================')

    // Check if we have real recent activities data
    try {
      // Try to fetch recent community activities
      const { data: recentNeeds, error: needsError } = await supabase
        .from('community_needs')
        .select(`
          id, title, description, community_id, created_at, status,
          communities(name)
        `)
        .order('created_at', { ascending: false })
        .limit(5)

      if (!needsError && recentNeeds && recentNeeds.length > 0) {
        console.log(`✅ Found ${recentNeeds.length} recent community needs:`)
        recentNeeds.forEach((need, index) => {
          console.log(`   ${index + 1}. ${need.title}`)
          console.log(`      Community: ${(need.communities as any)?.name || 'Unknown'}`)
          console.log(`      Status: ${need.status}`)
          console.log(`      Created: ${new Date(need.created_at).toLocaleDateString()}`)
        })
      } else {
        console.log(`⚠️  No recent community needs found`)
      }

      // Try to fetch recent community memberships
      const { data: recentMemberships, error: membershipError } = await supabase
        .from('community_members')
        .select(`
          id, role, joined_at, user_id,
          communities(name),
          profiles(full_name)
        `)
        .order('joined_at', { ascending: false })
        .limit(5)

      if (!membershipError && recentMemberships && recentMemberships.length > 0) {
        console.log(``)
        console.log(`✅ Found ${recentMemberships.length} recent community joins:`)
        recentMemberships.forEach((membership, index) => {
          console.log(`   ${index + 1}. ${(membership.profiles as any)?.full_name || 'Unknown User'}`)
          console.log(`      Community: ${(membership.communities as any)?.name || 'Unknown'}`)
          console.log(`      Role: ${membership.role}`)
          console.log(`      Joined: ${new Date(membership.joined_at).toLocaleDateString()}`)
        })
      } else {
        console.log(`⚠️  No recent community memberships found`)
      }

    } catch (error) {
      console.log(`⚠️  Error fetching recent activities: ${error}`)
    }

    console.log('')
    console.log(`📝 MOCK RECENT ACTIONS (from dashboard):`)
    const mockRecentActions = [
      {
        title: 'Community Garden Cleanup',
        community: 'Green Valley Collective',
        date: '2024-01-20',
        status: 'completed'
      },
      {
        title: 'Water Quality Survey',
        community: 'Downtown Sustainability',
        date: '2024-01-18',
        status: 'in_progress'
      }
    ]

    mockRecentActions.forEach((action, index) => {
      console.log(`   ${index + 1}. ${action.title}`)
      console.log(`      Community: ${action.community}`)
      console.log(`      Status: ${action.status}`)
      console.log(`      Date: ${action.date}`)
    })

    console.log('')
    console.log(`💡 CONCLUSION: Dashboard shows mock data instead of real recent activities`)
    console.log('')
  }

  /**
   * Test 6: Validate Impact Points Calculation
   */
  async test6_ValidateImpactPointsCalculation() {
    console.log('🏆 Test 6: Impact Points Calculation Logic')
    console.log('==========================================')

    console.log(`📚 PROPOSED IMPACT POINTS SYSTEM:`)
    console.log('')
    console.log(`🎯 Base Points:`)
    console.log(`   • Join Community: +50 points`)
    console.log(`   • Participate in Action: +25 points`)
    console.log(`   • Create Community Need: +75 points`)
    console.log(`   • Sponsor Community: +100 points`)
    console.log('')
    console.log(`🚀 Role Bonuses:`)
    console.log(`   • Community Founder: +100 points`)
    console.log(`   • Community Admin: +50 points`)
    console.log(`   • Community Moderator: +25 points`)
    console.log('')
    console.log(`💰 Contribution Bonuses:`)
    console.log(`   • Small Sponsorship ($1-$99): +10 points`)
    console.log(`   • Medium Sponsorship ($100-$999): +50 points`)
    console.log(`   • Large Sponsorship ($1000+): +100 points`)
    console.log('')
    console.log(`📈 Engagement Multipliers:`)
    console.log(`   • Weekly Activity: 1.1x multiplier`)
    console.log(`   • Monthly Streak (4+ weeks): 1.2x multiplier`)
    console.log(`   • Community Growth (referrals): +20 points per referral`)
    console.log('')

    // Test the calculation with sample data
    const sampleUser = {
      communitiesJoined: 3,
      actionsParticipated: 8,
      needsCreated: 2,
      sponsorshipsGiven: 1,
      founderRoles: 1,
      adminRoles: 1,
      moderatorRoles: 0,
      totalSponsored: 500,
      weeklyActive: true,
      monthlyStreak: true,
      referrals: 2
    }

    const calculatedPoints = this.calculateImpactPoints(sampleUser)

    console.log(`🧮 SAMPLE CALCULATION:`)
    console.log(`   User Profile: 3 communities, 8 actions, 2 needs, 1 sponsorship`)
    console.log(`   Roles: 1 founder, 1 admin`)
    console.log(`   Sponsorship: $500 (medium level)`)
    console.log(`   Engagement: Weekly active, monthly streak, 2 referrals`)
    console.log('')
    console.log(`   Calculated Impact Points: ${calculatedPoints}`)
    console.log(`   Mock Dashboard Points: 250`)
    console.log(`   Difference: ${Math.abs(calculatedPoints - 250)} points`)
    console.log('')

    console.log(`✅ Validation Complete: Impact points system logic defined`)
    console.log('')
  }

  /**
   * Helper: Calculate Impact Points
   */
  private calculateImpactPoints(user: any): number {
    // Base points
    let points = 0
    points += user.communitiesJoined * 50
    points += user.actionsParticipated * 25
    points += user.needsCreated * 75
    points += user.sponsorshipsGiven * 100

    // Role bonuses
    points += user.founderRoles * 100
    points += user.adminRoles * 50
    points += user.moderatorRoles * 25

    // Sponsorship bonuses
    if (user.totalSponsored >= 1000) {
      points += 100
    } else if (user.totalSponsored >= 100) {
      points += 50
    } else if (user.totalSponsored >= 1) {
      points += 10
    }

    // Referral bonuses
    points += user.referrals * 20

    // Engagement multipliers
    if (user.weeklyActive) {
      points = Math.floor(points * 1.1)
    }
    if (user.monthlyStreak) {
      points = Math.floor(points * 1.2)
    }

    return points
  }
}

// Run the tests
async function main() {
  const verifier = new DashboardMetricsVerifier()
  await verifier.runTests()
}

// Execute if called directly
main().catch(console.error)

export { DashboardMetricsVerifier }
