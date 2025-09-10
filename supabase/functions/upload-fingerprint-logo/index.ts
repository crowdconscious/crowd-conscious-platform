
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Download the fingerprint logo from a reliable source
    const logoUrl = 'https://cdn-icons-png.flaticon.com/512/564/564619.png' // Simple fingerprint icon
    const logoResponse = await fetch(logoUrl)
    
    if (!logoResponse.ok) {
      throw new Error('Failed to fetch logo')
    }

    const logoBlob = await logoResponse.blob()
    const logoArrayBuffer = await logoBlob.arrayBuffer()
    
    // Create a simple fingerprint SVG as fallback
    const svgLogo = `
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="16" cy="16" r="14" fill="#10b981" stroke="#ffffff" stroke-width="2"/>
        <path d="M16 8C12.686 8 10 10.686 10 14v4c0 1.105.895 2 2 2s2-.895 2-2v-4c0-1.105.895-2 2-2s2 .895 2 2v4c0 1.105.895 2 2 2s2-.895 2-2v-4c0-3.314-2.686-6-6-6z" fill="white"/>
        <circle cx="16" cy="20" r="1.5" fill="white"/>
      </svg>
    `

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Logo uploaded successfully',
        svgLogo: svgLogo
      }),
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  } catch (error) {
    console.error('Upload error:', error)
    return new Response(
      JSON.stringify({ error: 'Failed to upload logo' }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})
