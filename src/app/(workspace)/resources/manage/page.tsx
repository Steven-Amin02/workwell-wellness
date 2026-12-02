import { BookOpen } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { resourceTopics } from '@/features/library/catalog';
import { saveLibraryBlogAction, transitionLibraryBlogAction } from '@/features/library/editor-actions';
import { blogActivities, blogStatusLabels, type ManagedBlog } from '@/features/library/editor-model';
import { getManagedBlogs } from '@/features/library/repository';
import styles from '@/features/library/library.module.css';
import { requireRole } from '@/server/auth';

export const metadata: Metadata = { title: 'Manage Library Blogs' };

const notices = {
  saved: 'Draft saved.',
  submit: 'Blog sent for review.',
  revise: 'Blog returned to draft for changes.',
  approve: 'Blog approved for publication.',
  publish: 'Blog published in the Resource Library.',
  invalid: 'Fill in each field and check its length.',
  unavailable: 'The blog is unavailable for that change. Check its current status.',
};

function BlogForm({ draft }: { draft?: ManagedBlog }) {
  return (
    <form action={saveLibraryBlogAction} className={styles.editorForm}>
      <h2>{draft ? 'Edit draft' : 'Write a blog draft'}</h2>
      {draft && <input type="hidden" name="id" value={draft.id} />}
      <div className={styles.editorRow}>
        <label>Title<input name="title" required maxLength={100} defaultValue={draft?.title} /></label>
        <label>Topic
          <select name="topic" required defaultValue={draft?.topic ?? resourceTopics[0]}>
            {resourceTopics.map((topic) => <option key={topic}>{topic}</option>)}
          </select>
        </label>
      </div>
      <label>Short description<textarea name="summary" required maxLength={220} rows={2} defaultValue={draft?.summary} /></label>
      <label>Section heading<input name="sectionTitle" required maxLength={100} defaultValue={draft?.sectionTitle} /></label>
      <label>Blog text<textarea name="body" required maxLength={10000} rows={8} defaultValue={draft?.body} /></label>
      <div className={styles.editorRow}>
        <label>Takeaway<input name="takeaway" required maxLength={220} defaultValue={draft?.takeaway} /></label>
        <label>Related activity
          <select name="relatedHref" defaultValue={draft?.relatedHref ?? blogActivities[0].href}>
            {blogActivities.map(({ label, href }) => <option value={href} key={href}>{label}</option>)}
          </select>
        </label>
      </div>
      <div className={styles.editorActions}>
        <button className={styles.resourceAction} type="submit">Save draft</button>
        {draft && <Link className={styles.backLink} href="/resources/manage">Cancel edit</Link>}
      </div>
    </form>
  );
}

function BlogTransition({ id, intent, children }: { id: string; intent: string; children: string }) {
  return (
    <form action={transitionLibraryBlogAction}>
      <input type="hidden" name="id" value={id} />
      <button className={styles.manageLink} type="submit" name="intent" value={intent}>{children}</button>
    </form>
  );
}

function BlogReview({ blog, coordinator }: { blog: ManagedBlog; coordinator: boolean }) {
  return (
    <li>
      <article className={styles.reviewCard}>
        <div className={styles.reviewHeader}>
          <h3>{blog.title}</h3>
          <span className={styles.statusLabel} data-status={blog.status}>{blogStatusLabels[blog.status]}</span>
        </div>
        <p>{blog.summary}</p>
        <details>
          <summary>Read draft</summary>
          <h4>{blog.sectionTitle}</h4>
          <p>{blog.body}</p>
          <p><strong>Takeaway</strong> {blog.takeaway}</p>
        </details>
        <div className={styles.editorActions}>
          {blog.status === 'draft' && (
            <>
              <Link className={styles.manageLink} href={`/resources/manage?edit=${blog.id}`}>Edit draft</Link>
              <BlogTransition id={blog.id} intent="submit">Submit for review</BlogTransition>
            </>
          )}
          {coordinator && blog.status === 'review' && (
            <>
              <BlogTransition id={blog.id} intent="approve">Approve</BlogTransition>
              <BlogTransition id={blog.id} intent="revise">Request changes</BlogTransition>
            </>
          )}
          {coordinator && blog.status === 'approved' && <BlogTransition id={blog.id} intent="publish">Publish blog</BlogTransition>}
          {blog.status === 'published' && <Link className={styles.manageLink} href={`/resources/${blog.slug}`}>View in library</Link>}
        </div>
      </article>
    </li>
  );
}

type SearchParams = Promise<{ edit?: string | string[]; notice?: string | string[] }>;

export default async function ManageLibraryPage({ searchParams }: { searchParams: SearchParams }) {
  const [user, params] = await Promise.all([requireRole('creator', 'coordinator'), searchParams]);
  const blogs = getManagedBlogs(user);
  const draft = blogs.find((blog) => blog.id === params.edit && blog.status === 'draft');
  const notice = typeof params.notice === 'string' && Object.hasOwn(notices, params.notice)
    ? notices[params.notice as keyof typeof notices] : null;

  return (
    <div className={styles.library}>
      <Link className={styles.backLink} href="/resources"><BookOpen size={17} aria-hidden="true" /> Back to Resource Library</Link>
      <header className={styles.editorHeader}>
        <h1>Manage library blogs</h1>
        <p>Draft practical resources for remote employees and review them before publication.</p>
      </header>
      {notice && <p className={styles.editorNotice} role="status">{notice}</p>}
      <div className={styles.editorGrid}>
        <BlogForm key={draft?.id ?? 'new'} draft={draft} />
        <section className={styles.review} aria-labelledby="blog-workflow">
          <h2 id="blog-workflow">Blog workflow</h2>
          {blogs.length ? (
            <ul>
              {blogs.map((blog) => <BlogReview key={blog.id} blog={blog} coordinator={user.role === 'coordinator'} />)}
            </ul>
          ) : <p>Saved blogs will appear here.</p>}
        </section>
      </div>
    </div>
  );
}
