
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const url = new URL(req.url)
    const endpoint = url.searchParams.get('endpoint')
    const query = url.searchParams.get('query')
    
    // Get Google Maps API key from environment variables (Supabase secrets)
    const googleMapsApiKey = Deno.env.get('GOOGLE_MAPS_API_KEY')
    if (!googleMapsApiKey) {
      console.error('Google Maps API key not found in environment variables')
      return new Response(
        JSON.stringify({ error: 'Google Maps API key not configured' }),
        { 
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Validate required parameters
    if (!endpoint || !query) {
      return new Response(
        JSON.stringify({ error: 'Missing endpoint or query parameter' }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Validate endpoint to prevent misuse
    const allowedEndpoints = ['geocode/json']
    if (!allowedEndpoints.some(allowed => endpoint.includes(allowed))) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized endpoint' }),
        { 
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Construct Google Maps API URL
    const googleMapsUrl = `https://maps.googleapis.com/maps/api/${endpoint}?address=${encodeURIComponent(query)}&key=${googleMapsApiKey}`
    
    console.log('Making request to Google Maps API for address:', query)
    
    // Make request to Google Maps API
    const response = await fetch(googleMapsUrl)
    const data = await response.json()
    
    console.log('Google Maps response:', { status: response.status, results: data.results?.length })
    
    return new Response(
      JSON.stringify(data),
      { 
        status: response.status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  } catch (error) {
    console.error('Google Maps proxy error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})
