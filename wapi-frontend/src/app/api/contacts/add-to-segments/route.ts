import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
const PUBLIC_API_URL = "http://127.0.0.1:5000/api";
import { authoption } from "../../auth/[...nextauth]/authOption";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authoption);
    const token = session?.accessToken as string | undefined;
    const body = await request.json();

    const response = await fetch(`${PUBLIC_API_URL}/contacts/add-to-segments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error bulk adding contacts to segments:", error);
    return NextResponse.json(
      { success: false, message: "Failed to perform bulk operation" },
      { status: 500 },
    );
  }
}
