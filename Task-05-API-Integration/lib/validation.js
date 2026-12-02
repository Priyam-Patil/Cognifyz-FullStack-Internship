export const categories = ["Work", "Personal", "Learning", "Health"];
export const priorities = ["Low", "Medium", "High"];
export const statuses = ["Pending", "Completed"];
export const validId = (id) =>
  typeof id === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    id,
  );
export function validDate(value) {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value.startsWith("0000")
  )
    return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}
export function validateTask(body, statusOnly = false) {
  const errors = {};
  if (!body || typeof body !== "object" || Array.isArray(body))
    return { errors: { body: "Provide a JSON object." } };
  const allowed = statusOnly
    ? ["status"]
    : ["title", "description", "category", "priority", "status", "dueDate"];
  if (Object.keys(body).some((key) => !allowed.includes(key)))
    errors.body = "Unexpected fields are not supported.";
  if (!statuses.includes(body.status))
    errors.status = "Choose Pending or Completed.";
  if (statusOnly) return { errors, value: { status: body.status } };
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description =
    body.description === undefined
      ? ""
      : typeof body.description === "string"
        ? body.description.trim()
        : null;
  const dueDate = body.dueDate === undefined ? "" : body.dueDate;
  if (!title || title.length > 100)
    errors.title = "Title must contain 1–100 characters.";
  if (description === null || description.length > 1000)
    errors.description = "Description must be text up to 1,000 characters.";
  if (!categories.includes(body.category))
    errors.category = "Choose a supported category.";
  if (!priorities.includes(body.priority))
    errors.priority = "Choose Low, Medium or High.";
  if (dueDate !== "" && !validDate(dueDate))
    errors.dueDate = "Enter a valid calendar date (YYYY-MM-DD).";
  return {
    errors,
    value: {
      title,
      description,
      category: body.category,
      priority: body.priority,
      status: body.status,
      dueDate,
    },
  };
}
