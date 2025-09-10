import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    // Verify cron secret to prevent unauthorized access
    const cronSecret = request.headers.get('authorization')
    if (cronSecret !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const now = new Date()
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const month = lastMonth.getMonth() + 1
    const year = lastMonth.getFullYear()

    console.log(`🔄 Running monthly impact reports for ${month}/${year}`)

    // Call the monthly impact report API
    const reportResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/reports/monthly-impact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.API_SECRET}` // Internal API secret
      },
      body: JSON.stringify({
        month,
        year
      })
    })

    const result = await reportResponse.json()

    if (!reportResponse.ok) {
      throw new Error(result.error || 'Failed to generate reports')
    }

    console.log(`✅ Monthly reports completed:`, result.summary)

    return NextResponse.json({
      success: true,
      message: 'Monthly impact reports sent successfully',
      ...result.summary
    })

  } catch (error: any) {
    console.error('❌ Cron job failed:', error)
    return NextResponse.json(
      { error: error.message || 'Cron job failed' },
      { status: 500 }
    )
  }
}

// Health check endpoint
export async function POST(request: NextRequest) {
  return NextResponse.json({
    success: true,
    message: 'Cron endpoint is healthy',
    timestamp: new Date().toISOString()
  })
}
