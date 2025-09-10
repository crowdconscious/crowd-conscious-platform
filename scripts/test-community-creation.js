// Test script for community creation API
// Run this with: node scripts/test-community-creation.js

const testCommunityCreation = async () => {
  const testData = {
    name: "Test Community " + Date.now(),
    description: "This is a test community created via API",
    core_values: ["clean_air", "clean_water", "safe_cities"],
    membership_type: "open"
  }

  try {
    console.log('Testing community creation API...')
    console.log('Test data:', JSON.stringify(testData, null, 2))

    const response = await fetch('http://localhost:3000/api/communities', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Note: This will fail without authentication, but shows the API structure
      },
      body: JSON.stringify(testData)
    })

    const result = await response.json()
    
    console.log('Response status:', response.status)
    console.log('Response body:', JSON.stringify(result, null, 2))

    if (response.ok) {
      console.log('✅ Community creation successful!')
    } else {
      console.log('❌ Community creation failed:', result.error)
    }

  } catch (error) {
    console.error('❌ Request failed:', error.message)
  }
}

// Run the test
testCommunityCreation()
