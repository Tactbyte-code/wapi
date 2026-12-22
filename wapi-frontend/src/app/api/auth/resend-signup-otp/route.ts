import { NextRequest, NextResponse } from "next/server";

const BACKEND_API_URL = "http://127.0.0.1:5000/api";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const response = await fetch(`${BACKEND_API_URL}/auth/resend-signup-otp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json({ message: data.message || "Resend signup otp failed" }, { status: response.status });
    }

    return NextResponse.json(data, { status: 200 });
  } catch (error: unknown) {
    console.error("Resend signup otp API error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
