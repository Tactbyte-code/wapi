import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";

const BACKEND_API_URL = "http://127.0.0.1:5001/api";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string;
    const body = await req.json();
    const { id } = await params;

    const response = await fetch(`${BACKEND_API_URL}/subscription/${id}/change-plan`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json({ message: data.message || "Failed to change subscription plan" }, { status: response.status });
    }

    return NextResponse.json(data, { status: 200 });
  } catch (error: unknown) {
    console.error("Change Plan API error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
