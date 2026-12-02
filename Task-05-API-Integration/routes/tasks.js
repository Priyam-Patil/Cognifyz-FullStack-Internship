import { Router } from "express";
import { randomUUID } from "node:crypto";
import { validId, validateTask } from "../lib/validation.js";
export const failure = (res, status, message, errors = {}) =>
  res.status(status).json({ success: false, message, errors });
export function taskRoutes(store) {
  const router = Router();
  router.get("/", (req, res) => res.json({ success: true, data: store.tasks }));
  router.param("id", (req, res, next, id) => {
    if (!validId(id)) return failure(res, 400, "Invalid task ID.");
    req.task = store.tasks.find((task) => task.id === id);
    if (!req.task) return failure(res, 404, "Task not found.");
    next();
  });
  const validate = (req, res, next) => {
    if (!req.is("application/json"))
      return failure(res, 400, "Use an application/json request body.");
    const result = validateTask(req.body, req.method === "PATCH");
    if (Object.keys(result.errors).length)
      return failure(res, 400, "Please check the task details.", result.errors);
    req.value = result.value;
    next();
  };
  router.get("/:id", (req, res) => res.json({ success: true, data: req.task }));
  router.post("/", validate, (req, res) => {
    const now = new Date().toISOString();
    const task = {
      ...req.value,
      id: randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    store.tasks.push(task);
    res
      .location(`/api/tasks/${task.id}`)
      .status(201)
      .json({ success: true, data: task });
  });
  const update = (req, res) => {
    Object.assign(req.task, req.value, {
      updatedAt: new Date(
        Math.max(Date.now(), Date.parse(req.task.updatedAt) + 1),
      ).toISOString(),
    });
    res.json({ success: true, data: req.task });
  };
  router.put("/:id", validate, update);
  router.patch("/:id/status", validate, update);
  router.delete("/:id", (req, res) => {
    store.tasks.splice(store.tasks.indexOf(req.task), 1);
    res.json({
      success: true,
      data: { id: req.task.id },
      message: "Task deleted.",
    });
  });
  return router;
}
