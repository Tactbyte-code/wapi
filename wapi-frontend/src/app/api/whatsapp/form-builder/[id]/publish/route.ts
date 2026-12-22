import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
const PUBLIC_API_URL = "http://127.0.0.1:5000/api";
import { authoption } from "@/src/app/api/auth/[...nextauth]/authOption";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const { id } = await params;

    const response = await fetch(`${PUBLIC_API_URL}/forms/${id}/publish`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    return NextResponse.json({ error: error?.data?.message || "Failed to publish form" }, { status: 500 });
  }
}
