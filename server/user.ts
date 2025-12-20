import { db } from "./db/server"; // fixed path
import { users } from "./db/schema";
import { eq } from "drizzle-orm";

export async function ensureUserExists(userUuid: string, username: string) {
  console.log("Ensuring user exists...");
  console.log("User UUID:", userUuid);
  console.log("Username:", username);
  try {
    // Check if user already exists
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.uuid, userUuid))
      .limit(1);

    console.log("Existing user:", existingUser);

    if (existingUser.length > 0) {
      return existingUser[0];
    }

    console.log("User does not exist, creating new user...");

    // Create new user with ON CONFLICT handling
    const newUser = await db
      .insert(users)
      .values({
        uuid: userUuid,
        username: username || "Anonymous", // better default
      })
      .onConflictDoNothing() // handles race conditions cleanly
      .returning();

    console.log("New user created:", newUser);
    // If conflict occurred, fetch the existing user
    if (newUser.length === 0) {
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.uuid, userUuid))
        .limit(1);
      return user;
    }

    return newUser[0];
  } catch (error) {
    console.error("Error ensuring user exists:", error);
    throw new Error("Failed to create or find user");
  }
}

export async function getUserByUuid(uuid: string) {
  try {
    const user = await db
      .select()
      .from(users)
      .where(eq(users.uuid, uuid))
      .limit(1);

    return user.length > 0 ? user[0] : null;
  } catch (error) {
    console.error("Error getting user:", error);
    return null;
  }
}

export async function updateUserTasks(
  uuid: string,
  tasks: Record<string, unknown>[]
) {
  try {
    await db.update(users).set({ tasks: tasks }).where(eq(users.uuid, uuid));
  } catch (error) {
    console.error("Error updating user tasks:", error);
  }
}

export async function addUserTask(uuid: string, task: Record<string, unknown>) {
  try {
    const user = await getUserByUuid(uuid);
    if (!user) {
      throw new Error("User not found");
    }
    console.log("User found:", user);
    console.log("Current tasks before adding:", user.tasks);
    console.log("Adding new task:", task);
    const tasks = user.tasks as Array<Record<string, unknown>>;
    tasks.push(task);
    await updateUserTasks(uuid, tasks);
  } catch (error) {
    console.error("Error adding user task:", error);
    throw error;
  }
}

export async function updateTaskStatus(
  uuid: string,
  taskId: number,
  status: string
) {
  try {
    const user = await getUserByUuid(uuid);
    if (!user) {
      throw new Error("User not found");
    }

    console.log("Current tasks:", user.tasks);
    console.log("Looking for task ID:", taskId, "Type:", typeof taskId);
    console.log("New status:", status);

    const tasks = user.tasks as Array<Record<string, any>>;

    const updatedTasks = tasks.map((task) => {
      // Handle both 'id' and 'uuid' properties for flexibility
      const taskIdentifier = task.id || task.uuid;
      console.log(
        "Comparing task identifier:",
        taskIdentifier,
        "Type:",
        typeof taskIdentifier,
        "with taskId:",
        taskId
      );
      if (taskIdentifier == taskId) {
        // Using == to handle type coercion
        console.log("Match found! Updating task");
        return { ...task, status: status, completed: status === "completed" };
      }
      return task;
    });

    console.log("Updated tasks:", updatedTasks);
    await updateUserTasks(uuid, updatedTasks);
  } catch (error) {
    console.error("Error updating task status:", error);
    throw error;
  }
}

export async function getUserTasks(uuid: string) {
  try {
    const user = await getUserByUuid(uuid);
    return user ? (user.tasks as Record<string, unknown>[]) : [];
  } catch (error) {
    console.error("Error getting user tasks:", error);
    return [];
  }
}

export const deleteTask = async (uuid: string, taskId: number) => {
  try{
    const user = await getUserByUuid(uuid);
    console.log("User found:", user?.username);
    if (!user) {
      throw new Error("User not found");
    }
    const tasks = user.tasks as Array<Record<string, unknown>>;
    let updatedTasks = tasks.filter((task) => {
      if (taskId == task.id){
        console.log("Deleting task:", task);
      }
    });
    console.log("deleted taskId:", taskId);
    updatedTasks = tasks.filter((task) => taskId != task.id);
    await updateUserTasks(uuid, updatedTasks);
  } catch (error) {
    console.error("Error deleting task:", error);
    throw error;
  }
}