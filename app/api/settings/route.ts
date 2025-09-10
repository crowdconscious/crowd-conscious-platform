import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const language = cookieStore.get('crowd-conscious-language')?.value || 'en';
    const currency = cookieStore.get('crowd-conscious-currency')?.value || 'USD';
    
    return NextResponse.json({
      language,
      currency,
      success: true
    });
  } catch (error) {
    console.error('Error getting settings:', error);
    return NextResponse.json(
      { error: 'Failed to get settings' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { language, currency } = body;
    
    // Validate inputs
    if (language && !['en', 'es'].includes(language)) {
      return NextResponse.json(
        { error: 'Invalid language' },
        { status: 400 }
      );
    }
    
    if (currency && !['USD', 'MXN', 'EUR'].includes(currency)) {
      return NextResponse.json(
        { error: 'Invalid currency' },
        { status: 400 }
      );
    }
    
    // Set cookies for preferences
    const cookieStore = await cookies();
    
    if (language) {
      cookieStore.set('crowd-conscious-language', language, {
        maxAge: 60 * 60 * 24 * 365, // 1 year
        path: '/',
        sameSite: 'lax'
      });
    }
    
    if (currency) {
      cookieStore.set('crowd-conscious-currency', currency, {
        maxAge: 60 * 60 * 24 * 365, // 1 year
        path: '/',
        sameSite: 'lax'
      });
    }
    
    return NextResponse.json({
      success: true,
      language: language || cookieStore.get('crowd-conscious-language')?.value || 'en',
      currency: currency || cookieStore.get('crowd-conscious-currency')?.value || 'USD'
    });
    
  } catch (error) {
    console.error('Error updating settings:', error);
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    );
  }
}
