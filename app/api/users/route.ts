import { NextRequest, NextResponse } from "next/server";
import { ensureUserExists } from "@/server/user";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { uuid, username } = body;

    if (!uuid) {
      return NextResponse.json({ error: "UUID is required" }, { status: 400 });
    }

    const user = await ensureUserExists(uuid, username || "Anonymous");
    return NextResponse.json(user);
  } catch (error) {
    console.error("Error creating user:", error);
    return NextResponse.json(
      { error: "Failed to create user" },
      { status: 500 }
    );
  }
}
