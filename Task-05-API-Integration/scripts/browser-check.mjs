// Actual Chromium browser verification. Starts and stops its own preview server.
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const base = "http://127.0.0.1:3005";
let server, browser;
let passed = false;
const checks = [],
  network = [],
  issues = [],
  contrasts = [],
  accessibility = [];
const record = (name) => {
  checks.push(name);
  console.log(`PASS ${name}`);
};
async function start() {
  server = spawn(process.execPath, ["server.js"], {
    env: { ...process.env, PORT: "3005" },
    stdio: "pipe",
  });
  await new Promise((resolve, reject) => {
    server.stdout.once("data", resolve);
    server.once("error", reject);
    server.once("exit", (code) => reject(new Error(`Server exited ${code}`)));
  });
}
async function stop() {
  if (server && server.exitCode === null)
    await new Promise((resolve) => {
      server.once("exit", resolve);
      server.kill();
    });
}
function ratio(a, b) {
  const lum = (hex) => {
    const channels = hex
      .match(/\w\w/g)
      .map((x) => parseInt(x, 16) / 255)
      .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  };
  const x = lum(a.replace("#", "")),
    y = lum(b.replace("#", ""));
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
try {
  await mkdir("docs/screenshots", { recursive: true });
  await start();
  browser = await chromium.launch({ channel: "msedge", headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1100 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  page.on("pageerror", (error) => issues.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") issues.push(message.text());
  });
  page.on("response", async (response) => {
    if (response.url().includes("/api/"))
      network.push({
        method: response.request().method(),
        status: response.status(),
        path: new URL(response.url()).pathname,
        body: await response.json().catch(() => null),
      });
    else if (response.status() >= 400)
      issues.push(`Asset ${response.status()}: ${response.url()}`);
  });
  await page.goto(base);
  await page.locator(".task-card").first().waitFor();
  assert.equal(await page.locator(".task-card").count(), 4);
  assert.equal(await page.locator("#progress").getAttribute("max"), "100");
  assert.equal(
    await page.locator("#progress").evaluate((node) => node.value),
    25,
  );
  assert.equal(
    await page.locator("footer").textContent(),
    "Taskly — Task Management System",
  );
  record("Initial API data and dashboard counts");
  await page.getByRole("button", { name: "New task", exact: true }).click();
  await page.getByRole("button", { name: "Create task", exact: true }).click();
  await page.locator('#title[aria-invalid="true"]').waitFor();
  record("Invalid form submission displays and focuses title error");
  await page.locator("#title").fill("Browser verification task");
  await page.locator("#description").fill("A fictional browser test task");
  await page.locator("#dueDate").fill("2026-12-12");
  await page.locator("#priority").selectOption("High");
  await page.getByRole("button", { name: "Create task", exact: true }).click();
  await page
    .getByRole("heading", { name: "Browser verification task", exact: true })
    .waitFor();
  assert.equal(await page.locator("#total-count").textContent(), "5");
  assert.equal(
    await page.evaluate(() => document.activeElement.id),
    "add-task",
  );
  record("POST creates a task and refreshes counts");
  await page
    .getByRole("button", {
      name: "Edit Browser verification task",
      exact: true,
    })
    .click();
  await page.locator("#title").fill("Updated browser task");
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await page
    .getByRole("heading", { name: "Updated browser task", exact: true })
    .waitFor();
  record("PUT edits and reloads server data");
  assert.equal(
    await page.evaluate(() => document.activeElement.id),
    "add-task",
  );
  await page
    .getByRole("button", {
      name: "Pending. Mark Updated browser task as completed",
      exact: true,
    })
    .click();
  await page
    .getByRole("button", {
      name: "Completed. Mark Updated browser task as pending",
      exact: true,
    })
    .waitFor();
  assert.equal(await page.locator("#completed-count").textContent(), "2");
  await page
    .getByRole("button", {
      name: "Completed. Mark Updated browser task as pending",
      exact: true,
    })
    .click();
  await page
    .getByRole("button", {
      name: "Pending. Mark Updated browser task as completed",
      exact: true,
    })
    .waitFor();
  assert.equal(await page.locator("#completed-count").textContent(), "1");
  record("PATCH toggles both statuses and updates counts");
  await page.reload();
  await page
    .getByRole("heading", { name: "Updated browser task", exact: true })
    .waitFor();
  record("Browser refresh reloads current server state");
  await page.locator("#search").fill("fictional browser");
  assert.equal(await page.locator(".task-card").count(), 1);
  await page.locator("#priority-filter").selectOption("Low");
  await page.locator("#empty").waitFor();
  assert.equal(await page.locator(".task-card").count(), 0);
  await page
    .getByRole("button", { name: "Clear filters", exact: true })
    .click();
  await page.locator("#status-filter").selectOption("Completed");
  assert.equal(await page.locator(".task-card").count(), 1);
  await page.locator("#status-filter").selectOption("");
  await page.locator("#sort").selectOption("due");
  assert.equal(
    await page.locator(".task-card h3").first().textContent(),
    "Updated browser task",
  );
  await page.locator("#sort").selectOption("oldest");
  assert.equal(
    await page.locator(".task-card h3").first().textContent(),
    "Plan a weekend reading session",
  );
  record(
    "Search by description, status and priority filters, empty matches, due-date and creation sorting",
  );
  await page
    .getByRole("button", { name: "Delete Updated browser task", exact: true })
    .click();
  await page.getByRole("button", { name: "Keep task", exact: true }).click();
  assert.equal(await page.locator(".task-card").count(), 5);
  await page
    .getByRole("button", { name: "Delete Updated browser task", exact: true })
    .click();
  await page.getByRole("button", { name: "Delete task", exact: true }).click();
  await page
    .getByRole("heading", { name: "Updated browser task", exact: true })
    .waitFor({ state: "detached" });
  assert.equal(await page.locator("#total-count").textContent(), "4");
  record("Delete cancellation and confirmed DELETE");
  await page.getByRole("button", { name: "New task", exact: true }).click();
  await page.keyboard.press("Escape");
  assert.equal(
    await page.locator("#task-dialog").evaluate((d) => d.open),
    false,
  );
  assert.equal(
    await page.evaluate(() => document.activeElement.id),
    "add-task",
  );
  await page.keyboard.press("Enter");
  await page.keyboard.press("Shift+Tab");
  assert.equal(
    await page.evaluate(() =>
      document.activeElement.getAttribute("aria-label"),
    ),
    "Close task form",
  );
  await page.keyboard.press("Shift+Tab");
  assert.equal(
    await page.evaluate(() => document.activeElement.id),
    "save-task",
  );
  await page.keyboard.press("Tab");
  assert.equal(
    await page.evaluate(() =>
      document.activeElement.getAttribute("aria-label"),
    ),
    "Close task form",
  );
  await page.keyboard.press("Escape");
  record(
    "Keyboard opening, dialog focus containment, Escape and focus restoration",
  );
  await page.route("**/api/tasks", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 700));
    await route.continue();
  });
  await page.getByRole("button", { name: "Refresh", exact: false }).click();
  await page.locator("#loading").waitFor();
  assert.equal(await page.locator("#refresh").isDisabled(), true);
  await page.locator("#loading").waitFor({ state: "hidden" });
  await page.unroute("**/api/tasks");
  record("Loading indicator and duplicate-request prevention");
  const issueBaseline = issues.length;
  await page.route("**/api/tasks", (route) => route.abort());
  await page.getByRole("button", { name: "Refresh", exact: false }).click();
  await page.locator("#fetch-error").waitFor();
  assert.equal(await page.locator(".task-card").count(), 4);
  await page.getByRole("button", { name: "New task", exact: true }).click();
  await page.locator("#title").fill("Preserved after failure");
  await page.getByRole("button", { name: "Create task", exact: true }).click();
  await page.locator("#form-error").waitFor();
  assert.equal(
    await page.locator("#title").inputValue(),
    "Preserved after failure",
  );
  assert.equal(await page.locator("#total-count").textContent(), "4");
  await page.keyboard.press("Escape");
  await page.unroute("**/api/tasks");
  await page.getByRole("button", { name: "Try again", exact: true }).click();
  await page.locator("#fetch-error").waitFor({ state: "hidden" });
  record("Network failure, preserved form and task state, retry recovery");
  issues.splice(issueBaseline); // Expected ERR_FAILED messages from the deliberately aborted requests.
  await page.route("**/api/tasks", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ success: true, data: [] }),
    }),
  );
  await page.getByRole("button", { name: "Refresh", exact: false }).click();
  await page.locator("#empty").waitFor();
  assert.equal(await page.locator("#total-count").textContent(), "0");
  assert.equal(
    await page.evaluate(() => {
      const footer = document.querySelector("footer").getBoundingClientRect();
      const main = document.querySelector("main").getBoundingClientRect();
      return footer.top >= main.bottom && footer.bottom >= innerHeight - 1;
    }),
    true,
    "Footer stays below content and at the bottom of a short page",
  );
  await page.unroute("**/api/tasks");
  await page.getByRole("button", { name: "Refresh", exact: false }).click();
  await page.locator(".task-card").first().waitFor();
  record("Empty workspace (controlled API response)");
  const rejectedBaseline = issues.length;
  await page.route("**/api/tasks/**", (route) => {
    if (["PUT", "PATCH", "DELETE"].includes(route.request().method())) {
      return route.fulfill({
        status: 400,
        contentType: "application/json",
        body: JSON.stringify({
          success: false,
          message: "Deliberate verification rejection.",
          errors: {},
        }),
      });
    }
    return route.continue();
  });
  await page
    .getByRole("button", {
      name: "Edit Shape the next product release",
      exact: true,
    })
    .click();
  await page.locator("#title").fill("This edit must fail");
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await page.locator("#form-error").waitFor();
  assert.equal(
    await page.locator("#title").inputValue(),
    "This edit must fail",
  );
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", {
      name: "Pending. Mark Shape the next product release as completed",
      exact: true,
    })
    .click();
  await page
    .locator("#notification")
    .filter({ hasText: "Deliberate verification rejection." })
    .waitFor();
  assert.equal(await page.locator("#completed-count").textContent(), "1");
  await page
    .getByRole("button", {
      name: "Delete Shape the next product release",
      exact: true,
    })
    .click();
  await page.getByRole("button", { name: "Delete task", exact: true }).click();
  await page.locator("#delete-error").waitFor();
  await page.getByRole("button", { name: "Keep task", exact: true }).click();
  assert.equal(await page.locator(".task-card").count(), 4);
  await page
    .getByRole("heading", {
      name: "Shape the next product release",
      exact: true,
    })
    .waitFor();
  await page.unroute("**/api/tasks/**");
  issues.splice(rejectedBaseline); // Expected HTTP 400 logs from deliberately rejected mutations.
  record(
    "Rejected PUT, PATCH and DELETE preserve rendered state and editable values",
  );

  await page.getByRole("button", { name: "New task", exact: true }).click();
  const literalTitle = "<img src=x onerror=alert(1)>";
  await page.locator("#title").fill(literalTitle);
  await page.getByRole("button", { name: "Create task", exact: true }).click();
  await page
    .getByRole("heading", { name: literalTitle, exact: true })
    .waitFor();
  assert.equal(
    await page.locator("#task-list img, #task-list script").count(),
    0,
  );
  await page
    .getByRole("button", { name: `Delete ${literalTitle}`, exact: true })
    .click();
  await page.getByRole("button", { name: "Delete task", exact: true }).click();
  await page
    .getByRole("heading", { name: literalTitle, exact: true })
    .waitFor({ state: "detached" });
  record("HTML-like task input renders as literal safe text");

  const offlineBaseline = issues.length;
  await stop();
  await page.getByRole("button", { name: "Refresh", exact: false }).click();
  await page.locator("#fetch-error").waitFor();
  assert.equal(await page.locator(".task-card").count(), 4);
  await start();
  await page.getByRole("button", { name: "Try again", exact: true }).click();
  await page.locator("#fetch-error").waitFor({ state: "hidden" });
  issues.splice(offlineBaseline); // Expected connection refusal while the real server was stopped.
  record(
    "Actual stopped-server connection failure and successful restart/retry",
  );
  const before = (await (await fetch(`${base}/api/tasks`)).json()).data;
  await fetch(`${base}/api/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: "Restart sentinel",
      category: "Work",
      priority: "Low",
      status: "Pending",
    }),
  });
  await stop();
  await start();
  await page.reload();
  await page.locator(".task-card").first().waitFor();
  assert.equal(await page.locator(".task-card").count(), 4);
  const after = (await (await fetch(`${base}/api/tasks`)).json()).data;
  assert.notEqual(before[0].id, after[0].id);
  record(
    "Actual process restart restores demonstration tasks and clears mutations",
  );
  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: width < 500 ? 900 : 1100 });
    await page.locator("h1").click();
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
      `overflow ${width}`,
    );
    assert.equal(
      await page.evaluate(() => {
        const footer = document.querySelector("footer").getBoundingClientRect();
        const main = document.querySelector("main").getBoundingClientRect();
        return footer.top >= main.bottom;
      }),
      true,
      `Footer does not overlap content at ${width}px`,
    );
    await page.screenshot({
      path: `docs/screenshots/taskly-${width}.png`,
      fullPage: true,
    });
    const dashboardAudit = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    accessibility.push({
      width,
      surface: "dashboard",
      violations: dashboardAudit.violations,
    });
    assert.deepEqual(
      dashboardAudit.violations,
      [],
      `Dashboard accessibility ${width}`,
    );
    await page.getByRole("button", { name: "New task", exact: true }).click();
    const bounds = await page.locator("#task-dialog").boundingBox();
    assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= width);
    const dialogAudit = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    accessibility.push({
      width,
      surface: "task dialog",
      violations: dialogAudit.violations,
    });
    assert.deepEqual(
      dialogAudit.violations,
      [],
      `Dialog accessibility ${width}`,
    );
    if (width === 390)
      await page.screenshot({ path: "docs/screenshots/taskly-dialog-390.png" });
    await page.locator("#save-task").scrollIntoViewIfNeeded();
    assert.equal(await page.locator("#save-task").isVisible(), true);
    await page.keyboard.press("Escape");
    await page
      .getByRole("button", {
        name: "Delete Shape the next product release",
        exact: true,
      })
      .click();
    const deleteBounds = await page.locator("#delete-dialog").boundingBox();
    assert.ok(
      deleteBounds.x >= 0 && deleteBounds.x + deleteBounds.width <= width,
    );
    const deleteAudit = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    accessibility.push({
      width,
      surface: "delete dialog",
      violations: deleteAudit.violations,
    });
    assert.deepEqual(
      deleteAudit.violations,
      [],
      `Delete dialog accessibility ${width}`,
    );
    await page.getByRole("button", { name: "Keep task", exact: true }).click();
    record(`${width}px dashboard without overflow and usable task dialog`);
  }
  // Text, buttons and semantic states use these measured WCAG ratios.
  for (const [name, fg, bg] of [
    ["Headings", "#0F172A", "#FFFFFF"],
    ["Secondary on page", "#5B6B82", "#F4F8FC"],
    ["Secondary on cards", "#64748B", "#FFFFFF"],
    ["Primary button", "#FFFFFF", "#0369A1"],
    ["Hover button", "#FFFFFF", "#075985"],
    ["Success", "#047857", "#ECFDF5"],
    ["Pending", "#B45309", "#FFF7ED"],
    ["Delete button", "#FFFFFF", "#DC2626"],
    ["Blue tag", "#0369A1", "#F0F9FF"],
  ]) {
    const value = ratio(fg, bg);
    assert.ok(value >= 4.5, `${name} contrast ${value}`);
    contrasts.push({
      name,
      foreground: fg,
      background: bg,
      ratio: Number(value.toFixed(2)),
    });
  }
  record("Measured text contrast meets 4.5:1 for all listed color pairs");
  const controlRatio = ratio("#7B8DA5", "#FFFFFF");
  assert.ok(controlRatio >= 3);
  contrasts.push({
    name: "Form control borders",
    foreground: "#7B8DA5",
    background: "#FFFFFF",
    ratio: Number(controlRatio.toFixed(2)),
    required: 3,
  });
  record("Measured form control boundary contrast meets 3:1");
  assert.deepEqual(issues, []);
  record("No unexpected browser console errors or failed assets");
  assert.ok(
    ["GET", "POST", "PUT", "PATCH", "DELETE"].every((method) =>
      network.some((item) => item.method === method && item.status < 300),
    ),
  );
  record("Browser Network captured all CRUD HTTP methods and JSON responses");
  assert.equal(
    (await context.request.get(`${base}/assets/favicon.svg`)).status(),
    200,
  );
  for (const href of await page
    .locator("a")
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")))) {
    if (href.startsWith("#")) assert.equal(await page.locator(href).count(), 1);
    else
      assert.equal((await context.request.get(`${base}${href}`)).status(), 200);
  }
  record("Local favicon and every visible link resolve");
  passed = true;
} finally {
  await browser?.close();
  await stop();
  await writeFile(
    "docs/browser-results.json",
    JSON.stringify(
      {
        passed,
        completedAt: new Date().toISOString(),
        node: process.version,
        browser: browser?.version(),
        checks,
        issues,
        contrasts,
        accessibility,
        network,
      },
      null,
      2,
    ),
  );
}
