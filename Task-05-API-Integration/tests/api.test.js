import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { createApp } from "../server.js";
import { createTaskStore } from "../data/task-store.js";
const payload = {
  title: "Example",
  description: "Details",
  category: "Work",
  priority: "Medium",
  status: "Pending",
  dueDate: "2026-12-10",
};
async function server(t, seed = false) {
  const listener = createApp({ store: createTaskStore({ seed }) }).listen(
    0,
    "127.0.0.1",
  );
  await once(listener, "listening");
  t.after(() => new Promise((resolve) => listener.close(resolve)));
  return async (path = "", method = "GET", body, raw = false, headers = {}) => {
    const response = await fetch(
      `http://127.0.0.1:${listener.address().port}/api${path}`,
      {
        method,
        headers: { "Content-Type": "application/json", ...headers },
        body:
          body === undefined ? undefined : raw ? body : JSON.stringify(body),
      },
    );
    const json = await response.json();
    assert.equal(typeof json.success, "boolean");
    if (!json.success) {
      assert.equal(typeof json.message, "string");
      assert.equal(typeof json.errors, "object");
      assert.equal("stack" in json, false);
    }
    return { status: response.status, ...json };
  };
}
test("HTTP CRUD lifecycle, UUID uniqueness, immutable identity and timestamps", async (t) => {
  const request = await server(t);
  assert.deepEqual((await request("/tasks")).data, []);
  const created = await request("/tasks", "POST", payload);
  assert.equal(created.status, 201);
  const task = created.data;
  assert.match(task.id, /^[\da-f-]{36}$/);
  const second = await request("/tasks", "POST", payload);
  assert.notEqual(second.data.id, task.id);
  const get = await request(`/tasks/${task.id}`);
  assert.equal(get.status, 200);
  assert.deepEqual(get.data, task);
  const updated = await request(`/tasks/${task.id}`, "PUT", {
    ...payload,
    title: "Edited",
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.data.title, "Edited");
  assert.equal(updated.data.id, task.id);
  assert.equal(updated.data.createdAt, task.createdAt);
  assert.ok(updated.data.updatedAt > task.updatedAt);
  const patch = await request(`/tasks/${task.id}/status`, "PATCH", {
    status: "Completed",
  });
  assert.equal(patch.status, 200);
  assert.equal(patch.data.status, "Completed");
  assert.equal(patch.data.title, "Edited");
  assert.ok(patch.data.updatedAt > updated.data.updatedAt);
  assert.equal(
    (await request(`/tasks/${task.id}/status`, "PATCH", { status: "Pending" }))
      .data.status,
    "Pending",
  );
  assert.equal((await request(`/tasks/${task.id}`, "DELETE")).status, 200);
  assert.equal((await request(`/tasks/${task.id}`)).status, 404);
  assert.equal((await request("/tasks")).data.length, 1);
});
test("HTTP rejects invalid payloads independently of the client", async (t) => {
  const request = await server(t);
  const task = (await request("/tasks", "POST", payload)).data;
  for (const value of [
    {},
    [],
    null,
    42,
    { ...payload, title: "" },
    { ...payload, title: "x".repeat(101) },
    { ...payload, description: 1 },
    { ...payload, priority: "Urgent" },
    { ...payload, status: "Done" },
    { ...payload, category: "Other" },
    { ...payload, dueDate: "2026-02-29" },
    { ...payload, dueDate: "2026-04-31" },
    { ...payload, id: randomUUID() },
  ]) {
    assert.equal((await request("/tasks", "POST", value)).status, 400);
    assert.equal(
      (await request(`/tasks/${task.id}`, "PUT", value)).status,
      400,
    );
  }
  for (const value of [
    { status: "Done" },
    {},
    { status: 4 },
    { status: "Completed", title: "injection" },
  ])
    assert.equal(
      (await request(`/tasks/${task.id}/status`, "PATCH", value)).status,
      400,
    );
  assert.equal((await request("/tasks", "POST")).status, 400);
  assert.equal(
    (
      await request("/tasks", "POST", payload, false, {
        "Content-Type": "text/plain",
      })
    ).status,
    400,
  );
  assert.equal(
    (await request("/tasks", "POST", '{"title":', true)).status,
    400,
  );
  assert.equal(
    (
      await request("/tasks", "POST", {
        ...payload,
        description: "x".repeat(17000),
      })
    ).status,
    413,
  );
  assert.equal((await request(`/tasks/${task.id}`)).data.title, "Example");
});
test("HTTP missing IDs, malformed IDs and unknown API routes", async (t) => {
  const request = await server(t);
  for (const [method, tail, body] of [
    ["GET", "", undefined],
    ["PUT", "", payload],
    ["PATCH", "/status", { status: "Completed" }],
    ["DELETE", "", undefined],
  ]) {
    assert.equal(
      (await request(`/tasks/${randomUUID()}${tail}`, method, body)).status,
      404,
    );
    assert.equal(
      (await request(`/tasks/bad-id${tail}`, method, body)).status,
      400,
    );
  }
  assert.equal((await request("/unknown")).status, 404);
  assert.equal((await request("/tasks/extra/path")).status, 404);
  assert.equal((await request("/tasks/%E0%A4%A")).status, 400);
});
test("unexpected server failures return a safe consistent JSON error", async (t) => {
  const brokenStore = {
    get tasks() {
      throw new Error("Private implementation details");
    },
  };
  const listener = createApp({ store: brokenStore }).listen(0, "127.0.0.1");
  await once(listener, "listening");
  t.after(() => new Promise((resolve) => listener.close(resolve)));
  const response = await fetch(
    `http://127.0.0.1:${listener.address().port}/api/tasks`,
  );
  const body = await response.json();
  assert.equal(response.status, 500);
  assert.deepEqual(body, {
    success: false,
    message: "Something went wrong. Please try again.",
    errors: {},
  });
});
test("fresh server stores restore seeds and discard mutations", async (t) => {
  const first = await server(t, true);
  const original = (await first("/tasks")).data;
  assert.equal(original.length, 4);
  await first("/tasks", "POST", payload);
  await first(`/tasks/${original[0].id}`, "DELETE");
  const second = await server(t, true);
  const reset = (await second("/tasks")).data;
  assert.deepEqual(
    reset.map((x) => x.title),
    original.map((x) => x.title),
  );
  assert.notEqual(reset[0].id, original[0].id);
});
