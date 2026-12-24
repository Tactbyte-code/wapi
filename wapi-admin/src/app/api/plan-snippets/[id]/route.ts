import { NextRequest, NextResponse } from 'next/server';

const API_URL = "http://127.0.0.1:5001/api";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const token = request.headers.get('authorization');

    const response = await fetch(`${API_URL}/plan-snippets/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': token }),
      },
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error('Error deleting plan snippet:', error);
    return NextResponse.json(
      { error: 'Failed to delete plan snippet' },
      { status: 500 }
    );
  }
}
