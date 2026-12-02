export const WEEKLY_CHECK_IN_GOAL = 2;
export const OVERALL_COMPLETION_GOAL = 3;
export const MAX_WEEKLY_CUE_LENGTH = 120;

export const campaignWeeks = [
  {
    number: 1,
    title: "Move more",
    theme: "Physical activity",
    description: "Find small ways to move throughout your remote workday.",
    activities: [
      "Take a short walk or a seated movement break away from your screen.",
      "Try a comfortable stretch between meetings.",
      "Build a movement break into your calendar."
    ]
  },
  {
    number: 2,
    title: "Eat well",
    theme: "Nutrition and hydration",
    description: "Make space for meals and hydration during a busy day.",
    activities: [
      "Plan a meal break away from your desk.",
      "Prepare a snack that works for you.",
      "Keep water within reach as a reminder to take a break."
    ]
  },
  {
    number: 3,
    title: "Rest and recharge",
    theme: "Rest and work boundaries",
    description: "Build a repeatable routine that helps you wind down after work.",
    activities: [
      "Choose a consistent time to wrap up your workday.",
      "Set aside a few minutes for a favorite screen-free activity.",
      "Pick one habit from the campaign to carry forward."
    ]
  },
  {
    number: 4,
    title: "Pause and reset",
    theme: "Mindfulness and mental wellbeing",
    description: "Try a small pause and notice how it changes your workday.",
    activities: [
      "Take a screen-free break between tasks.",
      "Try a short guided mindfulness exercise.",
      "Make time for a brief conversation with a colleague."
    ]
  }
] as const;

export const campaignEvents = [
  {
    id: "movement-break",
    week: 1,
    dayOffset: 2,
    localTime: "16:00",
    title: "Movement for remote workdays",
    type: "Fitness class",
    durationMinutes: 30,
    description: "A guided session with seated and standing options you can try in a small space."
  },
  {
    id: "nutrition-workshop",
    week: 2,
    dayOffset: 2,
    localTime: "16:00",
    title: "Making time to eat well",
    type: "Workshop",
    durationMinutes: 35,
    description: "Practical ideas for planning lunches, taking real meal breaks and remembering to hydrate."
  },
  {
    id: "workday-wind-down",
    week: 3,
    dayOffset: 2,
    localTime: "16:00",
    title: "Building an end-of-work routine",
    type: "Workshop",
    durationMinutes: 30,
    description: "Explore ways to set work boundaries and keep one useful habit from the challenge."
  },
  {
    id: "guided-mindfulness",
    week: 4,
    dayOffset: 2,
    localTime: "16:00",
    title: "Guided mindfulness break",
    type: "Meditation",
    durationMinutes: 20,
    description: "A beginner-friendly guided pause you can follow from a quiet place."
  }
] as const;
