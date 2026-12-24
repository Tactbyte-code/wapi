import { NextRequest, NextResponse } from "next/server";

const API_URL = "http://127.0.0.1:5001/api";

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get("authorization");
      const searchParams = request.nextUrl.searchParams;
    const queryString = searchParams.toString();

    const response = await fetch(`${API_URL}/admin-dashboard?${queryString}`, {
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: token }),
      },
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: "Failed to fetch admin dashboard data", details: message }, { status: 500 });
  }
}
