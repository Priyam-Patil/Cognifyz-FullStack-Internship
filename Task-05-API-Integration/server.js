import express from "express";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createTaskStore } from "./data/task-store.js";
import { taskRoutes, failure } from "./routes/tasks.js";
export function createApp({ store = createTaskStore() } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.use((req, res, next) => {
    res.set({
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "same-origin",
      "Content-Security-Policy":
        "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'",
    });
    next();
  });
  app.use(
    "/api",
    (req, res, next) => {
      res.set("Cache-Control", "no-store");
      next();
    },
    express.json({ limit: "16kb" }),
  );
  app.use("/api/tasks", taskRoutes(store));
  app.use("/api", (req, res) => failure(res, 404, "API route not found."));
  app.use(express.static(fileURLToPath(new URL("./public", import.meta.url))));
  app.use((req, res) => res.status(404).type("text").send("Page not found."));
  app.use((err, req, res, next) => {
    if (err instanceof URIError)
      return failure(res, 400, "Invalid URL encoding.");
    if (err.type === "entity.too.large")
      return failure(res, 413, "Request body exceeds the 16 KB limit.");
    if (err.type === "entity.parse.failed")
      return failure(res, 400, "Malformed JSON body.");
    if (err.status === 415)
      return failure(res, 400, "Unsupported JSON encoding or charset.");
    console.error("Unexpected server error:", err.message);
    return failure(res, 500, "Something went wrong. Please try again.");
  });
  return app;
}
if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const port = process.env.PORT || 3005;
  createApp().listen(port, () =>
    console.log(
      `Taskly is running at http://localhost:${port}. Data resets on restart.`,
    ),
  );
}
