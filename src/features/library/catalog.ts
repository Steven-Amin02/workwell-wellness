export const resourceTopics = [
  'Working from home',
  'Physical wellbeing',
  'Mental health',
] as const;

export const resourceFormats = ['All', 'Videos', 'Blogs', 'Articles'] as const;

export type ResourceTopic = (typeof resourceTopics)[number];
export type ResourceFormat = (typeof resourceFormats)[number];

type ResourceEntry = {
  slug: string;
  title: string;
  summary: string;
  topic: ResourceTopic;
  relatedTopics?: readonly ResourceTopic[];
  accent: 'forest' | 'peach' | 'lilac' | 'sky' | 'lime';
  illustration: 'desk' | 'move' | 'water' | 'sleep' | 'mind' | 'people' | 'food';
  takeaways: readonly string[];
  related: { href: string; label: string };
};

type Article = ResourceEntry & { format: 'Articles'; readTime: string; pdf: string };
type Blog = ResourceEntry & {
  format: 'Blogs';
  readTime: string;
  sections: readonly { heading: string; text: string }[];
};
type Video = ResourceEntry & {
  format: 'Videos';
  provider: string;
  youtubeId: string;
  sourceUrl: string;
};

export type Resource = Article | Blog | Video;

export const featuredResource = {
  slug: 'a-shutdown-ritual-for-remote-work',
  title: 'A small ritual to end your remote workday',
  summary: 'Give your workday a clear ending, even when your desk is only a few steps from the sofa.',
  topic: 'Working from home',
  format: 'Blogs',
  accent: 'forest',
  illustration: 'desk',
  readTime: '2 min read',
  related: { href: '/activities/shutdown', label: 'Open End-of-Work Check-In' },
  takeaways: [
    'Leave a note about the first task you will pick up tomorrow.',
    'Choose one cue that tells you the workday is over.',
    'Agree on urgent and next-day communication with your team.',
  ],
  sections: [
    { heading: 'Leave yourself a starting point', text: 'In the last few minutes of your workday, scan the work in progress and write down tomorrow’s first task. Make it concrete enough to start without reopening every tab or rereading a thread.' },
    { heading: 'Pick a cue that fits your space', text: 'Try putting your notebook away, switching off your desk lamp, or taking a few steps away from your desk. If you share a room or work at the dining table, a small physical cue can help you shift into the next part of the evening.' },
    { heading: 'Make the handoff clear', text: 'If a teammate relies on you after your hours, agree on what counts as urgent and how they can reach you. Leave a brief handoff note when needed, then close work chat until your next scheduled start.' },
  ],
} satisfies Blog;

export const resources: readonly Resource[] = [
  featuredResource,
  {
    slug: 'staying-active-while-working-remotely',
    title: 'Staying active while working remotely',
    summary: 'Find realistic opportunities to move between meetings, tasks, and long stretches at a desk.',
    topic: 'Physical wellbeing', relatedTopics: ['Working from home'],
    format: 'Articles', accent: 'lime', illustration: 'move',
    readTime: '3–4 min read', pdf: '/library/Article1.pdf',
    takeaways: [
      'Look for gaps in your schedule, such as the end of a meeting or the start of lunch.',
      'Pick a form of movement that suits your space, body, and energy.',
      'Build one repeatable break into a familiar part of your workday.',
    ],
    related: { href: '/activities/movement', label: 'Start a movement break' },
  },
  {
    slug: 'a-water-break-that-fits-your-day',
    title: 'A water break that fits your day',
    summary: 'Connect a quick water break to something you already do when working from home.',
    topic: 'Physical wellbeing', format: 'Blogs', accent: 'sky', illustration: 'water', readTime: '2 min read',
    takeaways: [
      'Choose an existing workday cue, such as the end of your first meeting.',
      'Keep your preferred glass or bottle within easy reach.',
      'Use a short check-in to learn which moments are easiest to repeat.',
    ],
    related: { href: '/activities/water', label: 'Open Water Tracker' },
    sections: [
      { heading: 'Notice the moments you already pause', text: 'Think about closing a meeting, finishing an email batch, or starting lunch. Choose one of those moments as a cue for a water break. If your schedule changes often, use the activity itself as the cue instead of setting a fixed time.' },
      { heading: 'Put the habit within reach', text: 'Set out your favourite glass, mug, or bottle at the start of your working block. When you take a sip or a break, use the Water Tracker if you want to remember what you drank.' },
      { heading: 'Adjust the cue after a few days', text: 'Ask whether the break fit naturally. If it collided with work, try moving it to a quieter moment, such as preparing lunch or signing in for the day.' },
    ],
  },
  {
    slug: 'mindful-breathing-exercise',
    title: 'Mindful breathing exercise',
    summary: 'A guided practice from NHS Every Mind Matters for taking a quiet pause during the day.',
    topic: 'Mental health', format: 'Videos', accent: 'lilac', illustration: 'mind',
    provider: 'NHS Every Mind Matters', youtubeId: 'wfDTp2GogaQ',
    sourceUrl: 'https://www.berkshirehealthcare.nhs.uk/breathingcanreducestress',
    takeaways: [
      'Pick a quiet moment between work tasks if one is available.',
      'Follow along at a comfortable pace, or use the practice as a quiet pause.',
    ],
    related: { href: '/activities/mindfulness', label: 'Take a mindful pause' },
  },
  {
    slug: 'healthy-eating-habits-for-remote-employees',
    title: 'Healthy eating habits for remote employees',
    summary: 'Practical ideas for planning meals and making space for food and water during a home workday.',
    topic: 'Physical wellbeing', format: 'Articles', accent: 'peach', illustration: 'food',
    readTime: '3–4 min read', pdf: '/library/Article2.pdf',
    takeaways: [
      'Think about lunch before the busiest part of your day.',
      'Keep ingredients for a meal you enjoy and can prepare quickly.',
      'When your schedule allows, give meals a break of their own.',
    ],
    related: { href: '/activities/water', label: 'Open Water Tracker' },
  },
  {
    slug: 'a-work-corner-you-can-reset',
    title: 'Set up a work corner you can reset',
    summary: 'Make a small space more comfortable to work in, even if you pack everything away after your last meeting.',
    topic: 'Working from home', format: 'Blogs', accent: 'lime', illustration: 'desk', readTime: '2 min read',
    takeaways: [
      'Keep a comfortable spot for the things you reach for most.',
      'Make your setup easy to move when the space has another use.',
      'Plan a short break when you notice your work stays in one position for a long time.',
    ],
    related: { href: '/activities/movement', label: 'Open Movement Break Timer' },
    sections: [
      { heading: 'Set up for the task in front of you', text: 'Start with the screen, chair, and surface you have. Try moving a lamp or closing a blind when glare makes the screen harder to read. If you use a separate keyboard or mouse, place them where you can reach them comfortably.' },
      { heading: 'Make it easy to change position', text: 'A shared table might suit laptop work, while a different seat may feel better for a short call. Plan around the tasks you do and leave space to change your position between them.' },
      { heading: 'Give everything a place to return to', text: 'If you clear the workspace every day, keep your charger, notebook, and headphones in a small bag or tray. Packing it away can be the last step of your workday and makes setup quicker tomorrow.' },
    ],
  },
  {
    slug: 'quality-sleep-for-remote-workers',
    title: 'The importance of quality sleep for remote workers',
    summary: 'Explore evening routines and work boundaries that make more room for rest.',
    topic: 'Physical wellbeing', relatedTopics: ['Working from home'],
    format: 'Articles', accent: 'forest', illustration: 'sleep',
    readTime: '3–4 min read', pdf: '/library/Article3.pdf',
    takeaways: [
      'Choose an evening transition you can repeat on regular workdays.',
      'Leave a note about unfinished work so it has a place to wait.',
      'Consider what helps you unwind when your work takes place at home.',
    ],
    related: { href: '/resources/a-shutdown-ritual-for-remote-work', label: 'Read the shutdown ritual' },
  },
  {
    slug: 'staying-connected-when-your-team-works-remotely',
    title: 'Staying connected when your team works remotely',
    summary: 'Simple ways to make conversation and connection part of a distributed workweek.',
    topic: 'Working from home', relatedTopics: ['Mental health'],
    format: 'Blogs', accent: 'peach', illustration: 'people', readTime: '2 min read',
    takeaways: [
      'Leave space for optional social conversations alongside work updates.',
      'Offer an asynchronous option for colleagues in different timezones.',
      'Start with colleagues or communities you are comfortable approaching.',
    ],
    related: { href: '/events', label: 'Browse virtual events' },
    sections: [
      { heading: 'Make one invitation easy to accept', text: 'Try a short virtual coffee or a low-pressure check-in at a time that works for both people. An explicit invitation helps teammates decide if they have time without turning the conversation into another standing meeting.' },
      { heading: 'Make room for different schedules', text: 'For a distributed team, start an optional thread where people can reply in their own time. A simple question about what made work easier this week can leave space for practical tips and something personal.' },
      { heading: 'Keep it going if it works', text: 'If an approach feels natural, ask whether others would enjoy repeating it. Give people the flexibility to skip a week or suggest a more accessible way to take part.' },
    ],
  },
  {
    slug: 'mindfulness-while-working-remotely',
    title: 'Mindfulness and mental wellbeing while working remotely',
    summary: 'Reflect on screen breaks, attention, workplace boundaries, and everyday connection.',
    topic: 'Mental health', relatedTopics: ['Working from home'],
    format: 'Articles', accent: 'lilac', illustration: 'mind',
    readTime: '3–4 min read', pdf: '/library/Article4.pdf',
    takeaways: [
      'Find a short pause between two things your workday already includes.',
      'Notice what is around you before you return to your next task.',
      'Keep a contact or support option you feel comfortable reaching out to.',
    ],
    related: { href: '/activities/mindfulness', label: 'Take a mindful pause' },
  },
  {
    slug: 'social-connection-video',
    title: 'Social connection',
    summary: 'NHS Every Mind Matters explores small ways to reach out and stay in touch with people.',
    topic: 'Mental health', relatedTopics: ['Working from home'],
    format: 'Videos', accent: 'sky', illustration: 'people',
    provider: 'NHS Every Mind Matters', youtubeId: 'x1EYcVpQeeE',
    sourceUrl: 'https://www.blackpoolteachinghospitals.nhs.uk/services/feeling-unwell/self-care',
    takeaways: [
      'Think of one person you would like to check in with this week.',
      'Choose a way to connect that fits both people’s schedule and preferences.',
    ],
    related: { href: '/resources/staying-connected-when-your-team-works-remotely', label: 'Read about remote-team connection' },
  },
  {
    slug: 'setting-up-your-home-workstation',
    title: 'Set up your home workstation',
    summary: 'UC ergonomics consultant Meg Honan demonstrates how to arrange a workspace with common household items.',
    topic: 'Working from home', relatedTopics: ['Physical wellbeing'],
    format: 'Videos', accent: 'forest', illustration: 'desk',
    provider: 'UC Center for Occupational and Environmental Health', youtubeId: 'iV6PhIJlZ-0',
    sourceUrl: 'https://www.coeh.berkeley.edu/ergotips',
    takeaways: [
      'Look at the chair, screen, and work surface together when planning a setup.',
      'Consider which changes you can try using items you already have at home.',
    ],
    related: { href: '/resources/a-work-corner-you-can-reset', label: 'Read the work corner guide' },
  },
  {
    slug: 'tips-for-better-sleep-video',
    title: 'Tips for better sleep',
    summary: 'Explore suggestions from NHS Every Mind Matters for making time to settle down in the evening.',
    topic: 'Physical wellbeing', format: 'Videos', accent: 'forest', illustration: 'sleep',
    provider: 'NHS Every Mind Matters', youtubeId: 'nysjq8VIwI8',
    sourceUrl: 'https://www.blackpoolteachinghospitals.nhs.uk/services/feeling-unwell/self-care',
    takeaways: [
      'Consider where work currently ends and personal time starts.',
      'Choose one reminder or routine to make that transition easier.',
    ],
    related: { href: '/resources/a-shutdown-ritual-for-remote-work', label: 'Try a workday shutdown ritual' },
  },
];

export function resourceFormatLabel(format: Resource['format']) {
  return { Videos: 'Video', Blogs: 'Blog', Articles: 'Article' }[format];
}
