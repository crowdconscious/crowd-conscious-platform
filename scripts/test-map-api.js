#!/usr/bin/env node

// Simple test script to check the map API endpoint
async function testMapAPI() {
  try {
    console.log('🧪 Testing Map API endpoint...')
    
    // Test the API endpoint
    const response = await fetch('http://localhost:3000/api/communities/map')
    
    if (!response.ok) {
      console.error(`❌ API returned status: ${response.status}`)
      const errorText = await response.text()
      console.error('Error response:', errorText)
      return
    }
    
    const data = await response.json()
    
    console.log(`✅ API Response received!`)
    console.log(`📊 Total communities: ${data.total_count}`)
    console.log(`🔍 Filters applied:`, data.filters_applied)
    
    if (data.communities && data.communities.length > 0) {
      console.log('\n📍 Community locations:')
      data.communities.forEach(community => {
        console.log(`  • ${community.name}`)
        console.log(`    📍 Location: ${community.location_address}`)
        console.log(`    🌍 Coordinates: [${community.latitude}, ${community.longitude}]`)
        console.log(`    💰 Needs: ${community.total_needs} (${community.urgency_level} urgency)`)
        console.log(`    👥 Members: ${community.member_count}`)
        console.log('')
      })
    } else {
      console.log('\n⚠️  No communities found in API response')
      console.log('💡 This might mean:')
      console.log('   1. No communities exist in the database')
      console.log('   2. Communities exist but have no funding needs')
      console.log('   3. Database connection issue')
      console.log('')
      console.log('🚀 Try running: npm run dev (in another terminal)')
      console.log('📝 Or create test data: node scripts/add-mexico-city-communities.js')
    }
    
  } catch (error) {
    console.error('❌ Error testing API:', error.message)
    console.log('\n💡 Make sure your development server is running:')
    console.log('   npm run dev')
  }
}

testMapAPI()
