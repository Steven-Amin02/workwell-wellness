export const shutdownSteps = [
  { id: "next-task", title: "Pick a starting point", text: "Choose the first practical thing you’ll do when you return.", titleAr: "حدّد نقطة البداية", textAr: "اختر أول خطوة عملية ستقوم بها عند العودة إلى العمل." },
  { id: "alerts", title: "Set work alerts aside", text: "Adjust notifications for the rest of your day where your role allows.", titleAr: "اضبط تنبيهات العمل", textAr: "اضبط الإشعارات لبقية يومك وفقًا لما تسمح به مسؤولياتك." },
  { id: "close-up", title: "Put work away", text: "Close your work tabs or put a work item back in its place.", titleAr: "أغلق ما يخصّ العمل", textAr: "أغلق علامات تبويب العمل أو أعد إحدى أدوات العمل إلى مكانها." },
] as const;

export type ShutdownStepId = (typeof shutdownSteps)[number]["id"];
