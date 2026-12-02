import test from "node:test";
import assert from "node:assert/strict";
import { validateTask, validDate, validId } from "../lib/validation.js";
const task = {
  title: "  A task  ",
  description: " Details ",
  category: "Work",
  priority: "High",
  status: "Pending",
  dueDate: "2028-02-29",
};
test("normalizes text and allows optional fields", () => {
  const result = validateTask(task);
  assert.deepEqual(result.errors, {});
  assert.equal(result.value.title, "A task");
  assert.equal(result.value.description, "Details");
  const { description, dueDate, ...required } = task;
  assert.deepEqual(validateTask(required).errors, {});
});
test("rejects missing, wrong-type, unknown and out-of-range fields", () => {
  for (const body of [null, [], "text", 42, undefined])
    assert.ok(validateTask(body).errors.body);
  for (const [field, value] of [
    ["title", " "],
    ["title", 4],
    ["title", "x".repeat(101)],
    ["description", {}],
    ["description", "x".repeat(1001)],
    ["category", "Other"],
    ["priority", "Urgent"],
    ["status", "Done"],
    ["dueDate", null],
    ["dueDate", "2026-02-30"],
  ])
    assert.ok(validateTask({ ...task, [field]: value }).errors[field]);
  for (const field of ["title", "category", "priority", "status"]) {
    const body = { ...task };
    delete body[field];
    assert.ok(validateTask(body).errors[field]);
  }
  assert.ok(validateTask({ ...task, id: "injected" }).errors.body);
});
test("calendar dates and UUIDs are strict", () => {
  for (const date of ["2024-02-29", "2026-12-31", "0001-01-01"])
    assert.equal(validDate(date), true);
  for (const date of [
    "2025-02-29",
    "2026-04-31",
    "0000-01-01",
    "2026-13-01",
    "26-01-01",
    12,
  ])
    assert.equal(validDate(date), false);
  assert.equal(validId("232f3a10-9e8a-43b4-b342-a4c2caa36ca1"), true);
  assert.equal(validId("abc"), false);
});
test("status patch accepts only a status property", () => {
  assert.deepEqual(validateTask({ status: "Completed" }, true).errors, {});
  assert.ok(validateTask({ status: "Done" }, true).errors.status);
  assert.ok(validateTask({ status: "Pending", title: "no" }, true).errors.body);
});
