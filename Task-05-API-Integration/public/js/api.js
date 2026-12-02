export class ApiError extends Error {
  constructor(message, status = 0, errors = {}) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}
async function request(path = "", options = {}) {
  try {
    const response = await fetch(`/api/tasks${path}`, {
      ...options,
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(15000),
    });
    const body = await response.json();
    if (!response.ok || !body.success)
      throw new ApiError(
        body.message || "The request failed.",
        response.status,
        body.errors,
      );
    return body.data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      "Unable to reach the server. Check your connection and try again.",
    );
  }
}
export const api = {
  all: () => request(),
  get: (id) => request(`/${encodeURIComponent(id)}`),
  create: (task) => request("", { method: "POST", body: JSON.stringify(task) }),
  update: (id, task) =>
    request(`/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(task),
    }),
  status: (id, status) =>
    request(`/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  remove: (id) => request(`/${encodeURIComponent(id)}`, { method: "DELETE" }),
};
