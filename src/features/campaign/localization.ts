import type { Locale } from "@/lib/locale";

import type { BookingContact } from "./contacts";
import { campaignEvents, campaignWeeks } from "./schedule";

const arabicWeeks = {
  1: {
    title: "تحرّك أكثر",
    theme: "النشاط البدني",
    description: "جرّب طرقًا بسيطة للحركة خلال يوم عملك عن بُعد.",
    activities: [
      "ابتعد عن الشاشة في جولة مشي قصيرة، أو خذ استراحة حركة وأنت جالس.",
      "جرّب تمارين إطالة مريحة بين الاجتماعات.",
      "خصّص موعدًا لاستراحة حركة في تقويمك."
    ]
  },
  2: {
    title: "اعتنِ بتغذيتك",
    theme: "التغذية وشرب الماء",
    description: "خصّص وقتًا للوجبات وشرب الماء حتى في أيام العمل المزدحمة.",
    activities: [
      "خطّط لاستراحة وجبة بعيدًا عن مكتبك.",
      "حضّر وجبة خفيفة تناسبك.",
      "أبقِ الماء في متناول يدك ليذكّرك بأخذ استراحة."
    ]
  },
  3: {
    title: "استرح واستعد نشاطك",
    theme: "الراحة وحدود العمل",
    description: "ابتكر روتينًا يمكنك تكراره للاسترخاء بعد انتهاء العمل.",
    activities: [
      "حدّد وقتًا ثابتًا لإنهاء يوم العمل.",
      "خصّص بضع دقائق لنشاط تحبّه بعيدًا عن الشاشة.",
      "اختر عادةً من الحملة لتواصل ممارستها."
    ]
  },
  4: {
    title: "تمهّل واستعد تركيزك",
    theme: "اليقظة الذهنية والعافية النفسية",
    description: "خذ لحظة هدوء قصيرة ولاحظ أثرها على يوم عملك.",
    activities: [
      "خذ استراحة بعيدًا عن الشاشة بين المهام.",
      "جرّب تمرينًا قصيرًا لليقظة الذهنية بإرشاد صوتي.",
      "خصّص وقتًا لمحادثة قصيرة مع زميل."
    ]
  }
} satisfies Record<(typeof campaignWeeks)[number]["number"], {
  title: string;
  theme: string;
  description: string;
  activities: readonly string[];
}>;

const arabicEvents = {
  "movement-break": {
    title: "الحركة خلال يوم العمل عن بُعد",
    description: "جلسة بإرشاد مدرّب تتضمن تمارين يمكنك تجربتها جلوسًا أو وقوفًا في مساحة صغيرة."
  },
  "nutrition-workshop": {
    title: "كيف تخصّص وقتًا لتغذيتك",
    description: "أفكار عملية لتخطيط وجبات الغداء وتخصيص وقتٍ لها، وتذكّر شرب الماء خلال يوم العمل."
  },
  "workday-wind-down": {
    title: "روتين لإنهاء يوم العمل",
    description: "اكتشف طرقًا للفصل بين العمل ووقتك الشخصي، واختر عادةً مفيدة تواصلها بعد التحدّي."
  },
  "guided-mindfulness": {
    title: "استراحة يقظة ذهنية بإرشاد",
    description: "استراحة قصيرة مناسبة للمبتدئين يمكنك متابعتها من مكان هادئ."
  }
} satisfies Record<(typeof campaignEvents)[number]["id"], { title: string; description: string }>;

const arabicEventTypes: Readonly<Record<string, string>> = {
  "Fitness class": "حصة لياقة",
  Workshop: "ورشة عمل",
  Meditation: "جلسة تأمّل"
};

const arabicContacts: Readonly<Record<string, Pick<BookingContact, "category" | "description">>> = {
  "coach-conan": {
    category: "تدريب شخصي",
    description: "مدرّب شخصي في إليفيت جيم، تويا مول، القاهرة الجديدة. يركّز على خسارة الوزن وبناء العضلات وتحسين اللياقة."
  },
  "ahmad-agami": {
    category: "تدريب شخصي",
    description: "تذكر خطة الفعاليات حصوله على شهادات ACE وNSCA وISSA وخبرة تتجاوز ١٥ عامًا."
  },
  "adham-hassan": { category: "اللياقة والتغذية", description: "تمارين وخطط تغذية مخصّصة." },
  "sherif-elfadaly": { category: "التغذية الرياضية والعلاج بالتمارين", description: "تغذية رياضية وعلاج بالتمارين." },
  "national-nutrition-institute": {
    category: "مؤسسة تغذية",
    description: "معهد حكومي للتغذية يمكن التواصل معه لترشيح متحدثين لورش التوعية الغذائية."
  },
  "shady-labib-nutrition": {
    category: "مركز تغذية",
    description: "مركز للتغذية والعافية في مصر الجديدة يقدّم برامج عبر الإنترنت."
  },
  "green-apple-academy": {
    category: "التثقيف الغذائي",
    description: "أكاديمية للتثقيف والتدريب الغذائي يمكن التواصل معها لترشيح متحدثين لورش العمل."
  }
};

const arabicFitnessLevels: Readonly<Record<string, string>> = {
  Beginner: "مبتدئ",
  Intermediate: "متوسط",
  Advanced: "متقدّم"
};

const arabicPreferredTimes: Readonly<Record<string, string>> = {
  "10:00 AM": "١٠:٠٠ ص",
  "5:00 PM": "٥:٠٠ م",
  "6:00 PM": "٦:٠٠ م"
};

function arabicWeek(number: number) {
  return arabicWeeks[number as keyof typeof arabicWeeks];
}

function arabicEvent(id: string) {
  return arabicEvents[id as keyof typeof arabicEvents];
}

export function localizeCampaignWeek<T extends {
  number: number;
  title: string;
  theme: string;
  description: string;
  activities: readonly string[];
}>(locale: Locale, week: T) {
  const text = locale === "ar" ? arabicWeek(week.number) : undefined;
  return {
    ...week,
    title: text?.title ?? week.title,
    theme: text?.theme ?? week.theme,
    description: text?.description ?? week.description,
    activities: text?.activities ?? week.activities
  };
}

export function localizeCampaignActivity(locale: Locale, weekNumber: number, activity: string) {
  if (locale === "en") return activity;
  const week = campaignWeeks.find(item => item.number === weekNumber);
  const index = week?.activities.findIndex(item => item === activity) ?? -1;
  return arabicWeek(weekNumber)?.activities[index] ?? activity;
}

export function localizeCampaignEvent<T extends { id: string; title: string; description: string; type: string }>(locale: Locale, event: T) {
  const text = locale === "ar" ? arabicEvent(event.id) : undefined;
  return {
    ...event,
    title: text?.title ?? event.title,
    description: text?.description ?? event.description,
    typeLabel: locale === "ar" ? arabicEventTypes[event.type] ?? event.type : event.type
  };
}

export function campaignWeekTitle(locale: Locale, number: number, title: string) {
  return locale === "ar" ? arabicWeek(number)?.title ?? title : title;
}

export function campaignEventTitle(locale: Locale, id: string, title: string) {
  return locale === "ar" ? arabicEvent(id)?.title ?? title : title;
}

export function localizeBookingContact(locale: Locale, contact: BookingContact) {
  return locale === "ar" ? { ...contact, ...arabicContacts[contact.id] } : contact;
}

export function fitnessLevelLabel(locale: Locale, level: string) {
  return locale === "ar" ? arabicFitnessLevels[level] ?? level : level;
}

export function preferredTimeLabel(locale: Locale, time: string) {
  return locale === "ar" ? arabicPreferredTimes[time] ?? time : time;
}
