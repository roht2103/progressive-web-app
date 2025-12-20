import express from "express";
import cors from "cors";
import {
  ensureUserExists,
  getUserByUuid,
  updateUserTasks,
  getUserTasks,
  updateTaskStatus,
  addUserTask,
  deleteTask,
} from "./user";

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Backend server is running" });
});

// User routes
app.post("/api/users", async (req, res) => {
  try {
    const { uuid, username } = req.body;
    if (!uuid) {
      return res.status(400).json({ error: "UUID is required" });
    }
    const user = await ensureUserExists(uuid, username || "Anonymous");
    res.json(user);
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({ error: "Failed to create user" });
  }
});

app.get("/api/users/:uuid", async (req, res) => {
  try {
    const user = await getUserByUuid(req.params.uuid);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  } catch (error) {
    console.error("Error getting user:", error);
    res.status(500).json({ error: "Failed to get user" });
  }
});

// Task routes
app.get("/api/users/:uuid/tasks", async (req, res) => {
  try {
    const tasks = await getUserTasks(req.params.uuid);
    res.json(tasks);
  } catch (error) {
    console.error("Error getting tasks:", error);
    res.status(500).json({ error: "Failed to get tasks" });
  }
});

app.post("/api/users/:uuid/tasks", async (req, res) => {
  try {
    const { uuid } = req.params;
    const { task } = req.body;

    if (!task) {
      return res.status(400).json({ error: "Task is required" });
    }

    await addUserTask(uuid, task);
    res.json({ success: true, message: "Task added successfully" });
  } catch (error) {
    console.error("Error adding task:", error);
    res.status(500).json({ error: "Failed to add task" });
  }
});

app.put("/api/users/:uuid/tasks", async (req, res) => {
  try {
    const { tasks } = req.body;
    if (!Array.isArray(tasks)) {
      return res.status(400).json({ error: "Tasks must be an array" });
    }
    await updateUserTasks(req.params.uuid, tasks);
    res.json({ success: true, message: "Tasks updated successfully" });
  } catch (error) {
    console.error("Error updating tasks:", error);
    res.status(500).json({ error: "Failed to update tasks" });
  }
});

app.patch("/api/users/:uuid/tasks/:taskId/status", async (req, res) => {
  try {
    const { uuid, taskId } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: "Status is required" });
    }

    await updateTaskStatus(uuid, Number(taskId), status);
    res.json({ success: true, message: "Task status updated successfully" });
  } catch (error) {
    console.error("Error updating task status:", error);
    res.status(500).json({ error: "Failed to update task status" });
  }
});

app.delete("/api/users/:uuid/tasks/:taskId", async (req, res) => {
  try {
    const { uuid, taskId } = req.params;
    await deleteTask(uuid, Number(taskId));
    res.json({ success: true, message: "Task deleted successfully" });
  } catch (error) {
    console.error("Error deleting task:", error);
    res.status(500).json({ error: "Failed to delete task" });
  }
});


app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
});
