import { NextRequest, NextResponse } from "next/server";
import { updateTaskStatus } from "@/server/user";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ uuid: string; taskId: string }> }
) {
  try {
    const { uuid, taskId } = await params;
    const body = await request.json();
    const { status } = body;

    if (!status) {
      return NextResponse.json(
        { error: "Status is required" },
        { status: 400 }
      );
    }

    await updateTaskStatus(uuid, Number(taskId), status);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating task status:", error);
    return NextResponse.json(
      { error: "Failed to update task status" },
      { status: 500 }
    );
  }
}
