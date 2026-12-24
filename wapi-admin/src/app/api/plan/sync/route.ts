import { NextRequest, NextResponse } from 'next/server';

const API_URL = "http://127.0.0.1:5001/api";

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get('authorization');
    
    const response = await fetch(`${API_URL}/plan/sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': token }),
      },
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Error syncing plans:', error);
    return NextResponse.json(
      { error: 'Failed to sync plans' },
      { status: 500 }
    );
  }
}
