import { api } from "./api.js";
const $ = (id) => document.getElementById(id);
const form = $("task-form");
let tasks = [],
  loaded = false,
  busy = false,
  restoreAfterRequest = false,
  editingId = null,
  deletingId = null,
  notificationTimer;
const fields = [
  "title",
  "description",
  "category",
  "priority",
  "status",
  "dueDate",
];
const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};
function notify(message, error = false) {
  clearTimeout(notificationTimer);
  $("notification").textContent = message;
  $("notification").classList.toggle("error", error);
  $("notification").hidden = false;
  notificationTimer = setTimeout(
    () => {
      $("notification").hidden = true;
    },
    error ? 9000 : 4500,
  );
}
function setBusy(value) {
  busy = value;
  document.querySelectorAll("button").forEach((button) => {
    button.disabled = value;
  });
  $("task-list").setAttribute("aria-busy", String(value));
  // Lock dialog fields during requests; failures leave their values intact.
  fields.forEach((name) => {
    form.elements[name].disabled = value;
  });
  if (!value && restoreAfterRequest) {
    restoreAfterRequest = false;
    $("add-task").focus();
  }
}
function resetFilters() {
  $("search").value = "";
  $("status-filter").value = "";
  $("priority-filter").value = "";
  $("sort").value = "newest";
  render();
}
function render() {
  const completed = tasks.filter((task) => task.status === "Completed").length;
  const percent = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;
  $("total-count").textContent = tasks.length;
  $("pending-count").textContent = tasks.length - completed;
  $("completed-count").textContent = completed;
  $("progress-count").textContent = `${percent}%`;
  $("progress").value = percent;
  $("progress").textContent = `${percent}%`;
  $("progress-caption").textContent =
    `${completed} of ${tasks.length} tasks completed`;
  const query = $("search").value.trim().toLowerCase();
  const filtered = tasks.filter(
    (task) =>
      `${task.title} ${task.description}`.toLowerCase().includes(query) &&
      (!$("status-filter").value || task.status === $("status-filter").value) &&
      (!$("priority-filter").value ||
        task.priority === $("priority-filter").value),
  );
  filtered.sort((a, b) => {
    if ($("sort").value === "due")
      return (
        (a.dueDate || "9999-99-99").localeCompare(b.dueDate || "9999-99-99") ||
        b.createdAt.localeCompare(a.createdAt)
      );
    return $("sort").value === "oldest"
      ? a.createdAt.localeCompare(b.createdAt)
      : b.createdAt.localeCompare(a.createdAt);
  });
  $("visible-count").textContent = filtered.length;
  $("task-list").replaceChildren(...filtered.map(taskCard));
  $("empty").hidden = !loaded || filtered.length > 0;
  const hasFilters = Boolean(
    query || $("status-filter").value || $("priority-filter").value,
  );
  $("empty-title").textContent = hasFilters
    ? "No matching tasks"
    : "A fresh start awaits";
  $("empty-text").textContent = hasFilters
    ? "Try a different search or clear your filters."
    : "Create your first task and give your day a little direction.";
  $("empty-action").textContent = hasFilters
    ? "Clear filters"
    : "Create a task";
  $("empty-action").onclick = hasFilters ? resetFilters : () => openTask();
}
function taskCard(task) {
  const card = el(
    "article",
    `task-card${task.status === "Completed" ? " completed" : ""}`,
  );
  card.dataset.id = task.id;
  const top = el("div", "card-top");
  top.append(
    el("span", "category", task.category),
    el(
      "span",
      `priority ${task.priority.toLowerCase()}`,
      `${{ High: "↑", Medium: "–", Low: "↓" }[task.priority]} ${task.priority} priority`,
    ),
  );
  const heading = el("h3", "", task.title);
  const description = el(
    "p",
    "task-description",
    task.description || "No description added.",
  );
  const date = el(
    "p",
    "task-date",
    task.dueDate
      ? `Due ${new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${task.dueDate}T00:00:00Z`))}`
      : "No due date",
  );
  const bottom = el("div", "card-bottom");
  const toggle = el(
    "button",
    "status-button",
    `${task.status === "Completed" ? "✓" : "◷"} ${task.status}`,
  );
  toggle.setAttribute(
    "aria-label",
    `${task.status}. Mark ${task.title} as ${task.status === "Completed" ? "pending" : "completed"}`,
  );
  toggle.setAttribute("aria-pressed", String(task.status === "Completed"));
  toggle.onclick = () => changeStatus(task);
  const actions = el("div", "actions");
  const edit = el("button", "icon-button", "✎");
  edit.setAttribute("aria-label", `Edit ${task.title}`);
  edit.title = "Edit task";
  edit.onclick = () => openTask(task);
  const remove = el("button", "icon-button delete-button", "×");
  remove.setAttribute("aria-label", `Delete ${task.title}`);
  remove.title = "Delete task";
  remove.onclick = () => {
    deletingId = task.id;
    $("delete-description").textContent =
      `“${task.title}” will be removed from your workspace.`;
    $("delete-error").hidden = true;
    $("delete-dialog").showModal();
  };
  actions.append(edit, remove);
  bottom.append(toggle, actions);
  card.append(top, heading, description, date, bottom);
  return card;
}
async function loadTasks() {
  $("loading").hidden = false;
  $("fetch-error").hidden = true;
  $("empty").hidden = true;
  try {
    tasks = await api.all();
    loaded = true;
    render();
    return true;
  } catch (error) {
    $("fetch-error-text").textContent =
      `${error.message}${loaded ? " Displayed tasks may be out of date." : ""}`;
    $("fetch-error").hidden = false;
    return false;
  } finally {
    $("loading").hidden = true;
  }
}
async function refresh() {
  if (busy) return;
  setBusy(true);
  await loadTasks();
  setBusy(false);
}
function clearErrors() {
  $("form-error").hidden = true;
  fields.forEach((name) => {
    $(`${name}-error`).textContent = "";
    form.elements[name].removeAttribute("aria-invalid");
    form.elements[name].setAttribute("aria-describedby", `${name}-error`);
  });
}
function showErrors(errors, message) {
  let first;
  fields.forEach((name) => {
    if (errors[name]) {
      $(`${name}-error`).textContent = errors[name];
      form.elements[name].setAttribute("aria-invalid", "true");
      first ||= form.elements[name];
    }
  });
  $("form-error").textContent = message;
  $("form-error").hidden = false;
  first?.focus();
}
function validate(value) {
  const errors = {};
  if (!value.title || value.title.length > 100)
    errors.title = "Enter a title of 1–100 characters.";
  if (value.description.length > 1000)
    errors.description = "Keep the description within 1,000 characters.";
  for (const [key, options] of Object.entries({
    category: ["Work", "Personal", "Learning", "Health"],
    priority: ["Low", "Medium", "High"],
    status: ["Pending", "Completed"],
  }))
    if (!options.includes(value[key]))
      errors[key] = `Choose a supported ${key}.`;
  if (value.dueDate) {
    const date = new Date(`${value.dueDate}T00:00:00Z`);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(value.dueDate) ||
      value.dueDate.startsWith("0000") ||
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== value.dueDate
    )
      errors.dueDate = "Enter a valid calendar date.";
  } else if (form.elements.dueDate.validity.badInput)
    errors.dueDate = "Complete the calendar date.";
  return errors;
}
function openTask(task) {
  if (busy) return;
  editingId = task?.id || null;
  form.reset();
  clearErrors();
  if (task)
    fields.forEach((name) => {
      form.elements[name].value = task[name];
    });
  $("dialog-title").textContent = task ? "Edit task" : "Create a task";
  $("save-task").textContent = task ? "Save changes" : "Create task";
  $("task-dialog").showModal();
  form.elements.title.focus();
}
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (busy) return;
  clearErrors();
  const value = Object.fromEntries(
    fields.map((name) => [name, form.elements[name].value.trim()]),
  );
  const errors = validate(value);
  if (Object.keys(errors).length) {
    showErrors(errors, "Please check the highlighted fields.");
    return;
  }
  setBusy(true);
  const saveLabel = $("save-task").textContent;
  $("save-task").textContent = "Saving…";
  try {
    if (editingId) await api.update(editingId, value);
    else await api.create(value);
    $("task-dialog").close();
    resetFilters();
    const refreshed = await loadTasks();
    notify(
      refreshed
        ? editingId
          ? "Task updated. Looking good!"
          : "Task created. You’re ready to go."
        : "Task saved. Refresh to load the latest workspace.",
      !refreshed,
    );
  } catch (error) {
    showErrors(error.errors || {}, error.message);
  } finally {
    $("save-task").textContent = saveLabel;
    setBusy(false);
    if ($("task-dialog").open && !$("form-error").hidden) {
      const invalid = form.querySelector('[aria-invalid="true"]');
      (invalid || $("save-task")).focus();
    }
  }
});
async function changeStatus(task) {
  if (busy) return;
  setBusy(true);
  try {
    await api.status(
      task.id,
      task.status === "Completed" ? "Pending" : "Completed",
    );
    const refreshed = await loadTasks();
    notify(
      refreshed
        ? "Task status updated."
        : "Status saved. Refresh to see the latest data.",
      !refreshed,
    );
  } catch (error) {
    notify(error.message, true);
  } finally {
    setBusy(false);
  }
}
$("confirm-delete").onclick = async () => {
  if (busy) return;
  setBusy(true);
  $("confirm-delete").textContent = "Deleting…";
  try {
    await api.remove(deletingId);
    $("delete-dialog").close();
    const refreshed = await loadTasks();
    notify(
      refreshed
        ? "Task deleted."
        : "Task deleted. Refresh to load the latest workspace.",
      !refreshed,
    );
  } catch (error) {
    $("delete-error").textContent = error.message;
    $("delete-error").hidden = false;
  } finally {
    setBusy(false);
    $("confirm-delete").textContent = "Delete task";
  }
};
for (const id of ["task-dialog", "delete-dialog"]) {
  const dialog = $(id);
  dialog.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;
    const focusable = [
      ...dialog.querySelectorAll(
        "button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)",
      ),
    ];
    const first = focusable[0],
      last = focusable.at(-1);
    if (!first) {
      event.preventDefault();
      return;
    }
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  dialog.addEventListener("cancel", (event) => {
    if (busy) event.preventDefault();
  });
  dialog.addEventListener("close", () => {
    // A successful write closes while buttons are disabled. Restore focus
    // after the refresh finishes and the controls can receive focus again.
    if (busy) {
      restoreAfterRequest = true;
      return;
    }
    if (!document.activeElement || document.activeElement === document.body)
      $("add-task").focus();
  });
}
document.querySelectorAll(".close-dialog").forEach((button) => {
  button.onclick = () => {
    if (!busy) $("task-dialog").close();
  };
});
$("cancel-delete").onclick = () => $("delete-dialog").close();
$("add-task").onclick = () => openTask();
$("refresh").onclick = refresh;
$("retry").onclick = refresh;
$("search").addEventListener("input", render);
for (const id of ["status-filter", "priority-filter", "sort"])
  $(id).addEventListener("change", render);
refresh();
