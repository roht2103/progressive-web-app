import { NextRequest, NextResponse } from "next/server";
import { getUserTasks, addUserTask } from "@/server/user";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ uuid: string }> }
) {
  try {
    const { uuid } = await params;
    const tasks = await getUserTasks(uuid);
    return NextResponse.json(tasks);
  } catch (error) {
    console.error("Error getting tasks:", error);
    return NextResponse.json({ error: "Failed to get tasks" }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ uuid: string }> }
) {
  try {
    const { uuid } = await params;
    const body = await request.json();
    const { task } = body;

    if (!task) {
      return NextResponse.json({ error: "Task is required" }, { status: 400 });
    }

    await addUserTask(uuid, task);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error adding task:", error);
    return NextResponse.json({ error: "Failed to add task" }, { status: 500 });
  }
}
