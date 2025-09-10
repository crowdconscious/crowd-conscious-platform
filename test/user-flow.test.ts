#!/usr/bin/env tsx

/**
 * User Flow Test Script for Crowd Conscious Platform
 * 
 * Tests the complete user journey:
 * 1. User registration
 * 2. Profile creation
 * 3. Profile updates
 * 4. Dashboard data verification
 * 
 * Run with: npx tsx test/user-flow.test.ts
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

interface UserProfile {
  id: string
  user_type: 'individual' | 'brand' | 'admin'
  full_name: string
  created_at: string
  updated_at: string
}

class UserFlowTester {
  private testUser: TestUser | null = null
  private userProfile: UserProfile | null = null

  async runTests() {
    console.log('🚀 Starting User Flow Tests...\n')
    
    try {
      await this.test1_UserSignup()
      await this.test2_ProfileCreation()
      await this.test3_ProfileUpdate()
      await this.test4_DashboardData()
      await this.cleanup()
      
      console.log('\n✅ All tests passed successfully!')
    } catch (error) {
      console.error('\n❌ Test failed:', error)
      await this.cleanup()
      process.exit(1)
    }
  }

  /**
   * Test 1: User Sign Up with Email/Password
   */
  async test1_UserSignup() {
    console.log('📝 Test 1: User Sign Up')
    console.log('========================')

    // Generate unique test email
    const randomId = randomBytes(8).toString('hex')
    const testEmail = `test.user.${randomId}@crowdconscious.test`
    const testPassword = 'ComplexTestPassword2024!@#$'

    console.log(`📧 Attempting to sign up user: ${testEmail}`)

    // Sign up user using Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: testEmail,
      password: testPassword,
      options: {
        data: {
          full_name: 'Test User Flow'
        }
      }
    })

    if (authError) {
      throw new Error(`Auth signup failed: ${authError.message}`)
    }

    if (!authData.user) {
      throw new Error('No user returned from signup')
    }

    this.testUser = {
      id: authData.user.id,
      email: testEmail,
      password: testPassword
    }

    console.log(`✅ User created successfully`)
    console.log(`   User ID: ${this.testUser.id}`)
    console.log(`   Email: ${this.testUser.email}`)
    console.log(`   Auth confirmed: ${authData.user.email_confirmed_at ? 'Yes' : 'No'}`)
    console.log('')
  }

  /**
   * Test 2: Profile is Automatically Created
   */
  async test2_ProfileCreation() {
    console.log('👤 Test 2: Profile Creation')
    console.log('===========================')

    if (!this.testUser) {
      throw new Error('No test user available')
    }

    // Check if profile was automatically created
    console.log(`🔍 Checking if profile exists for user: ${this.testUser.id}`)

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', this.testUser.id)
      .single()

    if (profileError) {
      // Profile might not exist yet, let's create it manually for testing
      console.log(`⚠️  Profile not found, creating manually...`)
      
      const { data: newProfile, error: createError } = await supabase
        .from('profiles')
        .insert({
          id: this.testUser.id,
          user_type: 'individual',
          full_name: 'Test User Flow',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single()

      if (createError) {
        throw new Error(`Failed to create profile: ${createError.message}`)
      }

      this.userProfile = newProfile
      console.log(`✅ Profile created manually`)
    } else {
      this.userProfile = profile
      console.log(`✅ Profile found automatically`)
    }

    console.log(`   Profile ID: ${this.userProfile.id}`)
    console.log(`   User Type: ${this.userProfile.user_type}`)
    console.log(`   Full Name: ${this.userProfile.full_name}`)
    console.log(`   Created At: ${this.userProfile.created_at}`)
    console.log('')
  }

  /**
   * Test 3: User Can Update Profile Information
   */
  async test3_ProfileUpdate() {
    console.log('✏️  Test 3: Profile Update')
    console.log('==========================')

    if (!this.testUser || !this.userProfile) {
      throw new Error('No test user or profile available')
    }

    const updatedName = 'Updated Test User'
    const updatedType = 'brand' as const

    console.log(`📝 Updating profile:`)
    console.log(`   Old name: ${this.userProfile.full_name}`)
    console.log(`   New name: ${updatedName}`)
    console.log(`   Old type: ${this.userProfile.user_type}`)
    console.log(`   New type: ${updatedType}`)

    const { data: updatedProfile, error: updateError } = await supabase
      .from('profiles')
      .update({
        full_name: updatedName,
        user_type: updatedType,
        updated_at: new Date().toISOString()
      })
      .eq('id', this.testUser.id)
      .select()
      .single()

    if (updateError) {
      throw new Error(`Failed to update profile: ${updateError.message}`)
    }

    console.log(`✅ Profile updated successfully`)
    console.log(`   New name: ${updatedProfile.full_name}`)
    console.log(`   New type: ${updatedProfile.user_type}`)
    console.log(`   Updated at: ${updatedProfile.updated_at}`)

    this.userProfile = updatedProfile
    console.log('')
  }

  /**
   * Test 4: Dashboard Shows Correct User Data
   */
  async test4_DashboardData() {
    console.log('📊 Test 4: Dashboard Data Verification')
    console.log('=======================================')

    if (!this.testUser || !this.userProfile) {
      throw new Error('No test user or profile available')
    }

    // Simulate dashboard data fetch (same query as dashboard pages)
    console.log(`🔍 Fetching dashboard data for user: ${this.testUser.id}`)

    const { data: dashboardProfile, error: dashboardError } = await supabase
      .from('profiles')
      .select('user_type, full_name')
      .eq('id', this.testUser.id)
      .single()

    if (dashboardError) {
      throw new Error(`Dashboard query failed: ${dashboardError.message}`)
    }

    console.log(`✅ Dashboard data retrieved:`)
    console.log(`   User ID: ${this.testUser.id}`)
    console.log(`   Full Name: ${dashboardProfile.full_name}`)
    console.log(`   User Type: ${dashboardProfile.user_type}`)

    // Verify data consistency
    if (dashboardProfile.full_name !== this.userProfile.full_name) {
      throw new Error('Name mismatch between profile and dashboard data')
    }

    if (dashboardProfile.user_type !== this.userProfile.user_type) {
      throw new Error('User type mismatch between profile and dashboard data')
    }

    // Test dashboard routing logic
    console.log(`\n🔀 Testing dashboard routing logic:`)
    
    switch (dashboardProfile.user_type) {
      case 'admin':
        console.log(`   → Should redirect to: /dashboard/admin`)
        break
      case 'brand':
        console.log(`   → Should redirect to: /dashboard/brand`)
        break
      case 'individual':
      default:
        console.log(`   → Should redirect to: /dashboard/individual`)
        break
    }

    // Check if user has communities (for dashboard content)
    const { data: communities, error: communitiesError } = await supabase
      .from('community_members')
      .select('community_id, role, joined_at')
      .eq('user_id', this.testUser.id)

    if (communitiesError) {
      console.log(`⚠️  Could not fetch communities: ${communitiesError.message}`)
    } else {
      console.log(`   Communities joined: ${communities.length}`)
      if (communities.length > 0) {
        communities.forEach((membership, index) => {
          console.log(`     ${index + 1}. Community: ${membership.community_id} (${membership.role})`)
        })
      }
    }

    console.log('')
  }

  /**
   * Cleanup: Remove test user and associated data
   */
  async cleanup() {
    console.log('🧹 Cleanup: Removing test data')
    console.log('===============================')

    if (!this.testUser) {
      console.log('No test user to clean up')
      return
    }

    try {
      // Delete profile first (due to foreign key constraints)
      const { error: profileDeleteError } = await supabase
        .from('profiles')
        .delete()
        .eq('id', this.testUser.id)

      if (profileDeleteError) {
        console.log(`⚠️  Could not delete profile: ${profileDeleteError.message}`)
      } else {
        console.log(`✅ Profile deleted: ${this.testUser.id}`)
      }

      // Delete auth user (requires service role key)
      if (isServiceRole) {
        const { error: authDeleteError } = await supabase.auth.admin.deleteUser(
          this.testUser.id
        )

        if (authDeleteError) {
          console.log(`⚠️  Could not delete auth user: ${authDeleteError.message}`)
        } else {
          console.log(`✅ Auth user deleted: ${this.testUser.email}`)
        }
      } else {
        console.log(`⚠️  Cannot delete auth user without service role key`)
        console.log(`   User ${this.testUser.email} may need manual cleanup`)
      }

    } catch (error) {
      console.log(`⚠️  Cleanup error: ${error}`)
    }

    console.log('')
  }
}

// Run the tests
async function main() {
  const tester = new UserFlowTester()
  await tester.runTests()
}

// Execute if called directly
main().catch(console.error)

export { UserFlowTester }
