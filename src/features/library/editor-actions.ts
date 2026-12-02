'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireRole } from '@/server/auth';
import { resourceTopics } from './catalog';
import { blogActivities } from './editor-model';
import { saveBlogDraft, transitionBlog } from './repository';

function field(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === 'string' ? value.trim() : '';
}

function readDraft(formData: FormData) {
  const limits = { title: 100, summary: 220, sectionTitle: 100, body: 10000, takeaway: 220 } as const;
  const title = field(formData, 'title');
  const summary = field(formData, 'summary');
  const sectionTitle = field(formData, 'sectionTitle');
  const body = field(formData, 'body');
  const takeaway = field(formData, 'takeaway');
  const text = { title, summary, sectionTitle, body, takeaway };
  const topic = resourceTopics.find((value) => value === field(formData, 'topic'));
  const related = blogActivities.find(({ href }) => href === field(formData, 'relatedHref'));

  if (!topic || !related || Object.entries(text).some(([key, value]) => (
    !value || value.length > limits[key as keyof typeof limits]
  ))) return null;

  return { ...text, topic, relatedHref: related.href };
}

export async function saveLibraryBlogAction(formData: FormData) {
  const user = await requireRole('creator', 'coordinator');
  const id = field(formData, 'id');
  const draft = readDraft(formData);
  const edit = id ? '&edit=' + encodeURIComponent(id) : '';
  if (!draft) redirect('/resources/manage?notice=invalid' + edit);

  const saved = await saveBlogDraft(user, draft, id);
  revalidatePath('/resources/manage');
  redirect('/resources/manage?notice=' + (saved ? 'saved' : 'unavailable'));
}

export async function transitionLibraryBlogAction(formData: FormData) {
  const user = await requireRole('creator', 'coordinator');
  const intent = field(formData, 'intent');
  const updated = await transitionBlog(user, field(formData, 'id'), intent);
  if (updated && intent === 'publish') revalidatePath('/resources');
  revalidatePath('/resources/manage');
  redirect('/resources/manage?notice=' + (updated ? intent : 'unavailable'));
}
