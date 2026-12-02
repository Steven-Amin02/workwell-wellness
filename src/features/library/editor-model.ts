import type { ResourceTopic } from './catalog';

export const blogActivities = [
  { href: '/activities', label: 'Browse interactive activities' },
  { href: '/activities/water', label: 'Open Water Tracker' },
  { href: '/activities/movement', label: 'Start a movement break' },
  { href: '/activities/mindfulness', label: 'Take a mindful pause' },
  { href: '/activities/shutdown', label: 'Open End-of-Work Check-In' },
] as const;

export type BlogStatus = 'draft' | 'review' | 'approved' | 'published';

export const blogStatusLabels: Record<BlogStatus, string> = {
  draft: 'Draft',
  review: 'In review',
  approved: 'Approved',
  published: 'Published',
};

export type BlogDraft = {
  title: string;
  summary: string;
  topic: ResourceTopic;
  sectionTitle: string;
  body: string;
  takeaway: string;
  relatedHref: string;
};

export type ManagedBlog = BlogDraft & {
  id: string;
  slug: string;
  authorId: string;
  status: BlogStatus;
};
