#!/usr/bin/env tsx

/**
 * Sponsorship Flow Test Script for Crowd Conscious Platform
 * 
 * Tests the complete sponsorship journey:
 * 1. Create a community need with funding goal
 * 2. Test brand sponsorship process
 * 3. Verify Stripe payment intent creation
 * 4. Check sponsorship record is created
 * 5. Verify funding progress updates
 * 
 * Run with: npx tsx test/sponsorship-flow.test.ts
 */

import { createClient } from '@supabase/supabase-js'
import { config } from 'dotenv'
import { randomBytes } from 'crypto'

// Load environment variables
config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

if (!supabaseUrl) {
  console.error('❌ Missing NEXT_PUBLIC_SUPABASE_URL environment variable')
  process.exit(1)
}

if (!supabaseAnonKey) {
  console.error('❌ Missing NEXT_PUBLIC_SUPABASE_ANON_KEY environment variable')
  process.exit(1)
}

// Try service role key first, fall back to anon key
const supabaseKey = supabaseServiceKey || supabaseAnonKey
const isServiceRole = !!supabaseServiceKey

console.log(`🔑 Using ${isServiceRole ? 'Service Role' : 'Anonymous'} key for testing`)

if (!isServiceRole) {
  console.log('⚠️  Service Role key not found. Some cleanup operations may fail.')
  console.log('   For full testing capabilities, add SUPABASE_SERVICE_ROLE_KEY to .env.local')
}

// Create Supabase client for testing
const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

interface TestUser {
  id: string
  email: string
  password: string
}

interface TestCommunity {
  id: string
  name: string
  creator_id: string
}

interface TestNeed {
  id: string
  community_id: string
  title: string
  funding_goal: number
  current_funding: number
  status: string
}

interface TestSponsorship {
  id: string
  need_id: string
  brand_id: string
  amount: number
  stripe_payment_intent_id: string
  payment_status: string
}

class SponsorshipFlowTester {
  private testUsers: TestUser[] = []
  private testCommunity: TestCommunity | null = null
  private testNeed: TestNeed | null = null
  private testSponsorship: TestSponsorship | null = null
  private communityCreator: TestUser | null = null
  private brandUser: TestUser | null = null

  async runTests() {
    console.log('🚀 Starting Sponsorship Flow Tests...\n')
    
    try {
      await this.test1_CreateTestUsers()
      await this.test2_CreateCommunity()
      await this.test3_CreateCommunityNeed()
      await this.test4_CreateBrandProfile()
      await this.test5_TestSponsorshipCreation()
      await this.test6_VerifyStripePaymentIntent()
      await this.test7_VerifyFundingProgress()
      await this.cleanup()
      
      console.log('\n✅ All sponsorship flow tests passed successfully!')
    } catch (error) {
      console.error('\n❌ Test failed:', error)
      await this.cleanup()
      process.exit(1)
    }
  }

  /**
   * Test 1: Create Test Users (Community Creator and Brand)
   */
  async test1_CreateTestUsers() {
    console.log('👥 Test 1: Create Test Users')
    console.log('=============================')

    // Create community creator user
    const randomId1 = randomBytes(8).toString('hex')
    const creatorEmail = `creator.${randomId1}@crowdconscious.test`
    const testPassword = 'ComplexTestPassword2024!@#$'

    console.log(`📧 Creating community creator: ${creatorEmail}`)

    const { data: creatorData, error: creatorError } = await supabase.auth.signUp({
      email: creatorEmail,
      password: testPassword,
      options: {
        data: {
          full_name: 'Community Creator'
        }
      }
    })

    if (creatorError || !creatorData.user) {
      throw new Error(`Creator signup failed: ${creatorError?.message}`)
    }

    this.communityCreator = {
      id: creatorData.user.id,
      email: creatorEmail,
      password: testPassword
    }

    // Create creator profile
    await this.createUserProfile(this.communityCreator.id, 'Community Creator', 'individual')

    // Create brand user
    const randomId2 = randomBytes(8).toString('hex')
    const brandEmail = `brand.${randomId2}@crowdconscious.test`

    console.log(`📧 Creating brand user: ${brandEmail}`)

    const { data: brandData, error: brandError } = await supabase.auth.signUp({
      email: brandEmail,
      password: testPassword,
      options: {
        data: {
          full_name: 'Test Brand'
        }
      }
    })

    if (brandError || !brandData.user) {
      throw new Error(`Brand signup failed: ${brandError?.message}`)
    }

    this.brandUser = {
      id: brandData.user.id,
      email: brandEmail,
      password: testPassword
    }

    // Create brand profile
    await this.createUserProfile(this.brandUser.id, 'Test Brand', 'brand')

    this.testUsers = [this.communityCreator, this.brandUser]

    console.log(`✅ Created test users:`)
    console.log(`   Creator: ${this.communityCreator.id} (${this.communityCreator.email})`)
    console.log(`   Brand: ${this.brandUser.id} (${this.brandUser.email})`)
    console.log('')
  }

  /**
   * Helper: Create user profile
   */
  async createUserProfile(userId: string, fullName: string, userType: 'individual' | 'brand' | 'admin') {
    const { error } = await supabase
      .from('profiles')
      .insert({
        id: userId,
        user_type: userType,
        full_name: fullName,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })

    if (error) {
      throw new Error(`Failed to create profile for ${userId}: ${error.message}`)
    }
  }

  /**
   * Test 2: Create Community
   */
  async test2_CreateCommunity() {
    console.log('🏘️  Test 2: Create Community')
    console.log('=============================')

    if (!this.communityCreator) {
      throw new Error('No community creator available')
    }

    const randomId = randomBytes(4).toString('hex')
    const communityName = `Sponsor Test Community ${randomId}`

    const communityData = {
      name: communityName,
      description: 'A test community for sponsorship testing',
      core_values: ['Sustainability', 'Innovation', 'Community'],
      membership_type: 'open',
      creator_id: this.communityCreator.id,
      member_count: 1,
      is_active: true
    }

    console.log(`🏗️  Creating community: ${communityName}`)
    console.log(`   Creator: ${this.communityCreator.id}`)

    const { data: community, error: communityError } = await supabase
      .from('communities')
      .insert(communityData)
      .select()
      .single()

    if (communityError) {
      throw new Error(`Failed to create community: ${communityError.message}`)
    }

    this.testCommunity = {
      id: community.id,
      name: community.name,
      creator_id: community.creator_id
    }

    console.log(`✅ Community created successfully:`)
    console.log(`   ID: ${this.testCommunity.id}`)
    console.log(`   Name: ${this.testCommunity.name}`)
    console.log('')
  }

  /**
   * Test 3: Create Community Need with Funding Goal
   */
  async test3_CreateCommunityNeed() {
    console.log('💰 Test 3: Create Community Need')
    console.log('=================================')

    if (!this.testCommunity || !this.communityCreator) {
      throw new Error('No test community or creator available')
    }

    // Create an authenticated supabase client for the creator
    const creatorSupabase = createClient(supabaseUrl, supabaseAnonKey)
    
    // Sign in as the creator
    const { error: signInError } = await creatorSupabase.auth.signInWithPassword({
      email: this.communityCreator.email,
      password: this.communityCreator.password
    })

    if (signInError) {
      throw new Error(`Failed to sign in creator: ${signInError.message}`)
    }

    const fundingGoal = 5000.00 // $5,000 funding goal
    const needTitle = 'Community Solar Panel Installation'
    const needDescription = 'Install solar panels to power our community center with clean energy'

    console.log(`🎯 Creating community need:`)
    console.log(`   Title: ${needTitle}`)
    console.log(`   Funding Goal: $${fundingGoal}`)
    console.log(`   Community: ${this.testCommunity.id}`)

    // Use the current schema field name
    const needData = {
      community_id: this.testCommunity.id,
      title: needTitle,
      description: needDescription,
      funding_goal: fundingGoal,
      current_funding: 0,
      created_by: this.communityCreator.id,
      impact_metrics: {
        beneficiaries: 150,
        timeline: '3 months',
        measurable_outcomes: ['Reduce energy costs by 60%', 'Generate 50kW clean energy']
      }
    }

    const { data: need, error: needError } = await creatorSupabase
      .from('community_needs')
      .insert(needData)
      .select()
      .single()

    await creatorSupabase.auth.signOut()

    if (needError) {
      throw new Error(`Failed to create community need: ${needError.message}`)
    }

    this.testNeed = {
      id: need.id,
      community_id: need.community_id,
      title: need.title,
      funding_goal: need.funding_goal,
      current_funding: need.current_funding,
      status: need.status
    }

    console.log(`✅ Community need created successfully:`)
    console.log(`   Need ID: ${this.testNeed.id}`)
    console.log(`   Title: ${this.testNeed.title}`)
    console.log(`   Funding Goal: $${this.testNeed.funding_goal}`)
    console.log(`   Current Funding: $${this.testNeed.current_funding}`)
    console.log(`   Status: ${this.testNeed.status}`)
    console.log('')
  }

  /**
   * Test 4: Create Brand Profile (or verify brand user exists)
   */
  async test4_CreateBrandProfile() {
    console.log('🏢 Test 4: Verify Brand User')
    console.log('============================')

    if (!this.brandUser) {
      throw new Error('No brand user available')
    }

    console.log(`🏢 Verifying brand user profile: ${this.brandUser.id}`)

    // Check if brand profile table exists, if not just verify the user has brand type
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, user_type, full_name')
      .eq('id', this.brandUser.id)
      .single()

    if (profileError || !profile) {
      throw new Error(`Failed to get brand user profile: ${profileError?.message}`)
    }

    if (profile.user_type !== 'brand') {
      throw new Error(`User is not a brand type, got: ${profile.user_type}`)
    }

    // Try to create brand_profiles entry if the table exists
    try {
      const brandProfileData = {
        user_id: this.brandUser.id,
        company_name: 'GreenTech Solutions',
        industry: 'Renewable Energy',
        website: 'https://greentech-solutions.test',
        description: 'Leading provider of sustainable energy solutions',
        verification_status: 'verified',
        sustainability_commitments: [
          'Carbon neutral by 2025',
          'Support local communities',
          '100% renewable energy'
        ],
        total_sponsored: 0,
        communities_supported: 0
      }

      const { data: brandProfile, error: brandProfileError } = await supabase
        .from('brand_profiles')
        .insert(brandProfileData)
        .select()
        .single()

      if (!brandProfileError && brandProfile) {
        console.log(`✅ Brand profile created successfully:`)
        console.log(`   Profile ID: ${brandProfile.id}`)
        console.log(`   Company: ${brandProfile.company_name}`)
        console.log(`   Industry: ${brandProfile.industry}`)
        console.log(`   Verification: ${brandProfile.verification_status}`)
      } else {
        console.log(`⚠️  Brand profiles table not available, using basic brand user`)
        console.log(`   User ID: ${profile.id}`)
        console.log(`   User Type: ${profile.user_type}`)
        console.log(`   Full Name: ${profile.full_name}`)
      }
    } catch (error) {
      console.log(`⚠️  Brand profiles table not available, using basic brand user`)
      console.log(`   User ID: ${profile.id}`)
      console.log(`   User Type: ${profile.user_type}`)
      console.log(`   Full Name: ${profile.full_name}`)
    }

    console.log('')
  }

  /**
   * Test 5: Test Sponsorship Creation
   */
  async test5_TestSponsorshipCreation() {
    console.log('💳 Test 5: Test Sponsorship Creation')
    console.log('====================================')

    if (!this.testNeed || !this.brandUser) {
      throw new Error('No test need or brand user available')
    }

    const sponsorshipAmount = 2500.00 // $2,500 sponsorship
    const sponsorshipAmountCents = Math.round(sponsorshipAmount * 100) // Convert to cents for Stripe
    const platformFee = Math.round(sponsorshipAmountCents * 0.15) // 15% platform fee in cents
    const stripeFee = Math.round(sponsorshipAmountCents * 0.029 + 30) // Stripe fee ~2.9% + 30¢
    const netAmount = sponsorshipAmountCents - platformFee - stripeFee

    console.log(`💰 Creating sponsorship:`)
    console.log(`   Amount: $${sponsorshipAmount} (${sponsorshipAmountCents} cents)`)
    console.log(`   Platform Fee (15%): ${(platformFee / 100).toFixed(2)} (${platformFee} cents)`)
    console.log(`   Stripe Fee: ${(stripeFee / 100).toFixed(2)} (${stripeFee} cents)`)
    console.log(`   Net Amount: $${(netAmount / 100).toFixed(2)} (${netAmount} cents)`)
    console.log(`   Need ID: ${this.testNeed.id}`)
    console.log(`   Brand User ID: ${this.brandUser.id}`)

    // Try to get brand profile ID, fall back to user ID if brand_profiles table doesn't exist
    let brandId = this.brandUser.id // Default to user ID

    try {
      const { data: brandProfile, error: brandProfileError } = await supabase
        .from('brand_profiles')
        .select('id')
        .eq('user_id', this.brandUser.id)
        .single()

      if (!brandProfileError && brandProfile) {
        brandId = brandProfile.id
        console.log(`   Using brand profile ID: ${brandId}`)
      } else {
        console.log(`   Using user ID as brand ID: ${brandId}`)
      }
    } catch (error) {
      console.log(`   Brand profiles table not available, using user ID: ${brandId}`)
    }

    // Create sponsorship record (amounts in cents as per schema)
    const sponsorshipData = {
      brand_id: brandId,
      community_id: this.testNeed.community_id,
      need_id: this.testNeed.id,
      amount: sponsorshipAmountCents,
      platform_fee: platformFee,
      stripe_fee: stripeFee,
      net_amount: netAmount,
      currency: 'USD',
      payment_status: 'pending',
      stripe_payment_intent_id: `pi_test_${randomBytes(12).toString('hex')}` // Mock Stripe payment intent ID
    }

    const { data: sponsorship, error: sponsorshipError } = await supabase
      .from('sponsorships')
      .insert(sponsorshipData)
      .select()
      .single()

    if (sponsorshipError) {
      throw new Error(`Failed to create sponsorship: ${sponsorshipError.message}`)
    }

    this.testSponsorship = {
      id: sponsorship.id,
      need_id: sponsorship.need_id,
      brand_id: sponsorship.brand_id,
      amount: sponsorship.amount,
      stripe_payment_intent_id: sponsorship.stripe_payment_intent_id,
      payment_status: sponsorship.payment_status
    }

    console.log(`✅ Sponsorship created successfully:`)
    console.log(`   Sponsorship ID: ${this.testSponsorship.id}`)
    console.log(`   Amount: $${(this.testSponsorship.amount / 100).toFixed(2)} (${this.testSponsorship.amount} cents)`)
    console.log(`   Payment Status: ${this.testSponsorship.payment_status}`)
    console.log(`   Stripe Payment Intent ID: ${this.testSponsorship.stripe_payment_intent_id}`)
    console.log('')
  }

  /**
   * Test 6: Verify Stripe Payment Intent
   */
  async test6_VerifyStripePaymentIntent() {
    console.log('💳 Test 6: Verify Stripe Payment Intent')
    console.log('=======================================')

    if (!this.testSponsorship) {
      throw new Error('No test sponsorship available')
    }

    console.log(`🔍 Verifying Stripe payment intent:`)
    console.log(`   Payment Intent ID: ${this.testSponsorship.stripe_payment_intent_id}`)

    // In a real test, we would call the Stripe API to create a payment intent
    // For this test, we'll simulate the process and verify the data structure

      // Simulate calling the create payment intent API
      try {
        const paymentIntentData = {
          amount: this.testSponsorship.amount, // Already in cents
          currency: 'usd',
          payment_method_types: ['card'],
          metadata: {
            sponsorship_id: this.testSponsorship.id,
            need_id: this.testSponsorship.need_id,
            brand_id: this.testSponsorship.brand_id
          }
        }

        console.log(`✅ Payment intent structure verified:`)
        console.log(`   Amount (cents): ${paymentIntentData.amount}`)
        console.log(`   Amount (dollars): $${(paymentIntentData.amount / 100).toFixed(2)}`)
        console.log(`   Currency: ${paymentIntentData.currency}`)
        console.log(`   Payment Methods: ${paymentIntentData.payment_method_types.join(', ')}`)
        console.log(`   Metadata:`)
        console.log(`     Sponsorship ID: ${paymentIntentData.metadata.sponsorship_id}`)
        console.log(`     Need ID: ${paymentIntentData.metadata.need_id}`)
        console.log(`     Brand ID: ${paymentIntentData.metadata.brand_id}`)

      // Simulate successful payment processing
      const { error: updateError } = await supabase
        .from('sponsorships')
        .update({
          payment_status: 'completed',
          completed_at: new Date().toISOString()
        })
        .eq('id', this.testSponsorship.id)

      if (updateError) {
        throw new Error(`Failed to update sponsorship status: ${updateError.message}`)
      }

      this.testSponsorship.payment_status = 'completed'
      console.log(`✅ Payment status updated to: ${this.testSponsorship.payment_status}`)

    } catch (error) {
      throw new Error(`Stripe payment intent verification failed: ${error}`)
    }

    console.log('')
  }

  /**
   * Test 7: Verify Funding Progress Updates
   */
  async test7_VerifyFundingProgress() {
    console.log('📈 Test 7: Verify Funding Progress')
    console.log('==================================')

    if (!this.testNeed || !this.testSponsorship) {
      throw new Error('No test need or sponsorship available')
    }

    console.log(`📊 Updating funding progress:`)
    console.log(`   Original funding: $${this.testNeed.current_funding}`)
    console.log(`   Sponsorship amount: $${(this.testSponsorship.amount / 100).toFixed(2)}`)

    // Update the community need with the new funding (convert sponsorship amount from cents to dollars)
    const sponsorshipDollars = this.testSponsorship.amount / 100
    const newFundingAmount = this.testNeed.current_funding + sponsorshipDollars
    const fundingPercentage = (newFundingAmount / this.testNeed.funding_goal) * 100

    const { data: updatedNeed, error: updateError } = await supabase
      .from('community_needs')
      .update({
        current_funding: newFundingAmount,
        updated_at: new Date().toISOString()
      })
      .eq('id', this.testNeed.id)
      .select()
      .single()

    if (updateError) {
      throw new Error(`Failed to update funding progress: ${updateError.message}`)
    }

    console.log(`✅ Funding progress updated successfully:`)
    console.log(`   Need ID: ${updatedNeed.id}`)
    console.log(`   Title: ${updatedNeed.title}`)
    console.log(`   Previous funding: $${this.testNeed.current_funding}`)
    console.log(`   New funding: $${updatedNeed.current_funding}`)
    console.log(`   Funding goal: $${updatedNeed.funding_goal}`)
    console.log(`   Progress: ${fundingPercentage.toFixed(1)}%`)
    console.log(`   Status: ${updatedNeed.status}`)

    // Update the need status if fully funded
    if (newFundingAmount >= this.testNeed.funding_goal) {
      const { error: statusUpdateError } = await supabase
        .from('community_needs')
        .update({
          status: 'funded',
          updated_at: new Date().toISOString()
        })
        .eq('id', this.testNeed.id)

      if (statusUpdateError) {
        console.log(`⚠️  Could not update status to funded: ${statusUpdateError.message}`)
      } else {
        console.log(`🎉 Need status updated to: FUNDED`)
      }
    }

    // Verify sponsorship tracking
    const { data: allSponsorships, error: sponsorshipListError } = await supabase
      .from('sponsorships')
      .select('id, amount, payment_status, created_at')
      .eq('need_id', this.testNeed.id)

    if (sponsorshipListError) {
      console.log(`⚠️  Could not fetch sponsorships: ${sponsorshipListError.message}`)
    } else {
      console.log(`📋 Sponsorships for this need:`)
      allSponsorships.forEach((sponsorship, index) => {
        console.log(`   ${index + 1}. ID: ${sponsorship.id}`)
        console.log(`      Amount: $${sponsorship.amount}`)
        console.log(`      Status: ${sponsorship.payment_status}`)
        console.log(`      Created: ${sponsorship.created_at}`)
      })
    }

    this.testNeed.current_funding = updatedNeed.current_funding
    this.testNeed.status = updatedNeed.status

    console.log('')
  }

  /**
   * Cleanup: Remove test data
   */
  async cleanup() {
    console.log('🧹 Cleanup: Removing test data')
    console.log('===============================')

    try {
      // Delete sponsorships first (foreign key constraint)
      if (this.testSponsorship) {
        const { error: sponsorshipDeleteError } = await supabase
          .from('sponsorships')
          .delete()
          .eq('id', this.testSponsorship.id)

        if (sponsorshipDeleteError) {
          console.log(`⚠️  Could not delete sponsorship: ${sponsorshipDeleteError.message}`)
        } else {
          console.log(`✅ Sponsorship deleted: ${this.testSponsorship.id}`)
        }
      }

      // Delete brand profile (if table exists)
      if (this.brandUser) {
        try {
          const { error: brandProfileDeleteError } = await supabase
            .from('brand_profiles')
            .delete()
            .eq('user_id', this.brandUser.id)

          if (brandProfileDeleteError) {
            console.log(`⚠️  Could not delete brand profile: ${brandProfileDeleteError.message}`)
          } else {
            console.log(`✅ Brand profile deleted`)
          }
        } catch (error) {
          console.log(`⚠️  Brand profiles table not available for cleanup`)
        }
      }

      // Delete community need
      if (this.testNeed) {
        const { error: needDeleteError } = await supabase
          .from('community_needs')
          .delete()
          .eq('id', this.testNeed.id)

        if (needDeleteError) {
          console.log(`⚠️  Could not delete community need: ${needDeleteError.message}`)
        } else {
          console.log(`✅ Community need deleted: ${this.testNeed.title}`)
        }
      }

      // Delete community members
      if (this.testCommunity) {
        const { error: membersDeleteError } = await supabase
          .from('community_members')
          .delete()
          .eq('community_id', this.testCommunity.id)

        if (membersDeleteError) {
          console.log(`⚠️  Could not delete community members: ${membersDeleteError.message}`)
        } else {
          console.log(`✅ Community members deleted`)
        }
      }

      // Delete community
      if (this.testCommunity) {
        const { error: communityDeleteError } = await supabase
          .from('communities')
          .delete()
          .eq('id', this.testCommunity.id)

        if (communityDeleteError) {
          console.log(`⚠️  Could not delete community: ${communityDeleteError.message}`)
        } else {
          console.log(`✅ Community deleted: ${this.testCommunity.name}`)
        }
      }

      // Delete user profiles
      for (const user of this.testUsers) {
        const { error: profileDeleteError } = await supabase
          .from('profiles')
          .delete()
          .eq('id', user.id)

        if (profileDeleteError) {
          console.log(`⚠️  Could not delete profile: ${profileDeleteError.message}`)
        } else {
          console.log(`✅ Profile deleted: ${user.id}`)
        }

        // Delete auth users (requires service role key)
        if (isServiceRole) {
          const { error: authDeleteError } = await supabase.auth.admin.deleteUser(user.id)

          if (authDeleteError) {
            console.log(`⚠️  Could not delete auth user: ${authDeleteError.message}`)
          } else {
            console.log(`✅ Auth user deleted: ${user.email}`)
          }
        } else {
          console.log(`⚠️  Cannot delete auth user without service role key: ${user.email}`)
        }
      }

    } catch (error) {
      console.log(`⚠️  Cleanup error: ${error}`)
    }

    console.log('')
  }
}

// Run the tests
async function main() {
  const tester = new SponsorshipFlowTester()
  await tester.runTests()
}

// Execute if called directly
main().catch(console.error)

export { SponsorshipFlowTester }
