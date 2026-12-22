import { NextRequest, NextResponse } from 'next/server';

const API_URL = "http://127.0.0.1:5000/api";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const queryString = searchParams.toString();
    
    const token = request.headers.get('authorization');
    
    const response = await fetch(`${API_URL}/quick-replies/admin?${queryString}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': token }),
      },
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Error fetching plans:', error);
    return NextResponse.json(
      { error: error},
      { status: 500 }
    );
  }
}