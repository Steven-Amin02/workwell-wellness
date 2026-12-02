import 'server-only';
import { randomUUID } from 'node:crypto';
import { db } from '@/server/db';
import type { User } from '@/server/auth';
import { resources, type Resource } from './catalog';
import { blogActivities, type BlogDraft, type BlogStatus, type ManagedBlog } from './editor-model';

db.exec(`
  CREATE TABLE IF NOT EXISTS library_blogs (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    author_id TEXT NOT NULL REFERENCES users(id),
    status TEXT NOT NULL CHECK (status IN ('draft', 'review', 'approved', 'published')),
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    topic TEXT NOT NULL,
    section_title TEXT NOT NULL,
    body TEXT NOT NULL,
    takeaway TEXT NOT NULL,
    related_href TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS library_blogs_by_status ON library_blogs(status, updated_at);
`);

const columns = `id, slug, author_id AS authorId, status, title, summary, topic,
  section_title AS sectionTitle, body, takeaway, related_href AS relatedHref`;

function toResource(blog: ManagedBlog): Resource {
  const visuals = {
    'Working from home': { accent: 'forest', illustration: 'desk' },
    'Physical wellbeing': { accent: 'lime', illustration: 'move' },
    'Mental health': { accent: 'lilac', illustration: 'mind' },
  } as const;
  const minutes = Math.max(1, Math.ceil(blog.body.trim().split(/\s+/).length / 200));

  return {
    format: 'Blogs',
    slug: blog.slug,
    title: blog.title,
    summary: blog.summary,
    topic: blog.topic,
    ...visuals[blog.topic],
    readTime: `${minutes} min read`,
    sections: [{ heading: blog.sectionTitle, text: blog.body }],
    takeaways: [blog.takeaway],
    related: blogActivities.find(({ href }) => href === blog.relatedHref) ?? blogActivities[0],
  };
}

export function getPublishedResources(): readonly Resource[] {
  const blogs = db.prepare(`SELECT ${columns} FROM library_blogs
    WHERE status = 'published' ORDER BY updated_at DESC, id`).all() as ManagedBlog[];

  return [...blogs.map(toResource), ...resources];
}

export function getPublishedResource(slug: string): Resource | undefined {
  const bundled = resources.find((item) => item.slug === slug);
  if (bundled) return bundled;

  const blog = db.prepare(`SELECT ${columns} FROM library_blogs WHERE slug = ? AND status = 'published'`)
    .get(slug) as ManagedBlog | undefined;
  return blog && toResource(blog);
}

export function getManagedBlogs(user: User): ManagedBlog[] {
  return db.prepare(`SELECT ${columns} FROM library_blogs
    WHERE author_id = ? OR ? = 'coordinator' ORDER BY updated_at DESC, id`)
    .all(user.id, user.role) as ManagedBlog[];
}

export function saveBlogDraft(user: User, draft: BlogDraft, id: string) {
  const fields = [draft.title, draft.summary, draft.topic, draft.sectionTitle, draft.body, draft.takeaway, draft.relatedHref];
  const now = new Date().toISOString();

  if (id) {
    return Boolean(db.prepare(`UPDATE library_blogs SET title = ?, summary = ?, topic = ?, section_title = ?,
      body = ?, takeaway = ?, related_href = ?, updated_at = ?
      WHERE id = ? AND status = 'draft' AND (author_id = ? OR ? = 'coordinator')`)
      .run(...fields, now, id, user.id, user.role).changes);
  }

  const newId = randomUUID();
  const slugBase = draft.title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '').slice(0, 58).replace(/-+$/, '') || 'blog';
  const slug = `${slugBase}-${newId.slice(0, 13)}`;

  db.prepare(`INSERT INTO library_blogs
    (id, slug, author_id, status, title, summary, topic, section_title, body, takeaway, related_href, updated_at)
    VALUES (?, ?, ?, 'draft', ?, ?, ?, ?, ?, ?, ?, ?)`).run(newId, slug, user.id, ...fields, now);
  return true;
}

const transitions = {
  submit: { from: 'draft', to: 'review' },
  revise: { from: 'review', to: 'draft' },
  approve: { from: 'review', to: 'approved' },
  publish: { from: 'approved', to: 'published' },
} satisfies Record<string, { from: BlogStatus; to: BlogStatus }>;

export function transitionBlog(user: User, id: string, intent: string) {
  if (!Object.hasOwn(transitions, intent) || (user.role !== 'coordinator' && intent !== 'submit')) return false;

  const { from, to } = transitions[intent as keyof typeof transitions];
  return Boolean(db.prepare(`UPDATE library_blogs SET status = ?, updated_at = ?
    WHERE id = ? AND status = ? AND (author_id = ? OR ? = 'coordinator')`)
    .run(to, new Date().toISOString(), id, from, user.id, user.role).changes);
}
