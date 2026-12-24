import { NextRequest, NextResponse } from "next/server";

const API_URL = "http://127.0.0.1:5001/api";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const token = request.headers.get("authorization");

    const response = await fetch(`${API_URL}/landing-page/upload-image`, {
      method: "POST",
      headers: {
        ...(token && { Authorization: token }),
      },
      body: formData,
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error uploading landing page image:", error);
    return NextResponse.json({ error: "Failed to upload image" }, { status: 500 });
  }
}
