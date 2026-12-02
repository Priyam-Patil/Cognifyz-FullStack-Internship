import { randomUUID } from "node:crypto";
export function createTaskStore({ seed = true } = {}) {
  const now = new Date().toISOString();
  const examples = [
    {
      title: "Shape the next product release",
      description:
        "Turn customer feedback into a focused plan for the next sprint.",
      category: "Work",
      priority: "High",
      status: "Pending",
      dueDate: "",
    },
    {
      title: "Explore the Fetch API",
      description: "Practice async requests and meaningful error handling.",
      category: "Learning",
      priority: "Medium",
      status: "Pending",
      dueDate: "",
    },
    {
      title: "Make time for a mindful walk",
      description: "Step away from the screen and recharge outdoors.",
      category: "Health",
      priority: "Low",
      status: "Completed",
      dueDate: "",
    },
    {
      title: "Plan a weekend reading session",
      description: "Pick a book and set aside an uninterrupted hour.",
      category: "Personal",
      priority: "Low",
      status: "Pending",
      dueDate: "",
    },
  ];
  return {
    tasks: seed
      ? examples.map((task, index) => ({
          ...task,
          id: randomUUID(),
          createdAt: new Date(Date.parse(now) - index * 60000).toISOString(),
          updatedAt: now,
        }))
      : [],
  };
}
