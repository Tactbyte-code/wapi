import { NextRequest, NextResponse } from "next/server";

const PUBLIC_API_URL = "http://127.0.0.1:5001/api";

interface RouteProps {
  params: Promise<{ slug: string[] }>;
}

export async function GET(request: NextRequest, { params }: RouteProps) {
  try {
    const resolvedParams = await params;
    const subpath = resolvedParams.slug.join("/");
    const authHeader = request.headers.get("authorization");

    const searchParams = request.nextUrl.searchParams;
    const queryString = searchParams.toString();

    const response = await fetch(`${PUBLIC_API_URL}/learn/${subpath}${queryString ? `?${queryString}` : ""}`, {
      headers: {
        "Content-Type": "application/json",
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || "Classroom request failed" }, { status: 500 });
  }
}

export async function POST(request: NextRequest, { params }: RouteProps) {
  try {
    const resolvedParams = await params;
    const subpath = resolvedParams.slug.join("/");
    const authHeader = request.headers.get("authorization");
    const body = await request.json().catch(() => ({}));

    const response = await fetch(`${PUBLIC_API_URL}/learn/${subpath}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(authHeader ? { Authorization: authHeader } : {}),
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || "Classroom request failed" }, { status: 500 });
  }
}
