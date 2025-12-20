import { NextRequest, NextResponse } from "next/server";
import { deleteTask } from "@/server/user";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ uuid: string; taskId: string }> }
) {
  try {
    const { uuid, taskId } = await params;
    await deleteTask(uuid, Number(taskId));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting task:", error);
    return NextResponse.json(
      { error: "Failed to delete task" },
      { status: 500 }
    );
  }
}
