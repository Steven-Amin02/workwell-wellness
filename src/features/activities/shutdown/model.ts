export const shutdownSteps = [
  { id: "next-task", title: "Pick a starting point", text: "Choose the first practical thing you’ll do when you return." },
  { id: "alerts", title: "Set work alerts aside", text: "Adjust notifications for the rest of your day where your role allows." },
  { id: "close-up", title: "Put work away", text: "Close your work tabs or put a work item back in its place." },
] as const;

export type ShutdownStepId = (typeof shutdownSteps)[number]["id"];
